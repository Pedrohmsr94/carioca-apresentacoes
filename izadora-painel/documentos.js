/* Documentos · Izadora Tannus — protótipo.
   Pedido dela nos áudios de 18/12/2026: "coloco os dados no sistema e ele elabora
   a proposta, já com o meu logo"; o cliente deu ok, "já elabora o contrato, já pede
   eventual documentação"; e a nota fiscal ligada no emissor nacional do gov.br.
   Tudo simulado no navegador. No sistema de verdade:
   - proposta e contrato saem em PDF dos modelos dela e vão pra pasta da família
     no Google Drive dela;
   - a cliente recebe a proposta por link, lê no celular e toca em "Aceito";
   - os dados do contrato e os documentos chegam por um formulário que salva direto
     no Drive (o painel só guarda o status);
   - o contrato vai pra assinatura pelo gov.br (grátis) ou por assinatura eletrônica;
   - a nota sai pela API do Sistema Nacional NFS-e, assinada com o certificado
     digital A1 do escritório (ME do Simples Nacional: o Emissor Nacional é
     obrigatório desde 01/11/2026, Resolução CGSN 191/2026). */

(function () {
  'use strict';
  const A = () => window.PainelAPI;

  /* ---------- ícones (traço do Lucide, ISC) ---------- */
  const icones = {
    documentos: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8M16 13H8M16 17H8"/>',
    'doc-nota': '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
    'doc-baixar': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    'doc-assinar': '<path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 1 1 3 3L7.4 18.6a2 2 0 0 1-.9.5l-2.9.8.8-2.9a2 2 0 0 1 .5-.8Z"/>'
  };

  /* ---------- os modelos de cada serviço (exemplo; no sistema, nascem dos dela) ---------- */
  const CASAL = ['Pacto antenupcial', 'União estável', 'Acordo pós-nupcial', 'Divórcio consensual'];
  const DO = {
    'Pacto antenupcial': 'do pacto antenupcial', 'União estável': 'da união estável', 'Acordo pós-nupcial': 'do acordo pós-nupcial',
    'Testamento': 'do testamento', 'Divórcio consensual': 'do divórcio consensual', 'Inventário': 'do inventário',
    'Diagnóstico Família e Patrimônio': 'do Diagnóstico Família e Patrimônio', 'Consulta': 'da consulta'
  };
  const REF = {
    'Pacto antenupcial': 'ao pacto antenupcial', 'União estável': 'à união estável', 'Acordo pós-nupcial': 'ao acordo pós-nupcial',
    'Testamento': 'ao testamento', 'Divórcio consensual': 'ao divórcio consensual', 'Inventário': 'ao inventário',
    'Diagnóstico Família e Patrimônio': 'ao Diagnóstico Família e Patrimônio', 'Consulta': 'à consulta'
  };
  const PRECO = { 'Consulta': 500, 'Diagnóstico Família e Patrimônio': 500, 'Pacto antenupcial': 4500, 'União estável': 3600, 'Acordo pós-nupcial': 5500, 'Testamento': 3000, 'Divórcio consensual': 5000, 'Inventário': 12000 };
  const REGIME_INICIAL = { 'Pacto antenupcial': 'Ainda não casaram', 'União estável': 'União estável sem contrato' };
  const NO_DRIVE = ['Documentos', 'pelo link, direto no Drive'];
  const JUNTOS = ['Redação', 'e os ajustes, juntos'];
  const MODELO = {
    'Pacto antenupcial': {
      escopo: ['Conversa com vocês dois pra entender o que cada um traz e o que querem combinar', 'Orientação sobre o regime de bens que faz sentido pra vocês', 'Redação do pacto, com até duas rodadas de ajuste', 'Acompanhamento na assinatura da escritura, no cartório', 'Orientação pro registro depois do casamento'],
      fora: ['Emolumentos do cartório (escritura e registro)', 'Certidões'],
      prazo: 'cerca de 30 dias depois que os documentos chegarem',
      passos: [['Conversa', 'o que cada um traz'], NO_DRIVE, JUNTOS, ['Cartório', 'a assinatura, comigo']],
      docs: ['RG e CPF dos dois', 'Certidão de nascimento dos dois (ou de casamento, com a averbação do divórcio, se já foram casados)', 'Comprovante de endereço', 'Profissão e e-mail de cada um', 'Lista do que cada um já tem: imóvel, carro, empresa, investimento']
    },
    'União estável': {
      escopo: ['Conversa com vocês dois sobre a vida que já construíram e o que querem proteger', 'Orientação sobre o regime de bens (sem contrato, vale a comunhão parcial)', 'Redação da escritura de união estável, com as regras que vocês combinarem', 'Acompanhamento na assinatura, no cartório'],
      fora: ['Emolumentos do cartório', 'Certidões'],
      prazo: 'cerca de 20 dias depois que os documentos chegarem',
      passos: [['Conversa', 'a vida que já existe'], NO_DRIVE, JUNTOS, ['Cartório', 'a assinatura, comigo']],
      docs: ['RG e CPF dos dois', 'Certidão de nascimento dos dois (ou de casamento, com a averbação do divórcio)', 'Comprovante de endereço', 'Desde quando moram juntos', 'Lista do que vocês têm, com a data de compra']
    },
    'Acordo pós-nupcial': {
      escopo: ['Conversa com o casal pra entender o que mudou desde o casamento', 'Análise do regime de bens de hoje e do que dá pra ajustar', 'Redação do acordo, com até duas rodadas de ajuste', 'Se for mudar o regime, o pedido de autorização ao juiz'],
      fora: ['Custas do processo, se houver', 'Emolumentos e certidões'],
      prazo: 'depende do caminho, que a gente define na conversa',
      passos: [['Conversa', 'o que mudou'], NO_DRIVE, JUNTOS, ['Cartório ou fórum', 'conforme o caminho']],
      docs: ['RG e CPF dos dois', 'Certidão de casamento atualizada', 'Comprovante de endereço', 'Documentos dos bens: matrícula do imóvel, documento do carro, contrato social da empresa']
    },
    'Testamento': {
      escopo: ['Conversa pra entender a sua família e o que você quer garantir', 'Orientação sobre o que a lei deixa você decidir', 'Redação do testamento', 'Acompanhamento no cartório, no dia da assinatura'],
      fora: ['Emolumentos do cartório'],
      prazo: 'cerca de 20 dias depois que os documentos chegarem',
      passos: [['Conversa', 'a sua família'], NO_DRIVE, JUNTOS, ['Cartório', 'a assinatura, comigo']],
      docs: ['RG e CPF', 'Certidão de nascimento ou de casamento', 'Nome e dados de quem vai receber', 'Lista dos bens', 'Duas testemunhas que não sejam herdeiras']
    },
    'Divórcio consensual': {
      escopo: ['Conversa com os dois pra fechar o acordo: bens, guarda, convivência e pensão', 'Redação do acordo', 'Escritura no cartório ou pedido ao juiz, conforme o caso', 'Acompanhamento até a averbação'],
      fora: ['Emolumentos ou custas', 'Certidões'],
      prazo: 'depende do caminho: pelo cartório é mais rápido',
      passos: [['Conversa', 'o acordo dos dois'], NO_DRIVE, JUNTOS, ['Cartório ou fórum', 'conforme o caso']],
      docs: ['Certidão de casamento atualizada', 'RG e CPF dos dois', 'Certidão de nascimento dos filhos', 'Documentos dos bens', 'O que já combinaram sobre guarda e pensão']
    },
    'Inventário': {
      escopo: ['Levantamento dos bens e dos documentos', 'Cálculo e orientação sobre o ITCMD', 'Partilha entre os herdeiros', 'Escritura no cartório, quando todos estão de acordo, ou o processo judicial'],
      fora: ['ITCMD', 'Emolumentos ou custas', 'Certidões'],
      prazo: 'depende dos bens e do caminho, que a gente define na conversa',
      passos: [['Conversa', 'a família e os bens'], NO_DRIVE, ['ITCMD e partilha', 'as contas, explicadas'], ['Cartório ou fórum', 'conforme o acordo']],
      docs: ['Certidão de óbito', 'RG, CPF e certidão de casamento ou de nascimento de quem faleceu e dos herdeiros', 'Documentos dos bens: matrícula atualizada, documento do carro, extratos', 'Última declaração de imposto de renda', 'Certidões negativas de débito']
    },
    'Diagnóstico Família e Patrimônio': {
      escopo: ['Uma conversa sobre a sua família, o que vocês têm e o que preocupa', 'Um mapa do que está desprotegido hoje', 'O caminho recomendado, por escrito, com o próximo passo'],
      fora: ['A execução do que for recomendado, que vira proposta à parte'],
      prazo: 'o mapa chega por escrito depois da conversa',
      passos: [['Conversa', 'a família e os bens'], ['O mapa', 'o que está desprotegido'], ['O caminho', 'por escrito']],
      docs: ['O que tiver à mão: certidão de casamento, documentos dos bens']
    },
    'Consulta': {
      escopo: ['Uma conversa sobre a sua dúvida, com a orientação do caminho'],
      fora: ['Redação de documento ou acompanhamento, que vira proposta à parte'],
      prazo: '',
      passos: [['Conversa', 'a sua dúvida'], ['Orientação', 'o caminho, claro']],
      docs: []
    }
  };
  const modelo = s => Object.assign({}, MODELO[s] || MODELO.Consulta, (D().modelos || {})[s] || {});
  const precoDe = s => Number(((D().modelos || {})[s] || {}).preco) || PRECO[s] || 500;

  /* ---------- estado ---------- */
  const DATAS_P = ['criadaEm', 'enviadaEm', 'validade', 'aceitaEm', 'linkEnviadoEm', 'dadosEm', 'assinaturaEm', 'assinadoEm'];
  const DATAS_N = ['emitidaEm', 'canceladaEm'];
  function semear() {
    const a = A(), H = a.hoje(), d = n => a.addDias(H, n);
    const notas = [];
    [['p17', 18], ['p6', 19], ['p18', 20], ['p12', 21], ['p7', 22], ['p1', 23], ['p19', 24]].forEach(([pid, numero]) => {
      const p = a.S.parcelas.find(x => x.id === pid);
      if (p && p.pagoEm) notas.push({ id: 'n' + numero, numero, parcelaId: pid, valor: p.valor, emitidaEm: p.pagoEm, hora: '18:10', status: 'autorizada', tomador: tomadorDe(p) });
    });
    return {
      v: 1, semeadoEm: H, aba: 'propostas', seqProposta: 13, seqNota: 24, cfg: { aoBaixa: 'conferir' }, modelos: {},
      propostas: [
        { id: 'pr12', num: 12, contatoId: 'c6', para: 'Marina Couto', outro: 'Tiago Brandão', servico: 'União estável', valor: 3600, parcelas: 2, validadeDias: 10,
          partida: 'Vocês moram juntos e querem deixar tudo combinado antes de comprar o apartamento.', status: 'enviada', criadaEm: d(-5), enviadaEm: d(-5), validade: d(5) },
        { id: 'pr13', num: 13, contatoId: 'c7', para: 'Eduardo Fontes', outro: 'Renata Fontes', servico: 'Acordo pós-nupcial', valor: 5500, parcelas: 3, validadeDias: 10,
          partida: 'A empresa nasceu depois do casamento, e vocês querem deixar claro o que é de cada um.', status: 'enviada', criadaEm: d(-3), enviadaEm: d(-3), validade: d(7) },
        { id: 'pr11', num: 11, contatoId: 'c10', para: 'Fernanda Gil', outro: 'Lucas Arantes', servico: 'Pacto antenupcial', valor: 4500, parcelas: 3, validadeDias: 10,
          partida: 'Vocês vão casar e querem combinar tudo antes do sim.', status: 'assinado', criadaEm: d(-97), enviadaEm: d(-97), validade: d(-87), aceitaEm: d(-93),
          dadosOk: true, dadosEm: d(-92), docsRecebidos: [0, 1, 2, 3, 4], qualificacao: true, assinaturaEm: d(-91), assinadoEm: d(-90), clienteId: 'f7', casoId: 'k7' }
      ],
      notas
    };
  }
  function D() {
    const a = A(), S = a.S;
    if (!S.docs || S.docs.v !== 1) S.docs = semear();
    const d = S.docs, n = a.diffDias(a.hoje(), d.semeadoEm);
    if (n) { // o dia anda junto, como no resto do painel
      d.propostas.forEach(p => DATAS_P.forEach(f => { if (p[f]) p[f] = a.addDias(p[f], n); }));
      d.notas.forEach(x => DATAS_N.forEach(f => { if (x[f]) x[f] = a.addDias(x[f], n); }));
      d.semeadoEm = a.hoje();
    }
    return d;
  }
  const prop = id => D().propostas.find(p => p.id === id);
  const contatoDe = p => p && p.contatoId ? A().S.contatos.find(c => c.id === p.contatoId) : null;
  const propostaDe = c => D().propostas.filter(p => p.contatoId === c.id).sort((x, y) => y.num - x.num)[0];
  const notaDa = p => D().notas.find(n => n.parcelaId === p.id && n.status === 'autorizada');
  const parcela = id => A().S.parcelas.find(x => x.id === id);
  function tomadorDe(p) { const a = A(), k = a.caso(p.casoId), c = k && a.cliente(k.clienteId); return c ? a.nomeFamilia(c) : ''; }
  function clienteDaParcela(p) { const a = A(), k = a.caso(p.casoId); return k && a.cliente(k.clienteId); }
  const pagasSemNota = () => A().S.parcelas.filter(p => p.pagoEm && !notaDa(p)).sort((x, y) => x.pagoEm.localeCompare(y.pagoEm));

  /* ---------- texto ---------- */
  const pad = n => String(n).padStart(2, '0');
  const numero = p => `${String(p.num).padStart(3, '0')}/${(p.criadaEm || A().hoje()).slice(0, 4)}`;
  const dataExt = s => { const a = A(), d = a.parse(s); return `${d.getDate()} de ${a.MESES[d.getMonth()]} de ${d.getFullYear()}`; };
  const dataAno = s => { const d = A().parse(s); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
  const mesAno = s => { const a = A(), d = a.parse(s); return `${a.MESES[d.getMonth()]} de ${d.getFullYear()}`; };
  const agoraHM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const minusc = s => s.charAt(0).toLowerCase() + s.slice(1);
  const juntar = l => l.length < 2 ? (l[0] || '') : `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}`;
  const casal = p => CASAL.includes(p.servico) && !!(p.outro || '').trim();
  const nomes = p => casal(p) ? `${p.para} e ${p.outro}` : p.para;
  const wa = txt => `https://wa.me/?text=${encodeURIComponent(txt)}`;
  const escopoDe = p => (p.escopo && p.escopo.length ? p.escopo : modelo(p.servico).escopo);

  const UN = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  const DZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  const CN = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
  function ate999(n) {
    if (!n) return '';
    if (n === 100) return 'cem';
    const c = Math.floor(n / 100), r = n % 100, partes = [];
    if (c) partes.push(CN[c]);
    if (r) partes.push(r < 20 ? UN[r] : DZ[Math.floor(r / 10)] + (r % 10 ? ` e ${UN[r % 10]}` : ''));
    return partes.join(' e ');
  }
  function extenso(v) {
    const inteiro = Math.floor(v), cent = Math.round((v - inteiro) * 100), mil = Math.floor(inteiro / 1000), resto = inteiro % 1000;
    let t = mil ? (mil === 1 ? 'mil' : `${ate999(mil)} mil`) : '';
    if (resto) t += (t ? (resto < 100 || resto % 100 === 0 ? ' e ' : ' ') : '') + ate999(resto);
    t = `${t || 'zero'} ${inteiro === 1 ? 'real' : 'reais'}`;
    if (cent) t += ` e ${ate999(cent)} ${cent === 1 ? 'centavo' : 'centavos'}`;
    return t;
  }
  function formaPagamento(p) {
    const a = A(), n = Number(p.parcelas) || 1, v = Number(p.valor);
    if (n === 1) return 'à vista, por Pix, na assinatura do contrato';
    const base = Math.floor(v / n * 100) / 100, ult = Math.round((v - base * (n - 1)) * 100) / 100;
    const qual = base === ult ? `${n} parcelas de ${a.brl(base)}` : `${n} parcelas (${n - 1} de ${a.brl(base)} e a última de ${a.brl(ult)})`;
    return `em ${qual}, por Pix: a primeira na assinatura do contrato e ${n === 2 ? 'a segunda no mês seguinte' : 'as outras uma por mês'}`;
  }
  const msgProposta = p => `Oi, ${A().primeiro(p.para)}! Aqui é a Izadora. Como combinamos, segue a proposta ${DO[p.servico] || 'do serviço'}: [link da proposta]\n\nEla vale até ${A().dataCurta(p.validade || A().addDias(A().hoje(), p.validadeDias || 10))}. Qualquer dúvida, me chama aqui.`;
  const msgLembrete = p => `Oi, ${A().primeiro(p.para)}! Passando pra saber se ficou alguma dúvida sobre a proposta ${DO[p.servico] || 'do serviço'}. Ela vale até ${A().dataCurta(p.validade)}.`;
  function msgDocs(p) {
    const docs = modelo(p.servico).docs;
    return `Oi, ${A().primeiro(p.para)}! Que bom que vamos seguir. Pra eu preparar o contrato, preencha seus dados e mande os documentos por este link: [link]\n\nVai tudo direto pra uma pasta só ${casal(p) ? 'de vocês' : 'sua'}, no meu Google Drive.${docs.length ? `\n\nOs documentos são:\n${docs.map(x => `• ${x}`).join('\n')}` : ''}`;
  }
  function msgNota(n, p) {
    const a = A(), k = p && a.caso(p.casoId), c = p && clienteDaParcela(p);
    return `Oi, ${a.primeiro(c ? c.nome : n.tomador || '')}! Segue a nota fiscal do pagamento de ${a.brl(n.valor)}${k ? ` (${k.servico.toLowerCase()}, parcela ${p.n} de ${p.de})` : ''}: [link da nota]\n\nObrigada!`;
  }

  /* ---------- os papéis ---------- */
  const li = s => `<li>${A().esc(s)}</li>`;
  const topo = (tipo, num, data) => `<header class="doc-topo"><div class="doc-marca"><img src="assets/logo.png" alt="" width="52" height="42"><div><b>Izadora Tannus</b><small>Advocacia de família</small></div></div><div class="doc-meta"><b>${tipo}</b>${num}<br>${dataAno(data)}</div></header>`;
  const rodape = () => `<footer class="doc-rodape"><span>Izadora Tannus · Advocacia de família · OAB/SP 308.083</span><span>izatannus.com.br</span><span class="doc-rodape__demo">protótipo · dados fictícios</span></footer>`;

  function htmlProposta(p) {
    const a = A(), m = modelo(p.servico), validade = p.validade || a.addDias(a.hoje(), Number(p.validadeDias) || 10);
    return `<article class="doc-papel" data-doc="proposta">
      ${topo('Proposta de honorários', numero(p), p.criadaEm || a.hoje())}
      <h1 class="doc-titulo">${a.esc(p.servico)}</h1>
      <p class="doc-para">Para ${a.esc(nomes(p))}</p>
      ${p.partida ? `<section class="doc-secao"><h3>O ponto de partida</h3><p class="doc-partida">${a.esc(p.partida)}</p></section>` : ''}
      <section class="doc-secao"><h3>O que eu faço</h3><ul class="doc-lista">${escopoDe(p).map(li).join('')}</ul></section>
      ${m.fora.length ? `<section class="doc-secao"><h3>O que não está incluído</h3><ul class="doc-lista doc-lista--fora">${m.fora.map(li).join('')}</ul></section>` : ''}
      <section class="doc-secao"><h3>Como funciona</h3><ol class="doc-passos" style="--n:${m.passos.length}">${m.passos.map(([t, s]) => `<li><b>${a.esc(t)}</b>${a.esc(s)}</li>`).join('')}</ol></section>
      <section class="doc-secao"><h3>Investimento</h3><div class="doc-valor"><b class="num">${a.brl(p.valor)}</b><span>${a.esc(formaPagamento(p))}.</span></div></section>
      ${m.prazo ? `<section class="doc-secao"><h3>Prazo</h3><p>${a.esc(a.cap(m.prazo))}.</p></section>` : ''}
      <section class="doc-secao"><h3>Validade</h3><p>Esta proposta vale até ${dataExt(validade)}.</p></section>
      <p class="doc-fecho">Izadora Tannus<small>OAB/SP 308.083</small></p>
      ${rodape()}
    </article>`;
  }
  function htmlContrato(p) {
    const a = A(), m = modelo(p.servico), esc = a.esc;
    const quem = nome => p.qualificacao ? `${esc(nome)}, CPF •••.•••.•••-••, residente em Presidente Prudente/SP` : `${esc(nome)}, <span class="doc-campo">CPF e endereço chegam pelo link</span>`;
    const desp = m.fora.length ? juntar(m.fora.map((x, i) => i ? minusc(x) : x)) : 'Emolumentos, custas e certidões';
    const clausulas = [
      ['Objeto', `A contratada presta à contratante os serviços advocatícios referentes ${esc(REF[p.servico] || 'ao que foi contratado')}, descritos na proposta ${numero(p)}${p.aceitaEm ? `, aceita em ${dataAno(p.aceitaEm)}` : ''}, que faz parte deste contrato.`],
      ['Honorários', `Pelos serviços, a contratante paga ${a.brl(p.valor)} (${extenso(Number(p.valor))}), ${esc(formaPagamento(p))}.`],
      ['Despesas', `${esc(desp)} ficam por conta da contratante e não fazem parte dos honorários.`],
      ['O que cada parte faz', 'A contratante entrega os documentos pedidos e informa com verdade os dados da família e dos bens. A contratada guarda sigilo, informa o andamento e cumpre o que está na proposta.'],
      ['Desistência', 'Se a contratante desistir, paga os honorários proporcionais ao trabalho já feito.'],
      ['Dados pessoais', 'Os dados e os documentos servem só a este serviço e ficam guardados na pasta da família, no Google Drive da contratada, conforme a Lei Geral de Proteção de Dados.'],
      ['Foro', 'Fica eleito o foro de Presidente Prudente/SP.']
    ];
    return `<article class="doc-papel doc-papel--contrato" data-doc="contrato">
      ${topo('Contrato', numero(p), p.aceitaEm || a.hoje())}
      <h1 class="doc-titulo doc-titulo--contrato">Contrato de prestação de serviços advocatícios</h1>
      <p class="doc-clausula"><b>Contratante:</b> ${quem(p.para)}${casal(p) ? `; e ${quem(p.outro)}` : ''}.</p>
      <p class="doc-clausula"><b>Contratada:</b> Izadora Tannus Sociedade Individual de Advocacia, com sede em Presidente Prudente/SP, representada por Izadora Tannus, advogada, OAB/SP 308.083.</p>
      ${clausulas.map(([t, x], i) => `<p class="doc-clausula"><b>${i + 1}. ${t}.</b> ${x}</p>`).join('')}
      <p class="doc-clausula doc-local">Presidente Prudente, ${dataExt(p.assinadoEm || a.hoje())}.</p>
      <div class="doc-assina">${[p.para].concat(casal(p) ? [p.outro] : []).map(n => `<div>${esc(n)}<small>contratante</small></div>`).join('')}<div>Izadora Tannus<small>OAB/SP 308.083 · contratada</small></div></div>
      ${p.status === 'assinado' ? `<p class="doc-assinado">Assinado eletronicamente pelo gov.br em ${dataAno(p.assinadoEm)}.</p>` : ''}
      ${rodape()}
    </article>`;
  }
  function htmlNota(p, n) {
    const a = A(), k = p && a.caso(p.casoId), c = p && clienteDaParcela(p);
    const tomador = c ? c.nome : (n && n.tomador) || '';
    const cancelada = n && n.status === 'cancelada';
    const data = n ? n.emitidaEm : a.hoje();
    const chave = n ? ('35414062200000000000000' + String(n.numero).padStart(13, '0') + n.emitidaEm.slice(2, 4) + n.emitidaEm.slice(5, 7) + String(n.numero * 7919 % 1e9).padStart(9, '0') + '0').replace(/(\d{4})(?=\d)/g, '$1 ') : '';
    return `<div class="doc-nfse ${n ? (cancelada ? 'cancelada' : 'autorizada') : ''}">
      <div class="doc-nfse__cab"><b>${n ? `NFS-e nº ${n.numero}` : 'NFS-e pronta pra emitir'}</b><span>${n ? (cancelada ? `cancelada em ${a.dataCurta(n.canceladaEm)}` : `autorizada em ${a.dataCurta(n.emitidaEm)}${n.hora ? ` às ${n.hora}` : ''}`) : 'Emissor Nacional · Sistema Nacional NFS-e'}</span></div>
      <dl>
        <dt>Prestadora</dt><dd>Izadora Tannus Sociedade Individual de Advocacia<small>Presidente Prudente/SP · Simples Nacional (ME)</small></dd>
        <dt>Tomador</dt><dd>${a.esc(tomador)}<small>CPF •••.•••.•••-•• · da ficha da família</small></dd>
        <dt>Serviço</dt><dd>17.14.01 · Advocacia<small>Honorários advocatícios${k ? `: ${a.esc(k.servico.toLowerCase())}, parcela ${p.n} de ${p.de}` : ''}.</small></dd>
        <dt>Competência</dt><dd>${mesAno(p ? p.pagoEm || data : data)}</dd>
        <dt>ISS</dt><dd>No DAS, pelo Simples Nacional</dd>
        ${n ? `<dt>Chave de acesso</dt><dd class="num doc-chave">${chave}</dd>` : ''}
      </dl>
      <div class="doc-nfse__total"><span>Valor do serviço</span><b class="num">${a.brl(n ? n.valor : p.valor)}</b></div>
    </div>`;
  }

  /* ---------- imprimir (vira PDF no "Salvar como PDF" do navegador) ---------- */
  function imprimir(html, titulo) {
    const w = window.open('', '_blank');
    if (!w) { A().aviso('O navegador bloqueou a janela do PDF. Libere os pop-ups deste endereço e tente de novo.'); return; }
    const base = location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '');
    w.document.open();
    w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${A().esc(titulo)}</title><base href="${base}">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..600&family=Figtree:ital,wght@0,400;0,500;0,600;1,400&family=EB+Garamond:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="painel.css"><link rel="stylesheet" href="documentos.css"><style>@media print { html { font-size: 14.5px; } }</style></head>
<body class="doc-impressao">${html}<script>window.addEventListener('load', function () { (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { setTimeout(function () { window.print(); }, 250); }); });<\/script></body></html>`);
    w.document.close();
  }
  function htmlDoc(p, tipo) { return tipo === 'contrato' ? (p.htmlContrato || htmlContrato(p)) : (p.htmlProposta || htmlProposta(p)); }

  /* ---------- status ---------- */
  function status(p) {
    const a = A(), H = a.hoje();
    switch (p.status) {
      case 'rascunho': return ['rascunho, ainda não mandada', ''];
      case 'enviada': return p.validade < H ? [`venceu ${a.relativo(p.validade)}`, 'alerta'] : [`mandada ${a.relativo(p.enviadaEm)}, vale até ${a.dataCurta(p.validade)}`, ''];
      case 'aceita': return [p.dadosOk ? 'aceita, contrato pronto pra assinar' : 'aceita, esperando os dados e documentos', 'ok'];
      case 'assinatura': return ['contrato esperando a assinatura', 'ok'];
      case 'assinado': return [`contrato assinado ${a.relativo(p.assinadoEm)}`, 'ok'];
      default: return ['não fechou', ''];
    }
  }

  /* ---------- proposta: montar, ver, mandar ---------- */
  function opcoes(lista, sel) { return lista.map(v => `<option ${v === sel ? 'selected' : ''}>${A().esc(v)}</option>`).join(''); }
  function abrirForm(contato, p) {
    const a = A(), d = D(), editando = !!p;
    const abertos = a.S.contatos.filter(c => !['fechou', 'perdido'].includes(a.etapaDe(c)));
    const base = p || (contato ? { para: contato.nome, outro: '', servico: contato.servico || 'Pacto antenupcial', valor: contato.valor || precoDe(contato.servico), parcelas: 3, validadeDias: 10, partida: contato.assunto || '' }
      : { para: '', outro: '', servico: 'Pacto antenupcial', valor: precoDe('Pacto antenupcial'), parcelas: 3, validadeDias: 10, partida: '' });
    a.abrirFolha(editando ? `Proposta ${numero(p)}` : 'Nova proposta', `<form class="form" id="f-prop" autocomplete="off">
      ${!contato && !editando ? `<label class="campo"><span>Para quem</span><select name="contatoId" id="prop-quem"><option value="">Alguém que ainda não está no funil</option>${abertos.map(c => `<option value="${c.id}">${a.esc(c.nome)} · ${a.esc(c.servico || c.assunto || '')}</option>`).join('')}</select><small>Quem não está no funil entra lá como contato novo, em "Em conversa".</small></label>` : ''}
      <div class="grade-campos">
        <label class="campo"><span>Nome</span><input name="para" value="${a.esc(base.para)}" required></label>
        <label class="campo" id="campo-outro"><span>Com quem</span><input name="outro" value="${a.esc(base.outro || '')}" placeholder="O noivo, a noiva, o companheiro…"></label>
        <label class="campo"><span>Serviço</span><select name="servico" id="prop-serv">${opcoes(Object.keys(a.SERV), base.servico)}</select></label>
        <label class="campo"><span>Honorários (R$)</span><input type="number" name="valor" id="prop-valor" min="0" step="10" value="${Number(base.valor) || ''}" required></label>
        <label class="campo"><span>Pagamento</span><select name="parcelas">${[1, 2, 3, 4, 5, 6].map(n => `<option value="${n}" ${n === Number(base.parcelas) ? 'selected' : ''}>${n === 1 ? 'À vista' : `Em ${n} parcelas`}</option>`).join('')}</select></label>
        <label class="campo"><span>A proposta vale por</span><select name="validadeDias">${[7, 10, 15].map(n => `<option value="${n}" ${n === Number(base.validadeDias) ? 'selected' : ''}>${n} dias</option>`).join('')}</select></label>
        <label class="campo largo"><span>O ponto de partida</span><textarea name="partida" rows="2" placeholder="O que a pessoa contou, escrito pra ela ler">${a.esc(base.partida || '')}</textarea><small>Sai no começo da proposta. Escreva falando com a pessoa: "Vocês vão casar em maio e…"</small></label>
        <label class="campo largo"><span>O que você faz neste caso</span><textarea name="escopo" id="prop-escopo" rows="5">${a.esc(escopoDe(base).join('\n'))}</textarea><small>Um item por linha. Vem do modelo do serviço; mexer aqui muda só esta proposta.</small></label>
      </div>
      <p class="nota-form">O que não está incluído, o prazo e o jeito de pagar saem do modelo de cada serviço, em Documentos › Modelos. <b>No sistema de verdade</b>, a proposta também confere o piso da tabela de honorários da OAB/SP que você cadastrar, pra nenhum valor sair abaixo dele.</p>
      <div class="form__acoes"><div><button type="button" class="btn" data-acao="fechar-folha">Cancelar</button><button class="btn btn--principal" type="submit">${editando ? 'Atualizar a proposta' : 'Montar a proposta'}</button></div></div></form>`, corpo => {
      const f = a.$('#f-prop', corpo), serv = a.$('#prop-serv', corpo), outro = a.$('#campo-outro', corpo), esc = a.$('#prop-escopo', corpo), val = a.$('#prop-valor', corpo);
      let servAntes = serv.value;
      const ajustar = () => { outro.hidden = !CASAL.includes(serv.value); };
      esc.addEventListener('input', () => { esc.dataset.mexeu = '1'; });
      serv.addEventListener('change', () => {
        if (!esc.dataset.mexeu) esc.value = modelo(serv.value).escopo.join('\n');
        if (Number(val.value) === precoDe(servAntes) || !val.value) val.value = precoDe(serv.value);
        servAntes = serv.value; ajustar();
      });
      ajustar();
      const quem = a.$('#prop-quem', corpo);
      if (quem) quem.addEventListener('change', () => {
        const c = a.S.contatos.find(x => x.id === quem.value); if (!c) return;
        f.para.value = c.nome; f.partida.value = c.assunto || '';
        if (c.servico) { serv.value = c.servico; if (!esc.dataset.mexeu) esc.value = modelo(c.servico).escopo.join('\n'); servAntes = serv.value; }
        val.value = c.valor || precoDe(serv.value); ajustar();
      });
      f.addEventListener('submit', e => {
        e.preventDefault();
        const x = Object.fromEntries(new FormData(f).entries()), H = a.hoje(), snap = a.foto();
        const linhas = (x.escopo || '').split('\n').map(s => s.trim()).filter(Boolean);
        let alvo = p, c = contato || (x.contatoId && a.S.contatos.find(y => y.id === x.contatoId));
        if (!alvo) {
          if (!c) {
            c = { id: a.novoId('c'), nome: x.para.trim(), canal: 'Outro', servico: x.servico, valor: Number(x.valor), assunto: x.partida, desde: H, etapa: 'conversa', etapaDesde: H, respondido: true, proxTexto: 'Mandar a proposta', proxData: H };
            a.S.contatos.push(c);
          }
          alvo = { id: a.novoId('pr'), num: ++d.seqProposta, contatoId: c.id, status: 'rascunho', criadaEm: H };
          d.propostas.push(alvo);
        } else { delete alvo.htmlProposta; delete alvo.htmlContrato; }
        Object.assign(alvo, { para: x.para.trim(), outro: CASAL.includes(x.servico) ? (x.outro || '').trim() : '', servico: x.servico, valor: Number(x.valor), parcelas: Number(x.parcelas), validadeDias: Number(x.validadeDias), partida: (x.partida || '').trim(), escopo: linhas });
        if (alvo.status === 'enviada') alvo.validade = a.addDias(alvo.enviadaEm, alvo.validadeDias);
        if (c && !['fechou', 'perdido'].includes(a.etapaDe(c))) { c.servico = alvo.servico; c.valor = alvo.valor; }
        a.salvar(); a.render(); verDoc(alvo);
        a.aviso(p ? 'Proposta atualizada.' : `Proposta ${numero(alvo)} montada. Confira e mande.`, a.voltar(snap));
      });
    });
  }

  function barra(p, tipo) {
    const a = A(), [st, cls] = status(p), ic = a.ic;
    const pdf = `<button type="button" class="btn btn--peq" data-acao="doc-pdf" data-id="${p.id}" data-tipo="${tipo}">${ic('doc-baixar')}PDF</button>`;
    const texto = `<button type="button" class="btn btn--peq" data-acao="doc-texto" data-id="${p.id}">${ic('seguir')}Mexer no texto</button>`;
    const editado = (tipo === 'contrato' ? p.htmlContrato : p.htmlProposta) ? `<button type="button" class="btn btn--peq btn--texto" data-acao="doc-texto-reset" data-id="${p.id}" data-tipo="${tipo}">Voltar ao texto do modelo</button>` : '';
    let acoes = '';
    if (tipo === 'contrato') {
      acoes = p.status === 'assinado'
        ? `${pdf}${p.clienteId ? `<button type="button" class="btn btn--peq btn--principal" data-acao="abrir-ficha" data-id="${p.clienteId}">Abrir a ficha</button>` : ''}`
        : `${editado}${texto}${pdf}<button type="button" class="btn btn--peq btn--principal" data-acao="doc-fechamento" data-id="${p.id}">Voltar ao fechamento</button>`;
    } else if (p.status === 'rascunho') {
      acoes = `${editado}<button type="button" class="btn btn--peq" data-acao="doc-editar" data-id="${p.id}">Mudar os dados</button>${texto}${pdf}<a class="btn btn--peq btn--principal" href="${wa(msgProposta(p))}" target="_blank" rel="noopener" data-acao="doc-mandar" data-id="${p.id}">${ic('whats')}Mandar no WhatsApp</a>`;
    } else if (p.status === 'enviada') {
      acoes = `<button type="button" class="btn btn--peq btn--texto" data-acao="doc-recusou" data-id="${p.id}">Não fechou</button>${pdf}<a class="btn btn--peq" href="${wa(msgLembrete(p))}" target="_blank" rel="noopener">${ic('whats')}Lembrar</a><button type="button" class="btn btn--peq btn--principal" data-acao="doc-aceitou" data-id="${p.id}">${ic('check')}A cliente aceitou</button>`;
    } else if (p.status === 'aceita' || p.status === 'assinatura') {
      acoes = `${pdf}<button type="button" class="btn btn--peq btn--principal" data-acao="doc-fechamento" data-id="${p.id}">Continuar o fechamento</button>`;
    } else if (p.status === 'assinado') {
      acoes = `${pdf}<button type="button" class="btn btn--peq btn--principal" data-acao="doc-contrato" data-id="${p.id}">Ver o contrato</button>`;
    } else acoes = pdf;
    return `<span class="selo ${cls === 'alerta' ? 'selo--alerta' : cls === 'ok' ? 'selo--ok' : ''}">${a.esc(tipo === 'contrato' ? (p.status === 'assinado' ? 'contrato assinado' : 'contrato · falta assinar') : st)}</span><div class="doc-barra__acoes">${acoes}</div>`;
  }
  function verDoc(p, tipo = 'proposta') {
    const a = A();
    const nota = tipo === 'contrato'
      ? '<b>No sistema de verdade</b>, o contrato sai do seu modelo de hoje, com as suas cláusulas. Pelo gov.br a assinatura é de graça, mas a pessoa assina no site do gov.br e devolve o PDF; com assinatura eletrônica paga, o envio e o aviso de "assinou" são automáticos. O PDF assinado cai na pasta da família no Drive.'
      : '<b>No sistema de verdade</b>, a proposta vai como link: a pessoa lê no celular, baixa o PDF e toca em "Aceito". O aceite chega aqui sozinho, com dia e hora, e o fechamento começa.';
    a.abrirFolha(`${tipo === 'contrato' ? 'Contrato' : 'Proposta'} · ${nomes(p)}`, `<div class="doc-barra">${barra(p, tipo)}</div><div class="doc-mesa">${htmlDoc(p, tipo)}</div><p class="nota-form doc-nota-pe">${nota}</p>`, null, { larga: true });
  }
  function marcarEnviada(p) {
    const a = A(), snap = a.foto(), H = a.hoje(), c = contatoDe(p);
    Object.assign(p, { status: 'enviada', enviadaEm: H, validade: a.addDias(H, Number(p.validadeDias) || 10) });
    if (c && !['fechou', 'perdido'].includes(a.etapaDe(c))) Object.assign(c, { etapa: 'proposta', etapaDesde: H, respondido: true, proxTexto: 'Retornar sobre a proposta', proxData: a.addDias(H, 3), valor: p.valor, servico: p.servico });
    a.marcarGuia('doc-proposta'); a.salvar(); a.render(); verDoc(p);
    a.aviso(`Proposta mandada. ${a.primeiro(p.para)} foi pra "Proposta enviada" no funil, com retorno marcado pra daqui a 3 dias.`, a.voltar(snap));
  }
  function aceitou(p) {
    const a = A(), snap = a.foto(), H = a.hoje(), c = contatoDe(p);
    Object.assign(p, { status: 'aceita', aceitaEm: H, dadosOk: false, docsRecebidos: [] });
    if (c) Object.assign(c, { proxTexto: 'Conferir os dados e documentos', proxData: a.addDias(H, 2) });
    a.salvar(); a.render(); abrirFechamento(p);
    a.aviso(`${a.primeiro(p.para)} aceitou. Agora vão os dados e os documentos.`, a.voltar(snap));
  }
  function recusou(p) {
    const a = A(), c = contatoDe(p), H = a.hoje();
    p.status = 'recusada';
    if (c && !['fechou'].includes(a.etapaDe(c))) Object.assign(c, { etapa: 'perdido', etapaDesde: H });
    a.salvar(); a.render();
    if (c) { a.abrirLead(c); a.aviso('Anote por que não fechou: é o que mais ensina.'); } else a.fecharFolha();
  }

  /* ---------- fechamento: aceite → dados e documentos → contrato → assinatura ---------- */
  function abrirFechamento(p) {
    const a = A(), ic = a.ic, m = modelo(p.servico), docs = m.docs, rec = p.docsRecebidos || [], quem = a.primeiro(p.para), dois = casal(p);
    const passo = (estado, n, titulo, corpo) => `<li class="doc-etapa doc-etapa--${estado}"><span class="doc-etapa__marca">${estado === 'feito' ? ic('check') : n}</span><div class="doc-etapa__corpo"><h4>${titulo}</h4>${corpo}</div></li>`;
    const e1 = passo('feito', 1, 'Proposta aceita', `<p>${a.cap(a.relativo(p.aceitaEm))}, pelo link · proposta ${numero(p)} · <span class="num">${a.brl(p.valor)}</span></p>`);
    const e2 = !p.dadosOk
      ? passo('agora', 2, 'Dados e documentos', `<p>${a.esc(quem)} recebe um link pra preencher os dados do contrato e mandar os documentos. Tudo cai direto numa pasta só da família, no seu Google Drive.</p>
          <div class="doc-msg">${a.esc(msgDocs(p))}</div>
          <div class="item__acoes"><a class="btn btn--peq btn--escuro" href="${wa(msgDocs(p))}" target="_blank" rel="noopener" data-acao="doc-link" data-id="${p.id}">${ic('whats')}Mandar o link</a><button type="button" class="btn btn--peq btn--texto" data-acao="doc-sim-dados" data-id="${p.id}">Simular: ${a.esc(quem)} preencheu</button></div>
          ${p.linkEnviadoEm ? `<p class="doc-mini">Link mandado ${a.relativo(p.linkEnviadoEm)}. Quando chegar, aparece aqui e em Hoje.</p>` : ''}`)
      : passo('feito', 2, 'Dados e documentos', `<p>Os dados chegaram ${a.relativo(p.dadosEm)}${docs.length ? `. <span data-doc-conta="${p.id}">${rec.length}</span> de ${docs.length} documentos na pasta da família` : ''}.</p>
          ${docs.length ? `<ul class="doc-check">${docs.map((t, i) => `<li><label><input type="checkbox" data-sem-foco="1" data-doc-check="${p.id}" data-i="${i}" ${rec.includes(i) ? 'checked' : ''}><span>${a.esc(t)}</span></label></li>`).join('')}</ul>` : ''}
          <div class="item__acoes"><button type="button" class="btn btn--peq btn--texto" data-acao="drive">${ic('pasta')}Pasta da família no Drive</button></div>`);
    const e3 = p.dadosOk
      ? passo('feito', 3, 'Contrato', `<p>Montado com a proposta e os dados que ${a.esc(quem)} preencheu.</p><div class="item__acoes"><button type="button" class="btn btn--peq" data-acao="doc-contrato" data-id="${p.id}">Ver o contrato</button></div>`)
      : passo('pendente', 3, 'Contrato', `<p>Sai sozinho quando os dados chegarem. <button type="button" class="doc-link-texto" data-acao="doc-contrato" data-id="${p.id}">Ver como vai ficar</button></p>`);
    let e4;
    if (p.status === 'assinatura') e4 = passo('agora', 4, 'Assinatura', `<p>Mandado ${a.relativo(p.assinaturaEm)}, com o passo a passo do gov.br. ${dois ? 'Os dois assinam' : `${a.esc(quem)} assina`} no site do gov.br pelo celular e ${dois ? 'devolvem' : 'devolve'} o PDF pelo mesmo link; o painel avisa quando chegar. Você assina por último.</p><div class="item__acoes"><button type="button" class="btn btn--peq btn--texto" data-acao="doc-sim-assinou" data-id="${p.id}">Simular: ${dois ? 'assinaram' : 'assinou'}</button></div>`);
    else if (p.status === 'assinado') e4 = passo('feito', 4, 'Assinatura', `<p>Contrato assinado ${a.relativo(p.assinadoEm)}.</p>`);
    else e4 = passo(p.dadosOk ? 'agora' : 'pendente', 4, 'Assinatura', p.dadosOk
      ? `<p>Pelo gov.br, de graça: ${dois ? 'os dois recebem' : `${a.esc(quem)} recebe`} o PDF, ${dois ? 'assinam' : 'assina'} no site do gov.br com a própria conta e ${dois ? 'devolvem' : 'devolve'} pelo mesmo link. Se quiser que vá e volte sozinho, dá pra usar assinatura eletrônica paga.</p><div class="item__acoes"><button type="button" class="btn btn--peq btn--escuro" data-acao="doc-assinar" data-id="${p.id}">${ic('doc-assinar')}Mandar pra assinar</button></div>`
      : '<p>Depois do contrato.</p>');
    const e5 = p.status === 'assinado'
      ? passo('feito', 5, 'Tudo no lugar', `<p>A família entrou em Clientes, o caso em Casos (na etapa Documentos) e ${Number(p.parcelas) === 1 ? 'a parcela' : `as ${p.parcelas} parcelas`} no Financeiro. Quando cada uma for paga, a nota já vem pronta.</p><div class="item__acoes">${p.clienteId ? `<button type="button" class="btn btn--peq btn--escuro" data-acao="abrir-ficha" data-id="${p.clienteId}">Abrir a ficha</button>` : ''}${p.casoId ? `<button type="button" class="btn btn--peq" data-acao="abrir-caso" data-id="${p.casoId}">Ver o caso</button>` : ''}<a class="btn btn--peq btn--texto" href="#honorarios" data-acao="fechar-folha">Financeiro</a></div>`)
      : passo('pendente', 5, 'Tudo no lugar', '<p>Assinou, a família entra em Clientes, o caso em Casos e as parcelas no Financeiro, sem você digitar de novo.</p>');
    a.abrirFolha(`Fechamento · ${nomes(p)}`, `<ol class="doc-etapas">${e1}${e2}${e3}${e4}${e5}</ol>
      <p class="nota-form"><b>No sistema de verdade</b>, o link de dados e documentos é uma página na sua identidade: a pessoa preenche no celular e os arquivos vão direto pro seu Drive. O painel só guarda o que chegou e o que falta.</p>`, corpo => {
      a.$$('[data-doc-check]', corpo).forEach(cb => cb.addEventListener('change', () => {
        const x = prop(cb.dataset.docCheck), i = Number(cb.dataset.i);
        x.docsRecebidos = (x.docsRecebidos || []).filter(j => j !== i).concat(cb.checked ? [i] : []);
        a.salvar();
        const conta = corpo.querySelector(`[data-doc-conta="${x.id}"]`); if (conta) conta.textContent = x.docsRecebidos.length;
      }));
    });
  }
  function concluir(p) {
    const a = A(), S = a.S, H = a.hoje(), c = contatoDe(p);
    let fam = (p.clienteId && a.cliente(p.clienteId)) || (c && c.clienteId && a.cliente(c.clienteId));
    if (!fam) {
      const origens = ['Instagram', 'WhatsApp', 'Indicação', 'Google', 'Conecta Mulher'];
      fam = { id: a.novoId('f'), nome: p.para, conjuge: casal(p) ? p.outro : '', filhos: [], regime: REGIME_INICIAL[p.servico] || 'Comunhão parcial', telefone: (c && c.telefone) || '', cidade: 'Presidente Prudente', origem: c && origens.includes(c.canal) ? c.canal : 'Outro', desde: H, notas: p.partida || '' };
      S.clientes.push(fam);
    }
    const k = { id: a.novoId('k'), clienteId: fam.id, servico: p.servico, etapa: 'Documentos', etapaDesde: H, valor: Number(p.valor), abertoEm: H };
    S.casos.push(k);
    a.criarParcelas(k.id, Number(p.valor), Number(p.parcelas) || 1, H);
    Object.assign(p, { status: 'assinado', assinadoEm: H, clienteId: fam.id, casoId: k.id });
    if (c) { Object.assign(c, { respondido: true, convertido: true, etapa: 'fechou', etapaDesde: H, clienteId: fam.id }); delete c.proxData; delete c.proxTexto; }
    a.marcarGuia('doc-contrato'); a.marcarGuia('funil');
  }

  /* ---------- nota fiscal ---------- */
  function emitir(pid) {
    const a = A(), d = D(), p = parcela(pid);
    if (!p || !p.pagoEm || notaDa(p)) return null;
    const n = { id: a.novoId('n'), numero: ++d.seqNota, parcelaId: p.id, valor: p.valor, emitidaEm: a.hoje(), hora: agoraHM(), status: 'autorizada', tomador: tomadorDe(p) };
    d.notas.push(n); a.marcarGuia('doc-nota');
    return n;
  }
  const PASSOS_NF = ['Montando a nota com os dados do honorário', 'Assinando com o certificado digital do escritório', 'Enviando pro Emissor Nacional', 'Nota autorizada'];
  function animar(caixa, passos, fim) {
    caixa.innerHTML = `<ol class="est-passos">${passos.map(x => `<li>${A().esc(x)}</li>`).join('')}</ol>`;
    const lis = Array.from(caixa.querySelectorAll('li'));
    passos.forEach((_, i) => setTimeout(() => lis.forEach((li, j) => { li.className = j < i ? 'feito' : j === i ? 'agora' : ''; }), i * 560));
    setTimeout(fim, passos.length * 560 + 200);
  }
  function abrirNota(pid, aposBaixa) {
    const a = A(), p = parcela(pid); if (!p) return;
    const n = notaDa(p); if (n) { verNota(n); return; }
    a.abrirFolha('Nota fiscal', `<div class="form">
      ${aposBaixa ? `<p class="doc-aviso">${a.ic('check')}<span><b>Baixa feita.</b> A nota já está pronta: é só conferir e emitir.</span></p>` : ''}
      ${htmlNota(p, null)}
      <div id="nf-passos"></div>
      <p class="nota-form"><b>No sistema de verdade</b>, a nota sai pela API do Emissor Nacional, o mesmo do gov.br, assinada com o certificado digital do escritório. Tomador e valor vêm da ficha e do honorário; o código do serviço e a descrição, da sua última nota.</p>
      <div class="form__acoes"><div><button type="button" class="btn" data-acao="fechar-folha">Agora não</button><button type="button" class="btn btn--principal" id="nf-emitir">${a.ic('doc-nota')}Emitir a nota</button></div></div></div>`, corpo => {
      a.$('#nf-emitir', corpo).addEventListener('click', e => {
        const b = e.currentTarget; b.disabled = true; b.previousElementSibling.disabled = true;
        animar(a.$('#nf-passos', corpo), PASSOS_NF, () => { const novo = emitir(p.id); a.salvar(); a.render(); if (novo) verNota(novo, true); });
      });
    });
  }
  function verNota(n, recem) {
    const a = A(), p = parcela(n.parcelaId);
    a.abrirFolha(`Nota fiscal nº ${n.numero}`, `<div class="form">
      ${recem ? `<p class="doc-aviso doc-aviso--ok">${a.ic('check')}<span><b>Nota autorizada.</b> Já está no Emissor Nacional, na pasta da família e na lista do contador.</span></p>` : ''}
      ${htmlNota(p, n)}
      <div class="form__acoes">${n.status === 'autorizada' ? `<button type="button" class="btn btn--texto btn--perigo" data-acao="doc-nota-cancelar" data-id="${n.id}">Cancelar a nota</button>` : '<span></span>'}<div>
        <button type="button" class="btn" data-acao="doc-nota-pdf" data-id="${n.id}">${a.ic('doc-baixar')}PDF</button>
        ${n.status === 'autorizada' ? `<a class="btn btn--principal" href="${wa(msgNota(n, p))}" target="_blank" rel="noopener">${a.ic('whats')}Mandar pra cliente</a>` : ''}</div></div>
      <p class="nota-form">O XML e o PDF de cada nota vão pro contador no dia 1º de cada mês, sem você juntar nada.</p></div>`);
  }
  function abrirLote() {
    const a = A(), sem = pagasSemNota();
    if (!sem.length) { a.aviso('Nenhum honorário pago sem nota.'); return; }
    const tot = sem.reduce((t, p) => t + Number(p.valor), 0);
    a.abrirFolha(sem.length === 1 ? 'Emitir a nota' : `Emitir ${sem.length} notas`, `<div class="form">
      <p class="resumo" style="margin:0">${sem.length === 1 ? 'Um pagamento' : `${sem.length} pagamentos`} sem nota, <b>${a.brl(tot)}</b> no total. Cada nota sai com o tomador e o valor do honorário.</p>
      <ul class="mini-lista">${sem.map(p => { const k = a.caso(p.casoId); return `<li><span>${a.esc(tomadorDe(p))}<br><small style="color:var(--tinta-3)">${a.esc(k ? k.servico : '')} · parcela ${p.n} de ${p.de} · paga em ${a.dataCurta(p.pagoEm)}</small></span><span class="num">${a.brl(p.valor)}</span></li>`; }).join('')}</ul>
      <div id="nf-passos"></div>
      <div class="form__acoes"><div><button type="button" class="btn" data-acao="fechar-folha">Agora não</button><button type="button" class="btn btn--principal" id="nf-lote">${a.ic('doc-nota')}${sem.length === 1 ? 'Emitir a nota' : `Emitir as ${sem.length}`}</button></div></div></div>`, corpo => {
      a.$('#nf-lote', corpo).addEventListener('click', e => {
        e.currentTarget.disabled = true;
        const passos = sem.map(p => `Nota de ${tomadorDe(p)}, ${a.brl(p.valor)}`).concat(['Tudo autorizado no Emissor Nacional']);
        animar(a.$('#nf-passos', corpo), passos, () => {
          const feitas = sem.map(p => emitir(p.id)).filter(Boolean);
          a.salvar(); a.fecharFolha(); a.render();
          a.aviso(feitas.length === 1 ? `Nota ${feitas[0].numero} emitida.` : `${feitas.length} notas emitidas: nº ${juntar(feitas.map(n => String(n.numero)))}.`);
        });
      });
    });
  }

  /* ---------- a tela Documentos ---------- */
  function itemProposta(p) {
    const a = A(), H = a.hoje(), venceu = p.status === 'enviada' && p.validade < H, perto = p.status === 'enviada' && !venceu && a.diffDias(p.validade, H) <= 2;
    let meta, botoes;
    switch (p.status) {
      case 'rascunho': meta = `montada ${a.relativo(p.criadaEm)}`; botoes = `<button class="btn btn--peq btn--escuro" data-acao="doc-ver" data-id="${p.id}">Revisar e mandar</button>`; break;
      case 'enviada': meta = venceu ? `venceu ${a.relativo(p.validade)}` : `vale até ${a.dataCurta(p.validade)}`;
        botoes = `<button class="btn btn--peq btn--escuro" data-acao="doc-aceitou" data-id="${p.id}">${a.ic('check')}Aceitou</button><a class="btn btn--peq" href="${wa(msgLembrete(p))}" target="_blank" rel="noopener">${a.ic('whats')}Lembrar</a><button class="btn btn--peq btn--texto" data-acao="doc-ver" data-id="${p.id}">Ver</button>`; break;
      case 'aceita': case 'assinatura': meta = `aceita ${a.relativo(p.aceitaEm)}`; botoes = `<button class="btn btn--peq btn--escuro" data-acao="doc-fechamento" data-id="${p.id}">Continuar</button>`; break;
      case 'assinado': meta = `assinado ${a.relativo(p.assinadoEm)}`; botoes = `<button class="btn btn--peq" data-acao="doc-contrato" data-id="${p.id}">Contrato</button><button class="btn btn--peq btn--texto" data-acao="doc-ver" data-id="${p.id}">Proposta</button>`; break;
      default: meta = 'não fechou'; botoes = `<button class="btn btn--peq btn--texto" data-acao="doc-ver" data-id="${p.id}">Ver</button>`;
    }
    const etapa = p.status === 'aceita' ? (p.dadosOk ? ' · contrato pronto pra assinar' : ' · esperando os dados e documentos') : p.status === 'assinatura' ? ' · esperando a assinatura' : '';
    return `<li class="item"><div class="item__linha"><span class="item__titulo">${venceu ? '<span class="ponto"></span>' : perto ? '<span class="ponto ponto--cobre"></span>' : ''}${a.esc(nomes(p))}</span><span class="item__meta ${venceu ? 'alerta' : ''}">${meta}</span></div>
      <p class="item__texto">${a.esc(p.servico)} · <span class="num">${a.brl(p.valor)}</span> · proposta ${numero(p)}${etapa}</p><div class="item__acoes">${botoes}</div></li>`;
  }
  const TRILHA = [['Funil', 'a conversa', 0], ['Proposta', 'com o seu logo', 1], ['Aceite', 'pelo link', 1], ['Dados e documentos', 'direto no Drive', 1], ['Contrato', 'e assinatura', 1], ['Caso e parcelas', 'sem digitar de novo', 0], ['Nota fiscal', 'a cada pagamento', 1]];
  function telaPropostas() {
    const a = A(), d = D(), ps = d.propostas.slice().sort((x, y) => y.num - x.num);
    const grupo = (titulo, lista, vazio) => a.painel(titulo, lista.length, lista.length ? `<ul class="lista">${lista.map(itemProposta).join('')}</ul>` : `<p class="vazio">${vazio}</p>`);
    const esperando = ps.filter(p => p.status === 'enviada').sort((x, y) => x.validade.localeCompare(y.validade));
    const fechando = ps.filter(p => p.status === 'aceita' || p.status === 'assinatura');
    const rascunhos = ps.filter(p => p.status === 'rascunho');
    const assinados = ps.filter(p => p.status === 'assinado').slice(0, 5);
    const nao = ps.filter(p => p.status === 'recusada').slice(0, 4);
    return `<ol class="doc-trilha" aria-label="O caminho, do funil à nota">${TRILHA.map(([t, s, novo]) => `<li class="${novo ? 'novo' : ''}"><b>${t}</b>${s}</li>`).join('')}</ol>
      <div class="doc-grupos">
        ${grupo('Esperando resposta', esperando, 'Nenhuma proposta esperando. Monte uma pelo funil, no cartão da pessoa.')}
        ${grupo('Fechando', fechando, 'Quando alguém aceitar, o fechamento aparece aqui: dados, documentos, contrato e assinatura.')}
        ${rascunhos.length ? grupo('Rascunhos', rascunhos, '') : ''}
        ${grupo('Contratos assinados', assinados, 'Nenhum contrato assinado ainda.')}
        ${nao.length ? grupo('Não fecharam', nao, '') : ''}
      </div>
      <p class="dica">${a.ic('info')}A proposta nasce no funil: abra a pessoa e toque em "Montar a proposta". Os dados que você já anotou vêm junto.</p>`;
  }
  function telaNotas() {
    const a = A(), d = D(), H = a.hoje(), mes = H.slice(0, 7), sem = pagasSemNota();
    const doMes = d.notas.filter(n => n.status === 'autorizada' && n.emitidaEm.slice(0, 7) === mes);
    const soma = l => l.reduce((t, x) => t + Number(x.valor), 0);
    const ref = a.parse(H), prox = new Date(ref.getFullYear(), ref.getMonth() + 1, 1);
    const linhaSem = p => { const k = a.caso(p.casoId); return `<tr><td><span class="nome">${a.esc(tomadorDe(p))}</span><span class="sub">${a.esc(k ? k.servico : '')} · parcela ${p.n} de ${p.de}</span></td><td class="num some-movel">${a.dataCurta(p.pagoEm)}</td><td class="direita num">${a.brl(p.valor)}</td><td class="direita"><button class="btn btn--peq btn--escuro" data-acao="doc-nota" data-id="${p.id}">Emitir</button></td></tr>`; };
    const emitidas = d.notas.slice().sort((x, y) => y.numero - x.numero).slice(0, 12);
    const linhaN = n => { const p = parcela(n.parcelaId), k = p && a.caso(p.casoId); return `<tr class="clicavel" data-acao="doc-nota-ver" data-id="${n.id}"><td class="num">${n.numero}</td><td><span class="nome">${a.esc((p && tomadorDe(p)) || n.tomador || '')}</span><span class="sub">${a.esc(k ? k.servico : 'Honorários')}${p ? ` · parcela ${p.n} de ${p.de}` : ''}</span></td><td class="num some-movel">${a.dataCurta(n.emitidaEm)}</td><td class="direita num">${a.brl(n.valor)}</td><td class="some-movel">${n.status === 'cancelada' ? '<span class="status-vencido">Cancelada</span>' : '<span class="status-pago">Autorizada</span>'}</td></tr>`; };
    const op = (v, t, s) => `<label class="doc-opcao"><input type="radio" name="doc-aobaixa" value="${v}" ${d.cfg.aoBaixa === v ? 'checked' : ''}><span><b>${t}</b>${s}</span></label>`;
    return `<div class="balanco">
        <div class="balanco__c"><span>Emitidas em ${a.MESES[ref.getMonth()]}</span><b class="num">${a.brl(soma(doMes))}</b><small>${a.plural(doMes.length, 'nota', 'notas')}</small></div>
        <div class="balanco__c"><span>Pagas sem nota</span><b class="num">${a.brl(soma(sem))}</b><small>${sem.length ? `${a.plural(sem.length, 'pagamento', 'pagamentos')} esperando a sua conferência` : 'nada pendente'}</small></div>
        <div class="balanco__c balanco__c--saldo"><span>Pro contador</span><b>1º de ${a.MESES[prox.getMonth()]}</b><small>XML e PDF do mês vão sozinhos pro e-mail dele</small></div>
      </div>
      ${sem.length ? `<section class="painel"><div class="painel__cab"><h2 class="painel__titulo">Pagas sem nota <span class="qtd">${sem.length}</span></h2><button class="painel__link btn--texto" style="background:none;border:0;padding:0" data-acao="doc-notas-todas">Emitir todas</button></div><table class="tabela"><thead><tr><th>Tomador</th><th class="some-movel">Pago em</th><th class="direita">Valor</th><th></th></tr></thead><tbody>${sem.map(linhaSem).join('')}</tbody></table></section><div style="height:16px"></div>` : ''}
      <div class="doc-notas">
        <section class="painel"><div class="painel__cab"><h2 class="painel__titulo">Notas emitidas <span class="qtd">${d.notas.length}</span></h2></div>
          ${emitidas.length ? `<table class="tabela"><thead><tr><th>Nº</th><th>Tomador</th><th class="some-movel">Emitida</th><th class="direita">Valor</th><th class="some-movel">Situação</th></tr></thead><tbody>${emitidas.map(linhaN).join('')}</tbody></table>` : '<p class="vazio">Nenhuma nota ainda.</p>'}</section>
        <section class="painel"><div class="painel__cab"><h2 class="painel__titulo">Ligação com o Emissor Nacional</h2></div>
          <dl class="pares doc-pares"><dt>Emissor</dt><dd>Sistema Nacional NFS-e, o mesmo do gov.br, pela API</dd><dt>Certificado</dt><dd>A1 do escritório · vale até ${a.dataCurta(a.addDias(H, 236))}/${a.parse(a.addDias(H, 236)).getFullYear()} <span class="doc-mini">(exemplo; o painel avisa 30 dias antes)</span></dd><dt>Serviço</dt><dd>17.14.01 · Advocacia, como na sua última nota</dd><dt>Regime</dt><dd>Simples Nacional · ME</dd></dl>
          <div class="doc-opcoes"><p class="doc-opcoes__rot">Quando eu der baixa num honorário</p>
            ${op('conferir', 'Abrir a nota pra eu conferir', 'você olha e toca em Emitir')}
            ${op('sozinha', 'Emitir sozinha', 'a nota sai na hora da baixa')}
            ${op('nada', 'Não fazer nada', 'você emite quando quiser, por aqui')}</div></section>
      </div>`;
  }
  function telaModelos() {
    const a = A(), servs = Object.keys(a.SERV);
    const cartao = (t, s, botao) => `<article class="doc-modelo"><h3>${t}</h3><p>${s}</p>${botao || ''}</article>`;
    const exP = D().propostas.find(p => p.status === 'enviada') || D().propostas[0], exC = D().propostas.find(p => p.status === 'assinado') || exP;
    return `<div class="doc-modelos">
        ${cartao('Proposta', 'Com o seu logo e as suas cores. O que entra em cada serviço está na lista abaixo.', exP ? `<button class="btn btn--peq" data-acao="doc-ver" data-id="${exP.id}">Ver um exemplo</button>` : '')}
        ${cartao('Contrato', 'Sai da proposta aceita e dos dados que a pessoa preenche. As cláusulas são as do seu contrato de hoje.', exC ? `<button class="btn btn--peq" data-acao="doc-contrato" data-id="${exC.id}">Ver um exemplo</button>` : '')}
        ${cartao('Pedido de documentos', 'A lista certa de cada serviço, num link que salva direto na pasta da família, no seu Drive.')}
        ${cartao('Nota fiscal', 'Os dados da sua última nota viram o padrão: código do serviço, descrição e regime.', `<button class="btn btn--peq" data-acao="doc-aba" data-v="notas">Ver as notas</button>`)}
      </div>
      <section class="painel" style="margin-top:16px"><div class="painel__cab"><h2 class="painel__titulo">Por serviço <span class="qtd">${servs.length}</span></h2></div>
        <ul class="lista">${servs.map(s => { const m = modelo(s); return `<li class="item"><div class="item__linha"><span class="item__titulo">${a.esc(s)}</span><span class="item__meta num">${a.brl(precoDe(s))}</span></div><p class="item__texto">${a.plural(m.escopo.length, 'item', 'itens')} no que você faz · ${m.docs.length ? a.plural(m.docs.length, 'documento', 'documentos') + ' pra pedir' : 'sem documento pra pedir'}${m.prazo ? ` · ${a.esc(m.prazo)}` : ''}</p><div class="item__acoes"><button class="btn btn--peq" data-acao="doc-modelo" data-v="${a.esc(s)}">Mexer no modelo</button></div></li>`; }).join('')}</ul></section>
      <p class="nota-form" style="margin-top:16px"><b>No sistema de verdade</b>, os modelos nascem da proposta e do contrato que você usa hoje: você manda o Word, a gente transforma em modelo com campos. Os textos daqui são exemplos.</p>`;
  }
  function abrirModelo(s) {
    const a = A(), d = D(), m = modelo(s);
    a.abrirFolha(`Modelo · ${s}`, `<form class="form" id="f-mod" autocomplete="off">
      <label class="campo"><span>Valor de sempre (R$)</span><input type="number" name="preco" min="0" step="10" value="${precoDe(s)}"><small>É o valor que já vem na proposta. Você muda caso a caso.</small></label>
      <label class="campo"><span>O que você faz</span><textarea name="escopo" rows="5">${a.esc(m.escopo.join('\n'))}</textarea><small>Um item por linha.</small></label>
      <label class="campo"><span>O que não está incluído</span><textarea name="fora" rows="3">${a.esc(m.fora.join('\n'))}</textarea></label>
      <label class="campo"><span>Prazo</span><input name="prazo" value="${a.esc(m.prazo)}" placeholder="cerca de 30 dias depois que os documentos chegarem"></label>
      <label class="campo"><span>Documentos pra pedir</span><textarea name="docs" rows="5">${a.esc(m.docs.join('\n'))}</textarea><small>Vão no link que a pessoa recebe depois do aceite.</small></label>
      <div class="form__acoes"><button type="button" class="btn btn--texto" id="mod-reset">Voltar ao modelo original</button><div><button type="button" class="btn" data-acao="fechar-folha">Cancelar</button><button class="btn btn--principal" type="submit">Salvar o modelo</button></div></div></form>`, corpo => {
      const f = a.$('#f-mod', corpo), linhas = t => t.split('\n').map(x => x.trim()).filter(Boolean);
      f.addEventListener('submit', e => {
        e.preventDefault(); const snap = a.foto();
        d.modelos[s] = { preco: Number(f.preco.value) || PRECO[s], escopo: linhas(f.escopo.value), fora: linhas(f.fora.value), prazo: f.prazo.value.trim(), docs: linhas(f.docs.value) };
        a.salvar(); a.fecharFolha(); a.render(); a.aviso(`Modelo de ${s.toLowerCase()} salvo. As próximas propostas já saem assim.`, a.voltar(snap));
      });
      a.$('#mod-reset', corpo).addEventListener('click', () => { delete d.modelos[s]; a.salvar(); a.fecharFolha(); a.render(); a.aviso('Modelo original de volta.'); });
    });
  }
  function tela() {
    const a = A(), d = D(), aba = d.aba || 'propostas', sem = pagasSemNota();
    const esperando = d.propostas.filter(p => p.status === 'enviada').length, fechando = d.propostas.filter(p => p.status === 'aceita' || p.status === 'assinatura').length;
    const partes = [esperando && `<b>${a.plural(esperando, 'proposta', 'propostas')}</b> esperando resposta`, fechando && `<b>${fechando}</b> fechando`, sem.length && `<span class="alerta">${a.plural(sem.length, 'pagamento', 'pagamentos')} sem nota</span>`].filter(Boolean);
    const abas = [['propostas', 'Propostas e contratos'], ['notas', 'Notas fiscais'], ['modelos', 'Modelos']];
    return `<header class="cab"><div class="cab__texto"><h1 class="titulo">Documentos</h1><p class="resumo">Proposta, contrato e nota fiscal saem do que já está no painel: você confere, o painel escreve.${partes.length ? ` ${a.cap(juntar(partes))}.` : ''}</p></div>
      <div class="cab__acoes"><div class="abas" role="group" aria-label="Seção">${abas.map(([k, r]) => `<button data-acao="doc-aba" data-v="${k}" aria-pressed="${aba === k}">${r}</button>`).join('')}</div>
      ${aba === 'propostas' ? `<button class="btn btn--principal" data-acao="doc-nova">${a.ic('mais2')}Proposta</button>` : ''}
      ${aba === 'notas' && sem.length ? `<button class="btn btn--principal" data-acao="doc-notas-todas">${a.ic('doc-nota')}${sem.length === 1 ? 'Emitir a nota' : `Emitir as ${sem.length}`}</button>` : ''}</div></header>
      ${aba === 'notas' ? telaNotas() : aba === 'modelos' ? telaModelos() : telaPropostas()}`;
  }

  /* ---------- ganchos nas outras telas ---------- */
  function hoje() {
    const a = A(), d = D(), H = a.hoje(), sem = pagasSemNota(), itens = [];
    if (sem.length) {
      const tot = sem.reduce((t, p) => t + Number(p.valor), 0);
      itens.push(`<li class="item"><div class="item__linha"><span class="item__titulo"><span class="ponto"></span>${a.plural(sem.length, 'pagamento sem nota', 'pagamentos sem nota')}</span><span class="item__meta num">${a.brl(tot)}</span></div><p class="item__texto">${a.esc(juntar(sem.map(tomadorDe)))}. A nota já está pronta, só falta você conferir.</p><div class="item__acoes"><button class="btn btn--peq btn--escuro" data-acao="doc-notas-todas">${sem.length === 1 ? 'Emitir a nota' : `Emitir as ${sem.length}`}</button></div></li>`);
    }
    d.propostas.filter(p => p.status === 'enviada' && a.diffDias(p.validade, H) <= 2).forEach(p => {
      const venceu = p.validade < H;
      itens.push(`<li class="item"><div class="item__linha"><span class="item__titulo">${venceu ? '<span class="ponto"></span>' : '<span class="ponto ponto--cobre"></span>'}Proposta · ${a.esc(p.para)}</span><span class="item__meta ${venceu ? 'alerta' : ''}">${venceu ? 'venceu ' : 'vence '}${a.relativo(p.validade)}</span></div><p class="item__texto">${a.esc(p.servico)} · <span class="num">${a.brl(p.valor)}</span></p><div class="item__acoes"><a class="btn btn--peq btn--escuro" href="${wa(msgLembrete(p))}" target="_blank" rel="noopener">${a.ic('whats')}Lembrar</a><button class="btn btn--peq btn--texto" data-acao="doc-ver" data-id="${p.id}">Ver</button></div></li>`);
    });
    d.propostas.filter(p => p.status === 'aceita' || p.status === 'assinatura').forEach(p => {
      itens.push(`<li class="item"><div class="item__linha"><span class="item__titulo"><span class="ponto ponto--petroleo"></span>Fechando · ${a.esc(p.para)}</span><span class="item__meta">${p.status === 'assinatura' ? 'na assinatura' : p.dadosOk ? 'contrato pronto' : 'esperando documentos'}</span></div><div class="item__acoes"><button class="btn btn--peq btn--escuro" data-acao="doc-fechamento" data-id="${p.id}">Continuar</button></div></li>`);
    });
    return itens.length ? a.painel('Documentos', itens.length, `<ul class="lista">${itens.join('')}</ul>`, `<a class="painel__link" href="#documentos">Todos</a>`) : '';
  }
  function blocoLead(c) {
    const a = A(), k = a.etapaDe(c), p = propostaDe(c);
    if (!p || (p.status === 'recusada' && k !== 'perdido')) {
      if (k === 'fechou' || k === 'perdido') return '';
      return `<div class="doc-lead"><div class="doc-lead__linha"><span><b>Proposta</b> · ainda não montada</span></div><p>O que você já anotou aqui vira a proposta, com o seu logo.</p><div class="item__acoes"><button type="button" class="btn btn--peq btn--escuro" data-acao="doc-montar" data-id="${c.id}">${a.ic('documentos')}Montar a proposta</button></div></div>`;
    }
    const [st] = status(p);
    let b = `<button type="button" class="btn btn--peq" data-acao="doc-ver" data-id="${p.id}">Ver a proposta</button>`;
    if (p.status === 'rascunho') b = `<button type="button" class="btn btn--peq btn--escuro" data-acao="doc-ver" data-id="${p.id}">Revisar e mandar</button>`;
    if (p.status === 'enviada') b += `<button type="button" class="btn btn--peq btn--escuro" data-acao="doc-aceitou" data-id="${p.id}">${a.ic('check')}Aceitou</button>`;
    if (p.status === 'aceita' || p.status === 'assinatura') b += `<button type="button" class="btn btn--peq btn--escuro" data-acao="doc-fechamento" data-id="${p.id}">Continuar o fechamento</button>`;
    if (p.status === 'assinado') b += `<button type="button" class="btn btn--peq" data-acao="doc-contrato" data-id="${p.id}">Ver o contrato</button>`;
    return `<div class="doc-lead"><div class="doc-lead__linha"><span><b>Proposta ${numero(p)}</b> · ${a.esc(st)}</span><span class="num">${a.brl(p.valor)}</span></div><div class="item__acoes">${b}</div></div>`;
  }
  function seloLead(c) {
    const a = A(), p = propostaDe(c), H = a.hoje();
    if (!p || p.status === 'recusada' || p.status === 'assinado') return '';
    const venceu = p.status === 'enviada' && p.validade < H;
    const t = p.status === 'rascunho' ? 'Proposta em rascunho' : p.status === 'enviada' ? (venceu ? 'Proposta vencida' : `Proposta vale até ${a.dataCurta(p.validade)}`) : p.status === 'assinatura' ? 'Contrato na assinatura' : p.dadosOk ? 'Contrato pronto pra assinar' : 'Aceitou · falta documento';
    return `<span class="lead__doc ${venceu ? 'alerta' : ''}">${a.ic('documentos')}<span>${t}</span></span>`;
  }
  function acoesParcela(p) {
    const a = A(), n = notaDa(p);
    if (n) return `<button class="btn btn--peq btn--texto" data-acao="doc-nota-ver" data-id="${n.id}">${a.ic('doc-nota')}Nota ${n.numero}</button>`;
    return `<span class="doc-acoes-parcela"><button class="btn btn--peq btn--escuro" data-acao="doc-nota" data-id="${p.id}">Emitir nota</button><button class="btn btn--peq btn--texto" data-acao="desfazer-baixa" data-id="${p.id}">Desfazer</button></span>`;
  }
  function aoDarBaixa(p) {
    const a = A(), d = D();
    if (d.cfg.aoBaixa === 'nada') return;
    if (d.cfg.aoBaixa === 'sozinha') {
      const n = emitir(p.id);
      if (n) { a.salvar(); a.render(); a.aviso(`Baixa de ${a.brl(p.valor)} e nota ${n.numero} emitida sozinha.`); }
      return;
    }
    setTimeout(() => abrirNota(p.id, true), 280);
  }
  function blocoFicha(c) {
    const a = A(), d = D(), ps = d.propostas.filter(p => p.clienteId === c.id || (p.contatoId && (a.S.contatos.find(x => x.id === p.contatoId) || {}).clienteId === c.id));
    const ks = a.S.casos.filter(k => k.clienteId === c.id).map(k => k.id);
    const ns = d.notas.filter(n => { const p = parcela(n.parcelaId); return n.status === 'autorizada' && p && ks.includes(p.casoId); });
    if (!ps.length && !ns.length) return '';
    const tot = ns.reduce((t, n) => t + Number(n.valor), 0);
    return `<div class="ficha__bloco"><h3>Documentos</h3><ul class="mini-lista">
      ${ps.map(p => `<li><a href="#" data-acao="doc-ver" data-id="${p.id}">Proposta ${numero(p)} · ${a.esc(p.servico)}</a>${p.status === 'assinado' ? `<a href="#" data-acao="doc-contrato" data-id="${p.id}">contrato assinado</a>` : `<span>${a.esc(status(p)[0])}</span>`}</li>`).join('')}
      ${ns.length ? `<li><span>${a.plural(ns.length, 'nota fiscal', 'notas fiscais')} · última nº ${Math.max(...ns.map(n => n.numero))}</span><span class="num">${a.brl(tot)}</span></li>` : ''}</ul></div>`;
  }
  function contador() { return pagasSemNota().length; }

  /* ---------- ações ---------- */
  const irPara = aba => { D().aba = aba; A().salvar(false); if (location.hash !== '#documentos') location.hash = '#documentos'; else A().render(); };
  const acoes = {
    'doc-aba': el => { A().fecharFolha(); irPara(el.dataset.v); },
    'doc-nova': () => abrirForm(null, null),
    'doc-montar': el => abrirForm(A().S.contatos.find(c => c.id === el.dataset.id), null),
    'doc-editar': el => { const p = prop(el.dataset.id); if (p) abrirForm(contatoDe(p), p); },
    'doc-ver': el => { const p = prop(el.dataset.id); if (p) verDoc(p, 'proposta'); },
    'doc-contrato': el => { const p = prop(el.dataset.id); if (p) verDoc(p, 'contrato'); },
    'doc-pdf': el => { const p = prop(el.dataset.id); if (p) imprimir(htmlDoc(p, el.dataset.tipo), `${el.dataset.tipo === 'contrato' ? 'Contrato' : 'Proposta'} ${numero(p)} · ${nomes(p)}`); },
    'doc-texto': el => {
      const a = A(), p = prop(el.dataset.id), papel = a.$('#folha-corpo .doc-papel'); if (!p || !papel) return;
      if (papel.getAttribute('contenteditable') !== 'true') {
        papel.setAttribute('contenteditable', 'true'); papel.focus();
        el.innerHTML = `${a.ic('check')}Pronto`; el.classList.add('btn--escuro');
        a.aviso('Clique no texto e escreva. Quando terminar, toque em Pronto.');
        return;
      }
      papel.removeAttribute('contenteditable');
      if (papel.dataset.doc === 'contrato') p.htmlContrato = papel.outerHTML; else p.htmlProposta = papel.outerHTML;
      a.salvar(); verDoc(p, papel.dataset.doc); a.aviso('Texto guardado neste documento. O modelo do serviço continua o mesmo.');
    },
    'doc-texto-reset': el => { const p = prop(el.dataset.id); if (!p) return; if (el.dataset.tipo === 'contrato') delete p.htmlContrato; else delete p.htmlProposta; A().salvar(); verDoc(p, el.dataset.tipo); },
    'doc-mandar': el => { const p = prop(el.dataset.id); if (p) marcarEnviada(p); },
    'doc-aceitou': el => { const p = prop(el.dataset.id); if (p) aceitou(p); },
    'doc-recusou': el => { const p = prop(el.dataset.id); if (p) recusou(p); },
    'doc-fechamento': el => { const p = prop(el.dataset.id); if (p) abrirFechamento(p); },
    'doc-link': el => { const p = prop(el.dataset.id); if (!p) return; p.linkEnviadoEm = A().hoje(); A().salvar(); setTimeout(() => abrirFechamento(p), 120); },
    'doc-sim-dados': el => {
      const a = A(), p = prop(el.dataset.id); if (!p) return;
      const n = modelo(p.servico).docs.length, c = contatoDe(p);
      Object.assign(p, { dadosOk: true, dadosEm: a.hoje(), qualificacao: true, docsRecebidos: Array.from({ length: Math.max(0, n - 1) }, (_, i) => i) });
      if (c) Object.assign(c, { proxTexto: 'Mandar o contrato pra assinar', proxData: a.hoje() });
      a.salvar(); a.render(); abrirFechamento(p);
      a.aviso(`Chegaram os dados de ${a.primeiro(p.para)}${n > 1 ? ` e ${n - 1} de ${n} documentos` : ''}. O contrato já está montado.`);
    },
    'doc-assinar': el => {
      const a = A(), p = prop(el.dataset.id), c = p && contatoDe(p); if (!p) return;
      Object.assign(p, { status: 'assinatura', assinaturaEm: a.hoje() });
      if (c) Object.assign(c, { proxTexto: 'Ver se assinou', proxData: a.addDias(a.hoje(), 2) });
      a.salvar(); a.render(); abrirFechamento(p); a.aviso('Contrato mandado, com o passo a passo da assinatura pelo gov.br.');
    },
    'doc-sim-assinou': el => {
      const a = A(), p = prop(el.dataset.id); if (!p) return;
      const snap = a.foto(); concluir(p); a.salvar(); a.render(); abrirFechamento(p);
      a.aviso(`Contrato assinado. ${nomes(p)} ${casal(p) ? 'entraram' : 'entrou'} em Clientes, com o caso e as parcelas.`, a.voltar(snap));
    },
    'doc-nota': el => abrirNota(el.dataset.id, false),
    'doc-nota-ver': el => { const n = D().notas.find(x => x.id === el.dataset.id); if (n) verNota(n); },
    'doc-nota-pdf': el => {
      const a = A(), n = D().notas.find(x => x.id === el.dataset.id), p = n && parcela(n.parcelaId); if (!n) return;
      imprimir(`<article class="doc-papel">${topo('NFS-e', `nº ${n.numero}`, n.emitidaEm)}${htmlNota(p, n)}<p class="doc-mini" style="margin-top:18px">Exemplo do protótipo. O PDF de verdade (DANFSe) vem do Emissor Nacional, com o QR code da consulta pública.</p>${rodape()}</article>`, `NFS-e ${n.numero} · ${(p && tomadorDe(p)) || n.tomador || ''}`);
    },
    'doc-nota-cancelar': el => {
      const a = A(), n = D().notas.find(x => x.id === el.dataset.id); if (!n) return;
      a.abrirFolha(`Cancelar a nota nº ${n.numero}?`, `<div class="form"><p class="resumo" style="margin:0">O cancelamento fica registrado no Emissor Nacional e o pagamento volta pra lista de "pagas sem nota". Se o problema foi um dado errado, cancele e emita de novo, já corrigida.</p>
        <div class="form__acoes"><div><button type="button" class="btn" data-acao="doc-nota-ver" data-id="${n.id}">Voltar</button><button type="button" class="btn btn--principal" data-acao="doc-nota-cancelar-sim" data-id="${n.id}">Cancelar a nota</button></div></div></div>`);
    },
    'doc-nota-cancelar-sim': el => {
      const a = A(), n = D().notas.find(x => x.id === el.dataset.id); if (!n) return;
      const snap = a.foto(); Object.assign(n, { status: 'cancelada', canceladaEm: a.hoje() }); a.salvar(); a.fecharFolha(); a.render();
      a.aviso(`Nota ${n.numero} cancelada.`, a.voltar(snap));
    },
    'doc-notas-todas': () => abrirLote(),
    'doc-modelo': el => abrirModelo(el.dataset.v)
  };

  window.PainelModulos = (window.PainelModulos || []).concat([{
    id: 'documentos', rot: 'Documentos', ic: 'documentos', icones, tela, hoje, contador,
    passos: [{ k: 'doc-proposta', t: 'Monte e mande uma proposta', h: '#funil' }, { k: 'doc-contrato', t: 'Feche um contrato pela proposta aceita', h: '#documentos' }, { k: 'doc-nota', t: 'Emita a nota de um honorário pago', h: '#honorarios' }],
    iniciar: () => D(),
    acoes,
    montar: t => {
      t.querySelectorAll('[name=doc-aobaixa]').forEach(r => r.addEventListener('change', () => {
        D().cfg.aoBaixa = r.value; A().salvar();
        A().aviso(r.value === 'sozinha' ? 'Pronto: a nota sai sozinha na hora da baixa.' : r.value === 'nada' ? 'Pronto: a baixa não mexe na nota.' : 'Pronto: a baixa abre a nota pra você conferir.');
      }));
    },
    blocoLead, seloLead, acoesParcela, aoDarBaixa, blocoFicha
  }]);
})();
