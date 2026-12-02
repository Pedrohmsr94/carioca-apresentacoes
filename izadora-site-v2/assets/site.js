/* ==========================================================================
   Izadora Tannus · site v2 · comportamento compartilhado por todas as páginas
   Carioca's Consultoria · 01/12/2026
   Cada parte só roda se o elemento dela existir na página.
   ========================================================================== */
(() => {
  'use strict';
  const ZAP = '5518997191509';
  const zapUrl = (t) => 'https://wa.me/' + ZAP + '?text=' + encodeURIComponent(t);
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- links do WhatsApp com a mensagem certa ---------- */
  $$('.js-zap').forEach(a => { a.href = zapUrl(a.dataset.zap); });

  /* ---------- topo, gaveta e botão flutuante ---------- */
  const topo = $('#topo'), zap = $('#zap'), gaveta = $('#gaveta'), menuBtn = $('.menu-btn');
  let yAnt = scrollY;
  const aoRolar = () => {
    const y = scrollY, desce = y > yAnt + 4, sobe = y < yAnt - 4;
    topo.classList.toggle('solido', y > 30);
    if (zap) zap.classList.toggle('ver', y > innerHeight * .7);
    if (!gaveta.classList.contains('aberta') && !topo.contains(document.activeElement)) {
      if (desce && y > innerHeight * .9) topo.classList.add('recolhido');
      else if (sobe || y < innerHeight * .5) topo.classList.remove('recolhido');
    }
    if (Math.abs(y - yAnt) > 4) yAnt = y;
  };
  addEventListener('scroll', aoRolar, { passive: true }); aoRolar();
  const fecharGaveta = () => { gaveta.classList.remove('aberta'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Abrir o menu'); document.body.style.overflow = ''; };
  menuBtn.addEventListener('click', () => {
    const abrir = menuBtn.getAttribute('aria-expanded') !== 'true';
    gaveta.classList.toggle('aberta', abrir); menuBtn.setAttribute('aria-expanded', String(abrir));
    menuBtn.setAttribute('aria-label', abrir ? 'Fechar o menu' : 'Abrir o menu'); document.body.style.overflow = abrir ? 'hidden' : '';
    if (abrir) setTimeout(() => $('a', gaveta).focus(), 300);
  });
  $$('a', gaveta).forEach(a => a.addEventListener('click', fecharGaveta));
  addEventListener('keydown', e => { if (e.key === 'Escape' && gaveta.classList.contains('aberta')) { fecharGaveta(); menuBtn.focus(); } });

  /* ---------- o mapa da página (só na home): acende a seção atual ---------- */
  const mapa = $('#mapa');
  if (mapa) {
    const mapaOl = $('ol', mapa), marcaveis = $$('a', mapa);
    const ioNav = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const id = '#' + e.target.id;
      marcaveis.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === id)));
      mapa.classList.toggle('no-azul', e.target.classList.contains('azul'));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach(s => ioNav.observe(s));
    const progresso = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      mapaOl.style.setProperty('--prog', (max > 0 ? Math.min(100, scrollY / max * 100) : 0).toFixed(1) + '%');
      mapa.classList.toggle('ver', scrollY > innerHeight * .55);
    };
    addEventListener('scroll', progresso, { passive: true }); progresso();
  }


  /* ======================================================================
     MICRODETALHES (das referências de UI: raivcoo, uizze/Lawhive, Farm)
     ====================================================================== */
  // as notas à mão se escrevem, o manuscrito do título também
  $$('.nota-margem').forEach(n => n.classList.add('tinta'));
  $$('.hero-pag h1 .mao, .artigo-topo h1 .mao').forEach(n => { n.classList.add('tinta'); n.style.setProperty('--atraso', '.55s'); n.style.setProperty('--dur', '1.5s'); });
  // a citação ganha o marca-texto
  $$('.corpo blockquote').forEach(q => { if (!q.querySelector('.realce')) q.innerHTML = '<span class="realce">' + q.innerHTML + '</span>'; });

  // títulos que sobem palavra por palavra quando entram na tela
  const ioSobe = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('escrito'); ioSobe.unobserve(e.target); } }), { threshold: .35 });
  if (!reduz) {
    $$('.hero-pag h1, .artigo-topo h1, .crenca h2, .ficha-s h2, .cab h2, .chamada h2, .fecho-manifesto .grande, .relato__texto h2, .tres-jeitos h3, .momento h3').forEach(el => {
      const quebra = (no) => [...no.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            const s = document.createElement('span'); s.className = 's';
            const i = document.createElement('span'); i.className = 's__i'; i.textContent = p;
            s.appendChild(i); frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('mao') && !n.classList.contains('s')) quebra(n);
      });
      quebra(el);
      el.classList.add('sobe');
      $$('.s__i', el).forEach((s, i) => s.style.setProperty('--d', (Math.min(i, 18) * .04).toFixed(2) + 's'));
      ioSobe.observe(el);
    });
  }

  // cartões que assentam como papel, um depois do outro
  const ioAssenta = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('escrito'); ioAssenta.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -4% 0px' });
  if (!reduz) {
    $$('.momentos > li, .acervo > li, .escada > li, .fora > div, .tres-jeitos > li, .respostas > li').forEach(el => {
      const i = [...el.parentElement.children].indexOf(el);
      el.classList.add('assenta'); el.style.setProperty('--d', (i % 6 * .09).toFixed(2) + 's');
      ioAssenta.observe(el);
    });
  }

  // as ilustrações se desenham a traço, na mesma caneta da linha
  const ioIlu = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('escrito'); ioIlu.unobserve(e.target); } }), { threshold: .4 });
  if (!reduz) {
    $$('.ilu').forEach(svg => {
      svg.querySelectorAll('path, circle, ellipse, rect, line, polyline').forEach((f, k) => { f.setAttribute('pathLength', '100'); f.style.setProperty('--d', (k * .12).toFixed(2) + 's'); });
      svg.classList.add('desenha'); ioIlu.observe(svg);
    });
  }

  // carrossel de arrastar (os momentos, no celular): o cartão que está fora da tela entra junto com o primeiro.
  // Quem arrasta não pode dar com um cartão em branco esperando a animação começar
  const ioTrilho = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    $$('.assenta, .sobe, .ilu.desenha, .tinta, .realce', e.target).forEach(el => el.classList.add('escrito'));
    ioTrilho.unobserve(e.target);
  }), { threshold: .2 });
  if (!reduz) $$('.momentos').forEach(u => ioTrilho.observe(u));

  // o papel que leva um ponto da linha avisa quando assentou, e a linha se refaz com ele no lugar final
  // (antes de assentar ele está 26px abaixo e girado: o laço em volta do selo saía torto, em cima do título)
  $$('.assenta').filter(el => el.matches('[data-fio]') || el.querySelector('[data-fio]')).forEach(el => {
    const assentou = (e) => {
      // só a transição de assentar (com .escrito) conta: na carga o cartão também transiciona, descendo pro estado de espera
      if (e.target !== el || e.propertyName !== 'translate' || !el.classList.contains('escrito')) return;
      el.removeEventListener('transitionend', assentou);
      document.dispatchEvent(new Event('fio:refaz'));
    };
    el.addEventListener('transitionend', assentou);
  });

  // a luz que segue o cursor nos cartões (a lâmpada do raivcoo)
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.momento, .postal').forEach(el => el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px'); el.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
    }));
  }

  // nada anda sozinho: o selo gira e a faixa corre só enquanto a pessoa rola a página
  // (e voltam junto quando ela sobe). Parou de rolar, parou tudo.
  const trilhos = $$('.faixa-corrida__trilho');
  const giram = $$('.selo--gira');
  if (!reduz && (giram.length || trilhos.length)) {
    let pend = false;
    const mexe = () => {
      pend = false;
      // o giro vai só nos selos que giram: no <html> ele obrigava o navegador a recalcular a página inteira a cada quadro
      const g = (scrollY * .14).toFixed(1); giram.forEach(s => s.style.setProperty('--giro', g));
      trilhos.forEach(t => { const meio = t.scrollWidth / 2; if (meio) t.style.setProperty('--fx', (-((scrollY * .42) % meio)).toFixed(1) + 'px'); });
    };
    addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(mexe); } }, { passive: true });
    mexe();
  }

  // a busca dos conteúdos mostra exemplos digitando sozinhos (como o campo do Lawhive)
  const busca = $('#busca');
  if (busca && !reduz) {
    const ex = ['união estável', 'pacto antenupcial', 'segunda união', 'testamento', 'regime de bens', 'enteado é herdeiro?'];
    let ie = 0, ic = 0, apaga = false, tm = null;
    const base = 'Buscar: ', original = busca.placeholder;
    const roda = () => {
      if (document.activeElement === busca || busca.value) { busca.placeholder = original; return; }
      const alvo = ex[ie];
      if (!apaga) { ic++; busca.placeholder = base + alvo.slice(0, ic); if (ic >= alvo.length) { apaga = true; tm = setTimeout(roda, 1800); return; } tm = setTimeout(roda, 55 + Math.random() * 45); }
      else { ic -= 2; busca.placeholder = base + alvo.slice(0, Math.max(0, ic)); if (ic <= 0) { apaga = false; ie++; if (ie >= ex.length) { busca.placeholder = original; return; } tm = setTimeout(roda, 300); return; } tm = setTimeout(roda, 22); }
    };
    setTimeout(roda, 1200);
  }

  /* ---------- a tinta escreve quando aparece ---------- */
  const ioTinta = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('escrito'); ioTinta.unobserve(e.target); } }), { threshold: .6, rootMargin: '0px 0px -8% 0px' });
  $$('.tinta, .realce, .varal, .devolutiva, .assenta').filter(el => !el.closest('.capa')).forEach(el => ioTinta.observe(el));

  /* ---------- capa da home: as palavras se juntam ---------- */
  const capa = $('.capa'), h1 = $('#t-capa');
  if (capa && h1) {
    if (!reduz) {
      const quebra = (no) => {
        [...no.childNodes].forEach(n => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(p => {
              if (!p) return;
              if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
              const s = document.createElement('span'); s.className = 'pal'; s.textContent = p; frag.appendChild(s);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) quebra(n);
        });
      };
      quebra(h1);
      $$('.pal', h1).forEach((s, i, all) => {
        const fim = i >= all.length - 2;  // "se desfaz." chega por último, de mais longe
        const k = fim ? 1.8 : 1;
        s.style.setProperty('--dx', ((Math.sin(i * 12.9) * 26) * k).toFixed(1) + 'px');
        s.style.setProperty('--dy', ((Math.cos(i * 7.3) * 18 + 8) * k).toFixed(1) + 'px');
        s.style.setProperty('--rz', (Math.sin(i * 3.1) * 4 * k).toFixed(1) + 'deg');
        s.style.setProperty('--d', (0.05 + i * 0.045 + (fim ? .25 : 0)).toFixed(2) + 's');
      });
    }
    const iniciarCapa = () => requestAnimationFrame(() => requestAnimationFrame(() => capa.classList.add('pronta')));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(iniciarCapa); else iniciarCapa();
  }

  /* ---------- abas: estações da família ---------- */
  const abasTablist = (lista, abaSel, aoTrocar) => {
    if (!lista) return;
    const abas = $$(abaSel, lista);
    const escolher = (aba, foco) => {
      abas.forEach(a => {
        const sel = a === aba; a.setAttribute('aria-selected', String(sel)); a.tabIndex = sel ? 0 : -1;
        const p = document.getElementById(a.getAttribute('aria-controls')); if (!p) return;
        p.hidden = !sel;
        if (sel && !reduz) { p.classList.remove('entrando'); void p.offsetWidth; p.classList.add('entrando'); }
      });
      if (foco) aba.focus();
      if (aoTrocar) aoTrocar(aba);
    };
    abas.forEach((a, i) => {
      a.addEventListener('click', () => escolher(a, false));
      a.addEventListener('keydown', e => {
        const vert = lista.getAttribute('aria-orientation') === 'vertical';
        const prox = vert ? 'ArrowDown' : 'ArrowRight', ant = vert ? 'ArrowUp' : 'ArrowLeft';
        let j = null;
        if (e.key === prox) j = (i + 1) % abas.length;
        else if (e.key === ant) j = (i - 1 + abas.length) % abas.length;
        else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = abas.length - 1;
        if (j !== null) { e.preventDefault(); escolher(abas[j], true); }
      });
    });
  };
  abasTablist($('.estacoes'), '.estacao', (aba) => {
    // o anel da estação escolhida é do CSS; a linha só passa pelos pontos (o laço dela por cima fazia um anel duplo).
    // O painel novo muda a altura da página, por isso a linha se refaz
    document.dispatchEvent(new Event('fio:refaz'));
    if (matchMedia('(max-width: 979px)').matches) {
      const p = document.getElementById(aba.getAttribute('aria-controls'));
      const r = p.getBoundingClientRect();
      if (r.top > innerHeight * .75 || r.bottom < 80) p.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    }
  });
  abasTablist($('.abas'), '.aba');

  /* ---------- fotos que chegam sem tranco ---------- */
  $$('img[loading="lazy"]').forEach(im => {
    const ok = () => im.classList.add('pronta');
    if (im.complete && im.naturalWidth) ok(); else { im.addEventListener('load', ok, { once: true }); im.addEventListener('error', ok, { once: true }); }
  });

  /* ---------- a conversa: escreva e mande pelo WhatsApp ---------- */
  const form = $('#compor');
  if (form) {
    const msg = $('#msg'), erro = $('#msg-erro'), okMsg = $('#msg-ok'), conversa = $('.conversa');
    const h = new Date().getHours(), saud = $('#saudacao');
    if (saud) saud.textContent = h >= 5 && h < 12 ? 'Bom dia!' : h >= 12 && h < 18 ? 'Boa tarde!' : 'Boa noite!';
    if (!reduz && conversa) {
      conversa.classList.add('esperando');
      new IntersectionObserver((es, o) => es.forEach(e => {
        if (!e.isIntersecting) return; o.disconnect();
        setTimeout(() => {
          conversa.classList.remove('esperando'); conversa.classList.add('chegou');
          const n = $('.balao .mao', conversa); if (n) { n.classList.add('tinta'); requestAnimationFrame(() => setTimeout(() => n.classList.add('escrito'), 450)); }
        }, 1500);
      }), { threshold: .45 }).observe(conversa);
    }
    const crescer = () => { msg.style.height = 'auto'; msg.style.height = Math.min(340, msg.scrollHeight + 2) + 'px'; };
    msg.addEventListener('input', crescer);
    $$('[data-sugestao]').forEach(b => b.addEventListener('click', () => {
      msg.value = b.dataset.sugestao + (msg.value.trim() ? '\n' + msg.value.trim() : ' ');
      msg.focus(); msg.setSelectionRange(msg.value.length, msg.value.length); erro.textContent = ''; crescer();
    }));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const t = msg.value.trim();
      if (t.length < 4) { erro.textContent = 'Escreve pelo menos uma frase, ou escolhe uma das situações acima.'; msg.focus(); return; }
      erro.textContent = '';
      window.open(zapUrl('Olá, Izadora! Vim pelo seu site.\n\n' + t), '_blank', 'noopener');
      okMsg.classList.add('ver');
    });
    msg.addEventListener('input', () => { if (erro.textContent) erro.textContent = ''; });
    if (!reduz) {
      const exemplos = ['Vou casar em março e a gente nunca falou de dinheiro.', 'Moro junto há seis anos. Isso já é união estável?', 'Ele tem filhos do primeiro casamento. Eu tenho os meus.', 'Quero fazer um testamento pros meus filhos.', 'A empresa é da família e ninguém sabe quem decide.'];
      let ie = 0, ic = 0, apagando = false, timer = null, ativo = false, feito = false;
      const passo = () => {
        if (document.activeElement === msg || msg.value) { msg.placeholder = exemplos[0]; feito = true; return; }
        const alvo = exemplos[ie];
        if (!apagando) { ic++; msg.placeholder = alvo.slice(0, ic); if (ic >= alvo.length) { apagando = true; timer = setTimeout(passo, 2200); return; } timer = setTimeout(passo, 38 + Math.random() * 40); }
        else { ic -= 2; msg.placeholder = alvo.slice(0, Math.max(0, ic)); if (ic <= 0) { apagando = false; ie++; if (ie >= exemplos.length) { ie = 0; msg.placeholder = exemplos[0]; feito = true; return; } timer = setTimeout(passo, 380); return; } timer = setTimeout(passo, 16); }
      };
      new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting && !ativo && !feito) { ativo = true; ic = 0; passo(); }
        else if (!e.isIntersecting && ativo) { ativo = false; clearTimeout(timer); msg.placeholder = exemplos[ie]; }
      }), { threshold: .3 }).observe(form);
    }
  }

  /* ---------- conteúdos: busca e linhas ---------- */
  const acervo = $('#acervo');
  if (acervo) {
    const cartoes = $$('[data-linha]', acervo), busca = $('#busca'), chips = $$('.linhas button'), vazio = $('#acervo-vazio'), conta = $('#acervo-conta');
    let linha = 'todas';
    const sem = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const filtrar = () => {
      const q = sem(busca ? busca.value.trim() : '');
      let n = 0;
      cartoes.forEach(c => {
        const ok = (linha === 'todas' || c.dataset.linha === linha) && (!q || sem(c.textContent).includes(q));
        c.hidden = !ok; if (ok) n++;
      });
      if (vazio) vazio.hidden = n > 0;
      if (conta) conta.textContent = n === 1 ? '1 conteúdo' : n + ' conteúdos';
    };
    chips.forEach(b => b.addEventListener('click', () => {
      linha = b.dataset.filtro; chips.forEach(x => x.setAttribute('aria-pressed', String(x === b))); filtrar();
    }));
    if (busca) busca.addEventListener('input', filtrar);
    filtrar();
  }

  /* ---------- artigo: índice que acompanha a leitura ---------- */
  const indice = $('#indice');
  if (indice) {
    const itens = $$('a', indice), alvos = itens.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    const ioInd = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      itens.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + e.target.id)));
    }), { rootMargin: '-20% 0px -70% 0px' });
    alvos.forEach(a => ioInd.observe(a));
  }

  /* ---------- compartilhar: WhatsApp e copiar o link ---------- */
  const aviso = $('#aviso');
  const avisar = (t) => { if (!aviso) return; aviso.textContent = t; aviso.classList.add('ver'); clearTimeout(avisar.t); avisar.t = setTimeout(() => aviso.classList.remove('ver'), 2600); };
  $$('[data-compartilhar]').forEach(b => {
    const titulo = b.dataset.titulo || document.title;
    if (b.dataset.compartilhar === 'zap') b.href = 'https://wa.me/?text=' + encodeURIComponent(titulo + '\n' + location.href);
    if (b.dataset.compartilhar === 'copiar') b.addEventListener('click', async () => {
      const copiouAntigo = () => { const ta = document.createElement('textarea'); ta.value = location.href; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0'; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove(); return ok; };
      try { await navigator.clipboard.writeText(location.href); avisar('Link copiado. É só colar onde quiser.'); }
      catch (e) { avisar(copiouAntigo() ? 'Link copiado. É só colar onde quiser.' : 'Não deu pra copiar automaticamente. O link está na barra do navegador.'); }
    });
  });

  /* ======================================================================
     A LINHA DA FAMÍLIA
     Uma linha só por página. Na home ela nasce dando uma volta solta em torno
     da família da capa; nas outras páginas ela nasce no primeiro ponto
     marcado. Desce acompanhando a leitura, passa pelos pontos com data-fio,
     circula o que tem data-laco e termina num coração.
     ====================================================================== */
  const svg = $('#fio'), linha = $('#fio-linha'), grad = $('#fio-cor');
  if (!svg || !linha) return;
  const img = $('#capa-img'), nota = $('#capa-nota');
  const FAMILIA = { cx: .55, cy: .5, rx: .5, ry: .47 };   // em fração do arquivo da capa
  let comp = 0, amL = [], amY = [], amP = [], desenhado = 0, alvoDesenho = 0, introFeita = reduz, rafId = 0, introLen = 0;

  const pontoNaFoto = (fx, fy) => {
    const r = img.getBoundingClientRect();
    const nw = img.naturalWidth || 1333, nh = img.naturalHeight || 1777;
    const esc = Math.max(r.width / nw, r.height / nh);
    const w = nw * esc, h = nh * esc;
    const pos = getComputedStyle(img).objectPosition.split(' ');
    const px = parseFloat(pos[0]) / 100, py = parseFloat(pos[1] || '50%') / 100;
    return { x: r.left + (r.width - w) * px + fx * w, y: r.top + scrollY + (r.height - h) * py + fy * h };
  };
  const centro = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2 }; };

  const curva = (P) => {
    if (P.length < 2) return { d: '', S: [] };
    let d = 'M' + P[0].x.toFixed(1) + ' ' + P[0].y.toFixed(1);
    const S = [{ x: P[0].x, y: P[0].y }];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      // tangente limitada pelo tamanho do trecho: trecho longo não empurra o curto
      const seg = Math.hypot(p2.x - p1.x, p2.y - p1.y), lim = (v) => { const m = Math.hypot(v.x, v.y), k = m > seg * .42 ? seg * .42 / m : 1; return { x: v.x * k, y: v.y * k }; };
      const t1 = lim({ x: (p2.x - p0.x) / 6, y: (p2.y - p0.y) / 6 }), t2 = lim({ x: (p3.x - p1.x) / 6, y: (p3.y - p1.y) / 6 });
      const c1 = { x: p1.x + t1.x, y: p1.y + t1.y }, c2 = { x: p2.x - t2.x, y: p2.y - t2.y };
      d += ' C' + c1.x.toFixed(1) + ' ' + c1.y.toFixed(1) + ' ' + c2.x.toFixed(1) + ' ' + c2.y.toFixed(1) + ' ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
      for (let k = 1; k <= 12; k++) {
        const u = k / 12, v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, e = u * u * u;
        S.push({ x: a * p1.x + b * c1.x + c * c2.x + e * p2.x, y: a * p1.y + b * c1.y + c * c2.y + e * p2.y });
      }
    }
    return { d, S };
  };

  // o arco que abriga a família: entra pela direita, passa por cima de todas as
  // cabeças e desce pelo lado esquerdo, sem cruzar rosto nem perna
  const abraco = () => {
    const P = [];
    for (let a = 14; a >= -194; a -= 13) {
      const t = a * Math.PI / 180, k = 1 + Math.sin(a * .07) * .025;
      const rx = innerWidth < 900 ? FAMILIA.rx * 1.07 : FAMILIA.rx;
      P.push(pontoNaFoto(FAMILIA.cx + Math.cos(t) * rx * k, FAMILIA.cy + Math.sin(t) * FAMILIA.ry * k));
    }
    // a caneta começa dentro da tela: o que cairia fora da borda direita não é desenhado
    const W = document.documentElement.clientWidth;
    while (P.length > 3 && P[0].x > W - 24) P.shift();
    return P;
  };
  // um círculo de caneta em volta de um ponto (ou de uma palavra), como quem marca uma data
  const laco = (c, rx, ry) => {
    ry = ry || rx;
    return [
      { x: c.x - rx * .25, y: c.y - ry * 1.08 }, { x: c.x + rx * 1.02, y: c.y - ry * .2 }, { x: c.x + rx * .12, y: c.y + ry * 1.02 },
      { x: c.x - rx * 1.06, y: c.y + ry * .1 }, { x: c.x - rx * .1, y: c.y - ry * .96 }, { x: c.x + rx * .55, y: c.y - ry * .78 },
    ];
  };
  // uma volta inteira em torno de uma palavra ou de uma caixa: entra pela esquerda, roda no
  // sentido do relógio, cruza o próprio começo e sai de novo pela esquerda, de volta ao trilho
  const lacoLargo = (c, rx, ry) => {
    const P = [];
    for (let a = 190; a <= 560; a += 20) {
      const t = a * Math.PI / 180, k = 1 + Math.sin(a * .045) * .03;
      P.push({ x: c.x + Math.cos(t) * rx * k, y: c.y + Math.sin(t) * ry * k });
    }
    return P;
  };
  // volta em torno de um texto: um quadrado de cantos bem redondos (superelipse de grau 4). A elipse
  // passa por dentro dos cantos da caixa e cortava a primeira e a última letra; esta contém os cantos
  // sem precisar ficar muito mais alta que o texto
  const lacoTexto = (c, rx, ry) => {
    const P = [];
    for (let a = 190; a <= 560; a += 12) {
      const t = a * Math.PI / 180, co = Math.cos(t), si = Math.sin(t), k = 1 + Math.sin(a * .045) * .025;
      P.push({ x: c.x + Math.sign(co) * Math.sqrt(Math.abs(co)) * rx * k, y: c.y + Math.sign(si) * Math.sqrt(Math.abs(si)) * ry * k });
    }
    return P;
  };
  // coração num traço só: chega por baixo, sobe pelo lado esquerdo, faz os dois
  // lobos, volta à ponta e sai num floreio, como quem assina um bilhete
  const coracao = (c, s) => [
    { x: c.x - s * .7, y: c.y + s * 1.55 }, { x: c.x, y: c.y + s }, { x: c.x - s * .9, y: c.y + s * .05 },
    { x: c.x - s * .88, y: c.y - s * .62 }, { x: c.x - s * .4, y: c.y - s * .92 }, { x: c.x, y: c.y - s * .48 },
    { x: c.x + s * .4, y: c.y - s * .92 }, { x: c.x + s * .88, y: c.y - s * .62 }, { x: c.x + s * .9, y: c.y + s * .05 },
    { x: c.x + s * .05, y: c.y + s * .98 }, { x: c.x + s * .7, y: c.y + s * 1.3 }, { x: c.x + s * 1.7, y: c.y + s * 1.12 },
  ];

  const montar = () => {
    // encolhe o desenho antes de medir: senão a página nunca diminui depois que a fonte carrega
    svg.style.height = '0px'; svg.setAttribute('height', 0);
    const doc = document.documentElement;
    doc.classList.add('medindo');
    const H = doc.scrollHeight, W = doc.clientWidth;
    svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.style.height = H + 'px';
    const mob = W < 900;
    const primeiroNo = $('main .no');
    const trilhoX = primeiroNo ? centro(primeiroNo).x : 11;
    const P = [];
    let topoLinha = 0;

    if (img && nota && capa) {
      // home: o arco em volta da família, a nota sublinhada e a descida até o trilho
      const capaBase = capa.getBoundingClientRect().bottom + scrollY;
      abraco().forEach(p => P.push(p));
      const nr = nota.getBoundingClientRect(), nTop = nr.top + scrollY, ult = P[P.length - 1];
      if (!mob) {
        const acoes = $('.capa__acoes').getBoundingClientRect();
        P.push({ x: Math.min(ult.x - 40, acoes.right + 60), y: acoes.bottom + scrollY + 34 });
        P.push({ x: nr.right + 6, y: nTop + nr.height + 6 }, { x: nr.left + nr.width * .5, y: nTop + nr.height + 9 }, { x: nr.left - 8, y: nTop + nr.height + 7 });
        P.push({ x: trilhoX + 18, y: Math.min(capaBase - 24, nTop + nr.height + 90) }, { x: trilhoX, y: capaBase + 40 });
      } else {
        P.push({ x: trilhoX + 2, y: ult.y + 80 }, { x: trilhoX, y: capaBase + 40 });
      }
      topoLinha = capaBase - 40;
    }

    // os pontos marcados, em ordem de documento. Na linha do tempo do
    // computador, a linha entra na altura do eixo e volta por fora dos anos.
    let ultimoY = P.length ? P[P.length - 1].y : -1;
    const anos = $('.anos'), ar = anos ? anos.getBoundingClientRect() : null;
    const eixo = ar ? ar.top + scrollY + 29 : 0, baseAnos = ar ? ar.bottom + scrollY : 0;
    const pontosAno = $$('.ano .ponto');
    $$('[data-fio]').forEach(n => {
      const tipo = n.dataset.fio;
      if (tipo === 'fim' || n.offsetParent === null && !n.classList.contains('no') && !n.closest('.ano')) return;
      if (tipo === 'sublinha') {
        // duas passadas de caneta sob a última linha da frase, como quem grifa o que importa.
        // A caneta entra já na altura do grifo, pela beirada da linha inteira (rótulo e frase),
        // pra nunca atravessar letra; a volta fica só sob a frase e sai por baixo do rótulo.
        const rg = document.createRange(); rg.selectNodeContents(n);
        const ls = [...rg.getClientRects()].filter(r => r.width > 2);
        if (!ls.length) return;
        const ln = ls[ls.length - 1], yU = ln.bottom + scrollY + 3, L = ln.left, R = ln.right;
        if (yU < ultimoY - 4) return;
        const linhaToda = n.closest('.item'), Lr = Math.min(L, linhaToda ? linhaToda.getBoundingClientRect().left - 8 : L);
        P.push({ x: trilhoX, y: yU - 90 }, { x: trilhoX + 6, y: yU - 30 }, { x: Lr - 20, y: yU + 1 }, { x: Lr, y: yU + 3 },
               { x: (Lr + R) / 2, y: yU + 4.5 }, { x: R + 10, y: yU + 2.5 }, { x: R - 18, y: yU + 8.5 }, { x: (L + R) / 2 + 10, y: yU + 10 },
               { x: L - 6, y: yU + 10 }, { x: Lr + 4, y: yU + 10.5 }, { x: Lr - 22, y: yU + 22 }, { x: trilhoX + 12, y: yU + 66 }, { x: trilhoX, y: yU + 120 });
        ultimoY = Math.max(ultimoY, yU + 120);
        return;
      }
      if (n.dataset.laco === 'texto' || n.dataset.laco === 'caixa') {
        const alvo = n.dataset.lacoAlvo ? n.querySelector(n.dataset.lacoAlvo) || n : n;
        let r = alvo.getBoundingClientRect();
        if (n.dataset.laco === 'texto') { const rg = document.createRange(); rg.selectNodeContents(n); const tr = rg.getBoundingClientRect(); if (tr.width) r = tr; }
        const cc = { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2 };
        if (cc.y < ultimoY - 4) return;
        let rx = r.width / 2 + (mob ? 12 : 18), ry = r.height / 2 + (mob ? 10 : 13);
        rx = Math.min(rx, (W - 10) / 2); cc.x = Math.min(Math.max(cc.x, rx * 1.03 + 4), W - rx * 1.03 - 4);
        const ehTexto = n.dataset.laco === 'texto';
        if (ehTexto) {
          // a volta tem que conter os cantos da caixa: (a/rx)^4 + (b/ry)^4 <= 1. Com a largura no teto
          // (celular, frase em duas linhas) quem cresce é a altura
          const a = r.width / 2 + 3, b = r.height / 2 + 3, q = 1 - Math.pow(Math.min(.96, a / rx), 4);
          ry = Math.max(ry, b / Math.pow(q, .25));
        }
        P.push({ x: trilhoX, y: cc.y - ry - 70 }, { x: trilhoX + 6, y: cc.y - ry * 1.15 });
        (ehTexto ? lacoTexto : lacoLargo)(cc, rx, ry).forEach(p => P.push(p));
        // no texto a saída desce colada no trilho: em diagonal ela raspava a primeira letra da linha de baixo
        P.push(ehTexto ? { x: trilhoX + 4, y: cc.y + ry * 1.05 } : { x: trilhoX + 12, y: cc.y + ry * .85 }, { x: trilhoX, y: cc.y + ry + 70 });
        ultimoY = Math.max(ultimoY, cc.y + ry + 70);
        return;
      }
      const c = centro(n);
      if (tipo === '2') {
        if (mob) { c.x = trilhoX; }
        else if (n === pontosAno[0]) { P.push({ x: trilhoX, y: eixo - 96 }, { x: trilhoX + 6, y: eixo - 34 }, { x: trilhoX + 34, y: eixo - 4 }); }
      } else { if (c.y < ultimoY - 4) return; if (n.dataset.laco === undefined) c.x = trilhoX; }
      if (n.dataset.laco !== undefined) {
        const tm = n.closest('.ano') ? n.parentElement.querySelector('time') : (n.dataset.laco === 'si' ? n : null);
        if (tm) {
          const r = tm.getBoundingClientRect(), cc = { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2 };
          const vertical = mob || !n.closest('.ano');
          if (!vertical) P.push(c); else P.push({ x: trilhoX, y: cc.y - r.height * 1.6 }, { x: trilhoX + 14, y: cc.y - r.height * .95 });
          laco(cc, r.width / 2 + (mob ? 12 : 16), r.height / 2 + (mob ? 9 : 11)).forEach(p => P.push(p));
          if (vertical) P.push({ x: trilhoX, y: cc.y + r.height });
        } else { const rr = +n.dataset.laco || 18; c.x = Math.max(c.x, rr * 1.06 + 3); laco(c, rr).forEach(p => P.push(p)); }
      } else P.push(c);
      if (anos && tipo === '2' && !mob && n === pontosAno[pontosAno.length - 1]) {
        P.push({ x: ar.right + 26, y: eixo + 30 }, { x: ar.right + 30, y: baseAnos - 24 }, { x: ar.right + 4, y: baseAnos + 20 },
               { x: ar.right - 70, y: baseAnos + 30 }, { x: trilhoX + 70, y: baseAnos + 34 }, { x: trilhoX + 14, y: baseAnos + 64 }, { x: trilhoX, y: baseAnos + 120 });
      }
      ultimoY = Math.max(ultimoY, P[P.length - 1].y);
    });
    // o fim: um coração antes da assinatura
    const fim = $('[data-fio="fim"]');
    if (fim) { const c = centro(fim), s = mob ? 15 : 21; c.x = trilhoX; P.push({ x: c.x, y: c.y - s * 2.4 }); coracao({ x: c.x + s * 1.25, y: c.y }, s).forEach(p => P.push(p)); }
    doc.classList.remove('medindo');
    if (P.length < 2) { linha.setAttribute('d', ''); comp = 0; return; }

    const { d, S } = curva(P);
    linha.setAttribute('d', d);
    comp = linha.getTotalLength();
    linha.style.strokeDasharray = comp + ' ' + comp;
    // comprimento acumulado e o ponto mais baixo já alcançado, amostra a amostra
    amL = [0]; amY = [S[0].y]; amP = S; let soma = 0, maxY = S[0].y;
    for (let i = 1; i < S.length; i++) { soma += Math.hypot(S[i].x - S[i - 1].x, S[i].y - S[i - 1].y); maxY = Math.max(maxY, S[i].y); amL.push(soma); amY.push(maxY); }
    const esc = soma ? comp / soma : 1; for (let i = 0; i < amL.length; i++) amL[i] *= esc;
    // na chegada se desenha a capa inteira (home) ou o que já está na tela
    introLen = topoLinha ? comprimentoAte(topoLinha) : 0;

    // a tinta é coral queimado no claro e coral aceso nos fundos escuros
    grad.setAttribute('y2', H);
    const paradas = [];
    $$('main > section, main > header, main > article, main > div, footer').forEach(s => {
      const r = s.getBoundingClientRect(), y0 = (r.top + scrollY) / H, y1 = (r.bottom + scrollY) / H;
      const cor = (s.classList.contains('azul') || s.classList.contains('escuro') || s.tagName === 'FOOTER') ? '#F0937C' : '#CC5E46';
      paradas.push([y0, cor], [y1, cor]);
    });
    grad.innerHTML = paradas.map(([o, c]) => '<stop offset="' + Math.min(1, Math.max(0, o)).toFixed(5) + '" stop-color="' + c + '"/>').join('');
    atualizar(true);
  };

  // até onde a linha pode ir quando a leitura chegou na altura y
  const comprimentoAte = (y) => {
    let lo = 0, hi = amY.length - 1;
    if (hi < 0) return 0;
    if (amY[hi] <= y) return comp;
    while (lo < hi) { const m = (lo + hi) >> 1; if (amY[m] < y) lo = m + 1; else hi = m; }
    return Math.min(comp, amL[lo]);
  };
  // o ponto da linha num comprimento L (pra ponta da caneta)
  const pontoEm = (L) => {
    let lo = 1, hi = amL.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (amL[m] < L) lo = m + 1; else hi = m; }
    const a = amP[lo - 1], b = amP[lo], span = (amL[lo] - amL[lo - 1]) || 1, u = Math.min(1, Math.max(0, (L - amL[lo - 1]) / span));
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
  };
  const ponta = $('#fio-ponta'), halo = $('#fio-halo');
  const pintar = () => {
    linha.style.strokeDashoffset = (comp - desenhado).toFixed(1);
    if (reduz || !comp || !ponta) return;
    const parada = desenhado < 2 || desenhado > comp - 2;
    ponta.classList.toggle('parada', parada); halo.classList.toggle('parada', parada);
    if (!parada) { const q = pontoEm(desenhado); ponta.setAttribute('cx', q.x); ponta.setAttribute('cy', q.y); halo.setAttribute('cx', q.x); halo.setAttribute('cy', q.y); }
  };
  const alcance = () => Math.max(introLen, comprimentoAte(scrollY + innerHeight * .62));
  const atualizar = (imediato) => {
    if (reduz) { desenhado = comp; pintar(); return; }
    alvoDesenho = alcance();
    if (!introFeita) return;
    // linha refeita: o comprimento já desenhado era de outro caminho e não se compara com o novo.
    // A ponta vai direto pro ponto de leitura (com o max, ela passava do ponto e se apagava na rolagem seguinte)
    if (imediato) { desenhado = alvoDesenho; pintar(); return; }
    if (!rafId) rafId = requestAnimationFrame(seguir);
  };
  const seguir = () => {
    rafId = 0;
    const dif = alvoDesenho - desenhado;
    if (Math.abs(dif) < .5) { desenhado = alvoDesenho; pintar(); return; }
    desenhado += dif * .16; pintar();
    rafId = requestAnimationFrame(seguir);
  };
  const intro = () => {
    if (reduz) { introFeita = true; if (nota) nota.classList.add('escrito'); return; }
    const t0 = performance.now() + 300, dur = img ? 2300 : 1600;
    const tick = (t) => {
      const k = Math.max(0, Math.min(1, (t - t0) / dur)), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      desenhado = alcance() * e; pintar();
      if (k < 1) requestAnimationFrame(tick); else { introFeita = true; atualizar(); }
    };
    if (nota) setTimeout(() => nota.classList.add('escrito'), 1500);
    requestAnimationFrame(tick);
  };

  let ok = false;
  const preparar = () => {
    if (ok) return; ok = true;
    montar(); intro();
    addEventListener('scroll', () => atualizar(), { passive: true });
    let t = null, largura = innerWidth;
    const re = () => { clearTimeout(t); t = setTimeout(montar, 140); };
    // no celular a barra do navegador some e volta durante a rolagem, e isso dispara resize só na altura:
    // aí basta reposicionar a ponta (se o conteúdo mudar de tamanho, o ResizeObserver refaz a linha)
    addEventListener('resize', () => { if (innerWidth === largura) { atualizar(); return; } largura = innerWidth; re(); });
    new ResizeObserver(re).observe(document.body);
  };
  const fontes = () => (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve());
  const imgPronta = () => !img || (img.complete && img.naturalWidth) ? Promise.resolve() : new Promise(r => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); });
  // a linha começa assim que a foto chega; quando as fontes entram, ela se refaz no lugar certo
  imgPronta().then(() => setTimeout(preparar, 30));
  fontes().then(() => { if (ok) montar(); });
  document.addEventListener('fio:refaz', () => { if (ok) montar(); });
})();
