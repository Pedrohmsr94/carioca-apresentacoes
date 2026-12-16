/* Estúdio · Izadora Tannus — protótipo.
   A agência dentro do painel: ela grava um vídeo, escreve uma ideia ou pede um
   artigo, e o Estúdio monta a peça na marca dela, confere a régua da OAB,
   agenda e publica. Tudo simulado no navegador.
   No sistema de verdade: o texto vem do Claude (API da Anthropic, conta no nome
   dela, com teto de gasto por mês), o vídeo é cortado e legendado no servidor
   dela, o Instagram publica pela API da Meta e o artigo entra no site. */

(function () {
  'use strict';
  const A = () => window.PainelAPI;

  /* ---------- a base da marca (vem do estudo de posicionamento) ---------- */
  const MARCA = {
    frase: 'Quem ama, combina.',
    metodo: 'A conversa antes do papel.',
    crenca: 'Família unida é imbatível.',
    inimigo: 'O sofrimento desnecessário.',
    valor: 'Nunca vender ilusão.',
    categoria: 'Advogada de família preventiva',
    tensoes: {
      T0: { nome: 'a tensão-mãe', frase: 'Eu só vou saber o que é meu no dia em que acabar.' },
      T1: { nome: 'a conversa travada', frase: 'Eu tento falar, ele não quer tocar no assunto.' },
      T2: { nome: 'os filhos de cada lado', frase: 'Os filhos dele vão brigar com os meus pelo que é nosso.' },
      T3: { nome: 'a culpa de levantar o assunto', frase: 'Se eu falar de pacto, parece que eu não acredito no casamento.' },
      T4: { nome: 'traição tem que custar', frase: 'Quem trair não pode sair cheio de razão e com tudo.' }
    },
    linhas: [
      ['Antes do sim', 'quem vai casar ou mora junto'],
      ['Recomeçar', 'a segunda união, com filhos de cada lado'],
      ['Casada há anos', 'quem nunca olhou o próprio regime'],
      ['Pensando no depois', 'testamento e sucessão'],
      ['A empresa da família', 'família e negócio na mesma mesa']
    ],
    nunca: [
      'Preço, desconto, parcela ou "consulta grátis"',
      'Caso de cliente, nem com o nome trocado',
      'Promessa de resultado',
      '"Especialista" sem o título',
      '"Me contrate", "agende já", chamada de captação',
      '"Você vai ficar sem nada": a pergunta certa é "você sabe em que regime casou?"'
    ],
    usa: ['conversa', 'combinar', 'cuidar', 'o que é seu', 'com calma', 'enquanto está tudo bem'],
    evita: ['nubente', 'cônjuge supérstite', 'de cujus', 'outrossim', 'blindar o patrimônio', 'holding (na boca dela)']
  };

  const FOTOS = [
    { f: 'iza-parede-720', alt: 'Izadora encostada numa parede clara' },
    { f: 'chamada-sofa', alt: 'Izadora sentada no sofá, sorrindo' },
    { f: 'chamada-riso', alt: 'Izadora rindo' },
    { f: 'jeito-escuta-720', alt: 'Izadora escutando, atenta' },
    { f: 'iza-corpo-720', alt: 'Izadora em pé, de casaco de tweed' },
    { f: 'jeito-combinar-720', alt: 'Mãos sobre papéis na mesa' },
    { f: 'maes-filhos-700', alt: 'Mãe com os filhos' },
    { f: 'familia-capa-640', alt: 'A família reunida' }
  ];
  const foto = i => `assets/${FOTOS[((i % FOTOS.length) + FOTOS.length) % FOTOS.length].f}.webp`;

  /* ---------- temas: o que o Estúdio sabe escrever ---------- */
  const TEMAS = {
    uniao: {
      nome: 'Morar junto e união estável', linha: 'Antes do sim',
      palavras: /mor(a|ar|amos|ando) junto|uni[ãa]o est[áa]vel|companheir|namor/i,
      angulos: [
        { t: 'T1', g: 'Ele diz que não precisa de papel. Mas o papel já existe: quem escreveu foi a lei.', p: 'Abre pela conversa travada, a frase que ela mais ouve.' },
        { t: 'T0', g: 'Mora junto há anos? Você sabe o que é seu se tudo acabar amanhã?', p: 'Vai à tensão-mãe sem assustar: é pergunta, não ameaça.' },
        { t: 'T3', g: 'Fazer contrato de união estável não é desconfiar. É combinar.', p: 'Desarma a culpa de levantar o assunto e fecha na assinatura.' }
      ],
      slides: [
        ['Morar junto não é o que define', 'União estável é a convivência pública, contínua e com cara de família. Morar na mesma casa ajuda a provar, mas não é o que define.'],
        ['Sem contrato, a lei escolhe', 'Se vocês não combinam nada por escrito, vale a comunhão parcial: o que for comprado durante a união, em regra, é dos dois.'],
        ['O contrato serve pra isso', 'Dizer desde quando a união existe, qual regime vale e o que fica de fora. Do jeito de vocês.'],
        ['Dá pra fazer agora', 'No cartório ou por contrato particular. E mesmo depois de anos morando junto.']
      ],
      corpo: 'Morar junto não transforma ninguém em casado. Mas a convivência com cara de família já é união estável, com ou sem papel. E, sem papel, quem decide o que é de quem é a lei.\n\nO contrato existe pra vocês decidirem juntos: desde quando, qual regime, o que fica de fora.',
      tags: '#uniaoestavel #direitodefamilia #presidenteprudente',
      roteiro: ['Morar junto ajuda a provar, mas o que define a união estável é a convivência com cara de família.', 'Sem contrato, vale a comunhão parcial. O que vocês comprarem juntos, em regra, é dos dois.', 'O contrato é pra vocês decidirem isso juntos, e não a lei.'],
      stories: [{ tipo: 'enquete', p: 'Vocês moram junto?', o: ['Sim, com contrato', 'Sim, sem nada no papel'] }, { tipo: 'pergunta', p: 'O que você ainda não perguntou sobre união estável?' }],
      artigo: {
        titulo: 'Morar junto é união estável? O que muda com e sem contrato', slug: 'morar-junto-uniao-estavel-contrato',
        resumo: 'Morar na mesma casa não basta e nem é obrigatório. Entenda quando a convivência vira união estável, o que vale sem contrato e por que vale combinar por escrito.',
        secoes: [
          ['O que faz uma união ser estável', 'A lei fala em convivência pública, contínua e duradoura, com o objetivo de constituir família (Código Civil, art. 1.723). Não existe prazo mínimo e não é preciso morar junto, embora isso ajude a provar.'],
          ['Sem contrato, vale a comunhão parcial', 'Se o casal não combina nada por escrito, aplica-se o regime da comunhão parcial de bens (art. 1.725): o que for adquirido durante a união, em regra, pertence aos dois.'],
          ['O que o contrato resolve', 'O contrato registra desde quando a união existe, qual regime vale e o que fica de fora. Pode ser feito por escritura pública no cartório ou por instrumento particular.'],
          ['A conversa vem antes do papel', 'O contrato bom nasce de uma conversa em que os dois entendem o que estão escolhendo. É isso que evita a briga lá na frente.']
        ],
        perguntas: [['Precisa morar junto pra ter união estável?', 'Não. Morar junto ajuda a provar a convivência, mas a lei não exige.'], ['Dá pra fazer o contrato depois de anos juntos?', 'Dá. O contrato pode ser feito em qualquer momento da união.']]
      }
    },
    pacto: {
      nome: 'Pacto antenupcial', linha: 'Antes do sim',
      palavras: /pacto|antenupcial|casar|casamento|noiv|regime de bens|regime/i,
      angulos: [
        { t: 'T3', g: 'Fazer pacto não é planejar o divórcio. É decidir junto, enquanto está tudo bem.', p: 'Vira a culpa ao contrário: planejar é cuidado.' },
        { t: 'T0', g: 'Você sabe em que regime vai casar? Se não escolher, a lei escolhe por você.', p: 'A pergunta que puxa a tensão-mãe sem medo.' },
        { t: 'T1', g: 'Ele acha estranho falar de bens antes de casar? Comece por esta pergunta.', p: 'Dá a ela a frase pra destravar a conversa em casa.' }
      ],
      slides: [
        ['O que é o pacto', 'É a escritura em que o casal escolhe o regime de bens antes de casar. Feita no cartório de notas.'],
        ['Se não fizer nada', 'Vale a comunhão parcial. O que cada um tinha antes fica com cada um; o que vier depois, em regra, é dos dois.'],
        ['O que dá pra combinar', 'Separação total, comunhão universal, participação final nos aquestos ou um regime sob medida, dentro da lei.'],
        ['Quando fazer', 'Antes do casamento. O pacto só vale se o casamento acontecer, e precisa ser registrado pra valer perante terceiros.']
      ],
      corpo: 'O pacto não é sobre desconfiança. É sobre os dois saberem o que estão escolhendo, antes de a vida ficar complicada.\n\nSem pacto, a lei escolhe a comunhão parcial. Com pacto, vocês escolhem.',
      tags: '#pactoantenupcial #casamento #presidenteprudente',
      roteiro: ['Pacto antenupcial é a escritura em que vocês escolhem o regime de bens.', 'Se não fizerem nada, vale a comunhão parcial.', 'Fazer pacto é decidir junto, enquanto está tudo bem.'],
      stories: [{ tipo: 'enquete', p: 'Você sabe em que regime casou?', o: ['Sei', 'Nunca parei pra ver'] }, { tipo: 'pergunta', p: 'Qual é a sua dúvida sobre pacto?' }],
      artigo: {
        titulo: 'Pacto antenupcial: o que é, quando fazer e o que dá pra combinar', slug: 'pacto-antenupcial-quando-fazer',
        resumo: 'O pacto é a escritura em que o casal escolhe o regime de bens antes do casamento. Veja o que acontece sem ele e o que dá pra combinar.',
        secoes: [
          ['O que é', 'O pacto antenupcial é feito por escritura pública no cartório de notas, antes do casamento (Código Civil, art. 1.653). Nele o casal escolhe o regime de bens.'],
          ['O que acontece sem pacto', 'Sem pacto, vale a comunhão parcial: os bens de antes ficam com cada um, e o que vier durante o casamento, em regra, é dos dois.'],
          ['O que dá pra combinar', 'Separação total, comunhão universal, participação final nos aquestos ou um regime que mistura regras, dentro do que a lei permite.'],
          ['Registro', 'Depois do casamento, o pacto é registrado no Registro de Imóveis do domicílio do casal para valer perante terceiros (art. 1.657).']
        ],
        perguntas: [['O pacto vale se o casamento não acontecer?', 'Não. Ele só produz efeito se o casamento for realizado.'], ['Já casei sem pacto. E agora?', 'Dá pra mudar o regime depois, com pedido dos dois ao juiz e um motivo justo.']]
      }
    },
    segunda: {
      nome: 'Segunda união e filhos', linha: 'Recomeçar',
      palavras: /segunda uni|recome|enteado|filhos? d(ele|ela)|primeiro casamento|madrasta|padrasto|recasa/i,
      angulos: [
        { t: 'T2', g: 'Os filhos dele, os seus e o que vocês construírem juntos. Quem fica com o quê?', p: 'A tensão mais preventiva: ninguém briga ainda.' },
        { t: 'T0', g: 'Na segunda união, o "depois" entra mais cedo na conversa.', p: 'Puxa a tensão-mãe pelo lado de quem já viveu uma partilha.' },
        { t: 'T3', g: 'Combinar na segunda união não é desconfiar. É cuidar de todo mundo.', p: 'Cuidado com os filhos dos dois lados, não desconfiança.' }
      ],
      slides: [
        ['Cada um chega com uma história', 'Filhos, bens e às vezes uma partilha que ainda não terminou. Tudo isso entra na conversa.'],
        ['O regime decide muito', 'Dependendo do regime, quem fica viúvo pode dividir a herança com os filhos do outro. Escolher o regime é escolher isso também.'],
        ['O testamento completa', 'O pacto organiza a vida a dois. O testamento organiza o depois, dentro da parte que a lei deixa livre.'],
        ['Sem clima de desconfiança', 'É planejamento, não briga. E dá pra fazer com calma, os dois na mesa.']
      ],
      corpo: 'Na segunda união, cada um chega com filhos, bens e uma história. Deixar pra resolver depois é deixar os filhos resolverem entre eles.\n\nCombinar agora é cuidar de todo mundo: dos seus, dos dele e dos que vocês tiverem juntos.',
      tags: '#segundauniao #familiarecomposta #presidenteprudente',
      roteiro: ['Na segunda união, cada um chega com uma história.', 'Dependendo do regime, quem fica viúvo divide a herança com os filhos do outro.', 'Pacto e testamento juntos organizam isso com calma.'],
      stories: [{ tipo: 'enquete', p: 'Na sua família tem filhos de cada lado?', o: ['Tem', 'Não tem'] }, { tipo: 'pergunta', p: 'O que te preocupa na segunda união?' }],
      artigo: {
        titulo: 'Segunda união e filhos de cada lado: como organizar o patrimônio', slug: 'segunda-uniao-filhos-patrimonio',
        resumo: 'Na família recomposta, o regime de bens e o testamento decidem quem fica com o quê. Veja como organizar sem clima de desconfiança.',
        secoes: [
          ['Cada um chega com uma história', 'Filhos do primeiro casamento, bens de antes e, às vezes, uma partilha ainda aberta. Tudo isso pesa na escolha do regime.'],
          ['O regime e a herança', 'Dependendo do regime de bens, o cônjuge pode concorrer na herança com os descendentes do outro (Código Civil, art. 1.829). Escolher o regime é escolher isso também.'],
          ['Pacto e testamento juntos', 'O pacto organiza a vida do casal. O testamento organiza a sucessão, dentro da parte disponível do patrimônio.'],
          ['Com calma, os dois na mesa', 'Planejar não é desconfiar. É evitar que os filhos dos dois lados precisem resolver isso sozinhos.']
        ],
        perguntas: [['O enteado herda?', 'Pela lei, não como filho. Se essa for a vontade, o caminho é o testamento, dentro da parte disponível.'], ['Dá pra proteger os filhos do primeiro casamento?', 'Dá, combinando regime de bens e testamento.']]
      }
    },
    testamento: {
      nome: 'Testamento e sucessão', linha: 'Pensando no depois',
      palavras: /testament|heran[çc]a|invent[áa]rio|sucess[ãa]o|herdeir|falec/i,
      angulos: [
        { t: 'T0', g: 'Testamento não é pra quem vai morrer. É pra quem quer evitar briga depois.', p: 'Desfaz o medo da palavra e fala do que importa: a família em paz.' },
        { t: 'T2', g: 'Seus filhos vão se entender sobre o que você deixar? Você pode ajudar nisso hoje.', p: 'A tensão dos filhos, sem conflito ainda.' },
        { t: 'T3', g: 'Falar de testamento não atrai nada ruim. Planejar é um jeito de cuidar.', p: 'Planejar como cuidado, território onde a fé dela conversa.' }
      ],
      slides: [
        ['Metade já tem dono', 'Se você tem filhos, pais ou cônjuge, metade do patrimônio é deles por lei. É a legítima.'],
        ['A outra metade é sua', 'Com o testamento você decide sobre a outra metade: pra quem vai e em que condição.'],
        ['Não é só dinheiro', 'Dá pra reconhecer um filho, nomear tutor pros pequenos e organizar o que importa pra você.'],
        ['No cartório, e dá pra refazer', 'O testamento público é feito no cartório, com duas testemunhas. E pode ser refeito quando a vida mudar.']
      ],
      corpo: 'Testamento não é sobre a morte. É sobre a família não precisar adivinhar o que você queria.\n\nMetade a lei já decidiu. A outra metade é sua, e dá pra organizar com calma.',
      tags: '#testamento #planejamentosucessorio #presidenteprudente',
      roteiro: ['Metade do seu patrimônio a lei já decidiu.', 'A outra metade, você decide no testamento.', 'É um jeito de cuidar de quem fica.'],
      stories: [{ tipo: 'enquete', p: 'Você já pensou em fazer testamento?', o: ['Já pensei', 'Nunca'] }, { tipo: 'pergunta', p: 'O que você quer saber sobre testamento?' }],
      artigo: {
        titulo: 'Testamento: o que você pode decidir e o que a lei já decidiu', slug: 'testamento-o-que-voce-decide',
        resumo: 'Metade do patrimônio é dos herdeiros necessários. A outra metade você organiza no testamento. Veja como funciona.',
        secoes: [
          ['A legítima', 'Quem tem descendentes, ascendentes ou cônjuge precisa reservar a eles metade da herança, a chamada legítima (Código Civil, art. 1.846).'],
          ['A parte disponível', 'A outra metade pode ser destinada por testamento a quem você quiser, com condições, se for o caso.'],
          ['Não é só patrimônio', 'O testamento pode reconhecer filho, nomear tutor e trazer outras disposições que organizam a família.'],
          ['Como se faz', 'O testamento público é lavrado em cartório, com duas testemunhas (art. 1.864), e pode ser revogado ou refeito a qualquer tempo.']
        ],
        perguntas: [['Testamento evita inventário?', 'Não. O inventário continua necessário, mas a vontade fica clara.'], ['Posso mudar o testamento?', 'Pode, quantas vezes quiser, enquanto estiver capaz.']]
      }
    },
    empresa: {
      nome: 'A empresa da família', linha: 'A empresa da família',
      palavras: /empresa|s[óo]cio|neg[óo]cio|empresari|fundador|sucess[ãa]o na/i,
      angulos: [
        { t: 'T1', g: 'Na empresa da família, a conversa difícil é também a mais adiada.', p: 'A conversa travada, agora na mesa do negócio.' },
        { t: 'T0', g: 'Se o fundador sair amanhã, alguém sabe quem decide?', p: 'A tensão-mãe vista da empresa.' },
        { t: 'T3', g: 'Combinar regra na empresa da família não é desconfiar dos filhos. É proteger a relação.', p: 'Regra como cuidado com a família.' }
      ],
      slides: [
        ['Família e empresa se misturam', 'Quem trabalha recebe igual a quem não trabalha? Quem decide quando os pais não estiverem? Sem regra, cada um tem a sua.'],
        ['O acordo de sócios', 'Escreve como entra e sai sócio, como se decide e o que acontece num divórcio ou falecimento.'],
        ['O protocolo da família', 'Combina valores e regras de convivência entre família e empresa, antes do conflito.'],
        ['Começa por uma conversa', 'Com todo mundo na mesa, ouvindo antes de escrever.']
      ],
      corpo: 'Na empresa da família, o que não está escrito vira opinião. E opinião, na hora difícil, vira briga.\n\nCombinar as regras antes protege o negócio e, principalmente, a relação.',
      tags: '#empresafamiliar #governancafamiliar #presidenteprudente',
      roteiro: ['Na empresa da família, a conversa difícil é a mais adiada.', 'Acordo de sócios e protocolo da família escrevem as regras antes do conflito.', 'Começa por uma conversa com todo mundo na mesa.'],
      stories: [{ tipo: 'enquete', p: 'Na empresa da sua família, as regras estão escritas?', o: ['Estão', 'Ninguém escreveu'] }, { tipo: 'pergunta', p: 'O que mais gera conflito na empresa da família?' }],
      artigo: {
        titulo: 'Empresa da família: por que combinar as regras antes do conflito', slug: 'empresa-da-familia-regras',
        resumo: 'Acordo de sócios e protocolo familiar organizam a convivência entre família e empresa. Entenda para que servem.',
        secoes: [
          ['Onde mora o conflito', 'Remuneração de quem trabalha, entrada de cônjuges, sucessão do fundador: sem regra, cada pessoa tem a sua versão.'],
          ['Acordo de sócios', 'Define como se decide, como entra e sai sócio e o que acontece em casos de divórcio ou falecimento.'],
          ['Protocolo familiar', 'Registra valores e regras de convivência entre a família e o negócio, antes de qualquer conflito.'],
          ['Começa pela escuta', 'A regra boa nasce de uma conversa em que todos são ouvidos.']
        ],
        perguntas: [['Isso é só pra empresa grande?', 'Não. Quanto menor a empresa, mais a família e o negócio se misturam.'], ['Quem precisa participar?', 'Idealmente, todos os sócios e a família envolvida no negócio.']]
      }
    }
  };
  const ORDEM_TEMAS = ['uniao', 'segunda', 'testamento', 'empresa', 'pacto'];
  function acharTema(txt) {
    for (const k of ORDEM_TEMAS) if (TEMAS[k].palavras.test(txt || '')) return k;
    return null;
  }
  function temaLivre(ideia) {
    const base = (ideia || 'esse assunto').trim().replace(/[.?!]+$/, '');
    const curto = base.length > 70 ? base.slice(0, 68) + '…' : base;
    return {
      nome: curto, linha: 'Casada há anos', palavras: /$^/,
      angulos: [
        { t: 'T0', g: `${curto}: você sabe o que a lei já decidiu por você?`, p: 'Puxa pra tensão-mãe com uma pergunta.' },
        { t: 'T1', g: `Quase ninguém fala disso em voz alta: ${curto.toLowerCase()}.`, p: 'Abre pela conversa travada.' },
        { t: 'T3', g: 'Falar disso não é desconfiar. É combinar enquanto está tudo bem.', p: 'Desarma a culpa de levantar o assunto.' }
      ],
      slides: [
        ['O que a lei diz', 'Quando a família não combina nada, a lei decide. Entender o que ela decide é o primeiro passo.'],
        ['O que vocês podem escolher', 'Boa parte das regras pode ser combinada por escrito, do jeito de vocês.'],
        ['A conversa vem antes do papel', 'O documento bom nasce de uma conversa em que todo mundo entende o que está escolhendo.'],
        ['Com calma', 'Não precisa de pressa nem de clima de desconfiança.']
      ],
      corpo: 'Quando a família não combina, a lei decide. E nem sempre do jeito que vocês queriam.\n\nA conversa vem antes do papel.',
      tags: '#direitodefamilia #presidenteprudente',
      roteiro: ['Quando a família não combina, a lei decide.', 'Boa parte das regras dá pra combinar por escrito.', 'A conversa vem antes do papel.'],
      stories: [{ tipo: 'pergunta', p: `O que você quer saber sobre ${curto.toLowerCase()}?` }],
      artigo: {
        titulo: cap1(curto), slug: slug(curto),
        resumo: 'O que a lei decide quando a família não combina nada, e o que vocês podem escolher por escrito.',
        secoes: [['O que a lei decide', 'Quando não há nada combinado, valem as regras gerais do Código Civil.'], ['O que dá pra combinar', 'Boa parte delas pode ser ajustada por escrito.'], ['A conversa vem antes do papel', 'O documento bom nasce de uma conversa clara.']],
        perguntas: []
      }
    };
  }
  function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function slug(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60); }
  const tema = p => TEMAS[p.tema] || temaLivre(p.ideia);

  /* ---------- o vídeo de exemplo (gravado no carro, 3min12s) ---------- */
  const VIDEO_EXEMPLO = {
    nome: 'Gravação no carro', duracao: 192,
    segs: [
      { i: 0, f: 12, txt: 'Oi, gente. Tô aqui no carro e queria falar de uma coisa que eu ouço toda semana.', tag: 'abertura' },
      { i: 12, f: 31, txt: 'Ele não quer tocar no assunto. Ela tenta falar de bens e ele diz que não precisa de papel, que o amor resolve.', tag: 'T1' },
      { i: 31, f: 52, txt: 'Só que o papel já existe. Quando vocês moram junto com cara de família, a lei já escreveu as regras. Só não foram vocês que escolheram.', tag: 'gancho' },
      { i: 52, f: 80, txt: 'Uma cliente minha morou doze anos com o companheiro e achou que o apartamento era só dela, porque estava no nome dela.', tag: 'caso' },
      { i: 80, f: 100, txt: 'Hoje de manhã o cartório estava cheio, demorei quase uma hora pra ser atendida.', tag: 'cartório' },
      { i: 100, f: 125, txt: 'Sem contrato, vale a comunhão parcial. O que vocês compraram durante a união, em regra, é dos dois.', tag: 'T0' },
      { i: 125, f: 150, txt: 'O contrato de união estável serve pra vocês decidirem isso juntos: desde quando, qual regime, o que fica de fora.', tag: '' },
      { i: 150, f: 175, txt: 'E não é desconfiança. É combinar enquanto está tudo bem.', tag: 'T3' },
      { i: 175, f: 192, txt: 'Quem ama, combina. Salva esse vídeo pra conversar com calma.', tag: 'fecho' }
    ],
    cortes: [
      { nome: 'A conversa travada', t: 'T1', segs: [1, 2, 3, 5, 8] },
      { nome: 'Não é desconfiança', t: 'T3', segs: [6, 7, 8] }
    ]
  };
  const SITUACAO_TIPO = 'Quem mora junto há anos e põe o apartamento só no próprio nome costuma achar que ele é só seu.';
  const durReel = p => p.reel.segs.reduce((t, n) => t + (VIDEO_EXEMPLO.segs[n].f - VIDEO_EXEMPLO.segs[n].i), 0);
  const mmss = s => `${Math.floor(s / 60)}min${String(s % 60).padStart(2, '0')}s`.replace(/^0min/, '');
  const tempo = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  let videoUrl = null; // vídeo de verdade que ela escolher no protótipo (só na memória)

  /* ---------- formatos ---------- */
  const FORMATOS = {
    carrossel: { rot: 'Carrossel', canal: 'Instagram', ic: 'carrossel' },
    post: { rot: 'Post', canal: 'Instagram', ic: 'imagem' },
    reel: { rot: 'Reel', canal: 'Instagram', ic: 'video' },
    roteiro: { rot: 'Roteiro de reel', canal: 'pra gravar', ic: 'roteiro' },
    stories: { rot: 'Stories', canal: 'Instagram', ic: 'stories' },
    artigo: { rot: 'Artigo', canal: 'Site', ic: 'artigo' }
  };
  const STATUS = { rascunho: 'Rascunho', pronta: 'Pronta', agendada: 'Agendada', publicada: 'Publicada' };

  function legendaDe(T, ang) { return `${ang.g}\n\n${T.corpo}\n\n${MARCA.frase}\n\n${T.tags}`; }
  function gerar(temaKey, angI, formato, extra = {}) {
    const T = TEMAS[temaKey] || temaLivre(extra.ideia), ang = T.angulos[angI % T.angulos.length];
    const p = { id: A().novoId('pc'), formato, tema: TEMAS[temaKey] ? temaKey : null, ideia: extra.ideia || '', ang: angI % T.angulos.length,
      titulo: ang.g, linha: T.linha, tensao: ang.t, status: 'rascunho', canal: FORMATOS[formato].canal, foto: extra.foto != null ? extra.foto : angI + ORDEM_TEMAS.indexOf(temaKey) + 1,
      legenda: legendaDe(T, ang), criadoEm: A().hoje(), conversa: [] };
    if (formato === 'carrossel') p.slides = [{ tipo: 'capa', t: ang.g, s: 'arrasta pro lado' }].concat(T.slides.map(([t, s]) => ({ tipo: 'texto', t, s }))).concat([{ tipo: 'fecho', t: MARCA.frase, s: 'Salve pra conversar com calma.' }]);
    if (formato === 'post') p.slides = [{ tipo: 'citacao', t: ang.g, s: T.slides[0][1] }];
    if (formato === 'stories') p.stories = T.stories.map(s => Object.assign({}, s));
    if (formato === 'roteiro') p.roteiro = [ang.g].concat(T.roteiro, [MARCA.frase]);
    if (formato === 'artigo') { p.artigo = JSON.parse(JSON.stringify(T.artigo)); p.titulo = p.artigo.titulo; p.legenda = ''; }
    if (formato === 'reel') { const c = VIDEO_EXEMPLO.cortes[extra.corte || 0]; p.reel = { segs: c.segs.slice(), corte: extra.corte || 0, situacaoTipo: false }; p.titulo = `Reel · ${c.nome}`; p.tensao = c.t; }
    return p;
  }

  /* ---------- estado ---------- */
  function semear() {
    const H = A().hoje(), D = n => A().addDias(H, n);
    const pub = (p, d, m) => Object.assign(p, { status: 'publicada', data: D(d), hora: '19:00', metricas: m });
    const pecas = [
      pub(gerar('pacto', 1, 'carrossel', { foto: 1 }), -12, { alcance: 3840, salvos: 214, comentarios: 31, compart: 58, contatos: 2 }),
      pub(gerar('pacto', 0, 'artigo'), -9, { visitas: 412, leitura: '3min40s', whats: 7, contatos: 2 }),
      pub(gerar('uniao', 0, 'roteiro'), -6, { alcance: 6120, salvos: 388, comentarios: 54, compart: 141, contatos: 3 }),
      pub(gerar('testamento', 2, 'post', { foto: 3 }), -3, { alcance: 1980, salvos: 66, comentarios: 9, compart: 12, contatos: 0 }),
      Object.assign(gerar('segunda', 0, 'carrossel', { foto: 6 }), { status: 'agendada', data: D(2), hora: '19:00' }),
      Object.assign(gerar('uniao', 2, 'stories'), { status: 'pronta' }),
      gerar('empresa', 1, 'carrossel', { foto: 5 })
    ];
    pecas[2].formato = 'reel'; pecas[2].canal = 'Instagram'; pecas[2].reel = { segs: [1, 2, 5, 8], corte: 0, situacaoTipo: false }; pecas[2].titulo = 'Reel · A conversa travada';
    return { versao: 1, semeadoEm: H, pecas, aba: 'produzir' };
  }
  function E() {
    const S = A().S;
    if (!S.estudio || S.estudio.versao !== 1) { S.estudio = semear(); return S.estudio; }
    const n = A().diffDias(A().hoje(), S.estudio.semeadoEm);
    if (n) { S.estudio.pecas.forEach(p => { if (p.data) p.data = A().addDias(p.data, n); if (p.criadoEm) p.criadoEm = A().addDias(p.criadoEm, n); }); S.estudio.semeadoEm = A().hoje(); }
    return S.estudio;
  }
  const peca = id => E().pecas.find(p => p.id === id);

  /* ---------- semana e constância ---------- */
  const META = 4;
  function semana() {
    const H = A().hoje(), d = A().parse(H), seg = A().addDias(H, -((d.getDay() + 6) % 7));
    const dias = Array.from({ length: 7 }, (_, i) => A().addDias(seg, i));
    const naSemana = E().pecas.filter(p => p.data && p.data >= dias[0] && p.data <= dias[6] && ['agendada', 'publicada'].includes(p.status) && p.canal !== 'pra gravar');
    return { dias, naSemana };
  }

  /* ---------- revisão: régua da OAB, tom e marca ---------- */
  const REGRAS = [
    { k: 'preco', grupo: 'OAB', re: /R\$\s?\d|\b(desconto|gr[áa]tis|gratuit\w*|promo[çc][ãa]o|parcel[oa] em)\b/i, msg: 'Fala de valor, desconto ou gratuidade. A OAB proíbe na publicidade (Prov. 205, art. 3º, I).', fix: 'Tirar a frase' },
    { k: 'caso', grupo: 'OAB', re: /\b(uma cliente minha|um cliente meu|minha cliente|meu cliente|atendi (uma|um) (cliente|casal|mulher|senhora))\b/i, msg: 'Conta um caso de cliente. Mesmo sem nome, o Tribunal de Ética da OAB SP veda (26/06/2025).', fix: 'Virar situação-tipo' },
    { k: 'promessa', grupo: 'OAB', re: /\b(garant(o|imos|ido)|100 ?%|sem risco|resultado garantido|voc[êe] vai ganhar)\b/i, msg: 'Promete resultado. Advocacia não promete.', fix: 'Tirar a frase' },
    { k: 'especialista', grupo: 'OAB', re: /\bespecialista\b/i, msg: '"Especialista" só com o título. Use "advogada de família".', fix: 'Trocar a palavra' },
    { k: 'captacao', grupo: 'OAB', re: /\b(me contrate|contrate (j[áa]|agora)|agende j[áa]|fale comigo e resolva|chama no direct e resolve)\b/i, msg: 'Chamada de captação. Prefira convite à conversa ou "salve pra depois".', fix: 'Trocar a chamada' },
    { k: 'juridiques', grupo: 'Tom', re: /\b(outrossim|data venia|ex vi|nubentes?|c[ôo]njuge sup[ée]rstite|de cujus|consorte)\b/i, msg: 'Palavra de juridiquês. Troque pelo português do dia a dia.', fix: 'Simplificar' },
    { k: 'medo', grupo: 'Marca', re: /\b(voc[êe] vai ficar sem nada|vai perder tudo)\b/i, msg: 'A marca não assusta: pergunta "você sabe em que regime casou?".', fix: 'Trocar por pergunta' }
  ];
  function textoDe(p) {
    const partes = [p.legenda || ''];
    (p.slides || []).forEach(s => partes.push(s.t, s.s));
    (p.stories || []).forEach(s => partes.push(s.p));
    (p.roteiro || []).forEach(s => partes.push(s));
    if (p.artigo) { partes.push(p.artigo.titulo, p.artigo.resumo); p.artigo.secoes.forEach(([h, t]) => partes.push(h, t)); }
    if (p.reel) p.reel.segs.forEach(n => partes.push(n === 3 && p.reel.situacaoTipo ? SITUACAO_TIPO : VIDEO_EXEMPLO.segs[n].txt));
    return partes.join('\n');
  }
  function revisar(p) {
    const txt = textoDe(p), achados = [];
    REGRAS.forEach(r => { if (r.re.test(txt)) achados.push(r); });
    if (p.reel && durReel(p) > 90) achados.push({ k: 'longo', grupo: 'Alcance', msg: `O reel tem ${mmss(durReel(p))}. Até 1min30s, ele é visto até o fim com mais frequência.`, fix: 'Encurtar' });
    if (p.formato !== 'artigo' && p.formato !== 'stories' && !/quem ama, combina/i.test(txt)) achados.push({ k: 'assinatura', grupo: 'Marca', msg: 'Não fecha com a assinatura "Quem ama, combina."', fix: 'Pôr a assinatura' });
    if (p.formato === 'artigo' && p.artigo && p.artigo.perguntas.length < 2) achados.push({ k: 'faq', grupo: 'Google', msg: 'Artigo com menos de duas perguntas frequentes aparece menos nas buscas e nas IAs.', fix: 'Sugerir perguntas' });
    const oab = achados.filter(a => a.grupo === 'OAB');
    return { achados, oab, ok: !oab.length };
  }
  function semFrase(txt, re) { return txt.split(/(?<=[.!?])\s+/).filter(f => !re.test(f)).join(' '); }
  function aplicarCorrecao(p, k) {
    const r = REGRAS.find(x => x.k === k);
    const mexe = f => {
      if (p.legenda) p.legenda = f(p.legenda);
      (p.slides || []).forEach(s => { s.t = f(s.t); s.s = f(s.s); });
      (p.stories || []).forEach(s => { s.p = f(s.p); });
      if (p.roteiro) p.roteiro = p.roteiro.map(f);
      if (p.artigo) { p.artigo.resumo = f(p.artigo.resumo); p.artigo.secoes = p.artigo.secoes.map(([h, t]) => [h, f(t)]); }
    };
    if (k === 'caso' && p.reel && p.reel.segs.includes(3)) { p.reel.situacaoTipo = true; return 'Troquei o trecho do caso por uma situação-tipo. No sistema de verdade, você regrava só essa frase ou ela entra como texto na tela.'; }
    if (k === 'caso') { mexe(t => t.replace(/[^.!?\n]*\b(uma cliente minha|um cliente meu|minha cliente|meu cliente|atendi (uma|um) (cliente|casal|mulher|senhora))\b[^.!?\n]*[.!?]?/gi, 'Quem passa por isso costuma achar que está protegida.')); return 'Virou situação-tipo: sem pessoa de verdade por trás.'; }
    if (k === 'especialista') { mexe(t => t.replace(/especialista em/gi, 'advogada de').replace(/especialista/gi, 'advogada de família')); return 'Troquei por "advogada de família".'; }
    if (k === 'captacao') { mexe(t => t.replace(r.re, 'salve pra conversar com calma')); return 'Troquei a chamada por um convite.'; }
    if (k === 'juridiques') { mexe(t => t.replace(/c[ôo]njuge sup[ée]rstite/gi, 'quem fica viúvo').replace(/de cujus/gi, 'quem faleceu').replace(/nubentes?/gi, 'o casal').replace(/outrossim,?\s*/gi, 'além disso, ').replace(/data venia,?\s*/gi, '').replace(/ex vi d[oa]/gi, 'pela').replace(/consorte/gi, 'marido ou mulher')); return 'Simplifiquei as palavras.'; }
    if (k === 'medo') { mexe(t => t.replace(/voc[êe] vai ficar sem nada|vai perder tudo/gi, 'você sabe em que regime casou?')); return 'Troquei o susto por uma pergunta.'; }
    if (k === 'longo' && p.reel) { if (p.reel.segs.includes(3)) p.reel.segs = p.reel.segs.filter(n => n !== 3); else p.reel.segs.splice(-2, 1); return `Encurtei. O reel ficou com ${mmss(durReel(p))}.`; }
    if (k === 'assinatura') { if (p.legenda) p.legenda = p.legenda.replace(/(\n\n#)/, `\n\n${MARCA.frase}$1`); if (!/quem ama, combina/i.test(p.legenda || '')) p.legenda = (p.legenda || '') + `\n\n${MARCA.frase}`; return 'Pus a assinatura.'; }
    if (k === 'faq') { const T = tema(p); p.artigo.perguntas = (T.artigo.perguntas.length ? T.artigo.perguntas : [['Preciso de advogado pra isso?', 'Pra entender as escolhas e fazer o documento certo, é o caminho mais seguro.'], ['Quanto tempo leva?', 'Depende do caso: a primeira conversa já mostra o caminho.']]).map(x => x.slice()); return 'Sugeri duas perguntas frequentes.'; }
    if (r) { mexe(t => semFrase(t, r.re)); return 'Tirei a frase.'; }
    return 'Feito.';
  }

  /* ---------- ícones ---------- */
  const icones = {
    estudio: '<path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="m2 2 7.586 7.586"/><circle cx="11" cy="11" r="2"/>',
    carrossel: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M20 8v8M23 10v4"/>',
    imagem: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
    roteiro: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    stories: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 6h4"/>',
    artigo: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8V6Z"/>',
    ideia: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>',
    subir: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    enviar: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    escudo: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    play: '<path d="m6 3 14 9-14 9V3z"/>',
    pausa: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    marca: '<path d="M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20Z"/><path d="M12 6v6l3 3"/>',
    numeros: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>'
  };

  /* ================= TELA ================= */
  function tela() {
    const st = E(), a = A();
    const { dias, naSemana } = semana();
    const feitas = naSemana.length;
    const prox = st.pecas.filter(p => p.status === 'agendada' && p.data >= a.hoje()).sort((x, y) => (x.data + x.hora).localeCompare(y.data + y.hora))[0];
    const resumo = `Esta semana: <b>${feitas} de ${META}</b> publicações agendadas ou no ar.${prox ? ` Próxima: ${a.esc(FORMATOS[prox.formato].rot.toLowerCase())} ${a.relativo(prox.data)}.` : ''}`;
    const abas = [['produzir', 'Produzir'], ['calendario', 'Calendário'], ['marca', 'Sua marca']];
    const corpo = st.aba === 'calendario' ? telaCalendario(dias) : st.aba === 'marca' ? telaMarca() : telaProduzir();
    return `<header class="cab"><div class="cab__texto"><h1 class="titulo">Estúdio</h1><p class="resumo">${resumo}</p></div>
      <div class="cab__acoes"><div class="abas" role="group" aria-label="Estúdio">${abas.map(([k, r]) => `<button data-acao="est-aba" data-v="${k}" aria-pressed="${st.aba === k}">${r}</button>`).join('')}</div></div></header>
      ${corpo}`;
  }

  function telaProduzir() {
    const st = E(), a = A();
    const portas = [
      ['video', 'subir', 'Gravei um vídeo', 'Suba o que gravou no celular. O Estúdio transcreve, corta, legenda e devolve o reel pronto.'],
      ['ideia', 'ideia', 'Tenho uma ideia', 'Uma pergunta de cliente, uma frase, um assunto. Vira carrossel, post, stories ou roteiro.'],
      ['artigo', 'artigo', 'Quero um artigo', 'Escrito no formato do seu site, com as perguntas do Google. Você revisa e publica.']
    ];
    const ideias = ideiasDaSemana();
    const col = s => st.pecas.filter(p => p.status === s);
    const quadro = ['rascunho', 'pronta', 'agendada', 'publicada'].map(s => {
      let l = col(s); if (s === 'publicada') l = l.sort((x, y) => y.data.localeCompare(x.data)).slice(0, 5);
      return `<section class="est-col"><div class="coluna__cab"><h2>${STATUS[s]}</h2><span>${col(s).length}</span></div><div class="est-col__lista">${l.map(cartaoPeca).join('') || `<p class="vazio" style="padding:4px 6px">${s === 'rascunho' ? 'Nada em rascunho.' : 'Nada aqui.'}</p>`}</div></section>`;
    }).join('');
    return `<div class="est-portas">${portas.map(([k, i, t, d]) => `<button type="button" class="est-porta" data-acao="est-comecar" data-v="${k}"><span class="est-porta__ic">${a.ic(i)}</span><b>${t}</b><span>${d}</span></button>`).join('')}</div>
      ${a.painel('Ideias pra esta semana', ideias.length, `<ul class="lista est-ideias">${ideias.map(i => `<li class="item"><div class="item__linha"><span class="item__titulo">${a.esc(i.titulo)}</span><span class="item__meta">${a.esc(i.de)}</span></div><p class="item__texto">${a.esc(i.porque)}</p><div class="item__acoes"><button class="btn btn--peq btn--escuro" data-acao="est-ideia" data-texto="${a.esc(i.texto)}">Criar a partir disso</button></div></li>`).join('')}</ul>`, `<span class="painel__link" style="color:var(--tinta-3)">das perguntas que chegaram e do que deu certo</span>`)}
      <div class="est-quadro-cab"><h2 class="painel__titulo">Suas peças</h2><button class="btn btn--peq" data-acao="est-semana">${a.ic('girar')}Sugerir a semana</button></div>
      <div class="est-quadro">${quadro}</div>
      <p class="dica">${a.ic('info')}Tudo o que o Estúdio escreve sai da sua marca: posicionamento, tensões, tom e a régua da OAB. <a href="#estudio" data-acao="est-aba" data-v="marca">Ver a base</a></p>`;
  }

  function cartaoPeca(p) {
    const a = A(), F = FORMATOS[p.formato], rv = revisar(p);
    const quando = p.data ? `${p.status === 'publicada' ? 'saiu' : 'sai'} ${a.relativo(p.data)}` : `criada ${a.relativo(p.criadoEm)}`;
    const selo = !rv.ok ? '<span class="selo selo--alerta">revisar OAB</span>' : p.status === 'publicada' && p.metricas ? `<span class="selo">${p.metricas.alcance ? `${milhar(p.metricas.alcance)} alcance` : `${p.metricas.visitas} visitas`}</span>` : '';
    return `<article class="est-peca" data-acao="est-abrir" data-id="${p.id}" tabindex="0" role="button" aria-label="${a.esc(F.rot)}: ${a.esc(p.titulo)}">
      <div class="est-peca__topo"><span class="est-fmt">${a.ic(F.ic)}${F.rot}</span><span class="est-peca__t">${p.tensao}</span></div>
      <b class="est-peca__titulo">${a.esc(p.titulo)}</b>
      <div class="caso__pe"><span>${quando}</span>${selo}</div></article>`;
  }
  const milhar = n => n >= 1000 ? (n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : String(n);

  function ideiasDaSemana() {
    const a = A(), S = a.S, out = [];
    S.contatos.filter(c => !c.convertido).slice(0, 2).forEach(c => {
      const k = acharTema(c.assunto);
      out.push({ titulo: `"${c.assunto}"`, de: `pergunta de quem chegou pelo ${c.canal}`, porque: `${k ? `Tema: ${TEMAS[k].nome.toLowerCase()}.` : ''} Se uma pessoa perguntou, outras dez têm a mesma dúvida. Sem nome, sem caso: vira pergunta pra todo mundo.`, texto: c.assunto });
    });
    out.push({ titulo: 'Mais um vídeo sobre a conversa travada (T1)', de: 'o que deu certo', porque: 'O reel "A conversa travada" teve o dobro do alcance médio e trouxe 3 conversas. Vale outro ângulo da mesma tensão.', texto: 'Ele não quer falar de pacto antes do casamento' });
    const m = A().parse(A().hoje()).getMonth();
    if (m === 11 || m === 0) out.push({ titulo: 'Natal e fim de ano na família recomposta', de: 'data do mês', porque: 'Época em que os filhos de cada lado se encontram. A linha Recomeçar conversa com isso sem falar de briga.', texto: 'Segunda união com filhos de cada lado no fim de ano' });
    return out.slice(0, 4);
  }

  /* ---------- calendário ---------- */
  function telaCalendario(dias) {
    const a = A(), H = a.hoje();
    const prox = Array.from({ length: 14 }, (_, i) => a.addDias(dias[0], i));
    const cel = d => {
      const ps = E().pecas.filter(p => p.data === d && ['agendada', 'publicada'].includes(p.status));
      const dt = a.parse(d);
      return `<div class="est-dia ${d === H ? 'hoje' : ''} ${d < H ? 'passou' : ''}"><div class="est-dia__cab"><span>${d === H ? 'hoje' : a.SEMANA[dt.getDay()].slice(0, 3)}</span><b>${dt.getDate()}</b></div>
        ${ps.map(p => `<button class="est-cal-peca est-cal-peca--${p.status}" data-acao="est-abrir" data-id="${p.id}">${a.ic(FORMATOS[p.formato].ic)}<span>${a.esc(p.titulo)}</span></button>`).join('')}
        ${d >= H && !ps.length ? `<button class="est-dia__mais" data-acao="est-comecar" data-v="ideia" aria-label="Criar pra ${a.dataCurta(d)}">${a.ic('mais2')}</button>` : ''}</div>`;
    };
    const linhas = MARCA.linhas.map(([l]) => [l, E().pecas.filter(p => p.linha === l && ['agendada', 'publicada'].includes(p.status)).length]);
    const max = Math.max(1, ...linhas.map(x => x[1]));
    return `<section class="painel"><div class="painel__cab"><h2 class="painel__titulo">Duas semanas</h2><span class="painel__link" style="color:var(--tinta-3)">meta: ${META} por semana</span></div>
      <div class="est-cal">${prox.map(cel).join('')}</div></section>
      <div class="est-duas">
        ${a.painel('Equilíbrio das linhas', '', `<div class="est-linhas">${linhas.map(([l, n]) => `<div class="est-linha"><span>${l}</span><i style="--w:${n / max * 100}%"></i><b class="num">${n}</b></div>`).join('')}</div><p class="vazio" style="padding-top:12px">${linhas.filter(x => !x[1]).length ? `Faltando: ${linhas.filter(x => !x[1]).map(x => x[0]).join(', ')}. O Estúdio puxa isso na sugestão da semana.` : 'Todas as linhas apareceram nas últimas semanas.'}</p>`)}
        ${a.painel('Como a publicação funciona', '', `<ul class="est-pontos"><li><b>Instagram:</b> o Estúdio publica no horário marcado, pela sua conta profissional.</li><li><b>Site:</b> o artigo entra em izatannus.com.br/conteudos e o Google é avisado.</li><li><b>Nada sai sem você:</b> peça com alerta da OAB não publica até ser resolvida.</li></ul>`)}
      </div>`;
  }

  /* ---------- sua marca ---------- */
  function telaMarca() {
    const a = A(), M = MARCA;
    return `<div class="est-marca">
      <section class="painel est-marca__topo"><p class="est-olho">A frase</p><p class="est-frase">${M.frase}</p>
        <dl class="pares"><dt>Quem ela é</dt><dd>${M.categoria}</dd><dt>O método</dt><dd>${M.metodo}</dd><dt>Crença</dt><dd>${M.crenca}</dd><dt>Inimigo</dt><dd>${M.inimigo}</dd><dt>Valor</dt><dd>${M.valor}</dd></dl></section>
      ${a.painel('As tensões', '', `<div class="est-tensoes">${Object.entries(M.tensoes).map(([k, v]) => `<div class="est-tensao ${k === 'T0' ? 'mae' : ''}"><span>${k} · ${v.nome}</span><p>"${v.frase}"</p></div>`).join('')}</div><p class="vazio" style="padding-top:12px">As tensões T1 a T4 são as portas de entrada; todas puxam pra T0. Nenhum post diz "você vai ficar sem nada": pergunta "você sabe em que regime casou?". A T4 fica fora da vitrine: divórcio não é o foco.</p>`)}
      <div class="est-duas">
        ${a.painel('As cinco linhas', '', `<ul class="mini-lista" style="padding:0 20px 14px">${M.linhas.map(([l, d]) => `<li><b>${l}</b><span style="color:var(--tinta-3)">${d}</span></li>`).join('')}</ul>`)}
        ${a.painel('Nunca, por causa da OAB', '', `<ul class="est-nunca">${M.nunca.map(n => `<li>${a.ic('x')}${a.esc(n)}</li>`).join('')}</ul>`)}
      </div>
      <div class="est-duas">
        ${a.painel('O jeito de falar', '', `<div style="padding:0 20px 16px"><p class="est-mini-rot">usa</p><div class="chips">${M.usa.map(x => `<span class="selo selo--ok">${x}</span>`).join('')}</div><p class="est-mini-rot">evita</p><div class="chips">${M.evita.map(x => `<span class="selo selo--alerta">${x}</span>`).join('')}</div><p class="vazio" style="padding:12px 0 0">Frase curta, começa pelo fato, sem juridiquês. Sábia na fala, Prestativa no gesto.</p></div>`)}
        ${a.painel('Visual', '', `<div style="padding:0 20px 16px"><div class="est-cores">${[['Marinho', '#0F1F2E'], ['Coral', '#E8846B'], ['Cobre', '#B08968'], ['Creme', '#F3EEE7'], ['Petróleo', '#2E5F7F']].map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</div><div class="est-fotos">${FOTOS.slice(0, 6).map(f => `<img src="assets/${f.f}.webp" alt="${a.esc(f.alt)}" loading="lazy">`).join('')}</div></div>`)}
      </div>
      <p class="nota-form">Quem cuida desta base é a Carioca's. Mudou alguma coisa na sua marca? Avise e ela é atualizada: o Estúdio passa a escrever do jeito novo no mesmo dia.</p></div>`;
  }

  /* ================= FLUXOS ================= */
  function comecar(tipo, texto) {
    if (tipo === 'video') return fluxoVideo();
    if (tipo === 'artigo') return fluxoArtigo(texto);
    return fluxoIdeia(texto);
  }

  /* --- ideia → ângulos → formatos --- */
  function fluxoIdeia(texto = '') {
    const a = A();
    const sugest = a.S.contatos.slice(0, 3).map(c => c.assunto);
    a.abrirFolha('Tenho uma ideia', `<form class="form" id="f-ideia" autocomplete="off">
      <label class="campo"><span>O que você quer falar?</span><textarea name="ideia" id="ideia-txt" placeholder="Ex.: cliente perguntou hoje se morar junto já é união estável" required>${a.esc(texto)}</textarea><small>Pode ser do seu jeito, com erro de digitação e tudo.</small></label>
      <div class="chips">${sugest.map(s => `<button type="button" class="selo est-chip" data-sug="${a.esc(s)}">${a.esc(s)}</button>`).join('')}</div>
      <div id="ideia-angulos"></div>
      <div class="form__acoes"><div><button type="button" class="btn" data-acao="fechar-folha">Cancelar</button><button class="btn btn--principal" type="submit">${a.ic('ideia')}Ver ângulos</button></div></div></form>`, corpo => {
      corpo.querySelectorAll('[data-sug]').forEach(b => b.addEventListener('click', () => { a.$('#ideia-txt', corpo).value = b.dataset.sug; }));
      a.$('#f-ideia', corpo).addEventListener('submit', e => { e.preventDefault(); mostrarAngulos(corpo, a.$('#ideia-txt', corpo).value.trim()); });
      if (texto) mostrarAngulos(corpo, texto);
    });
  }
  function mostrarAngulos(corpo, ideia) {
    const a = A(), k = acharTema(ideia), T = k ? TEMAS[k] : temaLivre(ideia), alvo = a.$('#ideia-angulos', corpo);
    alvo.innerHTML = `<div class="est-pensando">${[0, 1, 2].map(() => '<div class="esqueleto" style="width:88%"></div>').join('')}</div>`;
    setTimeout(() => {
      alvo.innerHTML = `<p class="est-mini-rot" style="margin-top:4px">${k ? `Tema: <b>${T.nome}</b> · linha <b>${T.linha}</b>` : 'Tema livre: o Estúdio puxa pra sua tese'}</p>
        <div class="est-angulos">${T.angulos.map((an, i) => `<label class="est-angulo"><input type="radio" name="ang" value="${i}" ${i === 0 ? 'checked' : ''}><span class="est-angulo__t">${an.t} · ${MARCA.tensoes[an.t].nome}</span><b>${a.esc(an.g)}</b><small>${a.esc(an.p)}</small></label>`).join('')}</div>
        <p class="est-mini-rot">Vira o quê?</p>
        <div class="est-formatos">${['carrossel', 'post', 'stories', 'roteiro', 'artigo'].map((f, i) => `<label class="est-fmt-op"><input type="checkbox" name="fmt" value="${f}" ${i < 2 ? 'checked' : ''}>${a.ic(FORMATOS[f].ic)}${FORMATOS[f].rot}</label>`).join('')}</div>
        <button type="button" class="btn btn--principal" id="ideia-criar" style="margin-top:6px">${a.ic('check')}Criar as peças</button>`;
      a.$('#ideia-criar', corpo).addEventListener('click', () => {
        const ang = Number((corpo.querySelector('input[name=ang]:checked') || {}).value || 0);
        const fmts = Array.from(corpo.querySelectorAll('input[name=fmt]:checked')).map(x => x.value);
        if (!fmts.length) { a.aviso('Escolha pelo menos um formato.'); return; }
        const f = a.foto(), novas = fmts.map(fm => gerar(k, ang, fm, { ideia }));
        E().pecas.push(...novas); a.salvar(); a.render();
        a.aviso(`${a.plural(novas.length, 'peça criada', 'peças criadas')} em rascunho.`, a.voltar(f));
        abrirEditor(novas[0]);
      });
    }, 900);
  }

  /* --- artigo --- */
  function fluxoArtigo(texto = '') {
    const a = A();
    a.abrirFolha('Quero um artigo', `<form class="form" id="f-art" autocomplete="off">
      <label class="campo"><span>Sobre o quê?</span><input name="tema" id="art-tema" value="${a.esc(texto)}" placeholder="Ex.: pacto antenupcial pra quem casa pela segunda vez" required><small>Uma pergunta que o seu cliente faz é o melhor ponto de partida.</small></label>
      <div class="chips">${['Pacto antenupcial', 'Segunda união e filhos', 'Testamento', 'Empresa da família'].map(s => `<button type="button" class="selo est-chip" data-sug="${s}">${s}</button>`).join('')}</div>
      <p class="nota-form">O artigo sai no formato dos que já estão no seu site: título, resumo, seções curtas, perguntas frequentes e os dados que o Google e as IAs leem.</p>
      <div class="form__acoes"><div><button type="button" class="btn" data-acao="fechar-folha">Cancelar</button><button class="btn btn--principal" type="submit">${a.ic('artigo')}Escrever</button></div></div></form>`, corpo => {
      corpo.querySelectorAll('[data-sug]').forEach(b => b.addEventListener('click', () => { a.$('#art-tema', corpo).value = b.dataset.sug; }));
      a.$('#f-art', corpo).addEventListener('submit', e => {
        e.preventDefault(); const t = a.$('#art-tema', corpo).value.trim(), k = acharTema(t);
        const btn = corpo.querySelector('button[type=submit]'); btn.classList.add('carregando'); btn.disabled = true; btn.innerHTML = `${a.ic('girar')}Escrevendo`;
        setTimeout(() => { const f = a.foto(), p = gerar(k, 0, 'artigo', { ideia: t }); E().pecas.push(p); a.salvar(); a.render(); a.aviso('Artigo em rascunho. Revise e publique.', a.voltar(f)); abrirEditor(p); }, 1100);
      });
    });
  }

  /* --- vídeo --- */
  function fluxoVideo() {
    const a = A();
    a.abrirFolha('Gravei um vídeo', `<div class="form">
      <label class="est-solta" id="solta"><input type="file" accept="video/*" id="vid-arq" class="sr">${a.ic('subir')}<b>Escolha o vídeo do celular</b><span>Vertical ou deitado, do jeito que gravou. Até 10 minutos.</span></label>
      <button type="button" class="btn" id="vid-exemplo">${a.ic('video')}Usar o vídeo de exemplo (3min12s, gravado no carro)</button>
      <div id="vid-passos"></div>
      <p class="nota-form"><b>Onde o vídeo fica:</b> no servidor do seu escritório, no seu nome. Ele é transcrito e cortado lá, e não vai pra nenhum outro lugar até você publicar.</p></div>`, corpo => {
      const go = arq => {
        if (arq) { if (videoUrl) URL.revokeObjectURL(videoUrl); videoUrl = URL.createObjectURL(arq); }
        processar(corpo, arq ? arq.name : 'Gravação no carro.mp4');
      };
      a.$('#vid-arq', corpo).addEventListener('change', e => e.target.files[0] && go(e.target.files[0]));
      a.$('#vid-exemplo', corpo).addEventListener('click', () => { videoUrl = null; go(null); });
    });
  }
  function processar(corpo, nome) {
    const a = A(), passos = ['Enviando pro seu servidor', 'Transcrevendo, palavra por palavra', 'Achando os melhores trechos', 'Pondo a legenda na sua identidade', 'Conferindo a régua da OAB'];
    a.$('#solta', corpo).hidden = true; a.$('#vid-exemplo', corpo).hidden = true;
    const box = a.$('#vid-passos', corpo);
    box.innerHTML = `<p class="est-mini-rot">${a.esc(nome)}</p><ol class="est-passos">${passos.map(p => `<li>${a.esc(p)}</li>`).join('')}</ol>`;
    const lis = box.querySelectorAll('li');
    passos.forEach((_, i) => setTimeout(() => { lis.forEach((li, j) => li.className = j < i ? 'feito' : j === i ? 'agora' : ''); }, i * 700));
    setTimeout(() => {
      lis.forEach(li => li.className = 'feito');
      const f = a.foto(), r1 = gerar('uniao', 0, 'reel', { corte: 0, foto: 0 }), r2 = gerar('uniao', 2, 'reel', { corte: 1, foto: 1 });
      r2.legenda = legendaDe(TEMAS.uniao, TEMAS.uniao.angulos[2]);
      E().pecas.push(r1, r2); a.marcarGuia('video'); a.salvar(); a.render();
      box.insertAdjacentHTML('beforeend', `<div class="est-saiu"><b>Saíram dois reels</b><p>"A conversa travada" (${mmss(durReel(r1))}) e "Não é desconfiança" (${mmss(durReel(r2))}). O primeiro tem um trecho que a régua da OAB pediu pra revisar.</p>
        <div class="item__acoes"><button class="btn btn--principal" id="abrir-r1">Abrir o primeiro</button><button class="btn" id="fazer-semana">Fazer a semana com este vídeo</button></div></div>`);
      a.$('#abrir-r1', corpo).addEventListener('click', () => abrirEditor(r1));
      a.$('#fazer-semana', corpo).addEventListener('click', () => {
        const novas = [gerar('uniao', 1, 'carrossel', { foto: 3 }), gerar('uniao', 0, 'stories'), gerar('uniao', 0, 'artigo')];
        E().pecas.push(...novas); a.salvar(); a.render(); a.fecharFolha();
        a.aviso('Do mesmo vídeo: carrossel, stories e artigo pro site, em rascunho.', a.voltar(f));
      });
    }, passos.length * 700 + 300);
  }

  /* --- sugerir a semana --- */
  function sugerirSemana() {
    const a = A(), f = a.foto(), { dias } = semana(), H = a.hoje();
    const usados = new Set(E().pecas.filter(p => ['agendada', 'publicada'].includes(p.status)).map(p => p.linha));
    const ordem = ['segunda', 'testamento', 'empresa', 'pacto', 'uniao'].sort((x, y) => usados.has(TEMAS[x].linha) - usados.has(TEMAS[y].linha));
    const slots = [1, 3, 5].map(n => a.addDias(dias[0], n)).map(d => d < H ? a.addDias(d, 7) : d);
    const fmts = ['carrossel', 'post', 'stories'];
    const novas = slots.map((d, i) => Object.assign(gerar(ordem[i], i % 3, fmts[i], { foto: i + 2 }), { status: 'pronta', sugeridaPara: d }));
    E().pecas.push(...novas); a.salvar(); a.render();
    a.aviso(`3 peças prontas pra revisar, puxando as linhas que faltavam: ${[...new Set(novas.map(p => p.linha))].join(', ')}.`, a.voltar(f));
  }

  /* ================= EDITOR ================= */
  let slideAtual = 0, tocando = null;
  function abrirEditor(p) {
    const a = A();
    slideAtual = 0; pararReel();
    a.abrirFolha(`${FORMATOS[p.formato].rot}${p.status === 'publicada' ? ' · publicada' : ''}`, htmlEditor(p), corpo => montarEditor(corpo, p), { larga: true });
  }
  function htmlEditor(p) {
    const a = A(), rv = revisar(p), pub = p.status === 'publicada';
    const chips = p.formato === 'reel' ? ['Mais curto', 'Começar pelo gancho', 'Trocar a capa'] : p.formato === 'artigo' ? ['Mais curto', 'Outro título', 'Mais perguntas'] : ['Mais curto', 'Outro gancho', 'Trocar a foto'];
    const destino = p.formato === 'artigo' ? 'Publicar no site' : p.formato === 'roteiro' ? 'Marcar como gravado' : 'Publicar no Instagram';
    return `<div class="est-editor">
      <div class="est-editor__prev">${preview(p)}</div>
      <div class="est-editor__lado">
        <div class="est-meta"><span class="selo">${p.tensao} · ${MARCA.tensoes[p.tensao] ? MARCA.tensoes[p.tensao].nome : ''}</span><span class="selo">${a.esc(p.linha)}</span><span class="selo ${p.status === 'publicada' ? 'selo--ok' : ''}">${STATUS[p.status]}${p.data ? ' · ' + a.dataCurta(p.data) : ''}</span></div>
        <section class="est-revisao ${rv.ok ? 'ok' : 'alerta'}"><h3>${a.ic('escudo')}${rv.ok ? 'Passou na régua da OAB' : 'A régua da OAB pediu revisão'}</h3>
          ${rv.achados.length ? `<ul>${rv.achados.map(r => `<li class="${r.grupo === 'OAB' ? 'oab' : ''}"><span><b>${r.grupo}.</b> ${a.esc(r.msg)}</span>${pub ? '' : `<button class="btn btn--peq ${r.grupo === 'OAB' ? 'btn--escuro' : ''}" data-fix="${r.k}">${r.fix}</button>`}</li>`).join('')}</ul>` : '<p>Sem preço, sem caso, sem promessa, sem juridiquês. Fecha com a sua assinatura.</p>'}</section>
        ${pub ? metricasPeca(p) : `<section class="est-ajuste"><h3>Pedir ajuste</h3>
          <div class="est-conversa" id="est-conversa">${(p.conversa || []).map(m => `<p class="${m.de}">${a.esc(m.t)}</p>`).join('')}</div>
          <div class="chips">${chips.map(c => `<button type="button" class="selo est-chip" data-pedido="${c}">${c}</button>`).join('')}</div>
          <form id="f-pedido" class="est-pedido"><input class="entrada" name="pedido" data-sem-foco="1" placeholder="${p.formato === 'reel' ? 'Ex.: tira a parte do cartório' : 'Ex.: deixa mais leve, troca a foto'}" aria-label="Pedir uma mudança"><button class="icone-btn" aria-label="Enviar">${a.ic('enviar')}</button></form></section>`}
        ${p.formato !== 'artigo' ? `<label class="campo"><span>Legenda</span><textarea id="est-legenda" rows="7" ${pub ? 'readonly' : ''}>${a.esc(p.legenda || '')}</textarea></label>` : seoBox(p)}
        ${pub ? '' : `<div class="est-publicar">
          ${p.formato === 'roteiro' ? '' : `<div class="grade-campos"><label class="campo"><span>Dia</span><input type="date" id="est-dia" value="${p.data || p.sugeridaPara || a.addDias(a.hoje(), 1)}"></label><label class="campo"><span>Hora</span><input type="time" id="est-hora" value="${p.hora || '19:00'}" step="900"></label></div>`}
          <div class="form__acoes">${p.status === 'rascunho' ? '' : ''}<button type="button" class="btn btn--texto btn--perigo" data-ed="apagar">Apagar</button><div>
          ${p.formato === 'roteiro' ? '' : `<button type="button" class="btn" data-ed="agendar" ${rv.ok ? '' : 'disabled'}>Agendar</button>`}
          <button type="button" class="btn btn--principal" data-ed="publicar" ${rv.ok ? '' : 'disabled'}>${a.ic('enviar')}${destino}</button></div></div>
          ${rv.ok ? '' : '<p class="erro-msg" style="margin:0">Publicar e agendar ficam travados até resolver o alerta da OAB.</p>'}</div>`}
      </div></div>`;
  }
  function metricasPeca(p) {
    const a = A(), m = p.metricas || {};
    const it = m.visitas != null ? [['visitas', m.visitas], ['leitura média', m.leitura], ['cliques no WhatsApp', m.whats], ['conversas', m.contatos]] : [['alcance', milhar(m.alcance || 0)], ['salvamentos', m.salvos || 0], ['comentários', m.comentarios || 0], ['conversas', m.contatos || 0]];
    return `<section class="est-ajuste"><h3>Como foi</h3><div class="est-kpis">${it.map(([r, v]) => `<div><b class="num">${v}</b><span>${r}</span></div>`).join('')}</div><a class="painel__link" href="#metricas" data-acao="fechar-folha">Ver em Métricas</a></section>`;
  }
  function seoBox(p) {
    const a = A(), ar = p.artigo;
    return `<section class="est-seo"><h3>Como aparece no Google</h3><div class="est-google"><span>izatannus.com.br › conteudos › ${a.esc(ar.slug)}</span><b>${a.esc(ar.titulo)}</b><p>${a.esc(ar.resumo.slice(0, 155))}${ar.resumo.length > 155 ? '…' : ''}</p></div></section>`;
  }

  /* ---------- previews ---------- */
  function preview(p) {
    if (p.formato === 'carrossel' || p.formato === 'post') {
      const n = p.slides.length;
      return `<div class="est-celular"><div class="est-slides">${slideHtml(p, p.slides[slideAtual], slideAtual)}</div></div>
        ${n > 1 ? `<div class="est-nav"><button class="icone-btn" data-ed="ant" aria-label="Anterior">${A().ic('esq')}</button><span class="num">${slideAtual + 1} de ${n}</span><button class="icone-btn" data-ed="prox" aria-label="Próximo">${A().ic('dir')}</button></div>` : ''}
        <p class="dica" style="justify-content:center">${A().ic('seguir')}Clique no texto da tela pra editar.</p>`;
    }
    if (p.formato === 'stories') return `<div class="est-celular est-celular--alto">${storyHtml(p, 0)}</div><div class="est-celular est-celular--alto est-celular--2">${p.stories[1] ? storyHtml(p, 1) : ''}</div>`;
    if (p.formato === 'roteiro') return `<div class="est-roteiro"><p class="est-mini-rot">Roteiro pra gravar · uns 45 segundos</p><ol>${p.roteiro.map((l, i) => `<li><span class="num">${i === 0 ? '0–3s' : i === p.roteiro.length - 1 ? 'fim' : `${3 + (i - 1) * 12}–${3 + i * 12}s`}</span><p contenteditable="${p.status !== 'publicada'}" data-rot="${i}">${A().esc(l)}</p></li>`).join('')}</ol><p class="nota-form">Grave no celular, olhando pra câmera, e suba em <b>Gravei um vídeo</b>. O Estúdio corta e legenda.</p></div>`;
    if (p.formato === 'artigo') return artigoHtml(p);
    if (p.formato === 'reel') return reelHtml(p);
    return '';
  }
  function slideHtml(p, s, i) {
    const a = A(), ed = p.status !== 'publicada';
    const t = `<b class="sl-t" contenteditable="${ed}" data-sl="${i}" data-campo="t">${a.esc(s.t)}</b>`, sub = `<p class="sl-s" contenteditable="${ed}" data-sl="${i}" data-campo="s">${a.esc(s.s)}</p>`;
    const marca = '<span class="sl-marca">IZADORA TANNUS</span>';
    if (s.tipo === 'capa') return `<div class="slide slide--capa"><img src="${foto(p.foto)}" alt=""><div class="slide__veu"></div>${marca}<div class="slide__txt">${t}${sub.replace('sl-s', 'sl-s sl-seta')}</div></div>`;
    if (s.tipo === 'fecho') return `<div class="slide slide--fecho"><img class="sl-simbolo" src="assets/simbolo-cor.png" alt="">${t}${sub}<span class="sl-arroba">@izatannusfelici</span></div>`;
    if (s.tipo === 'citacao') return `<div class="slide slide--citacao"><img class="sl-foto-mini" src="${foto(p.foto)}" alt=""><span class="sl-aspas">“</span>${t}${sub}${marca.replace('sl-marca', 'sl-marca sl-marca--escura')}</div>`;
    return `<div class="slide slide--texto"><span class="sl-num num">${String(i).padStart(2, '0')}</span>${t}${sub}<span class="sl-rodape">@izatannusfelici</span></div>`;
  }
  function storyHtml(p, i) {
    const s = p.stories[i], a = A();
    return `<div class="story"><img src="${foto(p.foto + i)}" alt=""><div class="slide__veu"></div><div class="story__card"><p contenteditable="${p.status !== 'publicada'}" data-st="${i}">${a.esc(s.p)}</p>${s.tipo === 'enquete' ? s.o.map(o => `<span>${a.esc(o)}</span>`).join('') : '<span class="story__resp">Toque pra responder</span>'}</div></div>`;
  }
  function artigoHtml(p) {
    const a = A(), ar = p.artigo, ed = p.status !== 'publicada';
    return `<article class="est-artigo"><p class="est-mini-rot">izatannus.com.br/conteudos/${a.esc(ar.slug)}</p>
      <h2 contenteditable="${ed}" data-ar="titulo">${a.esc(ar.titulo)}</h2><p class="est-artigo__lede" contenteditable="${ed}" data-ar="resumo">${a.esc(ar.resumo)}</p>
      ${ar.secoes.map(([h, t], i) => `<h3 contenteditable="${ed}" data-sec="${i}" data-campo="0">${a.esc(h)}</h3><p contenteditable="${ed}" data-sec="${i}" data-campo="1">${a.esc(t)}</p>`).join('')}
      ${ar.perguntas.length ? `<h3>Perguntas frequentes</h3>${ar.perguntas.map(([q, r]) => `<details open><summary>${a.esc(q)}</summary><p>${a.esc(r)}</p></details>`).join('')}` : ''}
      <p class="est-artigo__pe">Conteúdo informativo. Não substitui a orientação pro seu caso. · Izadora Tannus, OAB/SP 308.083</p></article>`;
  }
  function reelHtml(p) {
    const a = A(), segs = VIDEO_EXEMPLO.segs, ed = p.status !== 'publicada';
    const tl = segs.map((s, n) => {
      const dentro = p.reel.segs.includes(n), txt = n === 3 && p.reel.situacaoTipo ? SITUACAO_TIPO : s.txt;
      return `<button type="button" class="est-seg ${dentro ? 'dentro' : ''} ${n === 3 && dentro && !p.reel.situacaoTipo ? 'flag' : ''}" ${ed ? `data-seg="${n}"` : 'disabled'} aria-pressed="${dentro}"><span class="num">${tempo(s.i)}</span><span>${a.esc(txt)}</span>${s.tag && !/^T/.test(s.tag) ? `<i>${s.tag}</i>` : ''}</button>`;
    }).join('');
    const midia = videoUrl ? `<video src="${videoUrl}" muted loop playsinline></video>` : `<img src="${foto(p.foto)}" alt="">`;
    return `<div class="est-reel-wrap"><div class="est-celular est-celular--alto"><div class="reel" id="reel">${midia}<div class="slide__veu"></div><span class="sl-marca">IZADORA TANNUS</span><p class="reel__leg" id="reel-leg">${a.esc(p.titulo.replace('Reel · ', ''))}</p><button class="reel__play" data-ed="play" aria-label="Tocar a prévia">${a.ic('play')}</button><span class="reel__dur num">${mmss(durReel(p))}</span></div></div>
      <div class="est-tl"><p class="est-mini-rot">A gravação inteira · ${mmss(VIDEO_EXEMPLO.duracao)}${videoUrl ? ' · a transcrição aqui é de exemplo' : ''}</p><p class="dica" style="margin:0 0 8px">${a.ic('info')}Toque num trecho pra tirar ou pôr de volta.</p><div class="est-segs">${tl}</div></div></div>`;
  }
  function pararReel() { if (tocando) { clearInterval(tocando); tocando = null; } }
  function tocarReel(corpo, p) {
    const a = A(), leg = a.$('#reel-leg', corpo), v = corpo.querySelector('#reel video'), btn = corpo.querySelector('[data-ed="play"]');
    if (tocando) { pararReel(); if (v) v.pause(); btn.innerHTML = a.ic('play'); return; }
    const pedacos = [];
    p.reel.segs.forEach(n => { const txt = n === 3 && p.reel.situacaoTipo ? SITUACAO_TIPO : VIDEO_EXEMPLO.segs[n].txt; const w = txt.split(' '); for (let i = 0; i < w.length; i += 5) pedacos.push(w.slice(i, i + 5).join(' ')); });
    let i = 0; btn.innerHTML = a.ic('pausa'); if (v) v.play();
    const passo = () => { if (i >= pedacos.length) { leg.innerHTML = `<b>${MARCA.frase}</b>`; pararReel(); if (v) v.pause(); btn.innerHTML = a.ic('play'); return; } const ws = pedacos[i].split(' '); const k = Math.min(ws.length - 1, 2); leg.innerHTML = ws.map((w, j) => j === k ? `<em>${a.esc(w)}</em>` : a.esc(w)).join(' '); i++; };
    passo(); tocando = setInterval(passo, 1050);
  }

  /* ---------- editor: ligações (um ouvinte só, que sobrevive às atualizações) ---------- */
  let pAtual = null;
  function montarEditor(corpo, p) {
    pAtual = p;
    if (!corpo._estLigado) { corpo._estLigado = true; ligar(corpo); }
  }
  function recarregar(corpo, rolar) {
    const st = corpo.scrollTop; corpo.innerHTML = htmlEditor(pAtual); corpo.scrollTop = st;
    if (rolar) { const c = corpo.querySelector('#est-conversa'); if (c) c.scrollTop = c.scrollHeight; }
  }
  function atualizarRevisao(corpo, p) {
    const tmp = document.createElement('div'); tmp.innerHTML = htmlEditor(p);
    ['.est-revisao', '.est-publicar'].forEach(sel => { const velho = corpo.querySelector(sel), novo = tmp.querySelector(sel); if (velho && novo) velho.replaceWith(novo); });
  }
  function ligar(corpo) {
    const a = A(), ativo = () => pAtual && corpo.querySelector('.est-editor');
    const conversar = (eu, resp) => { const p = pAtual; p.conversa = (p.conversa || []).concat([{ de: 'eu', t: eu }, { de: 'est', t: resp }]).slice(-8); a.salvar(); a.render(); recarregar(corpo, true); };
    corpo.addEventListener('click', e => {
      if (!ativo()) return;
      const p = pAtual, alvo = e.target.closest('[data-fix],[data-pedido],[data-seg],[data-ed]');
      if (!alvo) return;
      if (alvo.dataset.fix) return conversar(alvo.textContent.trim(), aplicarCorrecao(p, alvo.dataset.fix));
      if (alvo.dataset.pedido) return conversar(alvo.dataset.pedido, pedir(p, alvo.dataset.pedido));
      if (alvo.dataset.seg != null) {
        const n = Number(alvo.dataset.seg); p.reel.segs = p.reel.segs.includes(n) ? p.reel.segs.filter(x => x !== n) : p.reel.segs.concat(n).sort((x, y) => x - y);
        pararReel(); a.salvar(); a.render(); recarregar(corpo); return;
      }
      const ac = alvo.dataset.ed;
      if (ac === 'ant' || ac === 'prox') { slideAtual = (slideAtual + (ac === 'prox' ? 1 : -1) + p.slides.length) % p.slides.length; recarregar(corpo); return; }
      if (ac === 'play') return tocarReel(corpo, p);
      if (ac === 'apagar') { const f = a.foto(); E().pecas = E().pecas.filter(x => x !== p); pararReel(); a.salvar(); a.fecharFolha(); a.render(); a.aviso('Peça apagada.', a.voltar(f)); return; }
      if (ac === 'agendar' || ac === 'publicar') {
        const f = a.foto(), dia = (corpo.querySelector('#est-dia') || {}).value || a.hoje(), hora = (corpo.querySelector('#est-hora') || {}).value || '19:00';
        if (ac === 'agendar') { Object.assign(p, { status: 'agendada', data: dia, hora }); a.aviso(`Agendada pra ${a.dataMedia(dia)}, às ${a.horaBonita(hora)}. Sai sozinha no Instagram.`, a.voltar(f)); }
        else {
          Object.assign(p, { status: 'publicada', data: a.hoje(), hora, metricas: p.formato === 'artigo' ? { visitas: 0, leitura: '—', whats: 0, contatos: 0 } : { alcance: 0, salvos: 0, comentarios: 0, compart: 0, contatos: 0 } });
          a.marcarGuia('publicar');
          a.aviso(p.formato === 'artigo' ? `No ar: izatannus.com.br/conteudos/${p.artigo.slug}. O Google já foi avisado.` : p.formato === 'roteiro' ? 'Marcado como gravado. Agora suba o vídeo.' : 'Publicada no Instagram. As métricas aparecem em Métricas amanhã.', a.voltar(f));
        }
        pararReel(); a.salvar(); a.fecharFolha(); a.render();
      }
    });
    corpo.addEventListener('submit', e => {
      if (!ativo() || e.target.id !== 'f-pedido') return;
      e.preventDefault(); const t = e.target.pedido.value.trim(); if (t) conversar(t, pedir(pAtual, t));
    });
    corpo.addEventListener('focusout', e => {
      const el = e.target; if (!ativo() || !el.isContentEditable) return;
      const p = pAtual, v = el.textContent.trim();
      if (el.dataset.sl != null) { p.slides[Number(el.dataset.sl)][el.dataset.campo] = v; if (Number(el.dataset.sl) === 0 && el.dataset.campo === 't') p.titulo = v; }
      if (el.dataset.st != null) p.stories[Number(el.dataset.st)].p = v;
      if (el.dataset.rot != null) p.roteiro[Number(el.dataset.rot)] = v;
      if (el.dataset.ar) { p.artigo[el.dataset.ar] = v; if (el.dataset.ar === 'titulo') p.titulo = v; }
      if (el.dataset.sec != null) p.artigo.secoes[Number(el.dataset.sec)][Number(el.dataset.campo)] = v;
      a.salvar(); a.render(); atualizarRevisao(corpo, p);
    });
    corpo.addEventListener('change', e => {
      if (!ativo() || e.target.id !== 'est-legenda') return;
      pAtual.legenda = e.target.value; a.salvar(); a.render(); atualizarRevisao(corpo, pAtual);
    });
  }

  /* o "Claude" do protótipo: entende alguns pedidos e diz a verdade sobre o resto */
  function pedir(p, txt) {
    const t = txt.toLowerCase(), T = tema(p), a = A();
    if (p.reel) {
      if (/cart[óo]rio/.test(t)) { if (p.reel.segs.includes(4)) { p.reel.segs = p.reel.segs.filter(x => x !== 4); return `Tirei a parte do cartório. Ficou com ${mmss(durReel(p))}.`; } return 'A parte do cartório já está fora do corte.'; }
      if (/caso|cliente/.test(t)) { p.reel.segs = p.reel.segs.filter(x => x !== 3); return `Tirei o trecho do caso. Ficou com ${mmss(durReel(p))}.`; }
      if (/curt|menor|reduz/.test(t)) { const antes = durReel(p); const sobra = p.reel.segs.filter(n => ![2, 8].includes(n)); if (sobra.length) p.reel.segs = p.reel.segs.filter(n => n !== sobra[sobra.length - 1]); return `De ${mmss(antes)} pra ${mmss(durReel(p))}. Mantive o gancho e a assinatura.`; }
      if (/gancho|come[çc]|abr/.test(t)) { if (p.reel.segs.includes(2)) { p.reel.segs = [2].concat(p.reel.segs.filter(x => x !== 2)); return 'Agora o reel abre com "Só que o papel já existe". É a frase que segura quem está rolando o feed.'; } return 'O gancho já está no começo.'; }
      if (/capa|foto/.test(t)) { p.foto++; return 'Troquei a capa.'; }
    }
    if (p.artigo) {
      if (/t[íi]tulo/.test(t)) { const alt = T.angulos[(p.ang + 1) % T.angulos.length].g.replace(/\.$/, ''); p.ang = (p.ang + 1) % T.angulos.length; p.artigo.titulo = alt; p.titulo = alt; return 'Troquei o título, puxando outra tensão.'; }
      if (/pergunt|faq/.test(t)) { aplicarCorrecao(p, 'faq'); p.artigo.perguntas.push(['Como começa?', 'Com uma conversa, pra entender a família antes de qualquer papel.']); return 'Pus mais uma pergunta frequente.'; }
      if (/curt|menor|reduz/.test(t)) { p.artigo.secoes = p.artigo.secoes.slice(0, 3); return 'Deixei em três seções.'; }
    }
    if (/curt|menor|reduz/.test(t)) {
      (p.slides || []).forEach(s => { if (s.tipo === 'texto') s.s = s.s.split(/(?<=[.!?])\s+/)[0]; });
      if (p.legenda) { const partes = p.legenda.split('\n\n'); p.legenda = [partes[0], partes[1] && partes[1].split(/(?<=[.!?])\s+/)[0], MARCA.frase, partes[partes.length - 1]].filter(Boolean).join('\n\n'); }
      return 'Deixei cada tela com uma frase só.';
    }
    if (/gancho|come[çc]|abertura|outro [âa]ngulo/.test(t)) {
      p.ang = (p.ang + 1) % T.angulos.length; const an = T.angulos[p.ang];
      if (p.slides) p.slides[0].t = an.g; p.titulo = an.g; p.tensao = an.t; if (p.legenda) p.legenda = legendaDe(T, an);
      return `Outro gancho, agora pela ${an.t} (${MARCA.tensoes[an.t].nome}).`;
    }
    if (/foto|imagem|capa/.test(t)) { p.foto++; return 'Troquei a foto.'; }
    if (/leve|suave|carinh/.test(t)) { if (p.legenda) p.legenda = p.legenda.replace(/\n\n(Quem ama, combina\.)/, '\n\nSem pressa e sem clima de desconfiança.\n\n$1'); return 'Deixei a legenda mais leve.'; }
    return 'Anotei. No sistema de verdade, o Claude faz essa mudança com a sua marca na mão. Aqui no protótipo, use os botões ao lado ou edite o texto direto na tela.';
  }

  /* ================= HOJE e NAV ================= */
  function hoje() {
    const a = A(), { naSemana } = semana(), prox = E().pecas.filter(p => p.status === 'agendada' && p.data >= a.hoje()).sort((x, y) => x.data.localeCompare(y.data))[0];
    const ideia = ideiasDaSemana()[0];
    const corpo = `<ul class="lista"><li class="item"><div class="item__linha"><span class="item__titulo">${naSemana.length < META ? '<span class="ponto ponto--cobre"></span>' : ''}${naSemana.length} de ${META} publicações esta semana</span><span class="item__meta">${prox ? `próxima ${a.relativo(prox.data)}` : 'nada agendado'}</span></div>
      ${ideia ? `<p class="item__texto">Ideia: ${a.esc(ideia.titulo)}</p><div class="item__acoes"><button class="btn btn--peq btn--escuro" data-acao="est-ideia" data-texto="${a.esc(ideia.texto)}">Criar</button><a class="btn btn--peq btn--texto" href="#estudio">Abrir o Estúdio</a></div>` : ''}</li></ul>`;
    return a.painel('Estúdio', '', corpo);
  }
  function contador() { return E().pecas.filter(p => p.status !== 'publicada' && !revisar(p).ok).length; }

  window.PainelModulos = (window.PainelModulos || []).concat([{
    id: 'estudio', rot: 'Estúdio', ic: 'estudio', icones, tela, hoje, contador,
    passos: [{ k: 'video', t: 'Transforme um vídeo em reel', h: '#estudio' }, { k: 'publicar', t: 'Publique uma peça', h: '#estudio' }],
    iniciar: () => E(),
    acoes: {
      'est-aba': el => { E().aba = el.dataset.v; A().salvar(false); if (location.hash !== '#estudio') location.hash = '#estudio'; else A().render(); },
      'est-comecar': el => comecar(el.dataset.v),
      'est-ideia': el => fluxoIdeia(el.dataset.texto),
      'est-abrir': el => { const p = peca(el.dataset.id); if (p) abrirEditor(p); },
      'est-semana': () => sugerirSemana()
    },
    montar: tela => {
      tela.querySelectorAll('.est-peca').forEach(el => el.addEventListener('keydown', e => { if (e.key === 'Enter') { const p = peca(el.dataset.id); if (p) abrirEditor(p); } }));
    }
  }]);
  window.EstudioAPI = { E, FORMATOS, MARCA, milhar, revisar, artigo: t => fluxoArtigo(t) };
})();
