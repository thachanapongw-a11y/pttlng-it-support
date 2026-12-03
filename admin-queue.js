let selectedOnsiteMode = 'auto';
let currentTab = 'new';

const CAT_TO_CASE_HINT = {
  'เครื่องพิมพ์ / สแกนเนอร์': { c: 'Hardware', t: 'Printer,Projector,Scanner' },
  'คอมพิวเตอร์ / โน้ตบุ๊ก': { c: 'Hardware', t: 'Notebook Laptop' },
  'อินเทอร์เน็ต / Wi-Fi': { c: 'Network', t: 'Wifi PTTLNG-WLAN' },
  'อีเมล / MS 365 / OneDrive': { c: 'Software', t: 'MS Outlook' },
  'ระบบ SAP / D-ESS / แอปองค์กร': { c: 'Application', t: 'SAP' },
  'ห้องประชุม / จอภาพ / ไมค์': { c: 'Conference', t: 'Conf.Room' },
  'บัญชี / รหัสผ่าน / สิทธิ์': { c: 'Security', t: 'Account,Password' },
  'อื่นๆ': { c: 'Other', t: 'Other' }
};

function renderOnsiteAdminBar(data) {
  document.getElementById('onsiteBar').classList.remove('hidden');
  const st = data.onsite || { state: 'free', label: 'ว่าง' };
  const ov = data.onsiteOverride || { mode: 'auto', note: '' };
  selectedOnsiteMode = ov.mode || 'auto';

  const dot = document.getElementById('admDot');
  dot.className = 'dot-sm ' + st.state;
  document.getElementById('admStatusText').textContent = 'ฝั่งพนักงาน: ' + st.label + (ov.mode === 'auto' ? ' (อัตโนมัติ)' : '');
  document.getElementById('inpOnsiteNote').value = ov.note || '';
  document.querySelectorAll('.mode-btn').forEach(function (b) {
    b.classList.toggle('active', b.getAttribute('data-mode') === selectedOnsiteMode);
  });

  const sla = (data.queue && data.queue.slaStats) || {};
  const parts = [];
  if (sla.avgResponseMins !== null && sla.avgResponseMins !== undefined) parts.push('⚡ รับงานเฉลี่ย ' + sla.avgResponseMins + ' นาที');
  if (sla.avgResolutionMins !== null && sla.avgResolutionMins !== undefined) parts.push('⏱ ปิดงานเฉลี่ย ' + sla.avgResolutionMins + ' นาที');
  if (sla.avgCsat) parts.push('⭐ CSAT ' + sla.avgCsat + '/5 (' + sla.csatCount + ')');
  document.getElementById('admSlaMini').innerHTML = parts.length
    ? parts.map(function (p) { return '<span>' + escapeHtml(p) + '</span>'; }).join('')
    : '<span>พร้อมรับคิวแจ้งซ่อมจากพนักงาน</span>';
}

function toggleOnsiteCtrl() {
  document.getElementById('onsiteCtrl').classList.toggle('show');
}

function pickOnsiteMode(m) {
  selectedOnsiteMode = m;
  document.querySelectorAll('.mode-btn').forEach(function (b) {
    b.classList.toggle('active', b.getAttribute('data-mode') === m);
  });
}

function saveOnsiteStatus() {
  const note = document.getElementById('inpOnsiteNote').value.trim();
  apiCall('setOnsiteStatus', { mode: selectedOnsiteMode, note: note }, ACTIVE_PIN)
    .then(function (res) {
      if (res && res.appData) applyLoadedData(res.appData, false);
      document.getElementById('onsiteCtrl').classList.remove('show');
      showToast('✓ อัปเดตสถานะออนไซต์เรียบร้อย', 'success');
    })
    .catch(function (err) { showToast(err.message || String(err), 'error'); });
}

function renderAdminQueue(data) {
  const q = data.queue || { waiting: [], active: [], recentClosed: [] };
  const waitList = q.waiting || [];
  const actList = q.active || [];
  const closedList = q.recentClosed || [];

  const qBadge = document.getElementById('queueBadge');
  const totalPending = waitList.length + actList.length;
  qBadge.textContent = totalPending;
  qBadge.classList.toggle('q-badge-red', waitList.length > 0);
  document.getElementById('qWaitCountLbl').textContent = waitList.length + ' คิว';
  document.getElementById('qActCountLbl').textContent = actList.length + ' คิว';

  const wBox = document.getElementById('qWaitContainer');
  wBox.innerHTML = !waitList.length
    ? '<div class="empty-state">✓ ไม่มีคิวรอรับงานในตอนนี้</div>'
    : waitList.map(function (t, i) { return renderAdminTicketCard(t, 'qw-' + i, 'waiting'); }).join('');

  const aBox = document.getElementById('qActContainer');
  aBox.innerHTML = !actList.length
    ? '<div class="card" style="text-align:center;color:var(--muted);font-size:14px;">ยังไม่มีคิวที่กำลังดำเนินการ</div>'
    : actList.map(function (t, i) { return renderAdminTicketCard(t, 'qa-' + i, 'active'); }).join('');

  const cBox = document.getElementById('qClosedContainer');
  cBox.innerHTML = !closedList.length
    ? '<div class="card" style="text-align:center;color:var(--muted);font-size:14px;">ยังไม่มีประวัติคิวที่ปิด</div>'
    : closedList.map(function (t, i) { return renderAdminTicketCard(t, 'qc-' + i, 'closed'); }).join('');
}

function renderAdminTicketCard(t, uid, kind) {
  const urgCls = t.urgency === 'ด่วนมาก' ? 'urg-high' : (t.urgency === 'ด่วน' ? 'urg-med' : '');
  const uBadgeCls = t.urgency === 'ด่วนมาก' ? 'u-high' : (t.urgency === 'ด่วน' ? 'u-med' : 'u-norm');
  const cardExtra = kind === 'active' ? ' q-active' : (kind === 'closed' ? ' q-closed' : (' ' + urgCls));
  const hint = CAT_TO_CASE_HINT[t.category] || { c: 'Other', t: 'Other' };
  const cases = (APP && APP.master && APP.master.cases) || ['Hardware', 'Software', 'Application', 'Network', 'Other'];
  const caseOpts = cases.map(function (c) {
    return '<option value="' + escapeAttr(c) + '"' + (c === hint.c ? ' selected' : '') + '>' + escapeHtml(c) + '</option>';
  }).join('');
  const types = (APP && APP.master && APP.master.typesByCase && APP.master.typesByCase[hint.c]) || ['Other'];
  const typeOpts = types.map(function (tp) {
    return '<option value="' + escapeAttr(tp) + '"' + (tp === hint.t ? ' selected' : '') + '>' + escapeHtml(tp) + '</option>';
  }).join('');

  const phoneHtml = t.contact
    ? ' · <a href="tel:' + escapeAttr(t.contact) + '" style="color:var(--primary);font-weight:700;text-decoration:none;">📞 ' + escapeHtml(t.contact) + '</a>'
    : '';
  const photoHtml = t.photoUrl
    ? '<div><a class="photo-link" href="' + escapeAttr(t.photoUrl) + '" target="_blank" rel="noopener">📷 ดูรูปภาพอาการเสีย</a></div>'
    : '';

  let controlsHtml = '';
  if (kind === 'waiting' || kind === 'active') {
    const etaQuick = ['กำลังเดินไปภายใน 10 นาที', 'กำลังตรวจสอบอาการ', 'ประสานทีมอื่น / รออะไหล่'];
    controlsHtml += '<div class="eta-chips">' +
      etaQuick.map(function (msg) {
        return '<button type="button" class="eta-chip" onclick="sendQuickEta(\'' + escapeJs(t.ticketId) + '\', \'' + escapeJs(msg) + '\')">💬 ' + escapeHtml(msg) + '</button>';
      }).join('') + '</div>';

    if (kind === 'waiting') {
      controlsHtml += '<div class="q-action-row">' +
        '<button type="button" class="btn-accept" onclick="toggleQBox(\'acc-' + uid + '\')">▶ รับงานเข้าบันทึก</button>' +
        '<button type="button" class="btn-done-q" onclick="toggleQBox(\'cls-' + uid + '\')">✓ ปิดงานทันที</button>' +
      '</div>' +
      '<div class="q-form-box" id="acc-' + uid + '">' +
        '<div class="section-label"><span>เลือกหมวดสำหรับลงแท็บ บันทึกงานรายวัน</span></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">' +
          '<select id="ac-case-' + uid + '" onchange="syncQType(\'ac-case-' + uid + '\', \'ac-type-' + uid + '\')">' + caseOpts + '</select>' +
          '<select id="ac-type-' + uid + '">' + typeOpts + '</select>' +
        '</div>' +
        '<input type="text" id="ac-eta-' + uid + '" value="เจ้าหน้าที่รับงานแล้ว กำลังดำเนินการ" style="margin-bottom:8px;font-size:14px;padding:8px 10px;">' +
        '<button type="button" class="btn-accept" style="width:100%;" onclick="confirmAcceptTicket(\'' + escapeJs(t.ticketId) + '\', \'' + uid + '\')">ยืนยันรับงาน (เริ่มจับเวลา)</button>' +
      '</div>';
    } else {
      controlsHtml += '<div class="case-actions"><button type="button" class="btn-done-q" style="width:100%;" onclick="toggleQBox(\'cls-' + uid + '\')">✓ ปิดงาน (Complete)</button></div>';
    }

    controlsHtml += '<div class="q-form-box" id="cls-' + uid + '">' +
      (!t.linkedNo ? (
        '<div class="section-label"><span>หมวดสำหรับลงแท็บ บันทึกงานรายวัน</span></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">' +
          '<select id="cl-case-' + uid + '" onchange="syncQType(\'cl-case-' + uid + '\', \'cl-type-' + uid + '\')">' + caseOpts + '</select>' +
          '<select id="cl-type-' + uid + '">' + typeOpts + '</select>' +
        '</div>'
      ) : '') +
      '<div class="section-label"><span>วิธีแก้ไข / ผลลัพธ์ (จะแสดงให้พนักงานและลงชีต)</span></div>' +
      '<textarea id="cl-sol-' + uid + '" style="min-height:60px;margin-bottom:8px;" placeholder="ระบุวิธีแก้ไข...">' + escapeHtml(t.solution || '') + '</textarea>' +
      '<button type="button" class="btn-primary" style="width:100%;padding:10px;font-size:14px;" onclick="confirmCloseTicket(\'' + escapeJs(t.ticketId) + '\', \'' + uid + '\', ' + (!t.linkedNo) + ')">ยืนยันปิดงาน</button>' +
    '</div>';
  } else {
    const csatHtml = t.csatRating
      ? '<span style="color:#B45309;font-weight:700;">⭐ ' + t.csatRating + '/5' + (t.csatComment ? ' ("' + escapeHtml(t.csatComment) + '")' : '') + '</span>'
      : '<span style="color:var(--muted);">รอพนักงานประเมิน</span>';
    const slaLine = (t.responseMins !== null ? 'รับใน ' + t.responseMins + ' นาที' : '') +
      (t.resolutionMins !== null ? ' · ปิดใน ' + t.resolutionMins + ' นาที' : '');
    controlsHtml = '<div style="margin-top:8px;font-size:12.5px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;"><span>' + escapeHtml(slaLine) + '</span>' + csatHtml + '</div>';
  }

  return '<div class="q-card' + cardExtra + '">' +
    '<div class="case-top">' +
      '<div class="case-meta"><strong>' + escapeHtml(t.ticketId) + '</strong> · ' + escapeHtml(t.createdAt) + ' · ' + escapeHtml(t.location) + '</div>' +
      '<span class="urg-badge ' + uBadgeCls + '">' + escapeHtml(t.urgency) + '</span>' +
    '</div>' +
    '<div class="case-who">' + escapeHtml(t.name || t.empId) + (t.device ? ' · ' + escapeHtml(t.device) : '') + phoneHtml + '</div>' +
    '<div class="case-tags">' + escapeHtml(t.category) + (t.linkedNo ? ' · เคส #' + escapeHtml(t.linkedNo) : '') + '</div>' +
    '<div class="case-detail">' + escapeHtml(t.detail) + '</div>' +
    (t.etaNote && kind !== 'closed' ? '<div class="case-sol"><strong>อัปเดตล่าสุด:</strong> ' + escapeHtml(t.etaNote) + '</div>' : '') +
    (t.solution && kind === 'closed' ? '<div class="case-sol"><strong>วิธีแก้ไข:</strong> ' + escapeHtml(t.solution) + '</div>' : '') +
    photoHtml + controlsHtml +
  '</div>';
}

function toggleQBox(id) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('show');
}

function syncQType(caseSelId, typeSelId) {
  const c = document.getElementById(caseSelId).value;
  const types = (APP && APP.master && APP.master.typesByCase && APP.master.typesByCase[c]) || ['Other'];
  document.getElementById(typeSelId).innerHTML = types.map(function (tp) {
    return '<option value="' + escapeAttr(tp) + '">' + escapeHtml(tp) + '</option>';
  }).join('');
}

function sendQuickEta(ticketId, msg) {
  apiCall('updateTicketEta', { ticketId: ticketId, etaNote: msg }, ACTIVE_PIN)
    .then(function (res) {
      if (res && res.appData) applyLoadedData(res.appData, false);
      showToast('✓ ส่งข้อความอัปเดตให้ผู้แจ้งแล้ว', 'success');
    })
    .catch(function (err) { showToast(err.message || String(err), 'error'); });
}

function confirmAcceptTicket(ticketId, uid) {
  const caseType = document.getElementById('ac-case-' + uid).value;
  const subType = document.getElementById('ac-type-' + uid).value;
  const etaNote = document.getElementById('ac-eta-' + uid).value.trim();
  apiCall('acceptTicket', { ticketId: ticketId, caseType: caseType, subType: subType, etaNote: etaNote }, ACTIVE_PIN)
    .then(function (res) {
      if (res && res.appData) applyLoadedData(res.appData, false);
      showToast('✓ รับคิว ' + ticketId + ' ลงบันทึกงานแล้ว', 'success');
    })
    .catch(function (err) { showToast(err.message || String(err), 'error'); });
}

function confirmCloseTicket(ticketId, uid, needsCaseCat) {
  const solution = document.getElementById('cl-sol-' + uid).value.trim();
  const payload = { ticketId: ticketId, solution: solution };
  if (needsCaseCat) {
    payload.caseType = document.getElementById('cl-case-' + uid)?.value || 'Other';
    payload.subType = document.getElementById('cl-type-' + uid)?.value || 'Other';
  }
  apiCall('closeTicket', payload, ACTIVE_PIN)
    .then(function (res) {
      if (res && res.appData) applyLoadedData(res.appData, false);
      showToast('✓ ปิดคิว ' + ticketId + ' เรียบร้อย', 'success');
    })
    .catch(function (err) { showToast(err.message || String(err), 'error'); });
}

function switchTab(tab) {
  currentTab = tab;
  document.getElementById('tabBtnQueue').classList.toggle('active', tab === 'queue');
  document.getElementById('tabBtnNew').classList.toggle('active', tab === 'new');
  document.getElementById('tabBtnList').classList.toggle('active', tab === 'list');
  document.getElementById('panelQueue').classList.toggle('hidden', tab !== 'queue');
  document.getElementById('panelNew').classList.toggle('hidden', tab !== 'new');
  document.getElementById('submitBar').classList.toggle('hidden', tab !== 'new');
  document.getElementById('panelList').classList.toggle('hidden', tab !== 'list');
}
