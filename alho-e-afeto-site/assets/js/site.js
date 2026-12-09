/* Alho e Afeto — site (dez/2026, Carioca's Consultoria)

   1. O botão de WhatsApp que acompanha no celular: aparece quando o da abertura sai da tela
      e some no fecho, onde o botão grande já está.
   2. A semana: a folhinha com as datas desta semana, que rasga uma página por dia, e o chão
      que muda de cor com o sabor do dia.
   3. Vídeos dos pratos: carregam perto da tela, tocam só quando aparecem.
   4. O som (desligado até a pessoa ligar): o chiado dos próprios vídeos e uns barulhinhos
      feitos na hora pelo navegador, sem arquivo.
   5. A conta do tempo.
   6. A faixa "vai bem com", que só anda quando a pessoa rola.
   7. O alho em 3D, carregado depois que a página já pintou.
   Todo CTA já sai com a mensagem do WhatsApp escrita no HTML: funciona sem JavaScript. */
(function () {
  'use strict';
  var esteScript = document.currentScript;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conexao = navigator.connection || {};
  var economia = !!conexao.saveData || /(^|slow-)2g/.test(conexao.effectiveType || '');
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var suave = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ================================================================== som */
  var som = (function () {
    var ctx = null, ligado = false, ruido = null;
    function prepara() {
      if (ctx) return ctx;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      var n = ctx.sampleRate * 1.2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      ruido = b;
      return ctx;
    }
    function env(g, t, ataque, pico, queda) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(pico, t + ataque);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ataque + queda);
    }
    // um "toc" de pote de plástico
    function tok(alt) {
      if (!ligado || !prepara()) return;
      var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(alt ? 760 : 520, t); o.frequency.exponentialRampToValueAtTime(alt ? 420 : 300, t + 0.12);
      env(g, t, 0.004, 0.22, 0.14); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.2);
    }
    // papel rasgando: ruído com um filtro que desce
    function rasga() {
      if (!ligado || !prepara()) return;
      var t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = ruido; f.type = 'bandpass'; f.Q.value = 1.4;
      f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(700, t + 0.32);
      g.gain.setValueAtTime(0.0001, t);
      for (var k = 0; k < 7; k++) g.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.12, t + 0.02 + k * 0.045);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
      s.connect(f).connect(g).connect(ctx.destination); s.start(t, Math.random() * 0.6, 0.42);
    }
    // casca de alho: farfalhar curtinho
    function farfalha(forca) {
      if (!ligado || !prepara()) return;
      var t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = ruido; f.type = 'highpass'; f.frequency.value = 3800 + Math.random() * 2000;
      env(g, t, 0.01, 0.03 + (forca || 0.5) * 0.05, 0.16 + Math.random() * 0.1);
      s.connect(f).connect(g).connect(ctx.destination); s.start(t, Math.random() * 0.8, 0.3);
    }
    // o dente caindo no pote
    function cai() {
      if (!ligado || !prepara()) return;
      var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(240 + Math.random() * 80, t); o.frequency.exponentialRampToValueAtTime(120, t + 0.08);
      env(g, t, 0.003, 0.12, 0.09); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.14);
    }
    function liga(v) {
      ligado = v;
      if (v && prepara() && ctx.state === 'suspended') ctx.resume();
      $$('[data-som]').forEach(function (b) { b.setAttribute('aria-pressed', v ? 'true' : 'false'); b.setAttribute('aria-label', v ? 'Desligar o som' : 'Ligar o som'); });
      document.dispatchEvent(new CustomEvent('som:muda', { detail: v }));
    }
    return { tok: tok, rasga: rasga, farfalha: farfalha, cai: cai, liga: liga, get ligado() { return ligado; } };
  })();
  window.alhoSom = som;
  $$('[data-som]').forEach(function (b) {
    b.addEventListener('click', function () { som.liga(!som.ligado); if (som.ligado) som.tok(true); });
  });

  /* ================================================================== o botão que acompanha */
  var flutua = $('[data-flutua]'), ctaAbertura = $('[data-cta-abertura]'), fecho = $('[data-fecho]');
  var passouAbertura = false, noFecho = false, noPote = false;
  function mostraFlutua() { if (flutua) flutua.classList.toggle('is-visivel', passouAbertura && !noFecho && !noPote); }
  if (flutua && 'IntersectionObserver' in window) {
    if (ctaAbertura) new IntersectionObserver(function (es) {
      var e = es[0]; passouAbertura = !e.isIntersecting && e.boundingClientRect.top < 0; mostraFlutua();
    }).observe(ctaAbertura);
    if (fecho) new IntersectionObserver(function (es) { noFecho = es[0].isIntersecting; mostraFlutua(); }, { threshold: 0.1 }).observe(fecho);
  }

  /* ================================================================== topo */
  var topo = $('#topo');
  function marcaTopo() { topo.classList.toggle('is-solido', window.scrollY > 40); }

  /* ================================================================== a abertura: progresso do descascador */
  var abertura = $('#abertura'), palco = $('[data-palco]');
  var etapas = $$('.etapa');
  var progressoAbertura = 0;
  function mede() {
    if (!abertura) return;
    var r = abertura.getBoundingClientRect();
    var curso = r.height - window.innerHeight;
    progressoAbertura = curso > 0 ? clamp(-r.top / curso, 0, 1) : 0;
    if (!reduz) etapas.forEach(function (el) {
      var de = parseFloat(el.getAttribute('data-de')), ate = parseFloat(el.getAttribute('data-ate'));
      el.classList.toggle('is-ativa', progressoAbertura >= de && progressoAbertura < ate);
    });
    // no fim do descascador o botão "Quero o meu" já está na tela: o flutuante sai do caminho
    var r2 = abertura.getBoundingClientRect(), fimNaTela = progressoAbertura >= 0.855 && r2.bottom > window.innerHeight * 0.5;
    if (fimNaTela !== noPote) { noPote = fimNaTela; mostraFlutua(); }
  }

  /* ================================================================== a semana e a folhinha */
  var DIAS = [
    { id: 'seg', nome: 'segunda-feira', nota: 'dia de alho puro', hoje: 'Hoje é segunda: dia de alho puro' },
    { id: 'ter', nome: 'terça-feira', nota: 'dia de frango', hoje: 'Hoje é terça: dia de frango no forno' },
    { id: 'qua', nome: 'quarta-feira', nota: 'dia de ervas finas', hoje: 'Hoje é quarta: dia de ervas finas' },
    { id: 'qui', nome: 'quinta-feira', nota: 'dia de alho-poró', hoje: 'Hoje é quinta: dia de sopa com alho-poró' },
    { id: 'sex', nome: 'sexta-feira', nota: 'dia de camarão', hoje: 'Hoje é sexta: dia de camarão' },
    { id: 'sab', nome: 'sábado', nota: 'dia de feijão', hoje: 'Hoje é sábado: dia de feijão com bacon' },
    { id: 'dom', nome: 'domingo', nota: 'mesa cheia', hoje: 'Hoje é domingo: dia de mesa cheia' }
  ];
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var agora = new Date();
  var idxHoje = (agora.getDay() + 6) % 7; // 0 = segunda
  var segunda = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - idxHoje);

  var bloco = $('[data-folhas]'), folhas = [];
  if (bloco) {
    DIAS.forEach(function (d, i) {
      var data = new Date(segunda.getFullYear(), segunda.getMonth(), segunda.getDate() + i);
      var f = document.createElement('div');
      f.className = 'folha folha--' + d.id + (i === idxHoje ? ' is-hoje' : '');
      f.style.zIndex = String(20 - i);
      f.innerHTML = '<span class="folha__mes">' + MESES[data.getMonth()] + ' ' + data.getFullYear() + '</span>' +
        '<span class="folha__num">' + data.getDate() + '</span>' +
        '<span class="folha__dia">' + d.nome + '</span>' +
        '<span class="folha__nota">' + d.nota + '</span>';
      bloco.appendChild(f);
      folhas.push(f);
    });
  }
  var hoje = $('[data-hoje]');
  if (hoje) {
    $('[data-hoje-texto]', hoje).textContent = DIAS[idxHoje].hoje;
    $('[data-hoje-link]', hoje).setAttribute('href', '#dia-' + DIAS[idxHoje].id);
    hoje.hidden = false;
  }

  var diasEl = $$('.dia');
  diasEl.forEach(function (el) { var l = el.getAttribute('data-luz'); if (l) el.style.setProperty('--luz', l); });
  var hexRgb = function (h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  var cores = diasEl.map(function (el) { return hexRgb(el.getAttribute('data-cor') || '#140E09'); });
  var noite = hexRgb('#140E09');
  var mistura = function (a, b, t) { return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')'; };

  var rasgou = new Array(7).fill(false), ultimoChao = '';
  function semana() {
    if (!diasEl.length) return;
    var meio = window.innerHeight * 0.5, tops = diasEl.map(function (el) { return el.getBoundingClientRect().top - meio; });
    var i = -1, t = 0;
    for (var k = 0; k < tops.length; k++) { if (tops[k] <= 0) i = k; }
    if (i >= 0 && i < tops.length - 1) { var ini = tops[i], fim = tops[i + 1]; t = clamp(-ini / (fim - ini), 0, 1); }
    var chao;
    if (i < 0) chao = mistura(noite, cores[0], suave(0, 1, clamp(1 + tops[0] / (window.innerHeight * 0.9), 0, 1)));
    else if (i < cores.length - 1) chao = mistura(cores[i], cores[i + 1], suave(0.55, 1, t));
    else chao = mistura(cores[cores.length - 1], cores[cores.length - 1], 1);
    if (chao !== ultimoChao) { document.documentElement.style.setProperty('--chao', chao); ultimoChao = chao; }
    folhas.forEach(function (f, k) {
      var r = 0;
      if (k < i) r = 1;
      else if (k === i && i < folhas.length - 1) r = suave(0.62, 0.98, t);
      if (reduz) r = r > 0.5 ? 1 : 0;
      f.style.transform = r <= 0 ? '' : 'rotateX(' + (-r * 78).toFixed(1) + 'deg) rotateZ(' + (-r * 7).toFixed(1) + 'deg) translate3d(' + (r * 26).toFixed(1) + 'px,' + (-r * 14).toFixed(1) + 'px,' + (r * 60).toFixed(1) + 'px)';
      f.style.opacity = r <= 0 ? '' : String(1 - suave(0.55, 1, r));
      f.style.visibility = r >= 1 ? 'hidden' : '';
      if (r >= 1 && !rasgou[k]) { rasgou[k] = true; som.rasga(); }
      if (r < 0.5) rasgou[k] = false;
    });
  }

  /* ================================================================== vídeos dos pratos */
  var videos = $$('video[data-src]'), visiveis = new Map();
  function carrega(v) { if (v.getAttribute('src') || economia) return; v.src = v.getAttribute('data-src'); v.load(); }
  function escolheSom() {
    var melhor = null, mr = 0;
    visiveis.forEach(function (r, v) { if (r > mr) { mr = r; melhor = v; } });
    videos.forEach(function (v) { var tocar = som.ligado && v === melhor; v.muted = !tocar; if (tocar) v.volume = 0.7; });
  }
  if ('IntersectionObserver' in window && !economia) {
    var perto = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { carrega(e.target); perto.unobserve(e.target); } });
    }, { rootMargin: '400px 0px' });
    var vista = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && e.intersectionRatio > 0.3) {
          visiveis.set(v, e.intersectionRatio);
          if (!reduz) { carrega(v); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        } else { visiveis.delete(v); v.pause(); }
      });
      escolheSom();
    }, { threshold: [0, 0.3, 0.6, 0.9] });
    videos.forEach(function (v) { perto.observe(v); vista.observe(v); });
  }
  document.addEventListener('som:muda', escolheSom);

  /* ================================================================== a conta */
  var minutos = $('#minutos');
  if (minutos) {
    var outMin = $('[data-minutos]'), outMes = $('[data-mes]'), outAno = $('[data-ano]'), outFrase = $('[data-frase]');
    var mostrado = { mes: 150, ano: 1825 }, animando = null;
    var hm = function (min) { min = Math.round(min); var h = Math.floor(min / 60), r = min % 60; return h === 0 ? r + ' min' : (r === 0 ? h + 'h' : h + 'h' + String(r).padStart(2, '0')); };
    var frase = function (m) {
      var h = m * 365 / 60;
      if (h < 8) return 'Quase um expediente inteiro por ano.';
      if (h < 24) return 'Mais de um expediente inteiro por ano.';
      if (h < 48) return 'Mais de um dia inteiro, 24 horas sem parar, descascando alho.';
      if (h < 72) return 'Mais de dois dias inteiros descascando alho.';
      return 'Mais de ' + Math.floor(h / 24) + ' dias inteiros descascando alho.';
    };
    var conta = function (anima) {
      var m = +minutos.value;
      outMin.textContent = m === 1 ? '1 minutinho' : (m <= 5 ? m + ' minutinhos' : m + ' minutos');
      minutos.style.setProperty('--p', ((m - 1) / 19 * 100).toFixed(1) + '%');
      outFrase.textContent = frase(m);
      var alvo = { mes: m * 30, ano: m * 365 };
      if (!anima || reduz) { mostrado = alvo; outMes.textContent = hm(alvo.mes); outAno.textContent = hm(alvo.ano); return; }
      var de = { mes: mostrado.mes, ano: mostrado.ano }, t0 = performance.now();
      cancelAnimationFrame(animando);
      (function passo(t) {
        var k = clamp((t - t0) / 650, 0, 1), e = 1 - Math.pow(2, -10 * k);
        mostrado = { mes: de.mes + (alvo.mes - de.mes) * e, ano: de.ano + (alvo.ano - de.ano) * e };
        outMes.textContent = hm(mostrado.mes); outAno.textContent = hm(mostrado.ano);
        if (k < 1) animando = requestAnimationFrame(passo);
      })(t0);
    };
    minutos.addEventListener('input', function () { conta(true); });
    conta(false);
    if (!reduz && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { mostrado = { mes: 0, ano: 0 }; conta(true); io.disconnect(); }
      }, { threshold: 0.45 });
      io.observe($('.conta__resultado'));
    }
  }

  /* ================================================================== a faixa "vai bem com" */
  var faixas = $$('[data-faixa]'), faixasVisiveis = false;
  if (faixas.length && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { faixasVisiveis = es[0].isIntersecting; }, { rootMargin: '100px 0px' }).observe(faixas[0].parentElement);
  }
  function anda() {
    if (reduz || !faixasVisiveis) return;
    faixas.forEach(function (f) {
      var tr = f.firstElementChild, meio = tr.scrollWidth / 2, dir = +f.getAttribute('data-faixa');
      if (!meio) return;
      var x = (window.scrollY * 0.5) % meio;
      tr.style.setProperty('--fx', (dir > 0 ? -x : x - meio).toFixed(1) + 'px');
    });
  }

  /* ================================================================== entradas e a assinatura */
  if (!reduz && 'IntersectionObserver' in window) {
    var surge = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto', 'escrito'); surge.unobserve(e.target); } });
    }, { threshold: 0.3, rootMargin: '0px 0px -6% 0px' });
    $$('.semana__abre, .dri__texto .titulo-secao, .conta .titulo-secao, .pedir .titulo-secao, .perguntas .titulo-secao, .sabores__cabeca, .combina-tudo__fecho, .fecho').forEach(function (el) { el.classList.add('surge'); surge.observe(el); });
    $$('[data-tinta]').forEach(function (el) { surge.observe(el); });
  } else $$('[data-tinta]').forEach(function (el) { el.classList.add('escrito'); });

  /* ================================================================== laço da rolagem */
  var pendente = false;
  function quadro() { pendente = false; marcaTopo(); mede(); semana(); anda(); }
  function agenda() { if (!pendente) { pendente = true; requestAnimationFrame(quadro); } }
  window.addEventListener('scroll', agenda, { passive: true });
  window.addEventListener('resize', agenda);
  quadro();

  /* ================================================================== o alho em 3D */
  function pode3d() {
    if (reduz || economia || !palco) return false;
    if (/[?&]sem3d\b/.test(location.search)) return false;
    try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; }
  }
  if (pode3d()) {
    var url3d = new URL('alho3d.js?v=1c19a1d7', esteScript && esteScript.src ? esteScript.src : location.href).href;
    var vai = function () {
      import(url3d).then(function (m) {
        m.iniciar({
          canvas: $('#alho3d'), palco: palco, som: som,
          progresso: function () { return progressoAbertura; },
          pronto: function () { palco.classList.add('is-3d'); }
        });
      }).catch(function (err) { if (window.console) console.warn('alho 3D não carregou:', err); });
    };
    if (document.readyState === 'complete') setTimeout(vai, 200);
    else window.addEventListener('load', function () { ('requestIdleCallback' in window) ? requestIdleCallback(vai, { timeout: 1500 }) : setTimeout(vai, 400); });
  }
})();
