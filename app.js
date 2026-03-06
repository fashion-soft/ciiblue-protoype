/**
 * Paquete Completo – v1
 * Overview (marcas → campañas + progress), drill-down to campaign Kanban/table.
 * Data in memory, export/import JSON. Drag and drop with in-memory payload.
 */

(function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  function dateStrToMs(str) {
    if (!str) return 0;
    const d = new Date(str);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  function diffDays(startStr, endStr) {
    const start = dateStrToMs(startStr);
    const end = dateStrToMs(endStr);
    if (!start || !end) return 0;
    return Math.round((end - start) / (24 * 60 * 60 * 1000));
  }

  function ensureIdsAndDias(eventos) {
    return eventos.map((evt, i) => {
      const id = evt.id || 'evt-' + (Date.now() + i);
      const dias = evt.dias != null ? evt.dias : diffDays(evt.fecha_inicio, evt.fecha_fin);
      const marca = evt.marca || 'Leonisa';
      return { ...evt, id, dias, marca };
    });
  }

  let eventos = ensureIdsAndDias(SEED_EVENTOS.map(e => ({ ...e })));

  let vistaActual = 'overview';
  let campanaSeleccionada = null;

  /** Detail panel: extra fields per referencia (in memory) */
  let referenciaDetails = {};
  let currentDetailReferencia = null;
  let dragJustHappened = false;

  function getEventosFiltrados() {
    if (!campanaSeleccionada) return eventos;
    return eventos.filter(
      e => e.marca === campanaSeleccionada.marca && e.campana === campanaSeleccionada.campana
    );
  }

  function getCurrentByReference(eventosList) {
    if (!eventosList) eventosList = eventos;
    const byRef = new Map();
    eventosList
      .slice()
      .sort((a, b) => new Date(b.fecha_fin || b.fecha_inicio) - new Date(a.fecha_fin || a.fecha_inicio))
      .forEach(evt => {
        if (!byRef.has(evt.referencia)) {
          byRef.set(evt.referencia, { ...evt });
        }
      });
    return Array.from(byRef.values());
  }

  function getAgrupacionMarcasCampanas() {
    const list = getCurrentByReference(eventos);
    const byMarca = {};
    list.forEach(ref => {
      const marca = ref.marca || 'Leonisa';
      const campana = ref.campana || '';
      if (!byMarca[marca]) byMarca[marca] = {};
      if (!byMarca[marca][campana]) {
        byMarca[marca][campana] = { totalRefs: 0, porEstado: {} };
        ESTADOS.forEach(est => (byMarca[marca][campana].porEstado[est] = 0));
      }
      byMarca[marca][campana].totalRefs++;
      if (byMarca[marca][campana].porEstado[ref.estado] !== undefined) {
        byMarca[marca][campana].porEstado[ref.estado]++;
      }
    });
    return byMarca;
  }

  function todayStr() {
    return today.toISOString().slice(0, 10);
  }

  function addEventFromBoardMove(refRecord, newEstado) {
    if (refRecord.estado === newEstado) return;
    const evt = {
      id: 'evt-' + Date.now(),
      marca: refRecord.marca || 'Leonisa',
      campana: refRecord.campana || '',
      referencia: refRecord.referencia,
      prenda: refRecord.prenda || '',
      estado: newEstado,
      proveedor: refRecord.proveedor || 'Otros',
      fecha_inicio: todayStr(),
      fecha_fin: todayStr(),
      dias: 0,
      resultado: 'Pendiente',
      motivo_bloqueo: '',
      observaciones: 'Movido por tablero'
    };
    eventos.push(evt);
    eventos = ensureIdsAndDias(eventos);
  }

  function defaultDetails(refRecord) {
    return {
      referencia: refRecord.referencia || '',
      campana: refRecord.campana || '',
      tallas: '',
      tipoTela: '',
      insumos: '',
      patronista: '',
      cortador: '',
      confeccionista: '',
      reviews: [],
      brandComments: '',
      owner: '',
      images: []
    };
  }

  function getReferenciaDetails(referencia, refRecord) {
    const key = referencia;
    if (!referenciaDetails[key]) {
      referenciaDetails[key] = defaultDetails(refRecord || { referencia });
    }
    return { ...referenciaDetails[key], referencia: referencia };
  }

  function openDetailPanel(refRecord) {
    if (!refRecord || !refRecord.referencia) return;
    currentDetailReferencia = refRecord.referencia;
    const details = getReferenciaDetails(refRecord.referencia, refRecord);
    document.getElementById('detailPanelTitle').textContent = refRecord.referencia;
    document.getElementById('detailPanelBody').innerHTML = renderDetailPanelForm(details);
    document.getElementById('detailPanelBackdrop').hidden = false;
    document.getElementById('detailPanelBackdrop').classList.add('is-open');
    document.getElementById('detailPanel').classList.add('is-open');
    document.body.style.overflow = 'hidden';
    attachDetailPanelListeners();
  }

  function renderDetailPanelForm(details) {
    const d = details;
    const reviewsHtml = (d.reviews || []).map((r, i) => `
      <li class="detail-review-item" data-index="${i}">
        <input type="text" class="review-reviewer" placeholder="Revisor" value="${escapeHtml(r.reviewer || '')}" />
        <textarea class="review-comment" placeholder="Comentario">${escapeHtml(r.comment || '')}</textarea>
      </li>
    `).join('');
    const imagesHtml = (d.images || []).map((src, i) => `
      <img class="img-preview" src="${escapeAttr(src)}" alt="" data-index="${i}" />
    `).join('');
    return `
      <section class="detail-section">
        <h3 class="detail-section-title">Identificación</h3>
        <div class="detail-field">
          <label>Referencia</label>
          <input type="text" name="referencia" value="${escapeAttr(d.referencia || '')}" />
        </div>
        <div class="detail-field">
          <label>Campaña</label>
          <input type="text" name="campana" value="${escapeAttr(d.campana || '')}" />
        </div>
        <div class="detail-field">
          <label>Responsable (owner)</label>
          <input type="text" name="owner" value="${escapeAttr(d.owner || '')}" placeholder="Nombre" />
        </div>
      </section>
      <section class="detail-section">
        <h3 class="detail-section-title">Producción / Técnico</h3>
        <div class="detail-field">
          <label>Tallas</label>
          <input type="text" name="tallas" value="${escapeAttr(d.tallas || '')}" placeholder="Ej. S, M, L, XL" />
        </div>
        <div class="detail-field">
          <label>Tipo de tela</label>
          <input type="text" name="tipoTela" value="${escapeAttr(d.tipoTela || '')}" />
        </div>
        <div class="detail-field">
          <label>Insumos</label>
          <textarea name="insumos" placeholder="Lista de insumos">${escapeHtml(d.insumos || '')}</textarea>
        </div>
      </section>
      <section class="detail-section">
        <h3 class="detail-section-title">Equipo</h3>
        <div class="detail-field">
          <label>Patronista</label>
          <input type="text" name="patronista" value="${escapeAttr(d.patronista || '')}" />
        </div>
        <div class="detail-field">
          <label>Cortador</label>
          <input type="text" name="cortador" value="${escapeAttr(d.cortador || '')}" />
        </div>
        <div class="detail-field">
          <label>Confeccionista</label>
          <input type="text" name="confeccionista" value="${escapeAttr(d.confeccionista || '')}" />
        </div>
      </section>
      <section class="detail-section">
        <h3 class="detail-section-title">Revisión (reviewers y comentarios)</h3>
        <ul class="detail-reviews-list" id="detailReviewsList">${reviewsHtml}</ul>
        <div class="detail-add-review"><button type="button" id="detailAddReview">+ Añadir revisión</button></div>
      </section>
      <section class="detail-section">
        <h3 class="detail-section-title">Comentarios marca</h3>
        <div class="detail-field">
          <textarea name="brandComments" placeholder="Comentarios de la marca">${escapeHtml(d.brandComments || '')}</textarea>
        </div>
      </section>
      <section class="detail-section">
        <h3 class="detail-section-title">Imágenes</h3>
        <div class="detail-panel-images" id="detailPanelImages">${imagesHtml}</div>
        <div class="detail-field" style="margin-top:0.5rem">
          <input type="file" id="detailImageInput" accept="image/*" multiple />
        </div>
      </section>
    `;
  }

  function attachDetailPanelListeners() {
    const addReviewBtn = document.getElementById('detailAddReview');
    if (addReviewBtn) {
      addReviewBtn.onclick = function () {
        const list = document.getElementById('detailReviewsList');
        if (!list) return;
        const li = document.createElement('li');
        li.className = 'detail-review-item';
        li.dataset.index = String((list.querySelectorAll('.detail-review-item').length));
        li.innerHTML = '<input type="text" class="review-reviewer" placeholder="Revisor" /> <textarea class="review-comment" placeholder="Comentario"></textarea>';
        list.appendChild(li);
      };
    }
    const imageInput = document.getElementById('detailImageInput');
    if (imageInput) {
      imageInput.onchange = function () {
        const files = Array.from(this.files || []);
        files.forEach(file => {
          const r = new FileReader();
          r.onload = function () {
            const container = document.getElementById('detailPanelImages');
            if (!container) return;
            const img = document.createElement('img');
            img.className = 'img-preview';
            img.src = r.result;
            container.appendChild(img);
          };
          r.readAsDataURL(file);
        });
        this.value = '';
      };
    }
  }

  function saveDetailPanel() {
    if (!currentDetailReferencia) return;
    const body = document.getElementById('detailPanelBody');
    if (!body) return;
    const get = (name) => {
      const el = body.querySelector(`[name="${name}"]`);
      return el ? el.value : '';
    };
    const reviews = [];
    body.querySelectorAll('.detail-review-item').forEach(item => {
      const reviewer = (item.querySelector('.review-reviewer') || {}).value || '';
      const comment = (item.querySelector('.review-comment') || {}).value || '';
      reviews.push({ reviewer, comment });
    });
    const images = [];
    body.querySelectorAll('.detail-panel-images .img-preview').forEach(img => {
      if (img.src) images.push(img.src);
    });
    referenciaDetails[currentDetailReferencia] = {
      referencia: get('referencia'),
      campana: get('campana'),
      tallas: get('tallas'),
      tipoTela: get('tipoTela'),
      insumos: get('insumos'),
      patronista: get('patronista'),
      cortador: get('cortador'),
      confeccionista: get('confeccionista'),
      reviews,
      brandComments: get('brandComments'),
      owner: get('owner'),
      images
    };
    closeDetailPanel();
  }

  function closeDetailPanel() {
    currentDetailReferencia = null;
    document.getElementById('detailPanelBackdrop').classList.remove('is-open');
    document.getElementById('detailPanel').classList.remove('is-open');
    document.body.style.overflow = '';
    requestAnimationFrame(() => {
      document.getElementById('detailPanelBackdrop').hidden = true;
    });
  }

  function estadoToBarClass(estado) {
    const map = {
      'Proto 1': 'estado-proto-1',
      'Proto 2': 'estado-proto-2',
      'Muestra Fotos': 'estado-muestra-fotos',
      'Paquete Técnico': 'estado-paquete-tecnico',
      'Set de tallas': 'estado-set-de-tallas',
      'Liberación': 'estado-liberacion'
    };
    return map[estado] || '';
  }

  function renderOverview() {
    const agrup = getAgrupacionMarcasCampanas();
    const marcas = Object.keys(agrup).sort();
    let html = '';
    marcas.forEach(marca => {
      const campanas = Object.keys(agrup[marca]).sort();
      const rows = campanas.map(campana => {
        const info = agrup[marca][campana];
        const total = info.totalRefs;
        const liberadas = info.porEstado['Liberación'] || 0;
        const segments = ESTADOS.map(est => {
          const n = info.porEstado[est] || 0;
          const pct = total > 0 ? (n / total) * 100 : 0;
          const cls = estadoToBarClass(est);
          return `<span class="stacked-bar-segment ${cls}" style="min-width: ${pct}%" title="${est}: ${n}"></span>`;
        }).join('');
        return `
          <a href="#" class="campaign-row" data-marca="${escapeAttr(marca)}" data-campana="${escapeAttr(campana)}">
            <span class="campaign-name">${escapeHtml(campana)}</span>
            <span class="campaign-meta">${total} prendas · ${liberadas} liberadas</span>
            <div class="stacked-bar">${segments}</div>
            <span class="campaign-row-actions"><span class="btn-link">Ver detalle →</span></span>
          </a>`;
      }).join('');
      html += `<div class="marca-block"><h2>${escapeHtml(marca)}</h2><div class="campaign-list">${rows}</div></div>`;
    });
    const el = document.getElementById('viewOverview');
    if (el) el.innerHTML = html || '<p class="empty-state">No hay datos de campañas.</p>';

    el.querySelectorAll('.campaign-row').forEach(row => {
      row.addEventListener('click', function (e) {
        e.preventDefault();
        campanaSeleccionada = { marca: row.dataset.marca, campana: row.dataset.campana };
        vistaActual = 'campaign';
        document.getElementById('backToOverview').removeAttribute('hidden');
        document.getElementById('viewOverview').hidden = true;
        document.getElementById('viewCampaign').hidden = false;
        renderCampaignView();
      });
    });
  }

  function escapeHtml(s) {
    if (s == null) return '';
    const d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }
  function escapeAttr(s) {
    if (s == null) return '';
    return String(s).replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderCampaignView() {
    const ctx = document.getElementById('campaignContext');
    if (ctx && campanaSeleccionada) {
      ctx.innerHTML = `<strong>${escapeHtml(campanaSeleccionada.marca)}</strong> / ${escapeHtml(campanaSeleccionada.campana)}`;
    }
    const filtrados = getEventosFiltrados();
    renderKPIs(filtrados);
    renderBoard(filtrados);
    renderTable(filtrados);
  }

  function renderKPIs(eventosList) {
    const list = eventosList != null ? eventosList : getEventosFiltrados();
    const current = getCurrentByReference(list);
    const totalRefs = current.length;
    const totalEventos = list.length;
    const withDias = list.filter(e => e.dias != null && e.dias >= 0);
    const avgDias = withDias.length
      ? Math.round(withDias.reduce((s, e) => s + e.dias, 0) / withDias.length)
      : 0;
    const byState = {};
    ESTADOS.forEach(est => (byState[est] = 0));
    current.forEach(c => {
      if (byState[c.estado] !== undefined) byState[c.estado]++;
    });
    const kpiHtml = [
      { value: totalRefs, label: 'Referencias' },
      { value: totalEventos, label: 'Eventos' },
      { value: avgDias, label: 'Promedio días' },
      ...ESTADOS.map(est => ({ value: byState[est], label: est }))
    ]
      .map(k => `<div class="kpi"><div class="kpi-value">${k.value}</div><div class="kpi-label">${k.label}</div></div>`)
      .join('');
    const el = document.getElementById('kpis');
    if (el) el.innerHTML = kpiHtml;
  }

  let dragPayloadRef = null;

  function renderBoard(eventosList) {
    const list = eventosList != null ? eventosList : getEventosFiltrados();
    const current = getCurrentByReference(list);
    const byState = {};
    ESTADOS.forEach(est => (byState[est] = []));
    current.forEach(c => {
      if (byState[c.estado]) byState[c.estado].push(c);
    });

    const boardHtml = ESTADOS.map(est => {
      const cards = (byState[est] || []).map(c => {
        const resClass = (c.resultado || 'pendiente').toLowerCase().replace(/\s/g, '-');
        const blockClass = c.motivo_bloqueo ? 'card-bloqueo' : '';
        const days = c.dias != null ? c.dias : 0;
        const daysClass = days >= 5 ? 'card-days-danger' : days >= 3 ? 'card-days-warning' : '';
        const daysLabel = days + ' día(s)';
        const bloqueoBadge = c.motivo_bloqueo ? `<span class="card-badge card-badge-blocked">Bloqueado</span>` : '';
        const headerRow = bloqueoBadge ? `<div class="card-header-row">${bloqueoBadge}</div>` : '';
        return `<div class="card board-card card-resultado-${resClass} ${blockClass}" draggable="true" data-referencia="${escapeAttr(c.referencia)}">
          ${headerRow}
          <div class="card-ref">${escapeHtml(c.referencia)}</div>
          <div class="card-prenda">${escapeHtml(c.prenda)}</div>
          <div class="card-meta">${escapeHtml(c.proveedor)} · <span class="card-days ${daysClass}">${daysLabel}</span>${c.motivo_bloqueo ? ' · ' + escapeHtml(c.motivo_bloqueo) : ''}</div>
        </div>`;
      }).join('');
      return `<div class="board-col" data-estado="${escapeAttr(est)}">
        <div class="board-col-title">${escapeHtml(est)}</div>
        <div class="board-cards">${cards}</div>
      </div>`;
    }).join('');

    const el = document.getElementById('board');
    if (el) el.innerHTML = boardHtml;
    attachBoardDragDrop(el, list);
  }

  function attachBoardDragDrop(boardEl, eventosList) {
    const list = eventosList != null ? eventosList : getEventosFiltrados();
    const current = getCurrentByReference(list);
    const cols = boardEl.querySelectorAll('.board-col');
    const cards = boardEl.querySelectorAll('.board-card');

    cards.forEach(card => {
      card.addEventListener('dragstart', function (e) {
        dragJustHappened = true;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', card.dataset.referencia || '');
        const ref = (card.dataset.referencia || '').trim();
        dragPayloadRef = current.find(r => r.referencia === ref) || null;
        card.classList.add('card-dragging');
      });
      card.addEventListener('dragend', function () {
        dragPayloadRef = null;
        card.classList.remove('card-dragging');
        cols.forEach(c => c.classList.remove('board-col-drag-over'));
        setTimeout(function () { dragJustHappened = false; }, 0);
      });
      card.addEventListener('click', function (e) {
        if (dragJustHappened) return;
        const ref = (card.dataset.referencia || '').trim();
        const refRecord = current.find(r => r.referencia === ref);
        if (refRecord) openDetailPanel(refRecord);
      });
    });

    cols.forEach(col => {
      col.addEventListener('dragover', function (e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        col.classList.add('board-col-drag-over');
      });
      col.addEventListener('dragleave', function (e) {
        if (!col.contains(e.relatedTarget)) col.classList.remove('board-col-drag-over');
      });
    });

    // Single drop/dragover on the board (only attach once so we don't stack listeners on re-render).
    // Drop fires on the element under the pointer (often a card or .board-cards), so we resolve the column.
    if (!boardEl.dataset.boardDropAttached) {
      boardEl.dataset.boardDropAttached = '1';
      boardEl.addEventListener('drop', function (e) {
        e.preventDefault();
        const col = e.target.closest('.board-col');
        if (!col) return;
        const newEstado = col.dataset.estado;
        if (!newEstado || !dragPayloadRef) return;
        const payload = dragPayloadRef;
        addEventFromBoardMove(payload, newEstado);
        // Defer re-render so dragend can fire on the dragged card before we replace the DOM.
        requestAnimationFrame(function () {
          renderCampaignView();
        });
      });
      boardEl.addEventListener('dragover', function (e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      });
    }
  }

  function resultadoClass(r) {
    if (!r) return 'badge-pendiente';
    const v = (r + '').toLowerCase().replace(/\s/g, '-');
    return 'badge-' + (['pendiente', 'aprobado', 'ajustes', 'rehacer'].includes(v) ? v : 'pendiente');
  }

  function renderTable(eventosList) {
    const list = eventosList != null ? eventosList : getEventosFiltrados();
    const rows = list
      .slice()
      .sort((a, b) => new Date(b.fecha_inicio) - new Date(a.fecha_inicio))
      .map(e => `<tr>
        <td>${escapeHtml(e.campana || '')}</td>
        <td>${escapeHtml(e.referencia || '')}</td>
        <td>${escapeHtml(e.prenda || '')}</td>
        <td>${escapeHtml(e.estado || '')}</td>
        <td>${escapeHtml(e.proveedor || '')}</td>
        <td>${escapeHtml(e.fecha_inicio || '')}</td>
        <td>${escapeHtml(e.fecha_fin || '')}</td>
        <td>${e.dias != null ? e.dias : '-'}</td>
        <td><span class="badge ${resultadoClass(e.resultado)}">${escapeHtml(e.resultado || 'Pendiente')}</span></td>
        <td>${escapeHtml(e.motivo_bloqueo || '-')}</td>
        <td>${escapeHtml(e.observaciones || '')}</td>
      </tr>`).join('');
    const tbody = document.getElementById('eventosBody');
    if (tbody) tbody.innerHTML = rows;
  }

  function exportJSON() {
    const data = JSON.stringify(eventos, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'paquete-completo-eventos.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function importJSON(file) {
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const raw = JSON.parse(reader.result);
        const arr = Array.isArray(raw) ? raw : [raw];
        eventos = ensureIdsAndDias(arr);
        if (vistaActual === 'campaign') renderCampaignView();
        else renderOverview();
      } catch (err) {
        alert('JSON inválido: ' + (err.message || err));
      }
    };
    reader.readAsText(file);
  }

  document.getElementById('exportBtn').addEventListener('click', exportJSON);
  document.getElementById('importFile').addEventListener('change', function (e) {
    const f = e.target.files[0];
    if (f) importJSON(f);
    e.target.value = '';
  });

  document.getElementById('backToOverview').addEventListener('click', function (e) {
    e.preventDefault();
    campanaSeleccionada = null;
    vistaActual = 'overview';
    this.setAttribute('hidden', '');
    document.getElementById('viewOverview').hidden = false;
    document.getElementById('viewCampaign').hidden = true;
    renderOverview();
  });

  document.getElementById('detailPanelBackdrop').addEventListener('click', closeDetailPanel);
  document.getElementById('detailPanelClose').addEventListener('click', closeDetailPanel);
  document.getElementById('detailPanelCloseBtn').addEventListener('click', closeDetailPanel);
  document.getElementById('detailPanelSave').addEventListener('click', saveDetailPanel);

  document.getElementById('viewOverview').hidden = false;
  document.getElementById('viewCampaign').hidden = true;
  renderOverview();
})();
