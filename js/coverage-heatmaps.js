/* Morrigan — renders the three framework-coverage heatmaps with Plotly and wires the
 * service / sub-category (tradecraft pack) filters. Data lives in coverage-data.js. */
(function () {
  'use strict';
  if (!window.COVERAGE || !window.Plotly) return;
  var C = window.COVERAGE;
  var FRAMEWORKS = ['attack', 'engage', 'owasp'];

  var BONE = '#d8d0c5';
  var FAINT = '#969087';
  var MONO = 'JetBrains Mono, SFMono-Regular, Menlo, Consolas, monospace';

  var svcSel = document.getElementById('cov-service');
  var packSel = document.getElementById('cov-pack');
  if (!svcSel || !packSel) return;

  function coverageWord(fw, v) {
    if (v === null || v === undefined) return 'n/a';
    if (fw === 'attack') return v + (v === 1 ? ' technique' : ' techniques');
    var w = C.words[C.frameworks[fw].scale];
    return w ? (w[v] || v) : v;
  }

  function visiblePacks(fw) {
    var svc = svcSel.value, pk = packSel.value;
    var packs = C.frameworks[fw].packOrder.slice();
    if (svc !== 'all') {
      var set = {};
      C.services[svc].packs.forEach(function (p) { set[p] = true; });
      packs = packs.filter(function (p) { return set[p]; });
    }
    if (pk !== 'all') packs = packs.filter(function (p) { return p === pk; });
    return packs;
  }

  function render(fw) {
    var F = C.frameworks[fw];
    var packs = visiblePacks(fw);
    var plotDiv = document.getElementById('hm-' + fw);
    var card = document.getElementById('hmcard-' + fw);
    var empty = document.getElementById('empty-' + fw);
    if (!plotDiv) return;

    if (packs.length === 0) {
      plotDiv.style.display = 'none';
      if (empty) empty.style.display = 'block';
      try { Plotly.purge(plotDiv); } catch (e) {}
      return;
    }
    plotDiv.style.display = 'block';
    if (empty) empty.style.display = 'none';

    var rows = F.rows;
    var z = rows.map(function (r) {
      return packs.map(function (p) {
        var v = (F.data[p] || {})[r.key];
        return (v === undefined || v === null) ? null : v;
      });
    });
    var text = rows.map(function (r) {
      return packs.map(function (p) {
        var v = (F.data[p] || {})[r.key];
        var svc = C.packService[p] || '';
        return '<b>' + p + '</b>  <span style="opacity:.7">' + svc + '</span><br>' +
          r.label + '<br>coverage: ' + coverageWord(fw, v);
      });
    });

    var colTicks, colTickText;
    if (F.scale === 'engage') { colTicks = [0, 1, 2]; colTickText = ['none', 'partial', 'full']; }
    else if (F.scale === 'owasp') { colTicks = [0, 1, 2, 3]; colTickText = ['none', 'low', 'mod', 'deep']; }
    else { colTicks = [0, 5, 10, 15]; colTickText = ['0', '5', '10', '15']; }

    var trace = {
      type: 'heatmap',
      x: packs,
      y: rows.map(function (r) { return r.label; }),
      z: z,
      text: text,
      hovertemplate: '%{text}<extra></extra>',
      hoverongaps: false,
      xgap: 4,
      ygap: 3,
      zmin: 0,
      zmax: F.zmax,
      colorscale: F.colorscale,
      showscale: true,
      colorbar: {
        thickness: 10,
        len: 0.55,
        outlinewidth: 0,
        tickmode: 'array',
        tickvals: colTicks,
        ticktext: colTickText,
        tickfont: { family: MONO, size: 10, color: FAINT }
      }
    };

    var rowH = 26;
    var height = Math.max(220, rows.length * rowH + 120);
    var leftMargin = fw === 'attack' ? 150 : 230;

    var layout = {
      height: height,
      margin: { l: leftMargin, r: 10, t: 10, b: 70 },
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      font: { family: MONO, size: 11, color: BONE },
      xaxis: {
        side: 'bottom',
        tickangle: -25,
        tickfont: { family: MONO, size: 11, color: BONE },
        showgrid: false, zeroline: false, fixedrange: true,
        automargin: true
      },
      yaxis: {
        autorange: 'reversed',
        tickfont: { family: MONO, size: 10.5, color: BONE },
        showgrid: false, zeroline: false, fixedrange: true,
        automargin: true
      }
    };

    Plotly.react(plotDiv, [trace], layout, { responsive: true, displayModeBar: false });
    if (card) card.dataset.cols = packs.length;
  }

  function renderAll() { FRAMEWORKS.forEach(render); }

  function repopulatePacks() {
    var svc = svcSel.value;
    packSel.innerHTML = '<option value="all">All tradecraft packs</option>';
    if (svc !== 'all') {
      C.services[svc].packs.forEach(function (p) {
        var o = document.createElement('option');
        o.value = p; o.textContent = p;
        packSel.appendChild(o);
      });
      packSel.disabled = false;
    } else {
      packSel.disabled = true;
    }
  }

  svcSel.addEventListener('change', function () { repopulatePacks(); renderAll(); });
  packSel.addEventListener('change', renderAll);

  Array.prototype.forEach.call(document.querySelectorAll('.cov-reset'), function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      svcSel.value = 'all';
      repopulatePacks();
      renderAll();
    });
  });

  repopulatePacks();
  renderAll();
})();
