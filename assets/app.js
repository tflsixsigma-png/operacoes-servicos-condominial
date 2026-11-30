/* Gestão de Operações e Serviços — interações da plataforma */
(function () {
  'use strict';

  /* ---------- armazenamento local (pode falhar em janela privada) ---------- */
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };

  /* ---------- tema ---------- */
  var root = document.documentElement;
  var savedTheme = store.get('gos-theme');
  if (savedTheme) root.setAttribute('data-theme', savedTheme);
  var themeBtn = document.querySelector('.theme-btn');
  function paintThemeBtn() {
    if (!themeBtn) return;
    themeBtn.textContent = root.getAttribute('data-theme') === 'light' ? 'Tema escuro' : 'Tema claro';
  }
  if (themeBtn) {
    paintThemeBtn();
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      store.set('gos-theme', next);
      paintThemeBtn();
    });
  }

  /* ---------- Cadeia Serviço-Lucro ---------- */
  var SPC = [
    {
      t: 'Qualidade interna do serviço',
      o: 'Tudo o que a organização dá a quem atende: seleção, treinamento, ferramentas, desenho do trabalho, reconhecimento, informação para decidir. É o primeiro elo e o único que a gestão controla diretamente.',
      adm: 'O gerente de carteira tem sistema único de chamados ou vive no WhatsApp? Quantos condomínios cabem na carteira dele sem que tudo vire urgência? Ele sabe o que pode resolver sozinho?',
      cond: 'O porteiro sabe o que fazer com uma encomenda, um prestador sem autorização, um morador alterado? Tem procedimento escrito, rádio funcionando, guarita decente, a quem recorrer à noite?',
      ind: 'Carteira por gerente · % de chamados registrados no sistema · horas de treinamento por posto · existência de procedimento operacional por posto',
      q: 'Se o seu melhor gerente de carteira fosse embora amanhã, quanto do que ele sabe estaria escrito em algum lugar?'
    },
    {
      t: 'Satisfação do colaborador',
      o: 'Como a pessoa da linha de frente percebe o próprio trabalho: se consegue fazer bem feito, se é ouvida, se é tratada com justiça. Não é "gostar da empresa"; é conseguir entregar.',
      adm: 'Assistentes e gerentes se sentem capazes de cumprir o que prometem ao síndico — ou passam o dia pedindo desculpas por atrasos de outras áreas (financeiro, jurídico, compras)?',
      cond: 'Porteiros e zeladores são tratados como parte da equipe ou como custo a cortar? Quem resolve quando um morador os humilha? Eles sabem a quem reportar?',
      ind: 'Pesquisa curta trimestral (3 perguntas) · número de reclamações internas · absenteísmo',
      q: 'Quando foi a última vez que alguém perguntou a um porteiro da carteira o que atrapalha o trabalho dele?'
    },
    {
      t: 'Retenção e produtividade do colaborador',
      o: 'Quem está satisfeito fica e aprende. Rotatividade alta destrói conhecimento local: quem é quem no prédio, onde fica o registro, qual morador precisa de ajuda com a cadeira de rodas.',
      adm: 'Rotatividade de gerentes de carteira e assistentes. Cada saída leva consigo o histórico do relacionamento com o síndico.',
      cond: 'Trocas de porteiro, zelador e equipe de limpeza — inclusive os terceirizados. Na portaria, cada troca recomeça do zero o "conhecer os moradores".',
      ind: 'Turnover por posto (12 meses) · tempo médio de casa · chamados resolvidos por gerente/mês',
      q: 'Quantas pessoas diferentes passaram pela portaria do seu condomínio mais difícil no último ano?'
    },
    {
      t: 'Valor do serviço externo',
      o: 'O que o cliente recebe dividido pelo que ele paga — em dinheiro, tempo e aborrecimento. Valor = (resultado + qualidade do processo) ÷ (preço + custo de acesso).',
      adm: 'Prestação de contas em dia, boleto certo, problema resolvido sem o síndico precisar cobrar três vezes. Custo de acesso: quanto o síndico precisa correr atrás.',
      cond: 'Área comum limpa, encomenda entregue, manutenção feita antes de quebrar, regra aplicada com coerência. Custo de acesso: o morador precisa reclamar no grupo para algo acontecer?',
      ind: 'Prazo médio de resposta a chamado · % resolvidos no primeiro contato · contas aprovadas sem ressalva',
      q: 'Qual é o "custo de acesso" do seu serviço hoje — quantas mensagens o síndico manda até algo ser resolvido?'
    },
    {
      t: 'Satisfação do cliente',
      o: 'A percepção do cliente sobre o valor recebido frente ao que esperava. No condomínio há dois clientes: quem decide o contrato (síndico, conselho, assembleia) e quem vive o serviço todos os dias (morador).',
      adm: 'O síndico está satisfeito com a administradora? Ele se sente apoiado ou exposto diante dos condôminos?',
      cond: 'Os moradores percebem o condomínio como bem cuidado? O tom do grupo de WhatsApp é um termômetro ruidoso, mas é um termômetro.',
      ind: 'NPS do síndico (semestral) · reclamações por 100 unidades · tom do grupo (amostra mensal)',
      q: 'O seu síndico mais satisfeito está satisfeito porque os moradores estão — ou apesar deles?'
    },
    {
      t: 'Lealdade do cliente',
      o: 'Renovação, recomendação e tolerância a falhas pontuais. Cliente leal perdoa um erro bem recuperado; cliente insatisfeito usa o erro como pretexto.',
      adm: 'Renovação de contrato e indicação para outros condomínios. A lealdade se decide em assembleia — e quem vota é o morador, não só o síndico.',
      cond: 'Moradores defendem a gestão quando alguém reclama no grupo? Há candidatos querendo trocar a administradora na próxima eleição?',
      ind: 'Taxa de renovação · condomínios perdidos/ano e motivo · novos contratos por indicação',
      q: 'Dos últimos condomínios que a empresa perdeu, quantos saíram por preço — e quantos usaram o preço como desculpa?'
    },
    {
      t: 'Receita e lucratividade',
      o: 'Clientes leais custam menos para manter, compram mais serviços e trazem outros clientes. O lucro é consequência dos elos anteriores, não um elo que se gerencia diretamente.',
      adm: 'Margem por condomínio, custo de captar um novo contrato, receita de serviços adicionais (obras, assessoria jurídica, cobrança).',
      cond: 'Caixa saudável do condomínio: inadimplência sob controle, fundo de reserva preservado, manutenção preventiva em vez de emergencial (que sempre sai mais cara).',
      ind: 'Margem por contrato · custo de aquisição · inadimplência · gasto corretivo ÷ preventivo',
      q: 'Se a margem cai num condomínio, a primeira reação da empresa é cortar no elo 1 — e o que isso faz com o elo 3?'
    }
  ];

  var chainEl = document.getElementById('spc-chain');
  if (chainEl) {
    var detail = document.getElementById('spc-detail');
    var level = 'adm';
    var current = 0;
    var levelBtns = document.querySelectorAll('.chain-levels button');

    SPC.forEach(function (link, i) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      b.innerHTML = '<span class="n">' + (i + 1) + '</span>' + link.t;
      b.addEventListener('click', function () { current = i; render(); });
      li.appendChild(b);
      chainEl.appendChild(li);
    });

    levelBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        level = btn.dataset.level;
        levelBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'); });
        render();
      });
    });

    function render() {
      chainEl.querySelectorAll('button').forEach(function (b, i) {
        b.setAttribute('aria-selected', i === current ? 'true' : 'false');
      });
      var l = SPC[current];
      var where = level === 'adm' ? 'Na administradora' : 'No condomínio';
      detail.innerHTML =
        '<span class="eyebrow">Elo ' + (current + 1) + ' de 7</span>' +
        '<h3 style="font-size:30px">' + l.t + '</h3>' +
        '<p class="narrow">' + l.o + '</p>' +
        '<dl>' +
        '<dt>' + where + '</dt><dd>' + (level === 'adm' ? l.adm : l.cond) + '</dd>' +
        '<dt>Indicadores possíveis</dt><dd>' + l.ind + '</dd>' +
        '<dt>Pare e pense</dt><dd>' + l.q + '</dd>' +
        '</dl>';
    }
    render();
  }

  /* ---------- Triagem VCAP ---------- */
  document.querySelectorAll('.triage > li').forEach(function (item) {
    var btns = item.querySelectorAll('.opts button');
    var reveal = item.querySelector('.reveal');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        if (reveal) reveal.hidden = false;
      });
    });
  });

  /* ---------- Minha carteira ---------- */
  var form = document.getElementById('carteira-form');
  if (form) {
    var KEY = 'gos-aula1-carteira';
    var saved = store.get(KEY) || {};
    var savedMsg = document.getElementById('saved-msg');
    var findingEl = document.getElementById('finding');

    // monta os 7 elos
    var linksHost = document.getElementById('carteira-elos');
    SPC.forEach(function (link, i) {
      var id = 'elo' + (i + 1);
      var div = document.createElement('div');
      div.className = 'field';
      div.innerHTML =
        '<label class="lbl" for="' + id + '-ev">' + (i + 1) + '. ' + link.t + '<small>' + link.ind + '</small></label>' +
        '<div>' +
        '<div class="state" role="radiogroup" aria-label="Estado do elo ' + (i + 1) + '">' +
        '<label><input type="radio" name="' + id + '-st" value="Forte"><span class="s-forte">Forte</span></label>' +
        '<label><input type="radio" name="' + id + '-st" value="Frágil"><span class="s-fragil">Frágil</span></label>' +
        '<label><input type="radio" name="' + id + '-st" value="Sem dado"><span class="s-semdado">Sem dado</span></label>' +
        '</div>' +
        '<textarea id="' + id + '-ev" name="' + id + '-ev" placeholder="Evidência: um fato, um número, um episódio. Não opinião."></textarea>' +
        '</div>';
      linksHost.appendChild(div);
    });

    // restaura
    Object.keys(saved).forEach(function (k) {
      var els = form.querySelectorAll('[name="' + k + '"]'); if (!els.length) return; if (els[0].type !== 'radio') els = els[0];
      if (!els) return;
      if (els.length && els[0] && els[0].type === 'radio') {
        Array.prototype.forEach.call(els, function (r) { r.checked = r.value === saved[k]; });
      } else { els.value = saved[k]; }
    });

    function collect() {
      var data = {};
      form.querySelectorAll("[name]").forEach(function (el) {
        if (!el.name) return;
        if (el.type === 'radio') { if (el.checked) data[el.name] = el.value; }
        else data[el.name] = el.value;
      });
      return data;
    }

    function updateFinding() {
      var d = collect();
      var first = -1, semDado = 0, fragil = 0;
      for (var i = 1; i <= 7; i++) {
        var s = d['elo' + i + '-st'];
        if (s === 'Frágil') fragil++;
        if (s === 'Sem dado') semDado++;
        if (first === -1 && (s === 'Frágil' || s === 'Sem dado')) first = i;
      }
      if (first === -1) {
        findingEl.textContent = 'Marque o estado de cada elo. O achado é o primeiro elo que não é claramente forte — a cadeia para ali, por melhor que estejam os seguintes.';
      } else {
        var s1 = d['elo' + first + '-st'];
        findingEl.innerHTML = 'Primeiro elo que não é claramente forte: <strong>' + first + '. ' + SPC[first - 1].t + '</strong> (' + s1.toLowerCase() + '). ' +
          (s1 === 'Sem dado' ? 'Não saber também é um achado: ninguém está medindo esse elo. ' : '') +
          'Frágeis: ' + fragil + ' · sem dado: ' + semDado + '. Comece a sua proposta por aqui.';
      }
    }

    var t;
    form.addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        var ok = store.set(KEY, collect());
        if (savedMsg) savedMsg.textContent = ok ? 'Salvo neste navegador.' : 'Não foi possível salvar neste navegador — exporte antes de sair.';
      }, 400);
      updateFinding();
    });
    form.addEventListener('change', updateFinding);
    updateFinding();

    function asText() {
      var d = collect();
      var lines = [];
      lines.push('GESTÃO DE OPERAÇÕES E SERVIÇOS — AULA 1');
      lines.push('Diagnóstico da Cadeia Serviço-Lucro + Triagem VCAP');
      lines.push('');
      lines.push('Condomínio / área (anonimizado): ' + (d.alvo || '—'));
      lines.push('Perfil: ' + (d.perfil || '—'));
      lines.push('');
      lines.push('CADEIA SERVIÇO-LUCRO');
      for (var i = 1; i <= 7; i++) {
        lines.push(i + '. ' + SPC[i - 1].t + ' — ' + (d['elo' + i + '-st'] || 'não marcado'));
        lines.push('   Evidência: ' + (d['elo' + i + '-ev'] || '—'));
      }
      lines.push('');
      lines.push('ACHADO: ' + findingEl.textContent);
      lines.push('');
      lines.push('DECISÃO PROPOSTA: ' + (d.decisao || '—'));
      lines.push('Termo que move (VCAP): ' + (d.termo || '—'));
      lines.push('Se alegou C, o que saberemos fazer sem a ferramenta: ' + (d.c || '—'));
      lines.push('Elo da cadeia que ela move: ' + (d.elo || '—'));
      lines.push('Indicador e meta em 90 dias: ' + (d.ind || '—'));
      lines.push('Fonte única ou mais uma cópia: ' + (d.fonte || '—'));
      return lines.join('\n');
    }

    document.getElementById('btn-export').addEventListener('click', function () {
      var blob = new Blob([asText()], { type: 'text/plain;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'aula1-diagnostico-spc-vcap.txt';
      document.body.appendChild(a); a.click(); a.remove();
    });
    document.getElementById('btn-copy').addEventListener('click', function () {
      var txt = asText();
      var done = function () { if (savedMsg) savedMsg.textContent = 'Copiado. Cole no seu documento do trabalho.'; };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () { window.prompt('Copie o texto:', txt); });
      else window.prompt('Copie o texto:', txt);
    });
    document.getElementById('btn-clear').addEventListener('click', function () {
      if (!window.confirm('Apagar tudo o que você preencheu neste navegador?')) return;
      form.reset(); store.set(KEY, {}); updateFinding();
      if (savedMsg) savedMsg.textContent = 'Formulário limpo.';
    });
  }
})();
