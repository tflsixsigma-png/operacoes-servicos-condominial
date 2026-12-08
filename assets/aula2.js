/* Aula 2 — Lean: desperdícios, calculadora de fluxo e "Meu processo" */
(function () {
  'use strict';

  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pctTxt(p) { return p >= 99.95 ? '100%' : (p > 0 && p < 0.1 ? 'menos de 0,1%' : fmt(p, 1) + '%'); }
  function eqTxt(m) { return m < 60 ? fmt(m, 0) + ' min' : (m < 1440 ? fmt(m / 60, 1) + ' horas' : fmt(m / 1440, 1) + ' dias corridos'); }
  function fmt(n, d) { return Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }); }

  /* ---------- Os 8 desperdícios ---------- */
  var WASTE = [
    { t: 'Defeitos', o: 'Tudo o que precisa ser feito de novo ou corrigido. Em serviço, o defeito quase sempre gera um segundo trabalho invisível: atender a reclamação.',
      adm: 'Boleto com valor errado, prestação de contas devolvida pelo conselho, folha do condomínio com encargo calculado errado. Cada um gera dezenas de segundas vias, e-mails e ligações.',
      cond: 'Conserto que não resolve e o fornecedor volta; limpeza refeita porque o horário coincidiu com a mudança; encomenda entregue no apartamento errado.' },
    { t: 'Superprodução', o: 'Fazer mais, antes ou para mais gente do que o necessário. É o desperdício que esconde os outros.',
      adm: 'Relatório mensal de 30 páginas que o síndico não abre; circular enviada a toda a carteira quando afeta três condomínios.',
      cond: 'Comunicado de obra da torre A para as 216 unidades; limpeza diária de área que ninguém usa durante a semana.' },
    { t: 'Espera', o: 'Pessoas, documentos ou decisões parados aguardando a próxima etapa. Em serviços, costuma ser mais de 90% do tempo total.',
      adm: 'Orçamento aguardando o fornecedor; aprovação aguardando o conselho; pagamento aguardando a nota fiscal.',
      cond: 'Morador esperando a chave do salão; prestador esperando liberação na portaria; portão quebrado esperando a decisão.' },
    { t: 'Talento não utilizado', o: 'Conhecimento e ideias das pessoas que ninguém pergunta nem aproveita. Liga-se direto ao elo 1 da Cadeia Serviço-Lucro.',
      adm: 'Assistente que sabe por que os boletos saem errados, mas não tem canal para dizer; gerente experiente usado só para apagar incêndio.',
      cond: 'Porteiro da noite que sabe por que o portão trava; zelador que conhece cada registro do prédio e não é consultado na obra.' },
    { t: 'Transporte', o: 'Mover documentos, informações ou materiais sem agregar nada. Hoje é sobretudo mensagem repassada.',
      adm: 'O pedido passa pelo WhatsApp do zelador, pela síndica, pelo gerente e só então chega a quem resolve. Cada repasse perde informação.',
      cond: 'Documentos levados da portaria ao escritório e de volta; material de limpeza comprado longe porque o fornecedor é "o de sempre".' },
    { t: 'Inventário', o: 'Trabalho acumulado esperando ser processado: em serviços, o estoque é a fila de pendências.',
      adm: 'Chamados abertos há mais de 30 dias; e-mails não lidos; contas a conferir no fim do mês, todas de uma vez.',
      cond: 'Almoxarifado com produtos vencidos; pilhas de encomendas na portaria; lista de pequenos reparos que só cresce.' },
    { t: 'Movimentação', o: 'Deslocamentos de pessoas que não agregam valor: andar, procurar, buscar.',
      adm: 'Procurar o contrato do fornecedor em três pastas e dois e-mails; abrir quatro sistemas para responder a uma pergunta do síndico.',
      cond: 'Zelador indo cinco vezes por dia à portaria buscar a chave da casa de máquinas; ronda sem rota definida.' },
    { t: 'Excesso de processamento', o: 'Fazer mais do que o cliente valoriza: etapas, aprovações e controles que não mudam o resultado.',
      adm: 'Três orçamentos e assinatura do conselho para uma compra de R$ 60; o mesmo dado digitado em duas planilhas e no sistema.',
      cond: 'Livro de ocorrências em papel e no aplicativo; autorização por escrito para o mesmo prestador semanal.' }
  ];

  var wasteList = document.getElementById('waste-list');
  if (wasteList) {
    var wDetail = document.getElementById('waste-detail');
    var wLevel = 'adm', wCur = 0;
    var wBtns = document.querySelectorAll('#waste-levels button');
    WASTE.forEach(function (w, i) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.innerHTML = '<span class="n">' + (i + 1) + '</span>' + w.t;
      b.addEventListener('click', function () { wCur = i; wRender(); });
      li.appendChild(b); wasteList.appendChild(li);
    });
    wBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        wLevel = btn.dataset.level;
        wBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'); });
        wRender();
      });
    });
    function wRender() {
      wasteList.querySelectorAll('button').forEach(function (b, i) { b.setAttribute('aria-selected', i === wCur ? 'true' : 'false'); });
      var w = WASTE[wCur];
      wDetail.innerHTML = '<span class="eyebrow">Desperdício ' + (wCur + 1) + ' de 8</span>' +
        '<h3 style="font-size:30px">' + w.t + '</h3><p class="narrow">' + w.o + '</p>' +
        '<dl><dt>' + (wLevel === 'adm' ? 'Na administradora' : 'No condomínio') + '</dt><dd>' + (wLevel === 'adm' ? w.adm : w.cond) + '</dd></dl>';
    }
    wRender();
  }

  /* ---------- Calculadora de fluxo ---------- */
  var CASE = [
    { t: 'Morador avisa na portaria que o portão da garagem não fecha', w: 5, q: 840 },
    { t: 'Zelador vê o caderno, verifica, fotografa e manda à síndica', w: 20, q: 360 },
    { t: 'Síndica encaminha ao gerente de carteira', w: 5, q: 1200 },
    { t: 'Gerente pede três orçamentos', w: 30, q: 4320 },
    { t: 'Fornecedores visitam e enviam orçamentos', w: 90, q: 7200 },
    { t: 'Gerente monta comparativo e envia à síndica', w: 40, q: 1800 },
    { t: 'Síndica consulta o conselho e aprova', w: 20, q: 2880 },
    { t: 'Gerente agenda o serviço', w: 15, q: 3600 },
    { t: 'Fornecedor executa o conserto', w: 120, q: 0 },
    { t: 'Síndica avisa no grupo dos moradores', w: 5, q: 0 }
  ];
  var BLANK = [{ t: '', w: 0, q: 0 }, { t: '', w: 0, q: 0 }, { t: '', w: 0, q: 0 }];
  var FKEY = 'gos-aula2-fluxo-min';
  (function migrate() {
    var old = store.get('gos-aula2-fluxo');
    if (old && old.length && !store.get(FKEY)) {
      store.set(FKEY, old.map(function (s) { return { t: s.t, w: s.w, q: Math.round((+s.q || 0) * 60) }; }));
    }
  })();

  var flowHost = document.getElementById('flow');
  var steps = [];
  var setSteps = function () {};
  if (flowHost) {
    var savedFlow = store.get(FKEY);
    steps = (savedFlow && savedFlow.length) ? savedFlow : CASE.map(function (s) { return Object.assign({}, s); });

    function totals() {
      var w = 0, q = 0, maxI = -1, maxQ = 0;
      steps.forEach(function (s, i) {
        var sw = Math.max(0, +s.w || 0), sq = Math.max(0, +s.q || 0);
        w += sw; q += sq;
        if (sq > maxQ) { maxQ = sq; maxI = i; }
      });
      var lead = w + q;
      return { work: w, wait: q, lead: lead, pce: lead > 0 ? w / lead : 0, maxI: maxI };
    }

    function paintFigures() {
      var T = totals();
      document.getElementById('f-lead').textContent = fmt(T.lead, 0) + ' min';
      document.getElementById('f-lead-eq').textContent = T.lead > 0 ? '≈ ' + eqTxt(T.lead) : '';
      document.getElementById('f-work').textContent = fmt(T.work, 0) + ' min';
      document.getElementById('f-work-eq').textContent = T.work > 0 ? '≈ ' + eqTxt(T.work) : '';
      document.getElementById('f-pce').textContent = fmt(T.pce * 100, 1) + '%';
      var maxLen = 0;
      steps.forEach(function (s) { var len = (+s.w || 0) + (+s.q || 0); if (len > maxLen) maxLen = len; });
      flowHost.querySelectorAll('.frow[data-i]').forEach(function (row) {
        var i = +row.dataset.i, s = steps[i];
        var wH = +s.w || 0, qH = +s.q || 0;
        var bar = row.querySelector('.bar');
        var scale = maxLen > 0 ? 100 / maxLen : 0;
        bar.innerHTML = '<span class="w" style="width:' + (wH * scale) + '%"></span><span class="q" style="width:' + (qH * scale) + '%"></span>';
        bar.setAttribute('aria-label', 'Trabalhando ' + fmt(wH, 0) + ' min, parado ' + fmt(qH, 0) + ' min');
        row.classList.toggle('max', i === T.maxI);
        var tot = wH + qH, pe = tot > 0 ? wH / tot * 100 : 0;
        row.querySelector('.pce').innerHTML = tot > 0 ? '<b>' + pctTxt(pe) + '</b> trabalhando · ' + fmt(wH, 0) + ' min de ' + fmt(tot, 0) + ' min' : 'Preencha os tempos';
      });
      var note = document.getElementById('flow-note');
      if (T.lead <= 0) { note.textContent = 'Preencha cada etapa com o tempo trabalhando e o tempo parado até a etapa seguinte começar.'; return; }
      var maxS = T.maxI >= 0 ? steps[T.maxI] : null;
      note.innerHTML = 'Em <strong>' + fmt(T.pce * 100, 1) + '%</strong> do tempo total alguém está trabalhando no pedido; no resto, ele está parado. ' +
        (maxS ? 'Onde ele fica mais tempo parado: depois de <strong>' + esc(maxS.t || 'etapa ' + (T.maxI + 1)) + '</strong> (' + fmt(+maxS.q, 0) + ' min). Comece por aí.' : '');
    }

    function fit(ta) { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; }
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { flowHost.querySelectorAll('textarea.t').forEach(fit); }, 150); });

    function renderFlow() {
      var html = '<div class="frow head"><span>#</span><span>Etapa<small>quem faz o quê</small></span><span>Trabalhando<small>minutos em que alguém faz algo no pedido</small></span><span>Parado depois<small>minutos até a próxima etapa começar</small></span><span>Eficiência da etapa<small>trabalhando ÷ (trabalhando + parado)</small></span><span></span></div>';
      steps.forEach(function (s, i) {
        html += '<div class="frow" data-i="' + i + '">' +
          '<span class="n">' + (i + 1) + '</span>' +
          '<textarea class="t" rows="1" id="st-' + i + '" aria-label="Etapa ' + (i + 1) + '" placeholder="Quem faz o quê">' + esc(s.t) + '</textarea>' +
          '<span class="wk"><input type="number" min="0" step="1" id="sw-' + i + '" aria-label="Tempo trabalhando, em minutos, etapa ' + (i + 1) + '" value="' + esc(s.w) + '"></span>' +
          '<span class="wt"><input type="number" min="0" step="1" id="sq-' + i + '" aria-label="Tempo parado depois desta etapa, em minutos, etapa ' + (i + 1) + '" value="' + esc(s.q) + '"></span>' +
          '<div class="barbox"><span class="bar" role="img"></span><span class="pce"></span></div>' +
          '<button type="button" class="del" aria-label="Remover etapa ' + (i + 1) + '" data-del="' + i + '">×</button>' +
          '</div>';
      });
      flowHost.innerHTML = html;
      flowHost.querySelectorAll('textarea.t').forEach(fit);
      paintFigures();
    }

    flowHost.addEventListener('input', function (e) {
      var row = e.target.closest('.frow[data-i]'); if (!row) return;
      var i = +row.dataset.i;
      if (e.target.classList.contains('t')) { steps[i].t = e.target.value; fit(e.target); }
      else if (e.target.id.indexOf('sw-') === 0) steps[i].w = e.target.value;
      else if (e.target.id.indexOf('sq-') === 0) steps[i].q = e.target.value;
      store.set(FKEY, steps);
      paintFigures();
    });
    flowHost.addEventListener('click', function (e) {
      var d = e.target.closest('[data-del]'); if (!d) return;
      if (steps.length <= 1) return;
      steps.splice(+d.dataset.del, 1); store.set(FKEY, steps); renderFlow();
    });
    document.getElementById('flow-add').addEventListener('click', function () {
      steps.push({ t: '', w: 0, q: 0 }); store.set(FKEY, steps); renderFlow();
      var last = document.getElementById('st-' + (steps.length - 1)); if (last) last.focus();
    });
    document.getElementById('flow-case').addEventListener('click', function () {
      steps = CASE.map(function (s) { return Object.assign({}, s); }); store.set(FKEY, steps); renderFlow();
    });
    document.getElementById('flow-mine').addEventListener('click', function () {
      steps = BLANK.map(function (s) { return Object.assign({}, s); }); store.set(FKEY, steps); renderFlow();
      document.getElementById('st-0').focus();
    });
    setSteps = function (arr) { steps = arr.map(function (x) { return Object.assign({}, x); }); store.set(FKEY, steps); renderFlow(); };
    renderFlow();
  }

  /* ---------- Meu processo ---------- */
  var form = document.getElementById('processo-form');
  if (form) {
    var PKEY = 'gos-aula2-processo';
    var msg = document.getElementById('p-msg');
    var checks = document.getElementById('p-waste');
    WASTE.forEach(function (w, i) {
      checks.insertAdjacentHTML('beforeend', '<label><input type="checkbox" name="desp" value="' + esc(w.t) + '" id="pw-' + i + '"> ' + esc(w.t) + '</label>');
    });
    var saved = store.get(PKEY) || {};
    form.querySelectorAll('[name]').forEach(function (el) {
      if (el.type === 'checkbox') el.checked = (saved.desp || []).indexOf(el.value) > -1;
      else if (saved[el.name] != null) el.value = saved[el.name];
    });
    function collect() {
      var d = { desp: [] };
      form.querySelectorAll('[name]').forEach(function (el) {
        if (el.type === 'checkbox') { if (el.checked) d.desp.push(el.value); }
        else d[el.name] = el.value;
      });
      return d;
    }
    var t;
    form.addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        msg.textContent = store.set(PKEY, collect()) ? 'Salvo neste navegador.' : 'Não foi possível salvar neste navegador — exporte antes de sair.';
      }, 400);
    });
    form.addEventListener('change', function () { store.set(PKEY, collect()); });

    var EXAMPLE_STEPS = [
      { t: 'Morador pede a reserva do salão ao porteiro, pelo WhatsApp', w: 3, q: 480 },
      { t: 'Porteiro repassa ao zelador, que confere o caderno de reservas', w: 5, q: 720 },
      { t: 'Zelador pergunta à síndica se pode liberar', w: 5, q: 1440 },
      { t: 'Síndica pede ao gerente para checar se a unidade está em dia', w: 5, q: 1440 },
      { t: 'Gerente consulta o financeiro e responde à síndica', w: 15, q: 720 },
      { t: 'Síndica autoriza e avisa o zelador', w: 5, q: 480 },
      { t: 'Zelador confirma ao morador e anota no caderno', w: 5, q: 0 }
    ];
    var EXAMPLE_FORM = {
      nome: 'Da solicitação de reserva do salão de festas à confirmação ao morador',
      valor: 'Morador: saber em poucas horas se a data está garantida, sem precisar cobrar ninguém. Síndica: não ser acionada para um caso simples.',
      desp: ['Espera', 'Transporte', 'Excesso de processamento'],
      prob: 'A confirmação da reserva do salão leva quase quatro dias.',
      pq1: 'Porque o pedido passa por quatro pessoas antes de alguém decidir.',
      pq2: 'Porque o zelador não pode confirmar a reserva sozinho.',
      pq3: 'Porque antes é preciso saber se a unidade está em dia, e só o financeiro sabe.',
      pq4: 'Porque a situação de pagamento das unidades não chega ao condomínio.',
      pq5: 'Porque nunca se definiu quem libera o salão e com qual informação.',
      futuro: '1. Morador pede a reserva num canal único (formulário ou aplicativo): 3 min. 2. A agenda e a situação de pagamento da unidade aparecem para o zelador, atualizadas pelo financeiro toda semana. 3. Zelador confirma no mesmo turno, seguindo uma regra escrita aprovada pela síndica: 5 min trabalhando, até 240 min parado. Tempo total esperado: até 4 horas.',
      ferr: 'Trabalho padronizado',
      elo: '4. Valor do serviço externo',
      termo: 'A e P — o fluxo do trabalho também muda',
      ind: 'Tempo da solicitação à confirmação: de cerca de 3,7 dias para até 4 horas'
    };
    function fill(d) {
      form.querySelectorAll('[name]').forEach(function (el) {
        if (el.type === 'checkbox') el.checked = (d.desp || []).indexOf(el.value) > -1;
        else el.value = d[el.name] != null ? d[el.name] : '';
      });
      store.set(PKEY, collect());
    }
    function hasContent() {
      var d = collect();
      return d.desp.length > 0 || Object.keys(d).some(function (k) { return k !== 'desp' && String(d[k]).trim() !== ''; });
    }
    document.getElementById('p-example').addEventListener('click', function () {
      if (hasContent() && !window.confirm('O exemplo vai substituir o que você preencheu no redesenho e na calculadora. Continuar?')) return;
      setSteps(EXAMPLE_STEPS);
      fill(EXAMPLE_FORM);
      msg.textContent = 'Exemplo carregado. Veja a calculadora acima e o redesenho abaixo; depois clique em “Limpar” para fazer o seu.';
      var fl = document.getElementById('fluxo'); if (fl) fl.scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById('p-clear').addEventListener('click', function () {
      if (hasContent() && !window.confirm('Apagar o redesenho e as etapas da calculadora?')) return;
      setSteps([{ t: '', w: 0, q: 0 }, { t: '', w: 0, q: 0 }, { t: '', w: 0, q: 0 }]);
      fill({});
      msg.textContent = 'Tudo limpo. Comece pelas etapas na calculadora.';
    });

    function asText() {
      var d = collect(), L = [];
      L.push('GESTÃO DE OPERAÇÕES E SERVIÇOS — AULA 2');
      L.push('Melhoria de processo com Lean');
      L.push('');
      L.push('Processo: ' + (d.nome || '—'));
      L.push('Cliente e o que ele considera valor: ' + (d.valor || '—'));
      L.push('');
      L.push('O PROCESSO COMO É HOJE (etapa · tempo trabalhando, em min · tempo parado depois, em min)');
      steps.forEach(function (s, i) { var wH = +s.w || 0, tot = wH + (+s.q || 0); L.push((i + 1) + '. ' + (s.t || '—') + ' · ' + (+s.w || 0) + ' min · ' + (+s.q || 0) + ' min · eficiência da etapa ' + (tot > 0 ? pctTxt(wH / tot * 100) : '—')); });
      L.push('Tempo total: ' + document.getElementById('f-lead').textContent + ' · trabalhando: ' + document.getElementById('f-work').textContent + ' · eficiência do fluxo: ' + document.getElementById('f-pce').textContent);
      L.push('');
      L.push('Desperdícios encontrados: ' + (d.desp.length ? d.desp.join(', ') : '—'));
      L.push('');
      L.push('5 PORQUÊS — problema: ' + (d.prob || '—'));
      for (var i = 1; i <= 5; i++) L.push('  Por quê ' + i + ': ' + (d['pq' + i] || '—'));
      L.push('');
      L.push('ESTADO FUTURO: ' + (d.futuro || '—'));
      L.push('Ferramenta Lean usada: ' + (d.ferr || '—'));
      L.push('Elo da Cadeia Serviço-Lucro que melhora: ' + (d.elo || '—'));
      L.push('Termo VCAP: ' + (d.termo || '—'));
      L.push('Indicador e meta em 90 dias: ' + (d.ind || '—'));
      return L.join('\n');
    }
    document.getElementById('p-export').addEventListener('click', function () {
      var blob = new Blob([asText()], { type: 'text/plain;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'aula2-processo-lean.txt';
      document.body.appendChild(a); a.click(); a.remove();
    });
    document.getElementById('p-copy').addEventListener('click', function () {
      var txt = asText();
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { msg.textContent = 'Copiado. Cole no seu documento do trabalho.'; }, function () { msg.textContent = 'Não foi possível copiar; use Baixar .txt.'; });
    });
  }
})();
