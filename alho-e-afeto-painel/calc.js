/* ═══════════════════════════════════════════════════════════
   Painel da Dri · as contas
   Funções puras: recebem o estado (S) e a data de hoje, devolvem números.
   Nada aqui mexe na tela. É o que vira SQL (visões) na versão do Supabase.

   Os dois potes:
   · negocio — o caixa da Alho e Afeto. Entra venda recebida, sai reposição,
     entrega, despesa e o salário da Dri.
   · casa — entra o salário da Dri e outras entradas, sai a vida.
   Lucro (o que as vendas deixaram) ≠ caixa (o dinheiro que está no pote).
   O lucro desconta o custo de cada pote vendido; a compra do saco de alho
   mexe no caixa, não no lucro, pra não contar duas vezes.
   ═══════════════════════════════════════════════════════════ */
(function () {
  const C = {};
  const pad = n => String(n).padStart(2, '0');
  C.iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  C.ym = s => s.slice(0, 7);
  C.data = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
  C.diasNoMes = ym => { const [a, m] = ym.split('-').map(Number); return new Date(a, m, 0).getDate(); };
  C.addMes = (ym, n) => { const [a, m] = ym.split('-').map(Number); const d = new Date(a, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
  C.soma = (arr, f = x => x) => arr.reduce((s, x) => s + (Number(f(x)) || 0), 0);

  C.sabor = id => window.SABORES.find(s => s.id === id);
  C.todasCategorias = () => [...window.CATEGORIAS.negocio, ...window.CATEGORIAS.casa, ...window.CATEGORIAS.ambos, ...window.CATEGORIAS.entrada];
  C.cat = id => C.todasCategorias().find(c => c.id === id) || { id, nome: id, ic: '•' };
  C.precoLista = (sab, tam) => { const s = C.sabor(sab); return tam === 500 ? s.p500 : s.p250; };

  /* ─── custo do pote ─────────────────────────────────────── */
  C.partesCusto = (S, sab, tam) => {
    const c = S.custo, f = tam / 500, s = C.sabor(sab);
    const alho = (c.sacoPreco / Math.max(1, c.potesPorSaco)) * f;
    const pote = tam === 500 ? c.pote500 : c.pote250;
    const tempero = (s.tempero || 0) * f;
    const total = alho + pote + c.rotulo + c.outros + tempero;
    return { alho, pote, rotulo: c.rotulo, outros: c.outros, tempero, total };
  };
  C.custoPote = (S, sab, tam) => C.partesCusto(S, sab, tam).total;

  /* ─── uma venda ─────────────────────────────────────────── */
  C.venda = (S, v) => {
    const bruto = C.soma(v.itens, i => i.qtd * i.preco);
    const custo = C.soma(v.itens, i => i.qtd * C.custoPote(S, i.sabor, i.tam));
    const potes = C.soma(v.itens, i => i.qtd);
    const frete = v.entrega.cobrado || 0, entrega = v.entrega.custo || 0;
    const total = bruto + frete;
    return { bruto, frete, total, custo, entrega, potes, lucro: total - custo - entrega };
  };

  const doMes = (s, ym) => s && s.startsWith(ym);
  const ateHoje = (s, hojeIso) => s <= hojeIso;

  /* ─── o pote da Alho e Afeto no mês ─────────────────────── */
  C.negocio = (S, ym, hojeIso) => {
    const vs = S.vendas.filter(v => doMes(v.data, ym) && ateHoje(v.data, hojeIso));
    const contas = vs.map(v => C.venda(S, v));
    const vendeu = C.soma(contas, c => c.total);
    const potes = C.soma(contas, c => c.potes);
    const custoPotes = C.soma(contas, c => c.custo);
    const entrega = C.soma(contas, c => c.entrega);
    const frete = C.soma(contas, c => c.frete);
    const saidas = S.lanc.filter(l => l.tipo === 'saida' && l.pote === 'negocio' && doMes(l.data, ym));
    const despesasPagas = saidas.filter(l => l.status === 'pago' && !C.cat(l.cat).insumo && l.cat !== 'dizimo');
    const outras = C.soma(despesasPagas, l => l.valor);
    const aindaVai = C.soma(saidas.filter(l => l.status === 'previsto' && !C.cat(l.cat).insumo), l => l.valor);
    const reposicao = C.soma(saidas.filter(l => l.status === 'pago' && C.cat(l.cat).insumo), l => l.valor);
    const lucro = vendeu - custoPotes - entrega - outras;
    const salarios = C.soma(S.lanc.filter(l => l.tipo === 'transf' && l.cat === 'salario' && doMes(l.data, ym)), l => l.valor);
    const dz = C.dizimo(S, ym, { vendeu, lucro, salarios });
    const ficou = lucro - salarios - dz.dadoNegocio;
    const margemPote = potes ? (vendeu - custoPotes - entrega) / potes : 0;

    const porProduto = {};
    for (const v of vs) for (const i of v.itens) {
      const k = `${i.sabor}-${i.tam}`;
      porProduto[k] = porProduto[k] || { sabor: i.sabor, tam: i.tam, qtd: 0, valor: 0 };
      porProduto[k].qtd += i.qtd; porProduto[k].valor += i.qtd * i.preco;
    }
    const porSabor = {};
    for (const p of Object.values(porProduto)) { porSabor[p.sabor] = porSabor[p.sabor] || { sabor: p.sabor, qtd: 0, valor: 0 }; porSabor[p.sabor].qtd += p.qtd; porSabor[p.sabor].valor += p.valor; }

    const fixasMes = outras + aindaVai;
    const empate = margemPote > 0 ? Math.ceil(fixasMes / margemPote) : null;
    const metaSal = S.ajustes.metaSalario || 0;
    const potesProSalario = margemPote > 0 ? Math.ceil((fixasMes + metaSal) / margemPote) : null;
    const aReceber = S.vendas.filter(v => !v.recebido);
    const saidasPagas = saidas.filter(l => l.status === 'pago');
    return {
      vendas: vs, nVendas: vs.length, saidasPagas, vendeu, potes, custoPotes, entrega, frete, outras, aindaVai, reposicao, lucro, salarios,
      dizimo: dz, ficou, margemPote, porProduto: Object.values(porProduto), porSabor: Object.values(porSabor).sort((a, b) => b.qtd - a.qtd),
      empate, potesProSalario, metaSal, aReceber, aReceberTotal: C.soma(aReceber, v => C.venda(S, v).total),
      ticket: vs.length ? vendeu / vs.length : 0,
    };
  };

  /* ─── vendas dia a dia (o gráfico de colunas) ───────────── */
  C.vendasPorDia = (S, ym, hojeIso) => {
    const dias = C.diasNoMes(ym), out = [];
    for (let d = 1; d <= dias; d++) {
      const iso = `${ym}-${pad(d)}`;
      const vs = S.vendas.filter(v => v.data === iso);
      const cs = vs.map(v => C.venda(S, v));
      out.push({ d, iso, futuro: iso > hojeIso, dow: C.data(iso).getDay(), n: vs.length,
        valor: C.soma(cs, c => c.total), potes: C.soma(cs, c => c.potes), lucro: C.soma(cs, c => c.lucro) });
    }
    const passados = out.filter(x => !x.futuro);
    const comVenda = passados.filter(x => x.n);
    const melhor = comVenda.reduce((m, x) => (!m || x.valor > m.valor ? x : m), null);
    const pior = comVenda.reduce((m, x) => (!m || x.valor < m.valor ? x : m), null);
    const media = passados.length ? C.soma(passados, x => x.valor) / passados.length : 0;
    const porSemana = [0, 1, 2, 3, 4, 5, 6].map(dow => {
      const ds = passados.filter(x => x.dow === dow);
      return { dow, dias: ds.length, media: ds.length ? C.soma(ds, x => x.valor) / ds.length : 0 };
    });
    const melhorDow = porSemana.filter(x => x.dias).reduce((m, x) => (!m || x.media > m.media ? x : m), null);
    return { dias: out, melhor, pior, media, semVenda: passados.length - comVenda.length, porSemana, melhorDow, max: Math.max(1, ...out.map(x => x.valor)) };
  };

  /* ─── dízimo: a regra é dela ────────────────────────────── */
  C.dizimo = (S, ym, base) => {
    const { pct, base: b } = S.ajustes.dizimo;
    const sobre = b === 'vendas' ? base.vendeu : b === 'salario' ? base.salarios : Math.max(0, base.lucro);
    const devido = Math.round((pct / 100) * sobre * 100) / 100;
    const pagos = S.lanc.filter(l => l.tipo === 'saida' && l.cat === 'dizimo' && l.status === 'pago' && doMes(l.data, ym));
    const dado = C.soma(pagos, l => l.valor);
    const dadoNegocio = C.soma(pagos.filter(l => l.pote === 'negocio'), l => l.valor);
    return { pct, base: b, sobre, devido, dado, dadoNegocio, falta: Math.max(0, devido - dado),
      simulacao: { vendas: (pct / 100) * base.vendeu, lucro: (pct / 100) * Math.max(0, base.lucro), salario: (pct / 100) * base.salarios } };
  };

  /* ─── quanto tem em cada pote agora ─────────────────────── */
  C.caixa = (S, pote, ateIso) => {
    let s = S.saldoInicial[pote] || 0;
    if (pote === 'negocio') for (const v of S.vendas) {
      if (v.data > ateIso) continue;
      const c = C.venda(S, v);
      if (v.recebido && (v.recebidoEm || v.data) <= ateIso) s += c.total;
      s -= c.entrega;
    }
    for (const l of S.lanc) {
      if (l.status !== 'pago' || l.data > ateIso) continue;
      if (l.tipo === 'entrada' && l.pote === pote) s += l.valor;
      else if (l.tipo === 'saida' && l.pote === pote && l.quem !== 'isaac') s -= l.valor;
      else if (l.tipo === 'transf') { if (l.de === pote) s -= l.valor; if (l.para === pote) s += l.valor; }
    }
    return Math.round(s * 100) / 100;
  };

  /* ─── o pote da casa no mês ─────────────────────────────── */
  C.casa = (S, ym, hojeIso) => {
    const limite = S.ajustes.limiteCasa;
    const dias = C.diasNoMes(ym);
    const ymHoje = C.ym(hojeIso);
    const diaHoje = ym === ymHoje ? Number(hojeIso.slice(8)) : ym < ymHoje ? dias : 0;
    const pagasMes = S.lanc.filter(l => l.tipo === 'saida' && l.pote === 'casa' && l.status === 'pago' && doMes(l.data, ym));
    const daDri = pagasMes.filter(l => l.quem !== 'isaac');
    const diaADia = daDri.filter(l => C.cat(l.cat).diaADia);
    const gasto = C.soma(diaADia, l => l.valor);
    const pode = limite - gasto;
    const restantes = Math.max(1, dias - diaHoje + 1);
    const porDia = Math.max(0, pode) / (ym === ymHoje ? restantes : 1);
    const serie = [];
    let ac = 0;
    for (let d = 1; d <= diaHoje; d++) {
      const dia = `${ym}-${pad(d)}`;
      ac += C.soma(diaADia.filter(l => l.data === dia), l => l.valor);
      serie.push({ d, real: ac, ideal: (limite * d) / dias });
    }
    const idealHoje = (limite * diaHoje) / dias;
    const diff = Math.round(idealHoje - gasto); // + = abaixo do ritmo
    const entradas = S.lanc.filter(l => doMes(l.data, ym) && l.status === 'pago' && ((l.tipo === 'entrada' && l.pote === 'casa') || (l.tipo === 'transf' && l.para === 'casa')));
    const entrou = C.soma(entradas, l => l.valor);
    const porOrigem = {};
    for (const l of entradas) { const k = l.tipo === 'transf' ? 'salario' : l.cat; porOrigem[k] = (porOrigem[k] || 0) + l.valor; }
    const origens = Object.entries(porOrigem).map(([cat, valor]) => ({ cat, valor })).sort((a, b) => b.valor - a.valor);
    const saiu = C.soma(daDri, l => l.valor);
    const porCat = {};
    for (const l of daDri) { if (l.cat === 'guardar') continue; porCat[l.cat] = (porCat[l.cat] || 0) + l.valor; }
    const cats = Object.entries(porCat).map(([cat, valor]) => ({ cat, valor })).sort((a, b) => b.valor - a.valor);
    const doIsaac = C.soma(pagasMes.filter(l => l.quem === 'isaac'), l => l.valor);
    return { limite, dias, diaHoje, gasto, pode, restantes, porDia, serie, diff, entrou, origens, entradas, saiu, sobrou: entrou - saiu, cats, gastosTotal: C.soma(cats, c => c.valor), doIsaac, diaADia, daDri };
  };

  /* ─── contas: a pagar e a receber ───────────────────────── */
  C.contas = (S, hojeIso) => {
    const ymHoje = C.ym(hojeIso);
    const previstas = S.lanc.filter(l => l.tipo === 'saida' && l.status === 'previsto').map(l => ({ ...l, venc: l.venc || l.data }));
    const parcelas = [];
    for (const dv of S.dividas) {
      const r = C.divida(S, dv, hojeIso);
      if (r.restante <= 0 || r.pagaNoMes) continue;
      const dia = Math.min(dv.dia, C.diasNoMes(ymHoje));
      parcelas.push({ id: `parc-${dv.id}`, virtual: true, tipo: 'saida', pote: 'casa', cat: 'divida', dividaId: dv.id, valor: Math.min(dv.parcela, r.restante), venc: `${ymHoje}-${pad(dia)}`, desc: `Parcela: ${dv.credor}`, quem: 'dri' });
    }
    const pagar = [...previstas, ...parcelas].sort((a, b) => a.venc.localeCompare(b.venc));
    const atrasadas = pagar.filter(c => c.venc < hojeIso);
    const daqui7 = C.iso(new Date(C.data(hojeIso).getTime() + 7 * 864e5));
    const proximas = pagar.filter(c => c.venc >= hojeIso && c.venc <= daqui7);
    const receber = S.vendas.filter(v => !v.recebido).sort((a, b) => a.data.localeCompare(b.data));
    const daDri = c => c.quem !== 'isaac';
    return { pagar, atrasadas, proximas, receber,
      totalPagar: C.soma(pagar.filter(daDri), c => c.valor), totalAtrasado: C.soma(atrasadas.filter(daDri), c => c.valor),
      totalProximas: C.soma(proximas.filter(daDri), c => c.valor), totalReceber: C.soma(receber, v => C.venda(S, v).total) };
  };

  /* ─── dívidas ───────────────────────────────────────────── */
  C.divida = (S, dv, hojeIso) => {
    const ymHoje = C.ym(hojeIso);
    const pags = S.lanc.filter(l => l.dividaId === dv.id && l.status === 'pago');
    const pago = (dv.pagoAntes || 0) + C.soma(pags, l => l.valor);
    const restante = Math.max(0, dv.total - pago);
    const pagaNoMes = pags.some(l => doMes(l.data, ymHoje));
    const meses = dv.parcela > 0 ? Math.ceil(restante / dv.parcela) : null;
    const fim = restante <= 0 ? null : meses == null ? null : C.addMes(ymHoje, pagaNoMes ? meses : meses - 1);
    return { ...dv, pago, restante, pagaNoMes, meses, fim, pct: dv.total ? pago / dv.total : 1 };
  };
  C.dividas = (S, hojeIso) => {
    const lista = S.dividas.map(dv => C.divida(S, dv, hojeIso));
    const abertas = lista.filter(d => d.restante > 0).sort((a, b) => a.restante - b.restante);
    const quitadas = lista.filter(d => d.restante <= 0);
    const total = C.soma(lista, d => d.total), restante = C.soma(lista, d => d.restante);
    const porMes = C.soma(abertas, d => d.parcela);
    const fim = abertas.reduce((m, d) => (d.fim && (!m || d.fim > m) ? d.fim : m), null);
    return { abertas, quitadas, total, restante, pago: total - restante, porMes, fim, pct: total ? (total - restante) / total : 1 };
  };

  C.metas = S => S.metas.map(m => {
    const atual = (m.atualAntes || 0) + C.soma(S.lanc.filter(l => l.metaId === m.id && l.status === 'pago'), l => l.valor);
    return { ...m, atual, pct: m.alvo ? Math.min(1, atual / m.alvo) : 0 };
  });

  /* ─── o salário que a Alho e Afeto pode pagar ───────────── */
  C.salario = (S, hojeIso) => {
    const ym = C.ym(hojeIso);
    const n = C.negocio(S, ym, hojeIso);
    const caixa = C.caixa(S, 'negocio', hojeIso);
    const reserva = S.ajustes.reservaNegocio || 0;
    const dizimoPendente = S.ajustes.dizimo.base === 'salario' ? 0 : n.dizimo.falta;
    const livreLucro = n.lucro - n.salarios - dizimoPendente;
    const livreCaixa = caixa - reserva - dizimoPendente;
    const sug = Math.max(0, Math.floor(Math.min(livreLucro, livreCaixa) / 10) * 10);
    const trava = sug <= 0 ? (livreCaixa <= 0 ? 'caixa' : 'lucro') : livreCaixa < livreLucro ? 'caixa' : 'lucro';
    return { sug, caixa, reserva, livreLucro, livreCaixa, trava, jaPagou: n.salarios, dizimoPendente };
  };

  /* ─── as dicas, em frase ────────────────────────────────── */
  C.dicas = (S, hojeIso) => {
    const brl = v => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
    const ym = C.ym(hojeIso);
    const casa = C.casa(S, ym, hojeIso), neg = C.negocio(S, ym, hojeIso), ct = C.contas(S, hojeIso), dv = C.dividas(S, hojeIso);
    const mesNome = d => C.data(`${d}-01`).toLocaleDateString('pt-BR', { month: 'long' });
    const out = [];
    if (casa.pode <= 0) out.push({ tom: 'alerta', txt: `O dia a dia da casa já passou o limite de ${mesNome(ym)} em <b>${brl(-casa.pode)}</b>. Daqui até o fim do mês, só o essencial.` });
    else if (casa.diff >= 0) out.push({ tom: 'bom', txt: `A casa está <b>${brl(casa.diff)} abaixo do ritmo</b>. No caminho pra fechar ${mesNome(ym)} sem aperto.` });
    else out.push({ tom: 'alerta', txt: `A casa passou <b>${brl(-casa.diff)} do ritmo</b>. Pra fechar o mês no limite, segura em <b>${brl(casa.porDia)} por dia</b>.` });
    const p500 = C.custoPote(S, 'puro', 500), v500 = C.precoLista('puro', 500);
    const reais = v => 'R$ ' + v.toFixed(2).replace('.', ',');
    out.push({ tom: 'neutro', txt: `Cada pote de 500 g de alho puro custa <b>${reais(p500)}</b> pra fazer. Você vende a ${reais(v500).replace(',00', '')}: sobram <b>${reais(v500 - p500)}</b>.` });
    if (neg.entrega - neg.frete > 30) out.push({ tom: 'alerta', txt: `A entrega já custou <b>${brl(neg.entrega - neg.frete)} a mais</b> do que você cobrou dos clientes este mês.` });
    if (neg.potesProSalario) {
      const falta = neg.potesProSalario - neg.potes;
      out.push({ tom: falta <= 0 ? 'bom' : 'neutro', txt: falta <= 0
        ? `Já deu pro seu salário de ${brl(neg.metaSal)} este mês: precisava de ${neg.potesProSalario} potes e você vendeu <b>${neg.potes}</b>.`
        : `Pra se pagar ${brl(neg.metaSal)} este mês, faltam <b>${falta} potes</b>. Já foram ${neg.potes}.` });
    }
    if (neg.porSabor[0]) out.push({ tom: 'neutro', txt: `${C.sabor(neg.porSabor[0].sabor).nome} é o que mais sai: <b>${neg.porSabor[0].qtd} potes</b> este mês.` });
    if (ct.atrasadas.length) out.push({ tom: 'alerta', txt: `${ct.atrasadas.length === 1 ? 'Uma conta venceu' : ct.atrasadas.length + ' contas venceram'} e ainda não foi paga: <b>${brl(ct.totalAtrasado)}</b>.` });
    else if (ct.proximas.length) out.push({ tom: 'neutro', txt: `${ct.proximas[0].desc} vence ${C.quando(ct.proximas[0].venc, hojeIso)}: <b>${brl(ct.proximas[0].valor)}</b>.` });
    if (ct.receber.length) { const nomes = [...new Set(ct.receber.map(v => v.cliente))]; out.push({ tom: 'neutro', txt: `${nomes.slice(0, 2).join(' e ')}${nomes.length > 2 ? ` e mais ${nomes.length - 2}` : ''} ainda vão te pagar: <b>${brl(ct.totalReceber)}</b>.` }); }
    if (dv.fim) out.push({ tom: 'bom', txt: `No ritmo de hoje, a última dívida acaba em <b>${mesNome(dv.fim)} de ${dv.fim.slice(0, 4)}</b>.` });
    return out;
  };

  C.quando = (iso, hojeIso) => {
    const dif = Math.round((C.data(iso) - C.data(hojeIso)) / 864e5);
    if (dif === 0) return 'hoje';
    if (dif === 1) return 'amanhã';
    if (dif === -1) return 'ontem';
    if (dif < 0) return `há ${-dif} dias`;
    if (dif < 7) return `em ${dif} dias`;
    return 'dia ' + C.data(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'numeric' });
  };

  window.Calc = C;
})();
