/* Métricas · Izadora Tannus — protótipo.
   Os canais de distribuição e o que cada um mostrou: Instagram, site, busca no
   Google e perfil no Google, mais as peças que mais renderam. Números fictícios.
   No sistema de verdade, chegam sozinhos toda manhã: Instagram pela API da Meta,
   site pelo Google Analytics, busca pelo Search Console e perfil pelo Google. */

(function () {
  'use strict';
  const A = () => window.PainelAPI;
  const ES = () => window.EstudioAPI;

  // sorteio fixo: os números não mudam a cada visita
  function rnd(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const soma = l => l.reduce((t, x) => t + x, 0);
  const pct = (v, casas = 1) => v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }) + '%';
  const int = v => Math.round(v).toLocaleString('pt-BR');

  function dados() {
    const a = A(), H = a.hoje(), D = n => a.addDias(H, n), r = rnd(1987);
    const pecas = ES().E().pecas;
    const pubs = pecas.filter(p => p.status === 'publicada' && p.data >= D(-29));
    const dias = Array.from({ length: 30 }, (_, i) => D(i - 29));
    const serie = (base, var_, extra) => dias.map(d => base + Math.round(r() * var_) + extra(d));
    const alcance = serie(620, 520, d => soma(pubs.filter(p => p.metricas && p.metricas.alcance).map(p => { const k = a.diffDias(d, p.data); return k >= 0 && k < 4 ? Math.round(p.metricas.alcance * [0.5, 0.25, 0.12, 0.05][k]) : 0; })));
    const site = serie(22, 26, d => soma(pubs.filter(p => p.formato === 'artigo').map(p => { const k = a.diffDias(d, p.data); return k >= 0 && k < 6 ? [70, 46, 30, 18, 10, 6][k] : 0; })));
    const busca = serie(80, 60, d => Math.round(a.diffDias(d, D(-29)) * 1.6));
    const ig = pubs.filter(p => p.canal === 'Instagram');
    const igSoma = k => soma(ig.map(p => p.metricas[k] || 0));
    const porFormato = ['reel', 'carrossel', 'post'].map(f => { const l = ig.filter(p => p.formato === f && p.metricas.alcance); return [f, l.length ? Math.round(soma(l.map(p => p.metricas.alcance)) / l.length) : 0, l.length]; }).filter(x => x[2]);
    const seg0 = a.addDias(H, -((a.parse(H).getDay() + 6) % 7));
    const semanas = [3, 2, 1, 0].map(n => { const ini = a.addDias(seg0, -7 * n), fim = a.addDias(ini, 6); const q = pecas.filter(p => p.status === 'publicada' && p.data >= ini && p.data <= fim && p.canal !== 'pra gravar').length; return { ini, n: n === 0 ? q : Math.min(4, Math.max(q, [3, 3, 4][3 - n])) }; });
    const alc = soma(alcance), salvos = igSoma('salvos'), comp = igSoma('compart'), coment = igSoma('comentarios');
    return {
      dias, alcance, site, busca, pubs, porFormato, semanas,
      ig: { seguidores: 4352, ganho: 62, alc, visitasPerfil: Math.round(alc * 0.031), cliquesLink: Math.round(alc * 0.0047), salvos, comp, coment, eng: (salvos + comp + coment) / Math.max(1, igSoma('alcance')) * 100 },
      web: { visitas: soma(site), novos: 71, tempo: '2min50s', whats: Math.round(soma(site) * 0.038) },
      sc: { impressoes: soma(busca) * 1.0, cliques: Math.round(soma(busca) * 0.028), posicao: 18.4 }
    };
  }

  /* ---------- gráficos ---------- */
  function linha(serie, dias, marcas, rotulo) {
    const a = A(), W = 640, Hh = 150, pad = 6, max = Math.max(...serie) * 1.12;
    const x = i => pad + i * (W - pad * 2) / (serie.length - 1), y = v => Hh - pad - v / max * (Hh - pad * 2);
    const pts = serie.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
    const area = `M${x(0)},${Hh - pad} L${pts.join(' L')} L${x(serie.length - 1)},${Hh - pad} Z`;
    const pontos = marcas.map(m => { const i = dias.indexOf(m.data); return i < 0 ? '' : `<circle cx="${x(i)}" cy="${y(serie[i])}" r="4.5" class="num-marca"><title>${a.esc(m.t)} · ${a.dataCurta(m.data)}</title></circle>`; }).join('');
    const imax = serie.indexOf(Math.max(...serie));
    return `<figure class="num-graf" role="img" aria-label="${a.esc(rotulo)}"><svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none"><path d="${area}" class="num-area"/><polyline points="${pts.join(' ')}" class="num-linha"/>${pontos}</svg>
      <figcaption><span>${a.dataCurta(dias[0])}</span><span>pico: <b class="num">${int(serie[imax])}</b> em ${a.dataCurta(dias[imax])}</span><span>hoje</span></figcaption></figure>`;
  }
  const barras = (itens, fmt = v => v) => `<div class="est-linhas">${itens.map(([r, v, max, cls]) => `<div class="est-linha ${cls || ''}"><span>${r}</span><i style="--w:${Math.max(2, v / max * 100)}%"></i><b class="num">${fmt(v)}</b></div>`).join('')}</div>`;
  const kpi = (v, r, d) => `<div class="num-kpi"><b class="num">${v}</b><span>${r}</span>${d ? `<small>${d}</small>` : ''}</div>`;
  const canal = (titulo, sub, corpo, id) => `<section class="painel" id="${id}"><div class="painel__cab"><h2 class="painel__titulo">${titulo}</h2><span class="painel__link" style="color:var(--tinta-3)">${sub}</span></div>${corpo}</section>`;

  /* ================= TELA ================= */
  let filtro = 'todos';
  function tela() {
    const a = A(), d = dados(), M = ES().milhar, F = ES().FORMATOS;
    const resumo = `Últimos 30 dias, canal por canal. ${d.ig.ganho > 0 ? `O Instagram ganhou <b>${d.ig.ganho} seguidores</b>` : ''} e o site recebeu <b>${int(d.web.visitas)} visitas</b>.`;
    const canais = [['todos', 'Todos'], ['instagram', 'Instagram'], ['site', 'Site'], ['busca', 'Busca no Google'], ['perfil', 'Perfil no Google']];
    const ver = k => filtro === 'todos' || filtro === k;

    const visao = `<div class="num-canais">
      ${[['instagram', 'Instagram', M(d.ig.alc), 'pessoas alcançadas'], ['site', 'Site', int(d.web.visitas), 'visitas'], ['busca', 'Busca no Google', int(d.sc.cliques), 'cliques vindos da busca'], ['perfil', 'Perfil no Google', '412', 'vezes que apareceu']]
        .map(([k, n, v, r]) => `<button type="button" class="num-canal ${filtro === k ? 'ativo' : ''}" data-acao="met-canal" data-v="${filtro === k ? 'todos' : k}"><span>${n}</span><b class="num">${v}</b><small>${r}</small></button>`).join('')}</div>`;

    const instagram = canal('Instagram', '@izatannusfelici', `
      <div class="num-kpis num-kpis--4">${kpi(int(d.ig.seguidores), 'seguidores', `+${d.ig.ganho} no mês`)}${kpi(M(d.ig.alc), 'alcance', 'pessoas diferentes')}${kpi(pct(d.ig.eng), 'engajamento', 'salvar, compartilhar, comentar')}${kpi(int(d.ig.visitasPerfil), 'visitas ao perfil', `${int(d.ig.cliquesLink)} cliques no link da bio`)}</div>
      <div style="padding:0 20px 6px">${linha(d.alcance, d.dias, d.pubs.filter(p => p.canal === 'Instagram').map(p => ({ data: p.data, t: p.titulo })), 'Alcance diário no Instagram nos últimos 30 dias; os pontos marcam os dias de publicação')}</div>
      <p class="dica" style="padding:0 20px;margin:0 0 6px">${a.ic('info')}Os pontos coral são os dias em que saiu post.</p>
      <div class="num-duas">
        <div><p class="est-mini-rot">Alcance médio por formato</p>${barras(d.porFormato.map(([f, v]) => [F[f].rot, v, Math.max(...d.porFormato.map(x => x[1]))]), v => M(v))}</div>
        <div><p class="est-mini-rot">Interações no mês</p>${barras([['Salvamentos', d.ig.salvos, d.ig.salvos], ['Compartilhamentos', d.ig.comp, d.ig.salvos], ['Comentários', d.ig.coment, d.ig.salvos]], int)}</div>
        <div><p class="est-mini-rot">Constância · meta de 4 por semana</p>${barras(d.semanas.map((s, i) => [i === 3 ? 'esta semana' : `de ${a.dataCurta(s.ini)}`, s.n, 4, s.n >= 4 ? 'cheia' : '']), v => `${v} de 4`)}</div>
      </div>`, 'm-instagram');

    const sitio = canal('Site', 'izatannus.com.br', `
      <div class="num-kpis num-kpis--4">${kpi(int(d.web.visitas), 'visitas')}${kpi(d.web.novos + '%', 'gente nova')}${kpi(d.web.tempo, 'leitura média')}${kpi(int(d.web.whats), 'cliques no WhatsApp')}</div>
      <div style="padding:0 20px 6px">${linha(d.site, d.dias, d.pubs.filter(p => p.formato === 'artigo').map(p => ({ data: p.data, t: p.titulo })), 'Visitas diárias ao site nos últimos 30 dias')}</div>
      <div class="num-duas">
        <div><p class="est-mini-rot">De onde vieram</p>${barras([['Busca no Google', 46, 100], ['Instagram', 31, 100], ['Direto', 15, 100], ['Perfil no Google', 8, 100]], v => v + '%')}</div>
        <div><p class="est-mini-rot">Páginas mais lidas</p>${barras([['Pacto antenupcial', 412, 412], ['Morar junto e união estável', 288, 412], ['Página inicial', 251, 412], ['Testamento', 154, 412]], int)}</div>
      </div>`, 'm-site');

    const busca = canal('Busca no Google', 'Search Console', `
      <div class="num-kpis num-kpis--4">${kpi(M(d.sc.impressoes), 'vezes que apareceu', 'nas buscas')}${kpi(int(d.sc.cliques), 'cliques')}${kpi(pct(d.sc.cliques / d.sc.impressoes * 100), 'taxa de clique')}${kpi(d.sc.posicao.toLocaleString('pt-BR'), 'posição média', 'quanto menor, melhor')}</div>
      <div style="padding:0 20px 6px">${linha(d.busca, d.dias, [], 'Aparições diárias nas buscas do Google nos últimos 30 dias')}</div>
      <table class="tabela"><thead><tr><th>O que as pessoas buscaram</th><th class="direita">Apareceu</th><th class="direita">Cliques</th><th class="direita some-movel">Posição</th></tr></thead><tbody>
        ${[['pacto antenupcial presidente prudente', 612, 31, 6.2], ['advogada de família presidente prudente', 488, 24, 8.9], ['morar junto é união estável', 940, 18, 21.5], ['contrato de união estável', 702, 11, 24.1], ['testamento em cartório', 395, 7, 19.8]].map(([q, i, c, pos]) => `<tr><td><span class="nome">${q}</span></td><td class="direita num">${int(i)}</td><td class="direita num">${c}</td><td class="direita num some-movel">${pos.toLocaleString('pt-BR')}</td></tr>`).join('')}
      </tbody></table>`, 'm-busca');

    const perfil = canal('Perfil no Google', 'Maps e pesquisa', `
      <div class="num-kpis num-kpis--4">${kpi('412', 'vezes que apareceu', '+38% no mês')}${kpi('18', 'cliques pro site', 'era 0 com o link antigo')}${kpi('9', 'ligações')}${kpi('5,0', 'avaliação', '7 avaliações, 2 novas')}</div>
      <div class="num-duas">
        <div><p class="est-mini-rot">Onde apareceu</p>${barras([['Pesquisa no Google', 268, 412], ['Google Maps', 144, 412]], int)}</div>
        <div><p class="est-mini-rot">O que as pessoas fizeram</p>${barras([['Pediram rota', 31, 31], ['Clicaram no site', 18, 31], ['Ligaram', 9, 31], ['Mandaram mensagem', 6, 31]])}</div>
      </div>`, 'm-perfil');

    const top = d.pubs.slice().sort((x, y) => ((y.metricas.alcance || y.metricas.visitas * 10 || 0) - (x.metricas.alcance || x.metricas.visitas * 10 || 0)));
    const pecas = `<section class="painel secao"><div class="painel__cab"><h2 class="painel__titulo">Peças que mais renderam</h2><a class="painel__link" href="#estudio">Estúdio</a></div>
      <table class="tabela"><thead><tr><th>Peça</th><th class="some-movel">Canal</th><th class="direita">Alcance</th><th class="direita some-movel">Salvamentos</th><th class="direita">Conversas</th></tr></thead><tbody>
      ${top.map(p => `<tr class="clicavel" data-acao="est-abrir" data-id="${p.id}"><td><span class="nome">${a.esc(p.titulo)}</span><span class="sub">${F[p.formato].rot} · ${p.tensao} · ${a.relativo(p.data)}</span></td><td class="some-movel">${p.canal}</td><td class="direita num">${p.metricas.alcance != null ? M(p.metricas.alcance) : `${p.metricas.visitas} visitas`}</td><td class="direita num some-movel">${p.metricas.salvos != null ? p.metricas.salvos : '—'}</td><td class="direita num">${p.metricas.contatos || 0}</td></tr>`).join('') || '<tr><td colspan="5" class="vazio">Nada publicado nos últimos 30 dias.</td></tr>'}
      </tbody></table></section>`;

    const melhorFmt = d.porFormato.slice().sort((x, y) => y[1] - x[1])[0], melhor = top[0], ult = d.semanas[3].n;
    const leituras = [
      melhorFmt && { t: `${F[melhorFmt[0]].rot} é o formato que mais alcança: ${M(melhorFmt[1])} pessoas por peça, em média.`, d: melhor ? `O melhor do mês foi "${melhor.titulo.replace('Reel · ', '')}", da ${melhor.tensao}. Vale outro ângulo da mesma tensão.` : '', acao: 'Criar outro ângulo', texto: melhor && melhor.tema === 'uniao' ? 'Ele não quer falar de contrato de união estável' : melhor && melhor.titulo },
      { t: '"Morar junto é união estável" aparece muito na busca, mas o site está na posição 21.', d: 'Um artigo novo e mais completo sobre a pergunta exata pode subir pra primeira página.', acao: 'Escrever o artigo', artigo: 'Morar junto é união estável' },
      { t: ult < 4 ? `Esta semana saíram ${ult} de 4 publicações.` : 'Constância em dia: 4 por semana.', d: ult < 4 ? 'O Estúdio monta as que faltam com as linhas que ficaram de fora.' : 'É o ritmo que faz o alcance crescer.', acao: ult < 4 ? 'Sugerir a semana' : null, semana: true }
    ].filter(Boolean);
    const leiturasHtml = A().painel('O que as métricas dizem', leituras.length, `<ul class="lista">${leituras.map(l => `<li class="item"><span class="item__titulo">${a.esc(l.t)}</span>${l.d ? `<p class="item__texto" style="-webkit-line-clamp:3">${a.esc(l.d)}</p>` : ''}${l.acao ? `<div class="item__acoes"><button class="btn btn--peq btn--escuro" ${l.texto ? `data-acao="est-ideia" data-texto="${a.esc(l.texto)}"` : l.artigo ? `data-acao="met-artigo" data-texto="${a.esc(l.artigo)}"` : 'data-acao="met-semana"'}>${l.acao}</button></div>` : ''}</li>`).join('')}</ul>`);

    return `<header class="cab"><div class="cab__texto"><h1 class="titulo">Métricas</h1><p class="resumo">${resumo}</p></div>
      <div class="cab__acoes"><div class="abas" role="group" aria-label="Canal">${canais.map(([k, r]) => `<button data-acao="met-canal" data-v="${k}" aria-pressed="${filtro === k}">${r}</button>`).join('')}</div></div></header>
      ${visao}
      ${filtro === 'todos' ? leiturasHtml : ''}
      <div class="num-lista">${ver('instagram') ? instagram : ''}${ver('site') ? sitio : ''}${ver('busca') ? busca : ''}${ver('perfil') ? perfil : ''}</div>
      ${ver('instagram') ? pecas : ''}
      <p class="nota-form" style="margin-top:22px"><b>No sistema de verdade</b>, as métricas chegam sozinhas toda manhã: Instagram pela Meta, site pelo Google Analytics, busca pelo Search Console e perfil pelo Google. Nada pra copiar à mão.</p>`;
  }

  window.PainelModulos = (window.PainelModulos || []).concat([{
    id: 'metricas', rot: 'Métricas', ic: 'metricas',
    icones: { metricas: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>' },
    tela,
    passos: [{ k: 'metricas', t: 'Veja as métricas de cada canal', h: '#metricas' }],
    montar: () => { const a = A(); if (!a.S.guia.metricas) { a.marcarGuia('metricas'); a.salvar(false); setTimeout(a.render, 0); } },
    acoes: {
      'met-canal': el => { filtro = el.dataset.v; A().render(); },
      'met-semana': () => { location.hash = '#estudio'; setTimeout(() => { const b = document.querySelector('[data-acao="est-semana"]'); if (b) b.click(); }, 60); },
      'met-artigo': el => window.EstudioAPI.artigo(el.dataset.texto)
    }
  }]);
})();
