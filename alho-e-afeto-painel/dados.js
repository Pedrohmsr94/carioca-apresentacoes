/* ═══════════════════════════════════════════════════════════
   Painel da Dri · dados de exemplo
   Tudo aqui é fictício, menos os sabores e os preços de venda (os do
   site, 19/11/2026) e o jeito de contar o custo: pelo saco de alho,
   como a Dri descreveu no áudio de 16/12/2026. Os valores do saco, do
   pote e do rótulo são de exemplo até ela mandar os dela.
   Os dados nascem a partir da data de hoje: o mês atual vai do dia 1
   até hoje, e o mês passado vem inteiro, pra dar comparação.
   ═══════════════════════════════════════════════════════════ */

window.MARCA = {
  negocio: 'Alho e Afeto',
  dona: 'Dri',
  quemDivide: 'Isaac', // quem divide as contas da casa (a confirmar)
};

window.SABORES = [
  { id: 'puro',   nome: 'Alho puro',        curto: 'Puro',          img: 'img/miolo-puro-240.jpg',           p250: 13, p500: 20, tempero: 0 },
  { id: 'frango', nome: 'Pra frango',       curto: 'Frango',        img: 'img/miolo-frango-240.jpg',         p250: 15, p500: 23, tempero: 1.2 },
  { id: 'ervas',  nome: 'Ervas finas',      curto: 'Ervas',         img: 'img/miolo-ervas-240.jpg',          p250: 15, p500: 23, tempero: 1.4 },
  { id: 'poro',   nome: 'Alho-poró',        curto: 'Alho-poró',     img: 'img/miolo-alho-poro-240.jpg',      p250: 15, p500: 23, tempero: 1.6 },
  { id: 'mar',    nome: 'Frutos do mar',    curto: 'Frutos do mar', img: 'img/miolo-frutos-do-mar-240.jpg',  p250: 15, p500: 23, tempero: 1.3 },
  { id: 'bacon',  nome: 'Bacon pro feijão', curto: 'Bacon',         img: 'img/miolo-bacon-feijao-240.jpg',   p250: 15, p500: 23, tempero: 2.2 },
];

/* Categorias. diaADia = conta no "quanto ainda pode gastar" da casa.
   fixa = conta que vence todo mês. insumo = reposição do que vai no pote:
   sai do caixa, mas não entra de novo no lucro (o custo de cada pote já
   desconta). */
window.CATEGORIAS = {
  negocio: [
    { id: 'alho',      nome: 'Alho',              ic: '🧄', insumo: true },
    { id: 'embalagem', nome: 'Potes e tampas',    ic: '🫙', insumo: true },
    { id: 'rotulo',    nome: 'Rótulos',           ic: '🏷️', insumo: true },
    { id: 'tempero',   nome: 'Temperos',          ic: '🌿', insumo: true },
    { id: 'grafica',   nome: 'Gráfica',           ic: '🖨️' },
    { id: 'uber',      nome: 'Uber e transporte', ic: '🚗' },
    { id: 'entrega',   nome: 'Entrega avulsa',    ic: '🛵' },
    { id: 'producao',  nome: 'Gás e luz da produção', ic: '🔥' },
    { id: 'divulga',   nome: 'Divulgação',        ic: '📣' },
    { id: 'outros-n',  nome: 'Outros do negócio', ic: '📦' },
  ],
  casa: [
    { id: 'mercado',    nome: 'Mercado',          ic: '🛒', diaADia: true },
    { id: 'fora',       nome: 'Comer fora',       ic: '🍽️', diaADia: true },
    { id: 'comprinhas', nome: 'Comprinhas',       ic: '🛍️', diaADia: true },
    { id: 'farmacia',   nome: 'Farmácia',         ic: '💊', diaADia: true },
    { id: 'transporte', nome: 'Transporte',       ic: '🚌', diaADia: true },
    { id: 'outros-c',   nome: 'Outros da casa',   ic: '🧺', diaADia: true },
    { id: 'luz',        nome: 'Luz',              ic: '💡', fixa: true },
    { id: 'agua',       nome: 'Água',             ic: '💧', fixa: true },
    { id: 'gas',        nome: 'Gás',              ic: '🔥', fixa: true },
    { id: 'celular',    nome: 'Celular',          ic: '📱', fixa: true },
    { id: 'internet',   nome: 'Internet',         ic: '📶', fixa: true },
    { id: 'divida',     nome: 'Dívidas',          ic: '📌' },
    { id: 'guardar',    nome: 'Guardar',          ic: '🐷' },
  ],
  ambos: [
    { id: 'dizimo',     nome: 'Dízimo e oferta',  ic: '🙏' },
  ],
  // de onde vem o dinheiro da casa
  entrada: [
    { id: 'salario',       nome: 'Salário da Alho e Afeto', ic: '💛', cor: 'var(--trigo-esc)' },
    { id: 'aposentadoria', nome: 'Aposentadoria',           ic: '🏦', cor: 'var(--s2)' },
    { id: 'marido',        nome: `Salário do ${window.MARCA.quemDivide}`, ic: '💼', cor: 'var(--s1)' },
    { id: 'ajuda',         nome: 'Ajuda de alguém',         ic: '🤝', cor: 'var(--s4)' },
    { id: 'outra',         nome: 'Outra entrada',           ic: '➕', cor: 'var(--s-outros)' },
  ],
};

window.CLIENTES_EXEMPLO = ['Cláudia', 'Rose', 'Patrícia', 'Simone', 'Vera', 'Lúcia', 'Márcia', 'Fernanda',
  'Juliana', 'Tia Neide', 'Sandra', 'Kátia', 'Eliane', 'Regina', 'Denise'];

/* ─── gerador ─────────────────────────────────────────────── */
window.gerarExemplo = function gerarExemplo(hoje) {
  let semente = 20261216;
  const rnd = () => { semente |= 0; semente = (semente + 0x6D2B79F5) | 0; let t = Math.imul(semente ^ (semente >>> 15), 1 | semente); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const escolhe = arr => arr[Math.floor(rnd() * arr.length)];
  const entre = (a, b) => Math.round(a + rnd() * (b - a));
  const pad = n => String(n).padStart(2, '0');
  const iso = (a, m, d) => `${a}-${pad(m + 1)}-${pad(d)}`;
  let seq = 0; const id = p => `${p}${++seq}`;

  const A = hoje.getFullYear(), M = hoje.getMonth(), D = hoje.getDate();
  const pm = M === 0 ? 11 : M - 1, pa = M === 0 ? A - 1 : A;
  const diasPm = new Date(pa, pm + 1, 0).getDate();
  const meses = [
    { a: pa, m: pm, ate: diasPm, passado: true },
    { a: A, m: M, ate: D, passado: false },
  ];

  const S = {
    versao: 5,
    criadoEm: iso(A, M, D),
    saldoInicial: { negocio: 180, casa: 90, desde: iso(pa, pm, 1) },
    custo: { sacoPreco: 70, sacoKg: 10, potesPorSaco: 16, pote500: 2.10, pote250: 1.50, rotulo: 0.45, outros: 0.20 },
    ajustes: {
      limiteCasa: 850,
      reservaNegocio: 150,
      metaSalario: 500,
      salarioFreq: 'semanal',
      dizimo: { pct: 10, base: 'lucro' },
    },
    vendas: [],
    lanc: [],
    dividas: [
      { id: 'd1', credor: 'Conta de luz atrasada', obs: 'Acordo em 6 vezes', total: 486, pagoAntes: 162, parcela: 81, dia: 10 },
      { id: 'd2', credor: 'Cartão de loja',        obs: 'Fatura de quando parou', total: 920, pagoAntes: 230, parcela: 115, dia: 5 },
      { id: 'd3', credor: 'Empréstimo de amiga',   obs: 'Sem juros', total: 600, pagoAntes: 100, parcela: 100, dia: 20 },
    ],
    metas: [
      { id: 'm1', nome: 'Reserva da casa',  ic: '🏡', alvo: 1000, atualAntes: 40 },
      { id: 'm2', nome: 'Saco de alho garantido', ic: '🧄', alvo: 300, atualAntes: 70 },
    ],
  };

  // pesos de venda: o puro de 500 g é o carro-chefe
  const cesta = [
    ['puro', 500, 34], ['puro', 250, 14], ['frango', 500, 9], ['ervas', 500, 7], ['bacon', 500, 9],
    ['mar', 500, 5], ['poro', 500, 5], ['frango', 250, 5], ['ervas', 250, 4], ['bacon', 250, 4], ['mar', 250, 2], ['poro', 250, 2],
  ];
  const totalPeso = cesta.reduce((s, c) => s + c[2], 0);
  const sorteiaItem = () => { let r = rnd() * totalPeso; for (const c of cesta) { r -= c[2]; if (r <= 0) return c; } return cesta[0]; };
  const precoDe = (sab, tam) => { const s = window.SABORES.find(x => x.id === sab); return tam === 500 ? s.p500 : s.p250; };

  for (const mes of meses) {
    const { a, m, ate, passado } = mes;
    const diasMes = new Date(a, m + 1, 0).getDate();

    // vendas
    for (let d = 1; d <= ate; d++) {
      const dow = new Date(a, m, d).getDay();
      const nVendas = dow === 0 ? (rnd() < 0.3 ? 1 : 0) : entre(dow === 5 || dow === 6 ? 1 : 0, dow === 5 || dow === 6 ? 4 : 3);
      for (let k = 0; k < nVendas; k++) {
        const itens = [];
        const nItens = rnd() < 0.62 ? 1 : rnd() < 0.8 ? 2 : 3;
        for (let i = 0; i < nItens; i++) {
          const [sab, tam] = sorteiaItem();
          const ja = itens.find(x => x.sabor === sab && x.tam === tam);
          if (ja) ja.qtd++; else itens.push({ sabor: sab, tam, qtd: 1, preco: precoDe(sab, tam) });
        }
        const r = rnd();
        const taxa = escolhe([10, 12, 12, 15]);
        const entrega = r < 0.4 ? { tipo: 'retirada', custo: 0, cobrado: 0 }
          : r < 0.9 ? { tipo: 'motoboy', custo: taxa, cobrado: rnd() < 0.75 ? taxa : 0 }
          : { tipo: 'uber', custo: entre(12, 20), cobrado: 0 };
        const recente = !passado && d > D - 9;
        const recebido = !(recente && rnd() < 0.22);
        S.vendas.push({ id: id('v'), data: iso(a, m, d), cliente: escolhe(window.CLIENTES_EXEMPLO), itens, entrega, recebido, recebidoEm: recebido ? iso(a, m, d) : null });
      }
    }

    // reposição do negócio
    const compras = [
      [2, 'alho', 70, 'Saco de alho de 10 kg · Ceasa'], [3, 'embalagem', 105, '50 potes com tampa'], [3, 'rotulo', passado ? 45 : 0, '100 rótulos'],
      [6, 'tempero', 38, 'Ervas, bacon e alho-poró'], [12, 'alho', 70, 'Saco de alho de 10 kg · Ceasa'],
      [22, 'alho', 70, 'Saco de alho de 10 kg · Ceasa'], [23, 'embalagem', 63, '30 potes com tampa'],
    ];
    for (const [d, cat, valor, desc] of compras) if (d <= ate && valor) S.lanc.push({ id: id('l'), tipo: 'saida', pote: 'negocio', cat, valor, data: iso(a, m, d), desc, status: 'pago' });
    if (8 <= ate) S.lanc.push({ id: id('l'), tipo: 'saida', pote: 'negocio', cat: 'divulga', valor: 25, data: iso(a, m, 8), desc: 'Impulsionar post', status: 'pago' });
    for (const d of [2, 12, 22]) if (d <= ate) S.lanc.push({ id: id('l'), tipo: 'saida', pote: 'negocio', cat: 'uber', valor: entre(18, 26), data: iso(a, m, d), desc: 'Uber pro Ceasa', status: 'pago' });
    if (passado) S.lanc.push({ id: id('l'), tipo: 'saida', pote: 'negocio', cat: 'grafica', valor: 60, data: iso(a, m, 9), desc: 'Cartõezinhos de agradecimento', status: 'pago' });
    S.lanc.push({ id: id('l'), tipo: 'saida', pote: 'negocio', cat: 'producao', valor: 40, data: iso(a, m, Math.min(25, diasMes)), venc: iso(a, m, Math.min(25, diasMes)), desc: 'Parte do gás e da luz da produção', status: passado ? 'pago' : 'previsto', recorrente: true });

    // salário da Dri: toda sexta, do negócio pra casa
    for (let d = 1; d <= ate; d++) if (new Date(a, m, d).getDay() === 5) S.lanc.push({ id: id('l'), tipo: 'transf', de: 'negocio', para: 'casa', cat: 'salario', valor: passado ? 110 : 100, data: iso(a, m, d), desc: 'Salário da semana', status: 'pago' });

    // dia a dia da casa
    const diario = [
      ['mercado', 0.16, 38, 165, ['Mercado', 'Hortifruti', 'Padaria e mercado', 'Açougue']],
      ['fora', 0.08, 32, 68, ['Almoço com as meninas', 'Lanche na rua', 'Pizza de sábado']],
      ['comprinhas', 0.08, 15, 70, ['Lojinha', 'Presente', 'Coisinha de casa', 'Shopee']],
      ['farmacia', 0.06, 18, 75, ['Farmácia']],
      ['transporte', 0.10, 9, 28, ['Uber', 'Ônibus', 'Van']],
      ['outros-c', 0.03, 10, 40, ['Outros']],
    ];
    for (let d = 1; d <= ate; d++) for (const [cat, p, lo, hi, descs] of diario) if (rnd() < p * (passado ? 1.25 : 0.85)) S.lanc.push({ id: id('l'), tipo: 'saida', pote: 'casa', cat, valor: entre(lo, hi), data: iso(a, m, d), desc: escolhe(descs), status: 'pago' });

    // contas fixas da casa
    const fixas = [['luz', 142, 10], ['celular', 55, 15], ['agua', 86, 20], ['gas', 125, 26], ['internet', 99, 12, 'isaac']];
    for (const [cat, valor, dia, quem] of fixas) {
      const venc = iso(a, m, Math.min(dia, diasMes));
      const pago = passado || dia < D - 1;
      S.lanc.push({ id: id('l'), tipo: 'saida', pote: 'casa', cat, valor: valor + (passado ? entre(-9, 9) : 0), data: venc, venc, desc: window.CATEGORIAS.casa.find(c => c.id === cat).nome, status: pago ? 'pago' : 'previsto', recorrente: true, quem: quem || 'dri' });
    }

    // as outras entradas da casa (exemplo): aposentadoria e o salário do marido
    if (ate >= 2) S.lanc.push({ id: id('l'), tipo: 'entrada', pote: 'casa', cat: 'aposentadoria', valor: 1100, data: iso(a, m, 2), desc: 'Aposentadoria', status: 'pago' });
    if (ate >= 6) S.lanc.push({ id: id('l'), tipo: 'entrada', pote: 'casa', cat: 'marido', valor: 500, data: iso(a, m, 6), desc: `${window.MARCA.quemDivide} pras contas da casa`, status: 'pago' });
    if (passado) S.lanc.push({ id: id('l'), tipo: 'entrada', pote: 'casa', cat: 'ajuda', valor: 80, data: iso(a, m, 19), desc: 'Presente da irmã', status: 'pago' });

    // dízimo: dado no primeiro domingo do mês
    let dom = 1; while (new Date(a, m, dom).getDay() !== 0) dom++;
    if (dom <= ate) S.lanc.push({ id: id('l'), tipo: 'saida', pote: 'casa', cat: 'dizimo', valor: passado ? 70 : 60, data: iso(a, m, dom), desc: 'Dízimo', status: 'pago' });

    // parcelas das dívidas já pagas
    for (const dv of S.dividas) if (passado || dv.dia < D) S.lanc.push({ id: id('l'), tipo: 'saida', pote: 'casa', cat: 'divida', dividaId: dv.id, valor: dv.parcela, data: iso(a, m, Math.min(dv.dia, diasMes)), desc: `Parcela: ${dv.credor}`, status: 'pago' });

    // guardar
    if (passado) S.lanc.push({ id: id('l'), tipo: 'saida', pote: 'casa', cat: 'guardar', metaId: 'm1', valor: 30, data: iso(a, m, 28), desc: 'Guardei', status: 'pago' });
  }
  return S;
};
