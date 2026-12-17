/* ═══════════════════════════════════════════════════════════
   Painel da Dri · telas
   Protótipo: o estado vive no localStorage deste aparelho. Na versão no ar,
   o mesmo estado vira tabelas no Supabase (ver ../PLANO.md, seção 5).
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const C = window.Calc;
  const CHAVE = 'painel-dri-v1';
  const VERSAO = 5;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ─── estado ─────────────────────────────────────────── */
  let HOJE = C.iso(new Date());
  let S;
  function novoExemplo() { return window.gerarExemplo(new Date()); }
  function carregar() {
    try {
      const t = localStorage.getItem(CHAVE);
      if (t) { const s = JSON.parse(t); if (s && s.versao === VERSAO) return s; }
    } catch (e) { /* sem localStorage: segue no exemplo */ }
    return novoExemplo();
  }
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) { /* cheio ou bloqueado */ } }
  const SABORES_ORIGINAIS = JSON.parse(JSON.stringify(window.SABORES));
  S = carregar();
  const nid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const UI = { mes: { vendas: C.ym(HOJE), casa: C.ym(HOJE) } };

  /* ─── formato ────────────────────────────────────────── */
  const brl = v => { const n = Math.round(v * 100) / 100; const neg = n < 0; const a = Math.abs(n); const s = Number.isInteger(a) ? a.toLocaleString('pt-BR') : a.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); return `${neg ? '−' : ''}R$ ${s}`; };
  const brl0 = v => `${v < 0 ? '−' : ''}R$ ${Math.round(Math.abs(v)).toLocaleString('pt-BR')}`;
  const centavos = v => `R$ ${v.toFixed(2).replace('.', ',')}`;
  const grande = v => `<small>R$</small><span data-conta="${Math.round(Math.abs(v))}">${Math.round(Math.abs(v)).toLocaleString('pt-BR')}</span>`;
  const mesLongo = ym => { const t = C.data(`${ym}-01`).toLocaleDateString('pt-BR', { month: 'long' }); return ym.slice(0, 4) === HOJE.slice(0, 4) ? t : `${t} de ${ym.slice(0, 4)}`; };
  const diaMes = iso => C.data(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '');
  const diaSemana = iso => C.data(iso).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric' }).replace('.', '');
  const lerValor = t => { let s = String(t || '').trim().replace(/[^\d,.-]/g, ''); if (!s) return 0; if (!s.includes(',') && /^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const n = s.includes(',') ? Number(s.replace(/\./g, '').replace(',', '.')) : Number(s); return isFinite(n) ? Math.round(n * 100) / 100 : 0; };
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

  /* ─── ícones (traço próprio, 24×24) ──────────────────── */
  const IC = {
    inicio: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    vendas: '<path d="M8.5 3h7"/><path d="M7.5 6h9"/><path d="M7.5 6C6 7 5.5 8.6 5.5 10v8a3 3 0 0 0 3 3h7a3 3 0 0 0 3-3v-8c0-1.4-.5-3-2-4"/><path d="M8.5 13.5h7"/>',
    casa: '<path d="M3.5 11 12 3.8l8.5 7.2"/><path d="M5.8 9.5V20h12.4V9.5"/><path d="M12 17.6s-2.9-1.7-2.9-3.5a1.5 1.5 0 0 1 2.9-.6 1.5 1.5 0 0 1 2.9.6c0 1.8-2.9 3.5-2.9 3.5Z"/>',
    contas: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    dividas: '<path d="M5.5 21V4"/><path d="M5.5 4.5h11.5l-2.2 4 2.2 4H5.5"/>',
    juntar: '<ellipse cx="12" cy="6.5" rx="7" ry="3"/><path d="M5 6.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/><path d="M5 11.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
    pote: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    seta: '<path d="m9 6 6 6-6 6"/>',
    volta: '<path d="m15 6-6 6 6 6"/>',
    ok: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    brilho: '<path d="M12 3.5 13.7 9l5.3 1.8-5.3 1.8L12 18l-1.7-5.4L5 10.8 10.3 9Z"/>',
    alerta: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5"/><path d="M12 16.4v.1"/>',
    baixo: '<path d="M12 5v14M6.5 13.5 12 19l5.5-5.5"/>',
    cima: '<path d="M12 19V5M6.5 10.5 12 5l5.5 5.5"/>',
    receber: '<path d="M17 7 7 17"/><path d="M7 9.5V17h7.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><path d="M12 7.6v.1"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    play: '<path d="M8 5.5v13l10-6.5Z" fill="currentColor"/>',
  };
  const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

  /* ─── microdetalhes ──────────────────────────────────── */
  const calmo = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibra = (ms = 8) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* iPhone não vibra pela web */ } };
  function contar(raiz) {
    if (calmo()) return;
    $$('[data-conta]', raiz).forEach(el => {
      const fim = Number(el.dataset.conta), pre = el.dataset.pre || '';
      if (!isFinite(fim) || fim === 0) return;
      const t0 = performance.now(), dur = 700;
      const passo = t => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = pre + Math.round(fim * e).toLocaleString('pt-BR');
        if (k < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
  }
  function moverLuz() {
    const luz = $('.barra__luz'); if (!luz) return;
    const r = rotaAtual();
    const alvo = $(`.barra [data-aba="${['contas', 'dividas', 'juntar', 'pote'].includes(r) ? 'mais' : r}"]`);
    $$('.barra__aba').forEach(a => a.classList.toggle('ativa', a === alvo));
    if (!alvo) { luz.style.opacity = 0; return; }
    luz.style.opacity = 1;
    luz.style.transform = `translateX(${alvo.offsetLeft + alvo.offsetWidth / 2 - 28}px)`;
  }
  function contadores() {
    const ct = C.contas(S, HOJE);
    const n = ct.atrasadas.length;
    const el = $('.barra .contador');
    if (el) { el.hidden = !n; el.textContent = n; }
    const lat = $('#nav-lateral [data-rota="contas"]');
    if (lat) { let c = $('.contador', lat); if (!c) { c = document.createElement('i'); c.className = 'contador'; lat.append(c); } c.hidden = !n; c.textContent = n; }
  }

  /* ─── navegação ──────────────────────────────────────── */
  const ROTAS = [
    { id: 'inicio', rot: 'Início', ic: 'inicio', grupo: 'Hoje' },
    { id: 'vendas', rot: 'Alho e Afeto', curto: 'Vendas', ic: 'vendas', grupo: 'Os dois potes' },
    { id: 'casa', rot: 'Casa', ic: 'casa', grupo: 'Os dois potes' },
    { id: 'contas', rot: 'Contas', ic: 'contas', grupo: 'Os dois potes' },
    { id: 'dividas', rot: 'Dívidas', ic: 'dividas', grupo: 'Pra frente' },
    { id: 'juntar', rot: 'Juntar', ic: 'juntar', grupo: 'Pra frente' },
    { id: 'pote', rot: 'Meu pote', ic: 'pote', grupo: 'Ajustes' },
  ];
  const rotaAtual = () => { const h = location.hash.slice(1); return ROTAS.some(r => r.id === h) ? h : 'inicio'; };

  function montarNav() {
    let g = '';
    $('#nav-lateral').innerHTML = ROTAS.map(r => {
      const cab = r.grupo !== g ? `<div class="grupo">${esc(r.grupo)}</div>` : ''; g = r.grupo;
      return `${cab}<a href="#${r.id}" data-rota="${r.id}">${ic(r.ic)}${esc(r.rot)}</a>`;
    }).join('');
    $('.lateral__lancar').innerHTML = `${ic('mais')} Anotar`;
    const b = ['inicio', 'vendas', '+', 'casa', 'mais'];
    $('#barra').innerHTML = '<span class="barra__luz" aria-hidden="true"></span>' + b.map(id => {
      if (id === '+') return `<button type="button" class="barra__anotar" data-acao="lancar" aria-label="Anotar venda, gasto ou conta"><span class="bola">${ic('mais')}</span></button>`;
      if (id === 'mais') return `<button type="button" class="barra__aba" data-acao="menu" data-aba="mais">${ic('menu')}<span>Mais</span><i class="contador" hidden></i></button>`;
      const r = ROTAS.find(x => x.id === id);
      return `<a class="barra__aba" href="#${r.id}" data-rota="${r.id}" data-aba="${r.id}">${ic(r.ic)}<span>${esc(r.curto || r.rot)}</span></a>`;
    }).join('');
    $('#folha [data-acao="fechar"]').innerHTML = ic('x');
  }

  /* ─── telas ──────────────────────────────────────────── */
  const TELAS = {};

  function saudacao() {
    const h = new Date().getHours();
    return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  }

  function heroiCasa(casa, ym) {
    const atual = ym === C.ym(HOJE);
    const passou = casa.pode <= 0;
    const ultimo = `${ym}-${String(casa.dias).padStart(2, '0')}`;
    const selo = casa.diaHoje === 0 ? '' : casa.diff >= 0
      ? `<span class="selo selo--bom">${ic('baixo')}${brl0(casa.diff)} abaixo do ritmo</span>`
      : `<span class="selo selo--alerta">${ic('cima')}${brl0(-casa.diff)} acima do ritmo</span>`;
    const frase = passou ? (atual ? 'O dia a dia já passou do limite em' : 'O dia a dia passou do limite em') : (atual ? 'Você ainda pode gastar' : 'Sobrou do limite');
    const sub = passou
      ? `do limite de ${brl0(casa.limite)} pro dia a dia${atual ? '. Até o fim do mês, só o essencial.' : '.'}`
      : atual ? `do limite de ${brl0(casa.limite)} pro dia a dia, até ${diaMes(ultimo)} · <b>${brl0(casa.porDia)} por dia</b>`
        : `do limite de ${brl0(casa.limite)} pro dia a dia em ${mesLongo(ym)}.`;
    return `<section class="heroi" aria-label="Pote da casa">
      <div class="heroi__topo"><span class="heroi__pote">${ic('casa')} Pote da casa</span>${selo}</div>
      <p class="heroi__frase">${frase}</p>
      <p class="heroi__valor num">${grande(passou ? -casa.pode : casa.pode)}</p>
      <p class="heroi__sub">${sub}</p>
      ${casa.diaHoje ? `<div class="ritmo" data-grafico="ritmo">${svgRitmo(casa)}</div>
      <div class="ritmo__legenda"><span><i></i>o que você gastou</span><span><i class="tracejado"></i>o ritmo do limite</span></div>` : ''}
    </section>`;
  }

  function cartaoNegocio(neg, sal) {
    const ym = C.ym(HOJE);
    return `<section class="cartao negocio" aria-label="Pote da Alho e Afeto">
      <div class="cartao__cab"><span class="rotulo">Pote da Alho e Afeto · ${esc(mesLongo(ym))}</span><a href="#vendas">Ver ${ic('seta')}</a></div>
      <div class="negocio__linha">
        <img class="negocio__img" src="img/miolo-puro-240.jpg" alt="" width="76" height="76">
        <div>
          <div class="negocio__valor num">${grande(neg.lucro)}</div>
          <p>de lucro até hoje. Vendeu <b>${brl0(neg.vendeu)}</b> em <b>${plural(neg.potes, 'pote', 'potes')}</b>.</p>
        </div>
      </div>
      <p>Cada pote deixou <b>${centavos(neg.margemPote)}</b>, em média, depois do alho, da embalagem e da entrega.</p>
      ${botaoSalario(sal)}
    </section>`;
  }

  function botaoSalario(sal) {
    if (sal.sug > 0) return `<button class="salario-btn" type="button" data-acao="salario"><span>Pagar meu salário<small>A Alho e Afeto pode te pagar agora</small></span><strong class="num">${brl0(sal.sug)}</strong></button>`;
    const porque = sal.trava === 'caixa' ? `O pote precisa guardar ${brl0(sal.reserva)} pro próximo saco e os potes.` : 'O lucro do mês já saiu todo como salário.';
    return `<button class="salario-btn" type="button" data-acao="salario"><span>Salário: por enquanto, nada<small>${esc(porque)}</small></span><strong class="num">${brl0(sal.jaPagou)}<small style="display:block;font:500 12px var(--texto);text-align:right">já pago no mês</small></strong></button>`;
  }

  function dicasHTML() {
    const ds = C.dicas(S, HOJE);
    return `<section class="dicas" aria-label="Dicas do mês">
      <div class="dicas__trilho" data-dicas>${ds.map(d => `<div class="dica dica--${d.tom}"><span class="dica__ic">${ic(d.tom === 'alerta' ? 'alerta' : d.tom === 'bom' ? 'ok' : 'brilho')}</span><span>${d.txt}</span></div>`).join('')}</div>
      <div class="dicas__pontos" aria-hidden="true">${ds.map((_, i) => `<i class="${i ? '' : 'ativo'}"></i>`).join('')}</div>
    </section>`;
  }

  function tresCasa(casa) {
    return `<div class="tres">
      <div class="t-entrou"><span>Entrou</span><b class="num">${brl0(casa.entrou)}</b></div>
      <div class="t-saiu"><span>Saiu</span><b class="num">${brl0(casa.saiu)}</b></div>
      <div class="t-sobrou"><span>Sobrou</span><b class="num">${brl0(casa.sobrou)}</b></div>
    </div>`;
  }

  /* O Muse, como CFO da Dri: amostra da conversa com os números do painel.
     Na versão no ar ele fala com o painel por um servidor MCP (ver ../PLANO.md, seção 8). */
  function museHTML(casa, neg, sal) {
    const exemplo = { sabor: 'puro', tam: 500, qtd: 2 };
    const preco = C.precoLista(exemplo.sabor, exemplo.tam) * exemplo.qtd;
    const deixa = preco - C.custoPote(S, exemplo.sabor, exemplo.tam) * exemplo.qtd;
    const almoco = 50;
    const sobra = casa.pode - almoco;
    const porDia = Math.max(0, sobra) / casa.restantes;
    const resposta2 = sobra >= 0
      ? `Pode. Do limite da casa ainda tem <b>${brl0(casa.pode)}</b>. Com o almoço, ficam <b>${brl0(sobra)}</b>: ${brl0(porDia)} por dia até o fim do mês.${casa.diff - almoco >= 0 ? ' Você continua abaixo do ritmo.' : ' Vai ficar um pouco acima do ritmo; segura nos próximos dias.'}`
      : `Hoje eu seguraria. O dia a dia da casa já ${casa.pode <= 0 ? 'passou do limite' : `só tem ${brl0(casa.pode)}`}. Que tal um café em vez do almoço?`;
    return `<section class="muse" aria-label="Amostra: o Muse no WhatsApp">
      <div class="muse__cab"><span class="muse__av">${ic('brilho')}</span><div><b>Muse, no seu WhatsApp</b><span>Você manda áudio, ele anota no painel e responde com os seus números</span></div></div>
      <div class="conversa">
        <div class="bolha bolha--dri"><span class="bolha__audio">${ic('play').replace('<svg', '<svg width="14" height="14"')} <i></i> 0:06</span>vendi dois potes de alho puro pra Rose, ela já pagou no pix</div>
        <div class="bolha bolha--muse">Anotei: <b>2 Alho puro 500 g</b> pra Rose, ${brl(preco)}, recebido. Deixou <b>${brl(deixa)}</b>. Em ${esc(mesLongo(C.ym(HOJE)))} já são <b>${neg.potes + exemplo.qtd} potes</b>.<br><span class="bolha__feito">${ic('ok')}anotado no painel</span></div>
        <div class="bolha bolha--dri">posso almoçar com as meninas hoje? uns 50</div>
        <div class="bolha bolha--muse">${resposta2}</div>
        <div class="bolha bolha--dri">e o meu salário, quanto dá?</div>
        <div class="bolha bolha--muse">${sal.sug > 0 ? `A Alho e Afeto pode te pagar <b>${brl0(sal.sug)}</b> agora. O pote tem ${brl0(sal.caixa)}, e ${brl0(sal.reserva)} ficam pro próximo saco de alho. Quer que eu passe pra casa?` : `Por enquanto nada: o pote da Alho e Afeto precisa segurar ${brl0(sal.reserva)} pro próximo saco. Mais umas vendas e libera.`}</div>
      </div>
      <p class="muse__pe">Amostra feita com os números de exemplo deste painel. O Muse confirma antes de anotar, e tudo que ele anota dá pra desfazer aqui.</p>
    </section>`;
  }

  TELAS.inicio = () => {
    const ym = C.ym(HOJE);
    const casa = C.casa(S, ym, HOJE), neg = C.negocio(S, ym, HOJE), sal = C.salario(S, HOJE);
    const ct = C.contas(S, HOJE), dv = C.dividas(S, HOJE);
    const dataLonga = C.data(HOJE).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    const linhaContas = ct.atrasadas.length
      ? `<a class="resumo-linha resumo-linha--alerta" href="#contas"><span class="resumo-linha__ic">${ic('alerta')}</span><span><b>${plural(ct.atrasadas.length, 'conta vencida', 'contas vencidas')} · ${brl0(ct.totalAtrasado)}</b><span>${esc(ct.atrasadas.map(c => c.desc).slice(0, 2).join(', '))}</span></span>${ic('seta')}</a>` : '';
    const linhaProx = ct.proximas.length
      ? `<a class="resumo-linha" href="#contas"><span class="resumo-linha__ic">${ic('contas')}</span><span><b>${plural(ct.proximas.length, 'conta vence', 'contas vencem')} em 7 dias · ${brl0(ct.totalProximas)}</b><span>${esc(ct.proximas.map(c => c.desc.replace('Parcela: ', '')).slice(0, 3).join(', '))}</span></span>${ic('seta')}</a>`
      : `<a class="resumo-linha resumo-linha--bom" href="#contas"><span class="resumo-linha__ic">${ic('ok')}</span><span><b>Nada vence nos próximos 7 dias</b><span>Contas em dia</span></span>${ic('seta')}</a>`;
    const linhaReceber = ct.receber.length
      ? `<a class="resumo-linha" href="#contas"><span class="resumo-linha__ic">${ic('receber')}</span><span><b>A receber · ${brl0(ct.totalReceber)}</b><span>${esc([...new Set(ct.receber.map(v => v.cliente))].join(', '))}</span></span>${ic('seta')}</a>` : '';
    const linhaDividas = dv.abertas.length
      ? `<a class="resumo-linha" href="#dividas"><span class="resumo-linha__ic">${ic('dividas')}</span><span><b>Dívidas · faltam ${brl0(dv.restante)}</b><span>${dv.fim ? `Acabam em ${esc(mesLongo(dv.fim))}, no ritmo de hoje` : ''}</span></span>${ic('seta')}</a>` : '';
    return `
      <div class="ola"><img src="img/dri-480.jpg" alt="" width="52" height="52"><div><h1>${saudacao()}, Dri</h1><p>${esc(dataLonga.charAt(0).toUpperCase() + dataLonga.slice(1))}</p></div></div>
      <div class="grade grade--inicio">
        <div class="grade">
          ${heroiCasa(casa, ym)}
          ${dicasHTML()}
        </div>
        <div class="grade">
          ${cartaoNegocio(neg, sal)}
          <div>${linhaContas}${linhaProx}${linhaReceber}${linhaDividas}</div>
          <section class="cartao"><div class="cartao__cab"><span class="rotulo">A casa em ${esc(mesLongo(ym))}</span><a href="#casa">Ver ${ic('seta')}</a></div>${tresCasa(casa)}</section>
        </div>
        <div class="col-inteira">${museHTML(casa, neg, sal)}</div>
      </div>
      <p class="assinatura">com carinho, Dri</p>`;
  };

  function navMes(chave) {
    const ym = UI.mes[chave];
    const min = C.ym(S.saldoInicial.desde), max = C.ym(HOJE);
    return `<div class="mes-nav" role="group" aria-label="Mês">
      <button type="button" data-acao="mes" data-chave="${chave}" data-passo="-1" aria-label="Mês anterior" ${ym <= min ? 'disabled' : ''}>${ic('volta')}</button>
      <span>${esc(mesLongo(ym))}</span>
      <button type="button" data-acao="mes" data-chave="${chave}" data-passo="1" aria-label="Próximo mês" ${ym >= max ? 'disabled' : ''}>${ic('seta')}</button>
    </div>`;
  }

  /* Alho e Afeto */
  const DOW = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const DOW_CURTO = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  TELAS.vendas = () => {
    const ym = UI.mes.vendas;
    const n = C.negocio(S, ym, HOJE);
    const pd = C.vendasPorDia(S, ym, HOJE);
    const atual = ym === C.ym(HOJE);
    const caixa = C.caixa(S, 'negocio', HOJE);
    const maxQtd = Math.max(1, ...n.porSabor.map(s => s.qtd));
    const dzLinha = n.dizimo.dadoNegocio ? `<div class="menos"><dt>Dízimo dado daqui</dt><dd class="num">− ${brl(n.dizimo.dadoNegocio)}</dd></div>` : '';
    const metaPotes = n.potesProSalario || 0;
    const pctMeta = metaPotes ? Math.min(1, n.potes / metaPotes) : 0;
    const sel = UI.diaSel && UI.diaSel.startsWith(ym) ? pd.dias.find(x => x.iso === UI.diaSel) : null;
    return `
      <div class="cab"><div><h1>Alho e Afeto</h1><p>O pote do negócio. Daqui sai o seu salário.</p></div>${navMes('vendas')}</div>
      <div class="grade grade--2">
        <section class="cartao col-inteira colunas-cartao">
          <div class="cartao__cab"><h2>Vendas dia a dia</h2><span class="rotulo">${esc(mesLongo(ym))}</span></div>
          <div class="colunas-numeros">
            <div><span>Vendeu</span><b class="num" data-conta="${Math.round(n.vendeu)}" data-pre="R$ ">${brl0(n.vendeu)}</b></div>
            <div><span>Potes</span><b class="num" data-conta="${n.potes}">${n.potes}</b></div>
            <div><span>Média por dia</span><b class="num">${brl0(pd.media)}</b></div>
          </div>
          <div class="colunas" data-grafico="colunas">${svgColunas(pd, sel)}</div>
          ${sel ? diaDetalhe(sel) : `<p class="colunas-dica">Toque numa coluna pra ver o dia e anotar o que faltou.</p>`}
          <div class="destaques">
            ${pd.melhor ? `<div class="destaque destaque--bom"><span>Melhor dia</span><b>${esc(DOW_CURTO[pd.melhor.dow])}, ${pd.melhor.d}</b><small class="num">${brl0(pd.melhor.valor)} · ${plural(pd.melhor.potes, 'pote', 'potes')}</small></div>` : ''}
            ${pd.pior && pd.pior !== pd.melhor ? `<div class="destaque"><span>Dia mais fraco</span><b>${esc(DOW_CURTO[pd.pior.dow])}, ${pd.pior.d}</b><small class="num">${brl0(pd.pior.valor)} · ${plural(pd.pior.potes, 'pote', 'potes')}</small></div>` : ''}
            ${pd.melhorDow ? `<div class="destaque"><span>Dia da semana que mais vende</span><b>${esc(DOW[pd.melhorDow.dow])}</b><small class="num">média de ${brl0(pd.melhorDow.media)}</small></div>` : ''}
            <div class="destaque"><span>Dias sem venda</span><b class="num">${pd.semVenda}</b><small>${pd.semVenda ? 'de ' + plural(pd.dias.filter(x => !x.futuro).length, 'dia', 'dias') : 'nenhum, que beleza'}</small></div>
          </div>
        </section>
        <section class="cartao">
          <div class="cartao__cab"><h2>A conta de ${esc(mesLongo(ym))}</h2><span class="selo selo--neutro">${plural(n.nVendas, 'venda', 'vendas')}</span></div>
          <dl class="conta-mes">
            <div><dt>Vendeu<small>${plural(n.potes, 'pote', 'potes')}${n.frete ? ` + ${brl(n.frete)} de entrega cobrada` : ''}</small></dt><dd class="num">${brl(n.vendeu)}</dd></div>
            <div class="menos"><dt>Custo dos potes<small>alho, embalagem, rótulo e tempero</small></dt><dd class="num">− ${brl(n.custoPotes)}</dd></div>
            <div class="menos"><dt>Entrega que você pagou</dt><dd class="num">− ${brl(n.entrega)}</dd></div>
            <div class="menos"><dt>Outras despesas<small>Uber, gráfica, gás, luz, divulgação</small></dt><dd class="num">− ${brl(n.outras)}</dd></div>
            <div class="total"><dt>Lucro</dt><dd class="num">${brl(n.lucro)}</dd></div>
            ${dzLinha}
            <div class="menos"><dt>Seu salário</dt><dd class="num">− ${brl(n.salarios)}</dd></div>
            <div class="final"><dt>Ficou no negócio</dt><dd class="num">${brl(n.ficou)}</dd></div>
          </dl>
          ${atual ? `<p class="vazio" style="margin-top:12px">No pote da Alho e Afeto agora: <b>${brl(caixa)}</b>${n.aindaVai ? `. Ainda vai sair ${brl(n.aindaVai)} este mês.` : '.'}</p>` : ''}
          ${atual ? botaoSalario(C.salario(S, HOJE)) : ''}
        </section>
        ${cartaoCustosNegocio(n, ym)}
        <div class="grade">
          <section class="cartao">
            <div class="cartao__cab"><h2>Os potes que saíram</h2><span class="rotulo">${plural(n.potes, 'pote', 'potes')}</span></div>
            ${n.porSabor.length ? `<ul class="sabores">${n.porSabor.map((s, i) => {
              const sb = C.sabor(s.sabor);
              const p5 = n.porProduto.find(p => p.sabor === s.sabor && p.tam === 500)?.qtd || 0, p2 = n.porProduto.find(p => p.sabor === s.sabor && p.tam === 250)?.qtd || 0;
              return `<li><img src="${sb.img}" alt="" width="40" height="40"><div><div class="sabores__nome">${esc(sb.nome)}<span>${[p5 ? `${p5} de 500 g` : '', p2 ? `${p2} de 250 g` : ''].filter(Boolean).join(' · ')}</span></div><div class="sabores__trilho"><i style="width:${(s.qtd / maxQtd) * 100}%;animation-delay:${i * 60}ms"></i></div></div><span class="sabores__qtd num">${s.qtd}</span></li>`;
            }).join('')}</ul>` : '<p class="vazio">Nenhuma venda neste mês.</p>'}
          </section>
          ${atual && metaPotes ? `<section class="cartao">
            <div class="cartao__cab"><h2>Pra se pagar ${brl0(n.metaSal)}</h2><span class="rotulo">${n.potes} de ${metaPotes}</span></div>
            <div class="barra-prog"><i style="width:${pctMeta * 100}%"></i></div>
            <p class="vazio" style="margin-top:10px">${n.potes >= metaPotes ? `Já deu. Cada pote a mais agora é folga.` : `Faltam <b>${plural(metaPotes - n.potes, 'pote', 'potes')}</b>.`} As despesas do mês (${brl0(n.outras + n.aindaVai)}) se pagam com ${plural(n.empate || 0, 'pote', 'potes')}; o resto vira salário.</p>
          </section>` : ''}
        </div>
        <section class="cartao" id="vendas-lista">
          <div class="cartao__cab"><h2>${sel ? `Vendas de ${esc(DOW[sel.dow])}, ${sel.d}` : `Vendas de ${esc(mesLongo(ym))}`}</h2><button class="btn btn--peq btn--principal" type="button" data-acao="form" data-form="vendi" ${sel ? `data-data="${sel.iso}"` : ''}>${ic('mais')}Vendi</button></div>
          ${listaPorDia(n.vendas, sel)}
        </section>
        <section class="cartao">
          <div class="cartao__cab"><h2>Quanto cada pote deixa</h2><a href="#pote">Mudar custos ${ic('seta')}</a></div>
          <table class="tabela"><thead><tr><th>Sabor</th><th>250 g</th><th>500 g</th></tr></thead><tbody>
            ${window.SABORES.map(sb => `<tr><td>${esc(sb.nome)}</td><td><span class="deixa num">${centavos(sb.p250 - C.custoPote(S, sb.id, 250))}</span></td><td><span class="deixa num">${centavos(sb.p500 - C.custoPote(S, sb.id, 500))}</span></td></tr>`).join('')}
          </tbody></table>
          <p class="vazio" style="margin-top:10px;font-size:14px">Preço de venda menos o custo de fazer. Não desconta a entrega.</p>
        </section>
      </div>`;
  };

  function diaDetalhe(x) {
    const nome = `${DOW[x.dow].charAt(0).toUpperCase() + DOW[x.dow].slice(1)}, ${x.d}`;
    return `<div class="dia-detalhe">
      <div><b>${esc(nome)}</b><span>${x.n ? `${plural(x.n, 'venda', 'vendas')} · ${plural(x.potes, 'pote', 'potes')} · <b class="num">${brl(x.valor)}</b> · deixou ${brl(x.lucro)}` : 'Nenhuma venda anotada. Faltou alguma?'}</span></div>
      <div class="dia-detalhe__acoes"><button class="btn btn--peq btn--principal" type="button" data-acao="form" data-form="vendi" data-data="${x.iso}">${ic('mais')}Anotar neste dia</button><button class="btn btn--peq" type="button" data-acao="dia" data-iso="">Ver o mês</button></div>
    </div>`;
  }

  function listaPorDia(vendas, sel) {
    const lista = sel ? vendas.filter(v => v.data === sel.iso) : vendas;
    if (!lista.length) return `<p class="vazio">${sel ? 'Nenhuma venda neste dia.' : 'Nenhuma venda neste mês.'}</p>`;
    const dias = {};
    for (const v of lista) (dias[v.data] = dias[v.data] || []).push(v);
    const chaves = Object.keys(dias).sort().reverse();
    const mostrar = sel || UI.todasVendas ? chaves : chaves.slice(0, 5);
    return mostrar.map(iso => {
      const vs = dias[iso].sort((a, b) => b.id.localeCompare(a.id));
      const tot = C.soma(vs, v => C.venda(S, v).total), potes = C.soma(vs, v => C.venda(S, v).potes);
      const nome = C.data(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric' });
      return `<div class="dia-grupo"><div class="dia-grupo__cab"><span>${esc(iso === HOJE ? 'Hoje' : nome.charAt(0).toUpperCase() + nome.slice(1))}</span><span class="num">${plural(potes, 'pote', 'potes')} · <b>${brl(tot)}</b></span></div><ul class="lista">${vs.map(itemVenda).join('')}</ul></div>`;
    }).join('') + (!sel && chaves.length > 5 ? `<button class="btn btn--largo" type="button" data-acao="todas-vendas" style="margin-top:12px">${UI.todasVendas ? 'Mostrar menos' : `Mostrar o mês todo (${plural(chaves.length, 'dia', 'dias')})`}</button>` : '');
  }

  function svgColunas(pd, sel) {
    const W = 340, H = 150, pe = 20, topo = 22;
    const n = pd.dias.length, passo = W / n, larg = Math.max(4, passo * 0.62);
    const y = v => H - pe - (v / pd.max) * (H - pe - topo);
    const rot = new Set([1, 5, 10, 15, 20, 25, n]);
    const barras = pd.dias.map((x, i) => {
      const cx = passo * i + passo / 2;
      const ativo = sel && sel.iso === x.iso, melhor = pd.melhor && pd.melhor.iso === x.iso, hoje = x.iso === HOJE;
      const alt = x.valor ? Math.max(3, H - pe - y(x.valor)) : 0;
      const cls = ['col', x.futuro ? 'col--futuro' : '', melhor ? 'col--melhor' : '', ativo ? 'col--sel' : '', sel && !ativo ? 'col--apagada' : ''].join(' ');
      const marca = x.futuro ? `<line x1="${cx - larg / 2}" x2="${cx + larg / 2}" y1="${H - pe}" y2="${H - pe}" class="col__vazio"/>`
        : !x.valor ? `<circle cx="${cx}" cy="${H - pe - 3}" r="1.6" class="col__zero"/>` : '';
      return `<g class="${cls}" data-acao="dia" data-iso="${x.futuro ? '' : x.iso}" style="--i:${i}">
        <rect class="col__toque" x="${passo * i}" y="0" width="${passo}" height="${H}" fill="transparent"><title>${x.d}: ${brl0(x.valor)}</title></rect>
        ${alt ? `<rect class="col__barra" x="${cx - larg / 2}" y="${H - pe - alt}" width="${larg}" height="${alt}" rx="${Math.min(3, larg / 2)}"/>` : ''}${marca}
        ${melhor && !sel ? `<text class="col__rot-valor" x="${Math.min(Math.max(cx, 22), W - 22)}" y="${H - pe - alt - 7}" text-anchor="middle">${brl0(x.valor)}</text>` : ''}
        ${ativo && x.valor ? `<text class="col__rot-valor" x="${Math.min(Math.max(cx, 22), W - 22)}" y="${H - pe - alt - 7}" text-anchor="middle">${brl0(x.valor)}</text>` : ''}
        ${(rot.has(x.d) && !pd.dias.some(z => z.iso === HOJE && Math.abs(z.d - x.d) <= 2 && z.d !== x.d)) || hoje ? `<text class="col__dia ${hoje ? 'col__dia--hoje' : ''}" x="${cx}" y="${H - 5}" text-anchor="middle">${hoje ? 'hoje' : x.d}</text>` : ''}
      </g>`;
    }).join('');
    const ym = y(pd.media);
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Vendas por dia. Melhor dia ${pd.melhor ? `${pd.melhor.d}, ${brl0(pd.melhor.valor)}` : 'nenhum'}; média ${brl0(pd.media)} por dia.">
      <line x1="0" x2="${W}" y1="${H - pe}" y2="${H - pe}" class="col__base"/>
      ${pd.media ? `<line x1="0" x2="${W}" y1="${ym}" y2="${ym}" class="col__media"/><text x="${W}" y="${ym - 4}" text-anchor="end" class="col__media-rot">média ${brl0(pd.media)}</text>` : ''}
      ${barras}</svg>`;
  }

  function resumoItens(v) {
    return v.itens.map(i => `${i.qtd} ${C.sabor(i.sabor).curto.toLowerCase()} ${i.tam} g`).join(', ');
  }
  function itemVenda(v) {
    const c = C.venda(S, v);
    const sb = C.sabor(v.itens[0].sabor);
    return `<li class="item item--toque" data-acao="ver-venda" data-id="${v.id}" tabindex="0" role="button">
      <span class="item__ic"><img src="${sb.img}" alt="" width="42" height="42"></span>
      <span class="item__corpo"><span class="item__titulo">${esc(v.cliente || 'Venda')}</span><span class="item__meta ${v.recebido ? '' : 'alerta'}">${esc(resumoItens(v))}${v.recebido ? '' : ' · a receber'}</span></span>
      <span class="item__valor num">${brl(c.total)}<small>deixou ${brl(c.lucro)}</small></span>
    </li>`;
  }

  /* o que saiu do pote da Alho e Afeto, por tipo (cor fixa por grupo) */
  const GRUPOS_NEG = [
    { id: 'alho', nome: 'Alho', cats: ['alho'], cor: 'var(--s4)' },
    { id: 'potes', nome: 'Potes e tampas', cats: ['embalagem'], cor: 'var(--s2)' },
    { id: 'rotulo', nome: 'Rótulos e gráfica', cats: ['rotulo', 'grafica'], cor: 'var(--s3)' },
    { id: 'tempero', nome: 'Temperos', cats: ['tempero'], cor: 'var(--s1)' },
    { id: 'entrega', nome: 'Entrega e Uber', cats: ['entrega', 'uber', '_entrega-vendas'], cor: 'var(--s5)' },
    { id: 'outros', nome: 'Gás, luz, divulgação e outros', cats: ['producao', 'divulga', 'outros-n', 'dizimo'], cor: 'var(--s-outros)' },
  ];
  function cartaoCustosNegocio(n, ym) {
    const porCat = {};
    for (const l of n.saidasPagas) porCat[l.cat] = (porCat[l.cat] || 0) + l.valor;
    if (n.entrega) porCat['_entrega-vendas'] = n.entrega;
    const grupos = GRUPOS_NEG.map(g => ({ ...g, valor: C.soma(g.cats, c => porCat[c] || 0) })).filter(g => g.valor > 0);
    const total = C.soma(grupos, g => g.valor);
    const lista = [...n.saidasPagas].sort((a, b) => b.data.localeCompare(a.data));
    return `<section class="cartao">
      <div class="cartao__cab"><h2>O que saiu do pote</h2><button class="btn btn--peq btn--principal" type="button" data-acao="form" data-form="gastei-negocio">${ic('mais')}Gastei</button></div>
      ${total ? rosca(grupos, total) : '<p class="vazio">Nenhum gasto do negócio neste mês.</p>'}
      ${n.entrega ? `<p class="vazio" style="font-size:14px;margin-top:10px">Entrega e Uber inclui ${brl0(n.entrega)} de motoboy e Uber pagos nas vendas${n.frete ? `; você cobrou ${brl0(n.frete)} das clientes` : ''}.</p>` : ''}
      ${lista.length ? `<details class="entradas-lista"><summary>Ver cada compra (${lista.length})</summary><ul class="lista">${lista.map(itemLanc).join('')}</ul></details>` : ''}
    </section>`;
  }

  /* Casa */
  const GRUPOS = [
    { id: 'mercado', nome: 'Mercado', cats: ['mercado'], cor: 'var(--s1)' },
    { id: 'contas', nome: 'Contas da casa', cats: ['luz', 'agua', 'gas', 'celular', 'internet'], cor: 'var(--s2)' },
    { id: 'lazer', nome: 'Comer fora e comprinhas', cats: ['fora', 'comprinhas'], cor: 'var(--s3)' },
    { id: 'dizimo', nome: 'Dízimo e oferta', cats: ['dizimo'], cor: 'var(--s4)' },
    { id: 'dividas', nome: 'Dívidas', cats: ['divida'], cor: 'var(--s5)' },
    { id: 'outros', nome: 'Farmácia, transporte e outros', cats: ['farmacia', 'transporte', 'outros-c'], cor: 'var(--s-outros)' },
  ];

  TELAS.casa = () => {
    const ym = UI.mes.casa;
    const casa = C.casa(S, ym, HOJE);
    const grupos = GRUPOS.map(g => ({ ...g, valor: C.soma(casa.cats.filter(c => g.cats.includes(c.cat)), c => c.valor) })).filter(g => g.valor > 0);
    const fixas = S.lanc.filter(l => l.tipo === 'saida' && l.pote === 'casa' && C.cat(l.cat).fixa && (l.venc || l.data).startsWith(ym)).sort((a, b) => (a.venc || a.data).localeCompare(b.venc || b.data));
    const gastos = [...casa.daDri].filter(l => l.cat !== 'guardar').sort((a, b) => b.data.localeCompare(a.data));
    return `
      <div class="cab"><div><h1>Casa</h1><p>O pote da casa. Entra o seu salário, sai a vida.</p></div>${navMes('casa')}</div>
      <div class="grade grade--2">
        <div class="grade">
          ${heroiCasa(casa, ym)}
          <section class="cartao">${tresCasa(casa)}${casa.doIsaac ? `<p class="vazio" style="margin-top:12px;font-size:14.5px">O ${esc(window.MARCA.quemDivide)} pagou ${brl0(casa.doIsaac)} de contas da casa. Isso não sai do seu pote.</p>` : ''}</section>
        </div>
        <section class="cartao">
          <div class="cartao__cab"><h2>De onde entrou</h2><button class="btn btn--peq" type="button" data-acao="form" data-form="recebi">${ic('mais')}Recebi</button></div>
          ${casa.origens.length ? `<div class="origem-total"><b class="num">${brl0(casa.entrou)}</b><span>entraram na casa em ${esc(mesLongo(ym))}</span></div>
          <div class="origem-barra" role="img" aria-label="${casa.origens.map(o => `${C.cat(o.cat).nome} ${brl0(o.valor)}`).join(', ')}">${casa.origens.map(o => `<i style="flex:${o.valor};background:${C.cat(o.cat).cor || 'var(--s-outros)'}"></i>`).join('')}</div>
          <ul class="origens">${casa.origens.map(o => { const c = C.cat(o.cat); return `<li><span class="item__ic" aria-hidden="true">${c.ic}</span><span class="origens__nome"><i style="background:${c.cor || 'var(--s-outros)'}"></i>${esc(c.nome)}</span><b class="num">${brl0(o.valor)}<small>${Math.round((o.valor / casa.entrou) * 100)}%</small></b></li>`; }).join('')}</ul>
          <details class="entradas-lista"><summary>Ver cada entrada (${casa.entradas.length})</summary><ul class="lista">${[...casa.entradas].sort((a, b) => b.data.localeCompare(a.data)).map(itemLanc).join('')}</ul></details>`
          : '<p class="vazio">Nada entrou ainda neste mês.</p>'}
        </section>
        <section class="cartao">
          <div class="cartao__cab"><h2>Pra onde foi</h2><span class="rotulo">${brl0(casa.gastosTotal)}</span></div>
          ${grupos.length ? rosca(grupos, casa.gastosTotal) : '<p class="vazio">Nada gasto neste mês.</p>'}
        </section>
        <section class="cartao">
          <div class="cartao__cab"><h2>Contas da casa</h2><a href="#contas">Todas ${ic('seta')}</a></div>
          ${fixas.length ? `<ul class="lista">${fixas.map(itemConta).join('')}</ul>` : '<p class="vazio">Nenhuma conta neste mês.</p>'}
        </section>
        <section class="cartao">
          <div class="cartao__cab"><h2>Gastos de ${esc(mesLongo(ym))}</h2><button class="btn btn--peq btn--principal" type="button" data-acao="form" data-form="gastei">${ic('mais')}Gastei</button></div>
          ${gastos.length ? `<ul class="lista">${gastos.slice(0, 14).map(itemLanc).join('')}</ul>${gastos.length > 14 ? `<p class="vazio" style="margin-top:8px">E mais ${gastos.length - 14}.</p>` : ''}` : '<p class="vazio">Nada por aqui ainda.</p>'}
        </section>
      </div>`;
  };

  function itemLanc(l) {
    const c = C.cat(l.cat);
    const entra = l.tipo === 'entrada' || (l.tipo === 'transf' && l.para === 'casa');
    return `<li class="item item--toque" data-acao="ver-lanc" data-id="${l.id}" tabindex="0" role="button">
      <span class="item__ic" aria-hidden="true">${c.ic}</span>
      <span class="item__corpo"><span class="item__titulo">${esc(l.desc || c.nome)}</span><span class="item__meta">${esc(diaSemana(l.data))} · ${esc(c.nome)}</span></span>
      <span class="item__valor num ${entra ? 'entra' : ''}">${entra ? '+ ' : ''}${brl(l.valor)}</span>
    </li>`;
  }
  function itemConta(l) {
    const c = C.cat(l.cat);
    const venc = l.venc || l.data;
    const pago = l.status === 'pago';
    const atrasada = !pago && venc < HOJE;
    const doIsaac = l.quem === 'isaac';
    const meta = pago ? `paga ${esc(diaMes(l.data))}` : atrasada ? `venceu ${esc(C.quando(venc, HOJE))}` : `vence ${esc(C.quando(venc, HOJE))}`;
    const acao = pago ? `<span class="selo selo--bom-claro">${ic('ok')}Paga</span>`
      : `<button class="btn btn--peq ${atrasada ? 'btn--principal' : ''}" type="button" data-acao="pagar" data-id="${l.id}">Paguei</button>`;
    return `<li class="item">
      <span class="item__ic" aria-hidden="true">${c.ic}</span>
      <span class="item__corpo"><span class="item__titulo">${esc(l.desc || c.nome)}</span><span class="item__meta ${atrasada ? 'alerta' : ''}">${meta}${doIsaac ? ` · ${esc(window.MARCA.quemDivide)} paga` : ''}${l.pote === 'negocio' ? ' · Alho e Afeto' : ''}</span></span>
      <span class="item__valor num">${brl(l.valor)}</span>
      <span class="item__acao">${acao}</span>
    </li>`;
  }

  /* Contas */
  TELAS.contas = () => {
    const ct = C.contas(S, HOJE);
    const atrasadas = ct.atrasadas, futuras = ct.pagar.filter(c => !atrasadas.includes(c));
    return `
      <div class="cab"><div><h1>Contas</h1><p>O que vence e quem ainda te deve.</p></div><button class="btn btn--principal" type="button" data-acao="form" data-form="conta">${ic('mais')}Nova conta</button></div>
      <section class="cartao" style="margin-bottom:14px"><div class="tres">
        <div class="t-saiu"><span>A pagar</span><b class="num">${brl0(ct.totalPagar)}</b></div>
        <div class="t-saiu" style="border-color:var(--alerta)"><span>Vencidas</span><b class="num">${brl0(ct.totalAtrasado)}</b></div>
        <div class="t-entrou"><span>A receber</span><b class="num">${brl0(ct.totalReceber)}</b></div>
      </div></section>
      <div class="grade grade--2">
        <div class="grade">
          ${atrasadas.length ? `<section class="cartao"><div class="cartao__cab"><h2>Vencidas</h2><span class="selo selo--alerta-claro">${ic('alerta')}${atrasadas.length}</span></div><ul class="lista">${atrasadas.map(itemConta).join('')}</ul></section>` : ''}
          <section class="cartao"><div class="cartao__cab"><h2>A pagar</h2><span class="rotulo">${futuras.length}</span></div>
            ${futuras.length ? `<ul class="lista">${futuras.map(itemConta).join('')}</ul>` : '<p class="vazio">Tudo pago. Respira.</p>'}
          </section>
        </div>
        <section class="cartao"><div class="cartao__cab"><h2>Quem te deve</h2><span class="rotulo">${ct.receber.length}</span></div>
          ${ct.receber.length ? `<ul class="lista">${ct.receber.map(v => {
            const c = C.venda(S, v);
            return `<li class="item"><span class="item__ic"><img src="${C.sabor(v.itens[0].sabor).img}" alt="" width="42" height="42"></span>
              <span class="item__corpo"><span class="item__titulo">${esc(v.cliente || 'Venda')}</span><span class="item__meta">comprou ${esc(C.quando(v.data, HOJE))} · ${esc(resumoItens(v))}</span></span>
              <span class="item__valor num">${brl(c.total)}</span>
              <span class="item__acao"><button class="btn btn--peq" type="button" data-acao="receber" data-id="${v.id}">Recebi</button></span></li>`;
          }).join('')}</ul>` : '<p class="vazio">Ninguém te deve nada.</p>'}
        </section>
      </div>`;
  };

  /* Dívidas */
  TELAS.dividas = () => {
    const dv = C.dividas(S, HOJE);
    return `
      <div class="cab"><div><h1>Dívidas</h1><p>Uma de cada vez. A menor primeiro: sai da lista mais rápido.</p></div><button class="btn" type="button" data-acao="form" data-form="divida">${ic('mais')}Nova</button></div>
      <div class="grade grade--2">
        <section class="heroi">
          <div class="heroi__topo"><span class="heroi__pote">${ic('dividas')} Sair das dívidas</span><span class="selo selo--bom">${Math.round(dv.pct * 100)}% pago</span></div>
          <p class="heroi__frase">Faltam</p>
          <p class="heroi__valor num">${grande(dv.restante)}</p>
          <p class="heroi__sub">de ${brl0(dv.total)}. ${dv.fim ? `Pagando <b>${brl0(dv.porMes)} por mês</b>, a última acaba em <b>${esc(mesLongo(dv.fim))}</b>.` : 'Nenhuma dívida aberta.'}</p>
          <div class="barra-prog" style="margin-top:16px;background:rgba(243,233,215,.16)"><i style="width:${dv.pct * 100}%;background:var(--trigo)"></i></div>
        </section>
        <div class="grade">
          ${dv.abertas.map((d, i) => `<section class="cartao">
            <div class="cartao__cab"><h2>${esc(d.credor)}</h2>${i === 0 ? '<span class="selo selo--neutro">Primeira da fila</span>' : ''}</div>
            <div class="barra-prog barra-prog--trigo"><i style="width:${d.pct * 100}%"></i></div>
            <p class="vazio" style="margin-top:10px">Pagou <b>${brl0(d.pago)}</b> de ${brl0(d.total)}. Faltam <b>${brl0(d.restante)}</b>.<br>Parcela de ${brl0(d.parcela)} todo dia ${d.dia}${d.fim ? ` · acaba em ${esc(mesLongo(d.fim))}` : ''}.${d.obs ? `<br><span style="color:var(--tinta-3)">${esc(d.obs)}</span>` : ''}</p>
            <div style="margin-top:12px">${d.pagaNoMes ? `<span class="selo selo--bom-claro">${ic('ok')}Parcela de ${esc(mesLongo(C.ym(HOJE)))} paga</span>` : `<button class="btn btn--principal btn--peq" type="button" data-acao="pagar" data-id="parc-${d.id}">Paguei a parcela</button>`}</div>
          </section>`).join('')}
          ${dv.quitadas.map(d => `<section class="cartao"><div class="cartao__cab"><h2>${esc(d.credor)}</h2><span class="selo selo--bom-claro">${ic('ok')}Quitada</span></div></section>`).join('')}
          <div class="nota">${ic('info')}<span><b>As dívidas aqui são de exemplo.</b> Na versão de verdade entram as suas, com o valor que falta e a parcela combinada.</span></div>
        </div>
      </div>`;
  };

  /* Juntar */
  TELAS.juntar = () => {
    const ms = C.metas(S);
    return `
      <div class="cab"><div><h1>Juntar</h1><p>Dinheiro guardado não volta pro dia a dia.</p></div></div>
      <div class="grade grade--2">
        ${ms.map(m => `<section class="cartao">
          <div class="cartao__cab"><h2><span aria-hidden="true">${m.ic}</span> ${esc(m.nome)}</h2><span class="rotulo">${Math.round(m.pct * 100)}%</span></div>
          <div class="negocio__valor num">${grande(m.atual)}</div>
          <p class="vazio" style="margin:4px 0 12px">de ${brl0(m.alvo)}</p>
          <div class="barra-prog"><i style="width:${m.pct * 100}%"></i></div>
          <div style="margin-top:14px"><button class="btn btn--principal btn--peq" type="button" data-acao="guardar" data-id="${m.id}">${ic('mais')}Guardar</button></div>
        </section>`).join('')}
        <section class="cartao col-inteira"><div class="nota">${ic('info')}<span>O pote da Alho e Afeto sempre segura <b>${brl0(S.ajustes.reservaNegocio)}</b> pra comprar o próximo saco de alho e os potes. Esse dinheiro não vira salário. Muda em <a class="link" href="#pote">Meu pote</a>.</span></div></section>
      </div>`;
  };

  /* Meu pote (ajustes) */
  function campoCusto(chave, rotulo, ajuda, prefixo = 'R$', passo = '0.01') {
    const v = S.custo[chave];
    return `<div class="custo-linha"><label for="c-${chave}">${esc(rotulo)}${ajuda ? `<small>${esc(ajuda)}</small>` : ''}</label>
      <span class="entrada">${prefixo ? `<span>${prefixo}</span>` : ''}<input id="c-${chave}" inputmode="decimal" data-custo="${chave}" value="${String(v).replace('.', ',')}" data-passo="${passo}"></span></div>`;
  }
  function campoAjuste(caminho, rotulo, ajuda, prefixo = 'R$') {
    const v = caminho.split('.').reduce((o, k) => o[k], S.ajustes);
    return `<div class="custo-linha"><label for="a-${caminho}">${esc(rotulo)}${ajuda ? `<small>${esc(ajuda)}</small>` : ''}</label>
      <span class="entrada">${prefixo ? `<span>${prefixo}</span>` : ''}<input id="a-${caminho}" inputmode="decimal" data-ajuste="${caminho}" value="${String(v).replace('.', ',')}"></span></div>`;
  }

  TELAS.pote = () => {
    const c = S.custo;
    const alho500 = c.sacoPreco / Math.max(1, c.potesPorSaco);
    const p = C.partesCusto(S, 'puro', 500);
    const partes = [['Alho', p.alho, 'var(--s4)'], ['Pote e tampa', p.pote, 'var(--s2)'], ['Rótulo', p.rotulo, 'var(--s3)'], ['Outros', p.outros, 'var(--s-outros)']];
    const ym = C.ym(HOJE), n = C.negocio(S, ym, HOJE);
    const dz = S.ajustes.dizimo;
    const sim = n.dizimo.simulacao;
    return `
      <div class="cab"><div><h1>Meu pote</h1><p>Quanto custa fazer um pote. Mudou um número, tudo se refaz.</p></div></div>
      <div class="grade grade--2">
        <div class="grade">
          <section class="cartao">
            <div class="cartao__cab"><h2>🧄 O alho</h2></div>
            <div class="custo-pote">
              ${campoCusto('sacoPreco', 'Quanto custou o saco', 'O último que você comprou')}
              ${campoCusto('sacoKg', 'De quantos quilos', '', 'kg', '1')}
              ${campoCusto('potesPorSaco', 'Quantos potes de 500 g saem dele', 'Já descascado e triturado', '', '1')}
            </div>
            <p class="vazio" style="margin-top:10px">Cada pote de 500 g leva <b>${centavos(alho500)}</b> de alho. O de 250 g, <b>${centavos(alho500 / 2)}</b>.</p>
          </section>
          <section class="cartao">
            <div class="cartao__cab"><h2>🫙 A embalagem</h2></div>
            <div class="custo-pote">
              ${campoCusto('pote500', 'Pote de 500 g com tampa', 'Preço de uma unidade')}
              ${campoCusto('pote250', 'Pote de 250 g com tampa', 'Preço de uma unidade')}
              ${campoCusto('rotulo', 'Rótulo', 'Um adesivo')}
              ${campoCusto('outros', 'Outros, por pote', 'Luva, saquinho, gás, luz')}
            </div>
          </section>
        </div>
        <div class="grade">
          <section class="cartao">
            <div class="cartao__cab"><h2>Um pote de 500 g de alho puro</h2></div>
            <div class="negocio__valor num"><small>R$</small>${p.total.toFixed(2).split('.')[0]}<span style="font:500 20px var(--titulo)">,${p.total.toFixed(2).split('.')[1]}</span></div>
            <p class="vazio" style="margin:2px 0 0">pra fazer. Você vende a ${brl0(C.precoLista('puro', 500))}: sobram <b>${centavos(C.precoLista('puro', 500) - p.total)}</b>.</p>
            <div class="decomp" role="img" aria-label="${partes.map(x => `${x[0]} ${centavos(x[1])}`).join(', ')}">${partes.map(x => `<i style="flex:${x[1]};background:${x[2]}"></i>`).join('')}</div>
            <div class="decomp-legenda">${partes.map(x => `<span><i style="background:${x[2]}"></i>${x[0]} ${centavos(x[1])}</span>`).join('')}</div>
          </section>
          <section class="cartao">
            <div class="cartao__cab"><h2>Sabores: tempero e preço</h2></div>
            <table class="tabela"><thead><tr><th>Sabor</th><th>Tempero<br>500 g</th><th>Vende<br>250 g</th><th>Vende<br>500 g</th></tr></thead><tbody>
            ${window.SABORES.map(sb => `<tr><td>${esc(sb.nome)}</td>
              <td><input class="mini" aria-label="Tempero do ${esc(sb.nome)}" inputmode="decimal" data-sabor="${sb.id}" data-campo="tempero" value="${String(sb.tempero).replace('.', ',')}" style="width:62px;text-align:right;border:1px solid var(--linha-forte);border-radius:8px;padding:6px;background:#fff"></td>
              <td><input aria-label="Preço do ${esc(sb.nome)} de 250 g" inputmode="decimal" data-sabor="${sb.id}" data-campo="p250" value="${sb.p250}" style="width:56px;text-align:right;border:1px solid var(--linha-forte);border-radius:8px;padding:6px;background:#fff"></td>
              <td><input aria-label="Preço do ${esc(sb.nome)} de 500 g" inputmode="decimal" data-sabor="${sb.id}" data-campo="p500" value="${sb.p500}" style="width:56px;text-align:right;border:1px solid var(--linha-forte);border-radius:8px;padding:6px;background:#fff"></td></tr>`).join('')}
            </tbody></table>
          </section>
        </div>
        <section class="cartao">
          <div class="cartao__cab"><h2>As regras dos potes</h2></div>
          <div class="custo-pote">
            ${campoAjuste('limiteCasa', 'Limite do dia a dia da casa', 'Mercado, comer fora, comprinhas, farmácia, transporte, por mês')}
            ${campoAjuste('reservaNegocio', 'O que o negócio sempre guarda', 'Pro próximo saco e os potes. Não vira salário')}
            ${campoAjuste('metaSalario', 'Quanto você quer se pagar por mês', 'O painel conta quantos potes faltam')}
          </div>
        </section>
        <section class="cartao">
          <div class="cartao__cab"><h2>🙏 O dízimo</h2></div>
          <div class="custo-pote">${campoAjuste('dizimo.pct', 'Quanto', '', '%')}</div>
          <p class="campo" style="margin-top:6px"><span>Sobre o quê</span></p>
          <div class="alterna" role="group" aria-label="Base do dízimo">
            ${[['lucro', 'O lucro'], ['salario', 'O salário'], ['vendas', 'As vendas']].map(([k, r]) => `<button type="button" data-acao="dizimo-base" data-base="${k}" aria-pressed="${dz.base === k}">${r}</button>`).join('')}
          </div>
          <p class="vazio" style="margin-top:12px;font-size:15px">Em ${esc(mesLongo(ym))}, ${dz.pct}% ${dz.base === 'lucro' ? 'do lucro' : dz.base === 'salario' ? 'do salário' : 'das vendas'} dá <b>${brl(n.dizimo.devido)}</b>. Já foi dado ${brl(n.dizimo.dado)}.</p>
          <p class="vazio" style="font-size:14px;color:var(--tinta-3)">Pra comparar, no mesmo mês: sobre o lucro ${brl(sim.lucro)} · sobre o salário ${brl(sim.salario)} · sobre as vendas ${brl(sim.vendas)}. A escolha é sua; o painel só faz a conta.</p>
        </section>
        <div class="nota col-inteira">${ic('info')}<span><b>Valores de exemplo</b>, a partir do seu áudio de 16/12: saco de 10 kg a R$ 70, e uns R$ 7 por pote de 500 g. Troque pelos seus: o da nota do Ceasa e o que você paga em cada pote.</span></div>
      </div>`;
  };

  /* ─── gráficos ───────────────────────────────────────── */
  function svgRitmo(casa) {
    const W = 320, H = 112, pe = 16, topo = 14, esq = 4, dir = 4;
    const max = Math.max(casa.limite, ...casa.serie.map(s => s.real)) * 1.06;
    const x = d => esq + ((d - 1) / Math.max(1, casa.dias - 1)) * (W - esq - dir);
    const y = v => H - pe - (v / max) * (H - pe - topo);
    const linha = casa.serie.map((s, i) => `${i ? 'L' : 'M'}${x(s.d).toFixed(1)},${y(s.real).toFixed(1)}`).join(' ');
    const ult = casa.serie[casa.serie.length - 1];
    const area = `${linha} L${x(ult.d).toFixed(1)},${y(0)} L${x(1)},${y(0)} Z`;
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Gasto do dia a dia: ${brl0(casa.gasto)} até o dia ${casa.diaHoje}; o ritmo do limite seria ${brl0(casa.gasto + casa.diff)}.">
      <defs><linearGradient id="g-ritmo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DDB97F" stop-opacity=".34"/><stop offset="1" stop-color="#DDB97F" stop-opacity="0"/></linearGradient></defs>
      <line x1="${esq}" x2="${W - dir}" y1="${y(0)}" y2="${y(0)}" stroke="rgba(243,233,215,.22)" stroke-width="1" vector-effect="non-scaling-stroke"/>
      <line x1="${x(1)}" y1="${y(casa.limite / casa.dias)}" x2="${x(casa.dias)}" y2="${y(casa.limite)}" stroke="rgba(243,233,215,.55)" stroke-width="2" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>
      <path d="${area}" fill="url(#g-ritmo)"/>
      <path d="${linha}" fill="none" stroke="#DDB97F" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      <line class="ritmo__mira" x1="0" x2="0" y1="${topo - 6}" y2="${y(0)}" stroke="rgba(243,233,215,.5)" stroke-width="1" vector-effect="non-scaling-stroke" visibility="hidden"/>
      <rect class="ritmo__toque" x="0" y="0" width="${W}" height="${H}" fill="transparent"/>
    </svg>
    <span class="ritmo__fim" style="position:absolute;left:${(x(ult.d) / W) * 100}%;top:${(y(ult.real) / H) * 100}%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#DDB97F;box-shadow:0 0 0 3px var(--mata)"></span>
    <span class="ritmo__ponto" style="position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:var(--creme);box-shadow:0 0 0 2px var(--mata);visibility:hidden"></span>
    <div class="dica-ponto" hidden></div>`;
  }

  function ligarRitmo(el, casa) {
    const svg = $('svg', el), toque = $('.ritmo__toque', el), mira = $('.ritmo__mira', el), ponto = $('.ritmo__ponto', el), tip = $('.dica-ponto', el);
    const W = 320, H = 112, pe = 16, topo = 14;
    const max = Math.max(casa.limite, ...casa.serie.map(s => s.real)) * 1.06;
    const mostra = ev => {
      const r = svg.getBoundingClientRect();
      const px = Math.min(Math.max(0, (ev.clientX - r.left) / r.width), 1);
      let d = Math.round(1 + px * (casa.dias - 1)); d = Math.min(Math.max(1, d), casa.diaHoje);
      const s = casa.serie[d - 1]; if (!s) return;
      const xf = ((4 + ((d - 1) / Math.max(1, casa.dias - 1)) * (W - 8)) / W);
      const yf = (H - pe - (s.real / max) * (H - pe - topo)) / H;
      mira.setAttribute('x1', xf * W); mira.setAttribute('x2', xf * W); mira.setAttribute('visibility', 'visible');
      ponto.style.left = `${xf * 100}%`; ponto.style.top = `${yf * 100}%`; ponto.style.visibility = 'visible';
      const dif = s.ideal - s.real;
      tip.innerHTML = `<b>Dia ${d}</b> · gastou ${brl0(s.real)}<br>ritmo ${brl0(s.ideal)} · ${dif >= 0 ? `${brl0(dif)} abaixo` : `${brl0(-dif)} acima`}`;
      tip.hidden = false;
      tip.style.left = `${Math.min(Math.max(xf * 100, 18), 82)}%`; tip.style.top = `${yf * 100}%`;
    };
    const some = () => { mira.setAttribute('visibility', 'hidden'); ponto.style.visibility = 'hidden'; tip.hidden = true; };
    toque.addEventListener('pointermove', mostra);
    toque.addEventListener('pointerdown', mostra);
    toque.addEventListener('pointerleave', some);
  }

  function rosca(grupos, total) {
    const R = 58, L = 18, CIR = 2 * Math.PI * R, GAP = grupos.length > 1 ? 2.2 : 0;
    let acc = 0;
    const segs = grupos.map((g, i) => {
      const len = (g.valor / total) * CIR;
      const seg = `<circle class="rosca__seg" data-i="${i}" r="${R}" cx="75" cy="75" fill="none" style="stroke:${g.cor}" stroke-width="${L}" stroke-dasharray="${Math.max(0.1, len - GAP)} ${CIR}" stroke-dashoffset="${-acc}" transform="rotate(-90 75 75)"><title>${esc(g.nome)}: ${brl0(g.valor)}</title></circle>`;
      acc += len; return seg;
    }).join('');
    return `<div class="rosca" data-grafico="rosca">
      <svg viewBox="0 0 150 150" role="img" aria-label="Gastos da casa por grupo">${segs}
        <text class="rosca__centro" x="75" y="76" text-anchor="middle">${brl0(total)}</text>
        <text class="rosca__centro-sub" x="75" y="94" text-anchor="middle">no mês</text></svg>
      <ul class="legenda">${grupos.map((g, i) => `<li data-i="${i}"><i style="background:${g.cor}"></i><span>${esc(g.nome)}</span><b class="num">${brl0(g.valor)}<small>${Math.round((g.valor / total) * 100)}%</small></b></li>`).join('')}</ul>
    </div>`;
  }
  function ligarRosca(el) {
    const foca = i => { el.classList.toggle('foco', i != null); $$('[data-i]', el).forEach(n => n.classList.toggle('ativo', n.dataset.i === String(i))); };
    $$('[data-i]', el).forEach(n => { n.addEventListener('pointerenter', () => foca(n.dataset.i)); n.addEventListener('pointerleave', () => foca(null)); n.addEventListener('click', () => foca(n.dataset.i)); });
  }

  /* ─── render ─────────────────────────────────────────── */
  let rotaAnterior = null;
  function render() {
    HOJE = C.iso(new Date());
    const r = rotaAtual();
    $('#tela').innerHTML = TELAS[r]();
    $$('[data-rota]').forEach(a => { if (a.dataset.rota === r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const rt = ROTAS.find(x => x.id === r);
    document.title = `${r === 'inicio' ? 'Painel da Dri' : rt.rot} · Alho e Afeto`;
    // gráficos
    const elR = $('[data-grafico="ritmo"]');
    if (elR) ligarRitmo(elR, C.casa(S, r === 'casa' ? UI.mes.casa : C.ym(HOJE), HOJE));
    const elRo = $('[data-grafico="rosca"]'); if (elRo) ligarRosca(elRo);
    const tr = $('[data-dicas]');
    if (tr) tr.addEventListener('scroll', () => {
      const i = Math.round(tr.scrollLeft / (tr.firstElementChild.offsetWidth + 10));
      $$('.dicas__pontos i').forEach((p, k) => p.classList.toggle('ativo', k === i));
    }, { passive: true });
    const nova = rotaAnterior !== r;
    if (nova) { window.scrollTo(0, 0); rotaAnterior = r; const t = $('#tela'); t.classList.remove('entra'); void t.offsetWidth; t.classList.add('entra'); contar(t); }
    moverLuz(); contadores(); tituloTopo(r);
  }
  let obs;
  function tituloTopo(r) {
    const tt = $('#topo-titulo'); if (!tt) return;
    const rt = ROTAS.find(x => x.id === r);
    tt.textContent = r === 'inicio' ? 'Painel da Dri' : rt.rot;
    const h = $('#tela h1');
    if (obs) obs.disconnect();
    if (!h || !('IntersectionObserver' in window)) return;
    obs = new IntersectionObserver(([e]) => document.body.classList.toggle('rolou', !e.isIntersecting), { rootMargin: '-60px 0px 0px 0px' });
    obs.observe(h);
  }
  window.addEventListener('resize', moverLuz);

  /* ─── folha (sheet) ──────────────────────────────────── */
  const folha = $('#folha');
  function abrirFolha(titulo, html, depois) {
    $('#folha-titulo').textContent = titulo;
    const velho = $('#folha-corpo'), novo = velho.cloneNode(false);
    velho.replaceWith(novo);
    novo.innerHTML = html;
    if (!folha.open) folha.showModal();
    $('#folha-corpo').scrollTop = 0;
    if (depois) depois($('#folha-corpo'));
  }
  function fecharFolha() { if (folha.open) folha.close(); folha.style.transform = ''; }
  (() => {
    let y0 = null, dy = 0;
    const pega = e => { if (window.innerWidth >= 980) return; y0 = e.clientY; dy = 0; folha.style.transition = 'none'; };
    const move = e => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); folha.style.transform = `translateY(${dy}px)`; };
    const solta = () => { if (y0 == null) return; y0 = null; folha.style.transition = 'transform .28s cubic-bezier(.16,1,.3,1)'; if (dy > 110) { folha.style.transform = 'translateY(100%)'; setTimeout(() => { fecharFolha(); folha.style.transition = ''; }, 220); } else folha.style.transform = ''; };
    for (const alvo of [$('.folha__alca'), $('.folha__topo')]) { alvo.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; alvo.setPointerCapture(e.pointerId); pega(e); }); alvo.addEventListener('pointermove', move); alvo.addEventListener('pointerup', solta); alvo.addEventListener('pointercancel', solta); }
  })();
  folha.addEventListener('click', e => { if (e.target === folha) fecharFolha(); });

  /* ─── aviso com desfazer ─────────────────────────────── */
  let timerAviso;
  function aviso(txt, antes) {
    const el = $('#aviso');
    el.innerHTML = `<span class="aviso__ok">${ic('ok')}</span><span>${esc(txt)}</span>${antes ? '<button type="button">Desfazer</button>' : ''}`;
    vibra(12);
    el.classList.add('mostra');
    if (antes) $('button', el).onclick = () => { S = JSON.parse(antes); salvar(); render(); el.classList.remove('mostra'); };
    clearTimeout(timerAviso); timerAviso = setTimeout(() => el.classList.remove('mostra'), 5200);
  }
  const foto = () => JSON.stringify(S);
  function mudou(txt, antes) { salvar(); render(); if (txt) aviso(txt, antes); }

  /* ─── lançar ─────────────────────────────────────────── */
  function abrirLancar() {
    abrirFolha('O que aconteceu?', `<div class="quatro">
      <button type="button" class="q-vendi" data-acao="form" data-form="vendi"><span class="q-ic" aria-hidden="true"><img src="img/miolo-puro-240.jpg" alt="" width="46" height="46" style="width:46px;height:46px;border-radius:14px;object-fit:cover"></span><b>Vendi</b><small>Potes que saíram</small></button>
      <button type="button" class="q-gastei" data-acao="form" data-form="gastei"><span class="q-ic" aria-hidden="true">🛒</span><b>Gastei</b><small>Da casa ou do negócio</small></button>
      <button type="button" class="q-recebi" data-acao="form" data-form="recebi"><span class="q-ic" aria-hidden="true">💛</span><b>Recebi</b><small>Quem te devia, ou outra entrada</small></button>
      <button type="button" class="q-paguei" data-acao="form" data-form="paguei"><span class="q-ic" aria-hidden="true">🧾</span><b>Paguei</b><small>Uma conta que vencia</small></button>
    </div>`);
  }
  const voltarBtn = `<button type="button" class="voltar" data-acao="lancar">${ic('volta')}Voltar</button>`;

  /* Vendi */
  function formVendi(dataPreset) {
    const ontem = C.iso(new Date(C.data(HOJE).getTime() - 864e5));
    const dataIni = dataPreset || HOJE;
    const quando = dataIni === HOJE ? 'hoje' : dataIni === ontem ? 'ontem' : 'outro';
    const V = { carrinho: [], tam: 500, entrega: 'retirada', custo: 0, cobrado: 0, recebido: true };
    const clientes = [...new Set(S.vendas.map(v => v.cliente).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    abrirFolha('Vendi', `${dataPreset ? '' : voltarBtn}
      <div class="campo"><span>Quando</span><div class="alterna" role="group" aria-label="Quando" id="v-quando">
        <button type="button" data-q="hoje" aria-pressed="${quando === 'hoje'}">Hoje</button><button type="button" data-q="ontem" aria-pressed="${quando === 'ontem'}">Ontem</button><button type="button" data-q="outro" aria-pressed="${quando === 'outro'}">Outro dia</button></div>
        <input type="date" id="v-data" value="${dataIni}" max="${HOJE}" ${quando === 'outro' ? '' : 'hidden'} style="margin-top:8px;width:100%;min-height:50px;padding:10px 14px;border-radius:14px;border:1px solid var(--linha-forte);background:#fff;font-size:17px" aria-label="Data da venda"></div>
      <label class="campo"><span>Pra quem vendeu</span><input type="text" id="v-cliente" list="v-clientes" autocomplete="off" placeholder="Nome da cliente (se quiser)"><datalist id="v-clientes">${clientes.map(c => `<option value="${esc(c)}">`).join('')}</datalist></label>
      <div class="campo"><span>Tamanho</span><div class="alterna" role="group" aria-label="Tamanho do pote" id="v-tam">
        <button type="button" data-tam="500" aria-pressed="true">500 g</button><button type="button" data-tam="250" aria-pressed="false">250 g</button></div></div>
      <div class="campo"><span>Toque no sabor pra somar um pote</span><div class="vender-sabores" id="v-grade"></div></div>
      <ul class="carrinho" id="v-carrinho"></ul>
      <div class="campo"><span>Entrega</span><div class="alterna" role="group" aria-label="Entrega" id="v-entrega">
        <button type="button" data-ent="retirada" aria-pressed="true">Retirou</button><button type="button" data-ent="motoboy" aria-pressed="false">Motoboy</button><button type="button" data-ent="uber" aria-pressed="false">Uber</button></div></div>
      <div id="v-ent-campos" hidden style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <label class="campo"><span>Você pagou</span><input inputmode="decimal" id="v-custo" placeholder="R$ 0"></label>
        <label class="campo"><span>Cobrou da cliente</span><input inputmode="decimal" id="v-cobrado" placeholder="R$ 0"></label>
      </div>
      <div class="campo"><span>Pagamento</span><div class="alterna" role="group" aria-label="Pagamento" id="v-pago">
        <button type="button" data-pg="1" aria-pressed="true">Já me pagou</button><button type="button" data-pg="0" aria-pressed="false">Vai pagar depois</button></div></div>
      <div class="form-pe"><div class="form-resumo" id="v-resumo"></div><button class="btn btn--principal btn--largo" type="button" id="v-salvar" disabled>Anotar venda</button></div>`, corpo => {
      const grade = () => {
        $('#v-grade', corpo).innerHTML = window.SABORES.map(sb => {
          const q = V.carrinho.filter(i => i.sabor === sb.id && i.tam === V.tam).reduce((s, i) => s + i.qtd, 0);
          return `<button type="button" data-sab="${sb.id}" aria-label="${esc(sb.nome)}, ${V.tam} gramas, ${q} no pedido">${q ? `<span class="qtd">${q}</span>` : ''}<img src="${sb.img}" alt="" width="58" height="58">${esc(sb.nome)}<small>${brl(V.tam === 500 ? sb.p500 : sb.p250)}</small></button>`;
        }).join('');
      };
      const carrinho = () => {
        $('#v-carrinho', corpo).innerHTML = V.carrinho.map((i, k) => `<li><span>${esc(C.sabor(i.sabor).nome)} · ${i.tam} g</span><span class="passo"><button type="button" data-k="${k}" data-d="-1" aria-label="Um a menos">−</button><b class="num">${i.qtd}</b><button type="button" data-k="${k}" data-d="1" aria-label="Um a mais">+</button></span><b class="num" style="min-width:64px;text-align:right">${brl(i.qtd * i.preco)}</b></li>`).join('');
      };
      const resumo = () => {
        const v = montar();
        const c = C.venda(S, v);
        $('#v-resumo', corpo).innerHTML = v.itens.length ? `<span>${plural(c.potes, 'pote', 'potes')} · total<br><b class="num">${brl(c.total)}</b></span><span>deixa <em class="num">${brl(c.lucro)}</em></span>` : '<span>Escolha pelo menos um pote.</span>';
        $('#v-salvar', corpo).disabled = !v.itens.length;
      };
      const montar = () => ({ itens: V.carrinho.filter(i => i.qtd > 0).map(i => ({ ...i })), entrega: { tipo: V.entrega, custo: V.entrega === 'retirada' ? 0 : lerValor($('#v-custo', corpo).value), cobrado: V.entrega === 'retirada' ? 0 : lerValor($('#v-cobrado', corpo).value) } });
      const tudo = () => { grade(); carrinho(); resumo(); };
      corpo.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.q) { $$('#v-quando button', corpo).forEach(x => x.setAttribute('aria-pressed', x === b)); const d = $('#v-data', corpo); d.hidden = b.dataset.q !== 'outro'; if (b.dataset.q === 'hoje') d.value = HOJE; else if (b.dataset.q === 'ontem') d.value = ontem; else d.focus(); }
        else if (b.dataset.tam) { V.tam = Number(b.dataset.tam); $$('#v-tam button', corpo).forEach(x => x.setAttribute('aria-pressed', x === b)); grade(); }
        else if (b.dataset.sab) { vibra(); b.classList.remove('pulou'); void b.offsetWidth; b.classList.add('pulou'); const ja = V.carrinho.find(i => i.sabor === b.dataset.sab && i.tam === V.tam); if (ja) ja.qtd++; else V.carrinho.push({ sabor: b.dataset.sab, tam: V.tam, qtd: 1, preco: C.precoLista(b.dataset.sab, V.tam) }); tudo(); }
        else if (b.dataset.k != null) { const i = V.carrinho[Number(b.dataset.k)]; i.qtd += Number(b.dataset.d); if (i.qtd <= 0) V.carrinho.splice(Number(b.dataset.k), 1); tudo(); }
        else if (b.dataset.ent) { V.entrega = b.dataset.ent; $$('#v-entrega button', corpo).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#v-ent-campos', corpo).hidden = V.entrega === 'retirada'; resumo(); }
        else if (b.dataset.pg) { V.recebido = b.dataset.pg === '1'; $$('#v-pago button', corpo).forEach(x => x.setAttribute('aria-pressed', x === b)); }
        else if (b.id === 'v-salvar') {
          const antes = foto(); const v = montar(); const data = $('#v-data', corpo).value || HOJE;
          S.vendas.push({ id: nid('v'), data, cliente: $('#v-cliente', corpo).value.trim(), itens: v.itens, entrega: v.entrega, recebido: V.recebido, recebidoEm: V.recebido ? data : null });
          if (data !== HOJE) UI.diaSel = data;
          fecharFolha(); mudou(`Venda anotada${data !== HOJE ? ` no dia ${Number(data.slice(8))}` : ''}: ${brl(C.venda(S, S.vendas[S.vendas.length - 1]).total)}.`, antes);
        }
      });
      corpo.addEventListener('input', e => { if (e.target.id === 'v-custo' || e.target.id === 'v-cobrado') resumo(); });
      tudo();
    });
  }

  /* Gastei / Nova conta */
  function formGastei(modo = 'gastei', poteIni = 'casa') {
    const conta = modo === 'conta';
    const G = { pote: poteIni, cat: null, previsto: conta, recorrente: conta, quem: 'dri' };
    const cats = () => [...window.CATEGORIAS[G.pote], ...window.CATEGORIAS.ambos].filter(c => !(conta && (c.id === 'guardar' || c.id === 'divida')));
    abrirFolha(conta ? 'Nova conta a pagar' : 'Gastei', `${conta ? '' : voltarBtn}
      <div class="campo"><span>Quanto</span><label class="valor-grande"><span>R$</span><input id="g-valor" inputmode="decimal" placeholder="0" autocomplete="off" aria-label="Valor"></label></div>
      <div class="campo"><span>De qual pote saiu?</span><div class="alterna" role="group" id="g-pote"><button type="button" data-pote="casa" aria-pressed="${G.pote === 'casa'}">🏡 Casa</button><button type="button" data-pote="negocio" aria-pressed="${G.pote === 'negocio'}">🫙 Alho e Afeto</button></div></div>
      <div class="campo"><span>Com o quê?</span><div class="chips" id="g-cats"></div></div>
      <label class="campo"><span>Anotação <small style="font-weight:400">(se quiser)</small></span><input type="text" id="g-desc" placeholder="${conta ? 'Ex.: Conta de luz' : G.pote === 'negocio' ? 'Ex.: 50 potes com tampa' : 'Ex.: Mercado do mês'}"></label>
      ${conta ? '' : `<label class="marca-check"><input type="checkbox" id="g-previsto"> Ainda vou pagar (é uma conta)</label>`}
      <div id="g-conta" ${conta ? '' : 'hidden'}>
        <label class="campo"><span>Vence em</span><input type="date" id="g-venc" value="${HOJE}"></label>
        <label class="marca-check"><input type="checkbox" id="g-rec" ${conta ? 'checked' : ''}> Repete todo mês</label>
        <div class="campo" id="g-quem-c"><span>Quem paga</span><div class="alterna" role="group" id="g-quem"><button type="button" data-quem="dri" aria-pressed="true">Eu</button><button type="button" data-quem="isaac" aria-pressed="false">${esc(window.MARCA.quemDivide)}</button></div></div>
      </div>
      <label class="campo" id="g-data-c" ${conta ? 'hidden' : ''}><span>Quando</span><input type="date" id="g-data" value="${HOJE}" max="${HOJE}"></label>
      <div class="form-pe"><button class="btn btn--principal btn--largo" type="button" id="g-salvar">${conta ? 'Anotar conta' : 'Anotar gasto'}</button></div>`, corpo => {
      const chips = () => { $('#g-cats', corpo).innerHTML = cats().map(c => `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${G.cat === c.id}"><span class="ch-ic" aria-hidden="true">${c.ic}</span>${esc(c.nome)}</button>`).join(''); };
      chips();
      setTimeout(() => $('#g-valor', corpo).focus(), 250);
      const prev = $('#g-previsto', corpo);
      if (prev) prev.addEventListener('change', () => { G.previsto = prev.checked; $('#g-conta', corpo).hidden = !G.previsto; $('#g-data-c', corpo).hidden = G.previsto; });
      corpo.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.pote) { G.pote = b.dataset.pote; G.cat = null; $$('#g-pote button', corpo).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#g-quem-c', corpo).hidden = G.pote !== 'casa'; chips(); }
        else if (b.dataset.cat) { G.cat = b.dataset.cat; $$('#g-cats .chip', corpo).forEach(x => x.setAttribute('aria-pressed', x === b)); }
        else if (b.dataset.quem) { G.quem = b.dataset.quem; $$('#g-quem button', corpo).forEach(x => x.setAttribute('aria-pressed', x === b)); }
        else if (b.id === 'g-salvar') {
          const valor = lerValor($('#g-valor', corpo).value);
          if (!valor) { $('#g-valor', corpo).focus(); aviso('Falta o valor.'); return; }
          if (!G.cat) { aviso('Escolha com o quê.'); return; }
          const antes = foto();
          const desc = $('#g-desc', corpo).value.trim() || C.cat(G.cat).nome;
          if (G.previsto) {
            const venc = $('#g-venc', corpo).value || HOJE;
            S.lanc.push({ id: nid('l'), tipo: 'saida', pote: G.pote, cat: G.cat, valor, data: venc, venc, desc, status: 'previsto', recorrente: $('#g-rec', corpo).checked, quem: G.pote === 'casa' ? G.quem : 'dri' });
            fecharFolha(); mudou(`Conta anotada: ${desc}, ${brl(valor)}.`, antes);
          } else {
            S.lanc.push({ id: nid('l'), tipo: 'saida', pote: G.pote, cat: G.cat, valor, data: $('#g-data', corpo).value || HOJE, desc, status: 'pago' });
            fecharFolha(); mudou(`Gasto anotado: ${brl(valor)} em ${C.cat(G.cat).nome.toLowerCase()}.`, antes);
          }
        }
      });
    });
  }

  /* Recebi */
  function formRecebi() {
    const ct = C.contas(S, HOJE);
    const R = { pote: 'casa', cat: 'aposentadoria' };
    abrirFolha('Recebi', `${voltarBtn}
      ${ct.receber.length ? `<p class="rotulo" style="margin:14px 0 4px">Quem te devia</p><ul class="lista">${ct.receber.map(v => `<li class="item"><span class="item__ic"><img src="${C.sabor(v.itens[0].sabor).img}" alt="" width="42" height="42"></span><span class="item__corpo"><span class="item__titulo">${esc(v.cliente || 'Venda')}</span><span class="item__meta">${esc(resumoItens(v))}</span></span><span class="item__valor num">${brl(C.venda(S, v).total)}</span><span class="item__acao"><button class="btn btn--peq btn--principal" type="button" data-acao="receber" data-id="${v.id}">Recebi</button></span></li>`).join('')}</ul>` : ''}
      <p class="rotulo" style="margin:22px 0 4px">Dinheiro que entrou</p>
      <div class="campo"><label class="valor-grande"><span>R$</span><input id="r-valor" inputmode="decimal" placeholder="0" aria-label="Valor"></label></div>
      <div class="campo"><span>De onde veio?</span><div class="chips" id="r-cats">${window.CATEGORIAS.entrada.filter(c => c.id !== 'salario').map(c => `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${c.id === R.cat}"><span class="ch-ic" aria-hidden="true">${c.ic}</span>${esc(c.nome)}</button>`).join('')}</div></div>
      <div class="campo"><span>Em qual pote?</span><div class="alterna" role="group" id="r-pote"><button type="button" data-pote="casa" aria-pressed="true">🏡 Casa</button><button type="button" data-pote="negocio" aria-pressed="false">🫙 Alho e Afeto</button></div></div>
      <label class="campo"><span>Anotação <small style="font-weight:400">(se quiser)</small></span><input type="text" id="r-desc" placeholder="Ex.: aposentadoria de dezembro"></label>
      <label class="campo"><span>Quando</span><input type="date" id="r-data" value="${HOJE}" max="${HOJE}"></label>
      <p class="vazio" style="font-size:14px;margin-top:10px">Venda não entra aqui: use <b>Vendi</b>. Seu salário também não: ele sai do pote da Alho e Afeto pelo botão <b>Pagar meu salário</b>.</p>
      <div class="form-pe"><button class="btn btn--principal btn--largo" type="button" id="r-salvar">Anotar entrada</button></div>`, corpo => {
      corpo.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.pote) { R.pote = b.dataset.pote; $$('#r-pote button', corpo).forEach(x => x.setAttribute('aria-pressed', x === b)); }
        else if (b.dataset.cat) { R.cat = b.dataset.cat; $$('#r-cats .chip', corpo).forEach(x => x.setAttribute('aria-pressed', x === b)); }
        else if (b.id === 'r-salvar') {
          const valor = lerValor($('#r-valor', corpo).value);
          if (!valor) { aviso('Falta o valor.'); return; }
          const antes = foto();
          S.lanc.push({ id: nid('l'), tipo: 'entrada', pote: R.pote, cat: R.cat, valor, data: $('#r-data', corpo).value || HOJE, desc: $('#r-desc', corpo).value.trim() || C.cat(R.cat).nome, status: 'pago' });
          fecharFolha(); mudou(`Entrada anotada: ${brl(valor)}.`, antes);
        }
      });
    });
  }

  /* Paguei */
  function formPaguei() {
    const ct = C.contas(S, HOJE);
    abrirFolha('Paguei', `${voltarBtn}
      ${ct.pagar.length ? `<p class="vazio" style="margin:10px 0 6px">Toque em <b>Paguei</b> na conta que você pagou.</p><ul class="lista">${ct.pagar.map(itemConta).join('')}</ul>` : '<p class="vazio">Nenhuma conta esperando.</p>'}
      <p style="margin-top:18px"><button class="btn btn--largo" type="button" data-acao="form" data-form="gastei">Paguei uma coisa que não está aqui</button></p>`);
  }

  /* pagar / receber */
  function pagar(id) {
    const antes = foto();
    if (id.startsWith('parc-')) {
      const dv = S.dividas.find(d => d.id === id.slice(5)); if (!dv) return;
      const r = C.divida(S, dv, HOJE);
      S.lanc.push({ id: nid('l'), tipo: 'saida', pote: 'casa', cat: 'divida', dividaId: dv.id, valor: Math.min(dv.parcela, r.restante), data: HOJE, desc: `Parcela: ${dv.credor}`, status: 'pago' });
      const depois = C.divida(S, dv, HOJE);
      afterPay(depois.restante <= 0 ? `${dv.credor}: quitada!` : `Parcela paga. Faltam ${brl0(depois.restante)}.`, antes);
      return;
    }
    const l = S.lanc.find(x => x.id === id); if (!l) return;
    l.status = 'pago'; l.data = HOJE;
    if (l.recorrente) {
      const [a, m, d] = (l.venc || l.data).split('-').map(Number);
      const prox = new Date(a, m, Math.min(d, new Date(a, m + 1, 0).getDate()));
      const venc = C.iso(prox);
      const ja = S.lanc.some(x => x.tipo === 'saida' && x.cat === l.cat && x.pote === l.pote && (x.venc || x.data).slice(0, 7) === venc.slice(0, 7) && x.id !== l.id);
      if (!ja) S.lanc.push({ ...l, id: nid('l'), status: 'previsto', data: venc, venc });
    }
    afterPay(`${l.desc}: paga.${l.recorrente ? ' A do mês que vem já está anotada.' : ''}`, antes);
  }
  function afterPay(txt, antes) {
    if (folha.open && $('#folha-titulo').textContent === 'Paguei') { salvar(); formPaguei(); render(); aviso(txt, antes); return; }
    fecharFolha(); mudou(txt, antes);
  }
  function receber(id) {
    const v = S.vendas.find(x => x.id === id); if (!v) return;
    const antes = foto();
    v.recebido = true; v.recebidoEm = HOJE;
    const txt = `${v.cliente || 'Venda'}: recebido ${brl(C.venda(S, v).total)}.`;
    if (folha.open && $('#folha-titulo').textContent === 'Recebi') { salvar(); formRecebi(); render(); aviso(txt, antes); return; }
    fecharFolha(); mudou(txt, antes);
  }

  /* salário */
  function formSalario() {
    const sal = C.salario(S, HOJE);
    const n = C.negocio(S, C.ym(HOJE), HOJE);
    abrirFolha('Pagar meu salário', `
      <p class="vazio" style="margin-top:4px">O salário é a única ponte entre os dois potes. Sai da Alho e Afeto e entra na casa.</p>
      <dl class="conta-mes" style="margin-top:12px">
        <div><dt>No pote da Alho e Afeto</dt><dd class="num">${brl(sal.caixa)}</dd></div>
        <div class="menos"><dt>Guardado pro próximo saco e os potes</dt><dd class="num">− ${brl(sal.reserva)}</dd></div>
        ${sal.dizimoPendente ? `<div class="menos"><dt>Dízimo do mês ainda não dado</dt><dd class="num">− ${brl(sal.dizimoPendente)}</dd></div>` : ''}
        <div><dt>Lucro do mês que ainda não virou salário</dt><dd class="num">${brl(Math.max(0, n.lucro - n.salarios))}</dd></div>
        <div class="final"><dt>Dá pra pagar agora</dt><dd class="num">${brl(sal.sug)}</dd></div>
      </dl>
      <p class="vazio" style="font-size:14px;margin-top:8px">É o menor entre o que tem no pote (tirando a reserva) e o lucro do mês. Assim você nunca tira dinheiro do alho do mês que vem.</p>
      <div class="campo"><span>Quanto vai passar</span><label class="valor-grande"><span>R$</span><input id="s-valor" inputmode="decimal" value="${sal.sug ? String(sal.sug) : ''}" placeholder="0" aria-label="Valor do salário"></label></div>
      <div class="form-pe"><button class="btn btn--principal btn--largo" type="button" id="s-salvar">Passar pro pote da casa</button></div>`, corpo => {
      $('#s-salvar', corpo).addEventListener('click', () => {
        const valor = lerValor($('#s-valor', corpo).value);
        if (!valor) { aviso('Falta o valor.'); return; }
        if (valor > sal.sug && !corpo.dataset.confirmado) {
          corpo.dataset.confirmado = '1';
          $('#s-salvar', corpo).textContent = `Passar ${brl(valor)} mesmo assim`;
          aviso(`É mais do que o pote aguenta agora (${brl(sal.sug)}). Toque de novo pra confirmar.`);
          return;
        }
        const antes = foto();
        S.lanc.push({ id: nid('l'), tipo: 'transf', de: 'negocio', para: 'casa', cat: 'salario', valor, data: HOJE, desc: 'Salário', status: 'pago' });
        fecharFolha(); mudou(`Salário de ${brl(valor)} passou pra casa.`, antes);
      });
    });
  }

  /* guardar */
  function formGuardar(id) {
    const m = S.metas.find(x => x.id === id); if (!m) return;
    abrirFolha(`Guardar: ${m.nome}`, `
      <div class="campo"><span>Quanto</span><label class="valor-grande"><span>R$</span><input id="j-valor" inputmode="decimal" placeholder="0" aria-label="Valor"></label></div>
      <p class="vazio" style="font-size:14px;margin-top:10px">Sai do pote da casa e fica separado.</p>
      <div class="form-pe"><button class="btn btn--principal btn--largo" type="button" id="j-salvar">Guardar</button></div>`, corpo => {
      setTimeout(() => $('#j-valor', corpo).focus(), 250);
      $('#j-salvar', corpo).addEventListener('click', () => {
        const valor = lerValor($('#j-valor', corpo).value); if (!valor) { aviso('Falta o valor.'); return; }
        const antes = foto();
        S.lanc.push({ id: nid('l'), tipo: 'saida', pote: 'casa', cat: 'guardar', metaId: m.id, valor, data: HOJE, desc: `Guardei: ${m.nome}`, status: 'pago' });
        fecharFolha(); mudou(`Guardado: ${brl(valor)}.`, antes);
      });
    });
  }

  /* nova dívida */
  function formDivida() {
    abrirFolha('Nova dívida', `
      <label class="campo"><span>Com quem</span><input type="text" id="d-credor" placeholder="Ex.: Cartão da loja"></label>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <label class="campo"><span>Quanto falta pagar</span><input inputmode="decimal" id="d-total" placeholder="R$ 0"></label>
        <label class="campo"><span>Parcela por mês</span><input inputmode="decimal" id="d-parcela" placeholder="R$ 0"></label>
      </div>
      <label class="campo"><span>Todo dia</span><input type="number" id="d-dia" min="1" max="31" value="10"></label>
      <label class="campo"><span>Anotação <small style="font-weight:400">(se quiser)</small></span><input type="text" id="d-obs" placeholder="Ex.: acordo sem juros"></label>
      <div class="form-pe"><button class="btn btn--principal btn--largo" type="button" id="d-salvar">Anotar dívida</button></div>`, corpo => {
      $('#d-salvar', corpo).addEventListener('click', () => {
        const total = lerValor($('#d-total', corpo).value), parcela = lerValor($('#d-parcela', corpo).value), credor = $('#d-credor', corpo).value.trim();
        if (!credor || !total) { aviso('Falta com quem e quanto.'); return; }
        const antes = foto();
        S.dividas.push({ id: nid('d'), credor, obs: $('#d-obs', corpo).value.trim(), total, pagoAntes: 0, parcela: parcela || total, dia: Math.min(31, Math.max(1, Number($('#d-dia', corpo).value) || 10)) });
        fecharFolha(); mudou(`Dívida anotada: ${credor}.`, antes);
      });
    });
  }

  /* detalhes */
  function verVenda(id) {
    const v = S.vendas.find(x => x.id === id); if (!v) return;
    const c = C.venda(S, v);
    abrirFolha(v.cliente || 'Venda', `
      <p class="vazio">${esc(C.data(v.data).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }))}</p>
      <ul class="lista" style="margin-top:10px">${v.itens.map(i => `<li class="item"><span class="item__ic"><img src="${C.sabor(i.sabor).img}" alt="" width="42" height="42"></span><span class="item__corpo"><span class="item__titulo">${i.qtd} × ${esc(C.sabor(i.sabor).nome)} ${i.tam} g</span><span class="item__meta">custa ${centavos(C.custoPote(S, i.sabor, i.tam))} cada pra fazer</span></span><span class="item__valor num">${brl(i.qtd * i.preco)}</span></li>`).join('')}</ul>
      <dl class="conta-mes" style="margin-top:8px">
        ${c.frete ? `<div><dt>Entrega cobrada</dt><dd class="num">${brl(c.frete)}</dd></div>` : ''}
        <div class="total"><dt>Total</dt><dd class="num">${brl(c.total)}</dd></div>
        <div class="menos"><dt>Custo dos potes</dt><dd class="num">− ${brl(c.custo)}</dd></div>
        ${c.entrega ? `<div class="menos"><dt>Entrega (${esc(v.entrega.tipo)})</dt><dd class="num">− ${brl(c.entrega)}</dd></div>` : ''}
        <div class="final"><dt>Deixou</dt><dd class="num">${brl(c.lucro)}</dd></div>
      </dl>
      <div style="display:flex;gap:10px;justify-content:space-between;margin-top:18px">
        <button class="btn btn--perigo" type="button" data-acao="apagar-venda" data-id="${v.id}">Apagar</button>
        ${v.recebido ? `<span class="selo selo--bom-claro">${ic('ok')}Recebido</span>` : `<button class="btn btn--principal" type="button" data-acao="receber" data-id="${v.id}">Recebi</button>`}
      </div>`);
  }
  function verLanc(id) {
    const l = S.lanc.find(x => x.id === id); if (!l) return;
    const c = C.cat(l.cat);
    abrirFolha(l.desc || c.nome, `
      <p class="vazio">${c.ic} ${esc(c.nome)} · ${l.tipo === 'transf' ? 'da Alho e Afeto pra casa' : l.pote === 'casa' ? 'pote da casa' : 'pote da Alho e Afeto'}</p>
      <p class="negocio__valor num" style="margin:14px 0 4px">${grande(l.valor)}</p>
      <p class="vazio">${esc(C.data(l.data).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }))}${l.status === 'previsto' ? ' · ainda não pago' : ''}</p>
      <div style="display:flex;gap:10px;justify-content:space-between;margin-top:18px">
        <button class="btn btn--perigo" type="button" data-acao="apagar-lanc" data-id="${l.id}">Apagar</button>
        ${l.status === 'previsto' ? `<button class="btn btn--principal" type="button" data-acao="pagar" data-id="${l.id}">Paguei</button>` : ''}
      </div>`);
  }

  function menuMais() {
    abrirFolha('Mais', `<ul class="menu-mais">
      ${['contas', 'dividas', 'juntar', 'pote'].map(id => { const r = ROTAS.find(x => x.id === id); const ct = C.contas(S, HOJE); const sub = { contas: ct.atrasadas.length ? `${plural(ct.atrasadas.length, 'conta vencida', 'contas vencidas')} · ${brl0(ct.totalAtrasado)}` : 'A pagar e a receber', dividas: 'Quanto falta e quando acaba', juntar: 'Reserva da casa e do alho', pote: 'Custo do pote, preços e regras' }[id]; return `<li><a href="#${id}" data-acao="fechar">${ic(r.ic)}<span>${esc(r.rot)}<small>${sub}</small></span></a></li>`; }).join('')}
      <li><button type="button" data-acao="restaurar">${ic('relogio')}<span>Voltar ao exemplo<small>Desfaz tudo que você mexeu neste aparelho</small></span></button></li>
    </ul>`);
  }

  /* ─── eventos ────────────────────────────────────────── */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-acao]'); if (!el) return;
    const a = el.dataset.acao, id = el.dataset.id;
    if (a === 'lancar') abrirLancar();
    else if (a === 'fechar') fecharFolha();
    else if (a === 'menu') menuMais();
    else if (a === 'form') ({ vendi: () => formVendi(el.dataset.data), gastei: () => formGastei('gastei'), 'gastei-negocio': () => formGastei('gastei', 'negocio'), conta: () => formGastei('conta'), recebi: formRecebi, paguei: formPaguei, divida: formDivida })[el.dataset.form]();
    else if (a === 'salario') formSalario();
    else if (a === 'guardar') formGuardar(id);
    else if (a === 'pagar') pagar(id);
    else if (a === 'receber') receber(id);
    else if (a === 'ver-venda') verVenda(id);
    else if (a === 'ver-lanc') verLanc(id);
    else if (a === 'apagar-venda') { const antes = foto(); S.vendas = S.vendas.filter(v => v.id !== id); fecharFolha(); mudou('Venda apagada.', antes); }
    else if (a === 'apagar-lanc') { const antes = foto(); S.lanc = S.lanc.filter(l => l.id !== id); fecharFolha(); mudou('Apagado.', antes); }
    else if (a === 'dia') { UI.diaSel = el.dataset.iso || null; vibra(); render(); if (UI.diaSel) setTimeout(() => $('.dia-detalhe')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 30); }
    else if (a === 'todas-vendas') { UI.todasVendas = !UI.todasVendas; render(); }
    else if (a === 'mes') { UI.diaSel = null; const k = el.dataset.chave; UI.mes[k] = C.addMes(UI.mes[k], Number(el.dataset.passo)); render(); }
    else if (a === 'dizimo-base') { S.ajustes.dizimo.base = el.dataset.base; salvar(); render(); }
    else if (a === 'restaurar') { const antes = foto(); S = novoExemplo(); window.SABORES.forEach((sb, i) => Object.assign(sb, SABORES_ORIGINAIS[i])); fecharFolha(); UI.mes = { vendas: C.ym(HOJE), casa: C.ym(HOJE) }; mudou('Voltou ao exemplo.', antes); }
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.item--toque')) { e.preventDefault(); e.target.click(); }
  });
  // ajustes do "Meu pote": salva ao sair do campo
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.custo) { const v = lerValor(t.value); if (v >= 0) { S.custo[t.dataset.custo] = v; salvar(); render(); aviso('Custo atualizado. Tudo foi refeito.'); } }
    else if (t.dataset.ajuste) { const ks = t.dataset.ajuste.split('.'); let o = S.ajustes; while (ks.length > 1) o = o[ks.shift()]; o[ks[0]] = lerValor(t.value); salvar(); render(); aviso('Regra atualizada.'); }
    else if (t.dataset.sabor) { const sb = window.SABORES.find(s => s.id === t.dataset.sabor); sb[t.dataset.campo] = lerValor(t.value); S.precos = window.SABORES.map(s => ({ id: s.id, p250: s.p250, p500: s.p500, tempero: s.tempero })); salvar(); render(); aviso('Sabor atualizado.'); }
  });

  // preços e temperos editados voltam ao abrir
  function aplicarPrecos() { if (S.precos) for (const p of S.precos) { const sb = window.SABORES.find(s => s.id === p.id); if (sb) Object.assign(sb, p); } }

  window.addEventListener('hashchange', () => { fecharFolha(); render(); });
  aplicarPrecos();
  montarNav();
  render();
})();
