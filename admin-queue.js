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
  renderWebhookStatusPill(data.webhook);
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

  checkNewTicketsAlert_(waitList);
}

window.TICKET_CARD_MAP = window.TICKET_CARD_MAP || {};

function renderAdminTicketCard(t, uid, kind) {
  window.TICKET_CARD_MAP[uid] = t;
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
    controlsHtml += '<div class="q-mail-row"><button type="button" class="btn-mail-q" onclick="openTicketEmailModal(\'' + uid + '\')">✉️ ดึงข้อมูลส่งเมลต่องาน</button></div>';
  } else {
    const csatHtml = t.csatRating
      ? '<span style="color:#B45309;font-weight:700;">⭐ ' + t.csatRating + '/5' + (t.csatComment ? ' ("' + escapeHtml(t.csatComment) + '")' : '') + '</span>'
      : '<span style="color:var(--muted);">รอพนักงานประเมิน</span>';
    const slaLine = (t.responseMins !== null ? 'รับใน ' + t.responseMins + ' นาที' : '') +
      (t.resolutionMins !== null ? ' · ปิดใน ' + t.resolutionMins + ' นาที' : '');
    controlsHtml = '<div style="margin-top:8px;font-size:12.5px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;"><span>' + escapeHtml(slaLine) + '</span>' + csatHtml + '</div>' +
      '<div class="q-mail-row"><button type="button" class="btn-mail-q" onclick="openTicketEmailModal(\'' + uid + '\')">✉️ ดึงข้อมูลส่งเมลต่องาน</button></div>';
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

/* ==================== Fast AI (Free 1-3s) & OpenBot Webhook Settings UI ==================== */

let LAST_WEBHOOK_CFG = null;
let ACTIVE_WH_TARGET = 'fast';

const FAST_AI_DEFAULTS = {
  gemini: 'gemini-flash-lite-latest',
  groq: 'llama-3.3-70b-versatile',
  openai: 'gpt-4o-mini',
  custom: 'gpt-4o-mini'
};

function ensureWebhookUi_() {
  const topRight = document.querySelector('#onsiteBar .onsite-top > div:last-child');
  if (topRight && !document.getElementById('btnLiveAlert')) {
    const ab = document.createElement('button');
    ab.type = 'button';
    ab.id = 'btnLiveAlert';
    ab.className = 'alert-pill' + (isLiveAlertOn_() ? ' on' : '');
    ab.onclick = toggleLiveAlert_;
    ab.textContent = isLiveAlertOn_() ? '🔔 แจ้งเตือน' : '🔕 ปิดเสียง';
    topRight.appendChild(ab);
  }
  if (topRight && !document.getElementById('btnWebhookCfg')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnWebhookCfg';
    btn.className = 'wh-pill pending';
    btn.onclick = openWebhookModal;
    btn.innerHTML = '<span class="wh-dot"></span><span>AI / Bot</span>';
    topRight.appendChild(btn);
  }
  ensureLiveAlertBanner_();
  ensureEmailForwardModal_();
  startLiveQueuePolling_();
  if (!document.getElementById('webhookModal')) {
    const ov = document.createElement('div');
    ov.id = 'webhookModal';
    ov.className = 'wh-overlay';
    ov.onclick = function (e) { if (e.target === ov) closeWebhookModal(); };
    ov.innerHTML =
      '<div class="wh-sheet">' +
        '<div class="wh-head">' +
          '<div><h3>⚡ ตั้งค่าแชท AI · แจ้งเตือน · อีเมล</h3><p>แชทฟรีตอบไว + เทรนบอต + แจ้งคิวทางเมล/OpenBot</p></div>' +
          '<button type="button" class="wh-close" onclick="closeWebhookModal()">✕</button>' +
        '</div>' +
        '<div class="wh-body">' +
          '<div class="wh-tabs">' +
            '<button type="button" id="whTabFast" class="wh-tab active" onclick="switchWhTarget(\'fast\')">⚡ แชทไว (ฟรี)</button>' +
            '<button type="button" id="whTabTrain" class="wh-tab" onclick="switchWhTarget(\'train\')">🧠 เทรนความรู้บอต</button>' +
            '<button type="button" id="whTabTicket" class="wh-tab" onclick="switchWhTarget(\'ticket\')">🔔 แจ้งคิว / เมล</button>' +
            '<button type="button" id="whTabChat" class="wh-tab" onclick="switchWhTarget(\'chat\')">💬 OpenBot สำรอง</button>' +
          '</div>' +
          '<div id="whStatusBox" class="wh-status-box warn"><span>กำลังตรวจสอบสถานะ...</span></div>' +
          '<div id="whEmailAlertCard" class="wh-kb-card" style="display:none;">' +
            '<div class="wh-kb-card-title"><span>📧 แจ้งเตือนคิวใหม่ทางอีเมล 24 ชม. &amp; ค่าเริ่มต้นต่องาน</span><span id="emQuotaBadge" style="font-size:11px;font-weight:600;color:#059669;"></span></div>' +
            '<label class="wh-toggle-row" style="margin-bottom:8px;">' +
              '<span style="font-size:12.5px;">ส่งอีเมลแจ้งเตือนทันทีเมื่อมีคิวซ่อมใหม่เข้า</span>' +
              '<input type="checkbox" id="emAlertEnabled" checked>' +
            '</label>' +
            '<div class="wh-field">' +
              '<label for="emAlertTo">อีเมลรับแจ้งเตือนคิวใหม่ (คั่นหลายเมลด้วยเครื่องหมาย ,)</label>' +
              '<input type="text" id="emAlertTo" placeholder="เช่น zthachanapong.wi@pttdigital.com, thachanapong.w@gmail.com">' +
            '</div>' +
            '<div class="wh-field" style="margin-top:8px;">' +
              '<label for="emDefForwardTo">อีเมลผู้รับต่องานเริ่มต้น (เติมให้อัตโนมัติตอนกด ส่งเมลต่องาน)</label>' +
              '<input type="text" id="emDefForwardTo" placeholder="เช่น helpdesk@pttdigital.com (ไม่บังคับ)">' +
            '</div>' +
            '<div class="wh-field" style="margin-top:8px;">' +
              '<label for="emDefCc">อีเมลสำเนา CC เริ่มต้น (ไม่บังคับ)</label>' +
              '<input type="text" id="emDefCc" placeholder="เช่น supervisor@pttdigital.com">' +
            '</div>' +
            '<div id="emAlertOut" class="wh-test-out" style="margin-top:8px;"></div>' +
            '<div class="wh-btns" style="margin-top:8px;">' +
              '<button type="button" id="btnEmSave" class="wh-btn-save" onclick="saveEmailAlertSettings()">💾 บันทึกตั้งค่าเมล</button>' +
              '<button type="button" id="btnEmTest" class="wh-btn-test" onclick="runEmailAlertTest()">📧 ทดสอบส่งเมลแจ้ง</button>' +
            '</div>' +
            '<hr class="wh-divider" style="margin-top:12px;">' +
            '<div style="font-size:12px;font-weight:700;color:#475569;margin-top:6px;">🤖 แจ้งเตือนเข้า OpenBot Webhook (เสริมคู่กันได้)</div>' +
          '</div>' +
          '<label id="whMainToggleRow" class="wh-toggle-row">' +
            '<span id="whToggleLbl">เปิดแชท AI ตอบไว 1–3 วิ (ฟรี · ไม่ใช้โทเคน OpenBot)</span>' +
            '<input type="checkbox" id="whEnabled" checked>' +
          '</label>' +
          '<div id="whFastFields">' +
            '<div class="wh-field">' +
              '<label for="whFastProvider">ผู้ให้บริการ AI (แนะนำ Google Gemini Free Tier)</label>' +
              '<select id="whFastProvider" onchange="onFastProviderChange()">' +
                '<option value="gemini">Google Gemini Free Tier (แนะนำ · ฟรี 1–2 วิ · ไม่ต้องผูกบัตร)</option>' +
                '<option value="groq">Groq Free Tier (ฟรีมาก 0.5–1.5 วิ · Llama 3.3)</option>' +
                '<option value="openai">OpenAI API (gpt-4o-mini)</option>' +
                '<option value="custom">Custom OpenAI-Compatible Endpoint</option>' +
              '</select>' +
            '</div>' +
            '<div class="wh-field" style="margin-top:10px;">' +
              '<label for="whFastModel">ชื่อโมเดล (Model)</label>' +
              '<input type="text" id="whFastModel" placeholder="gemini-flash-lite-latest">' +
            '</div>' +
            '<div class="wh-field" id="whFastUrlWrap" style="margin-top:10px;display:none;">' +
              '<label for="whFastBaseUrl">Custom API Endpoint (https://...)</label>' +
              '<input type="url" id="whFastBaseUrl" placeholder="https://.../v1/chat/completions">' +
            '</div>' +
            '<div class="wh-field" style="margin-top:10px;">' +
              '<label for="whFastKey">API Key <span id="whFastKeyBadge" style="font-weight:600;color:#059669;"></span></label>' +
              '<input type="password" id="whFastKey" autocomplete="off" placeholder="วาง API Key เช่น AIza... (เก็บลับบน Google Apps Script เท่านั้น)">' +
            '</div>' +
            '<label class="wh-toggle-row" style="margin-top:10px;">' +
              '<span style="font-size:12.5px;">ส่งบันทึกเข้า LNG-HelpDesk-AI เบื้องหลังด้วย <span style="color:#64748B;font-weight:500;">(ปิดไว้ = ฟรี 0 โทเคน OpenBot · ยังเก็บลงชีต คลังคำถาม_AI อัตโนมัติ)</span></span>' +
              '<input type="checkbox" id="whFastLogOb">' +
            '</label>' +
          '</div>' +
          '<div id="whTrainFields" style="display:none;">' +
            '<div class="wh-free-links" style="margin-top:0;">' +
              '<a id="btnOpenKbSheet" class="wh-free-link" href="#" target="_blank" rel="noopener">📊 เปิดแท็บ คลังความรู้_AI ในชีต</a>' +
              '<button type="button" id="btnRefreshKb" class="wh-free-link" onclick="refreshAiKnowledgeNow()">🔄 โหลดความรู้ใหม่ทันที</button>' +
            '</div>' +
            '<div class="wh-kb-card" style="margin-top:10px;">' +
              '<div class="wh-kb-card-title"><span>➕ เพิ่มความรู้ใหม่เข้า คลังความรู้_AI ทันที</span></div>' +
              '<div class="wh-field">' +
                '<label for="kbNewCat">หมวดหมู่</label>' +
                '<select id="kbNewCat">' +
                  '<option value="Network">Network (Wi-Fi / LAN / VPN)</option>' +
                  '<option value="Hardware">Hardware (คอมฯ / ปริ้นเตอร์ / อุปกรณ์)</option>' +
                  '<option value="Software">Software (Outlook / OneDrive / Windows)</option>' +
                  '<option value="Application">Application (SAP / D-ESS / แอปองค์กร)</option>' +
                  '<option value="Security">Security (บัญชี / สิทธิ์ / รหัสผ่าน)</option>' +
                  '<option value="Conference">Conference (ห้องประชุม / จอ / ไมค์)</option>' +
                  '<option value="Other">Other (ข้อมูลทั่วไป / เบอร์ติดต่อ)</option>' +
                '</select>' +
              '</div>' +
              '<div class="wh-field" style="margin-top:8px;">' +
                '<label for="kbNewTopic">หัวข้อ / คำสำคัญ (พนักงานน่าจะพิมพ์คำว่าอะไร)</label>' +
                '<input type="text" id="kbNewTopic" placeholder="เช่น ปริ้นเตอร์ Admin ชั้น 2, ขอสิทธิ์ VPN, เบอร์ต่อ IT">' +
              '</div>' +
              '<div class="wh-field" style="margin-top:8px;">' +
                '<label for="kbNewAnswer">คำตอบ / ขั้นตอนเฉพาะของ PTTLNG</label>' +
                '<textarea id="kbNewAnswer" placeholder="ระบุวิธีแก้ ขั้นตอน ลิงก์ หรือเบอร์ติดต่อที่ต้องการให้บอตตอบ..."></textarea>' +
              '</div>' +
              '<button type="button" id="btnAddKbItem" class="wh-btn-addkb" onclick="addQuickKnowledgeItem()">➕ เพิ่มลงคลังความรู้_AI ทันที</button>' +
            '</div>' +
            '<label class="wh-toggle-row" style="margin-top:10px;">' +
              '<span style="font-size:12.5px;">เรียนรู้จากเคสที่ปิดงานแล้วใน "บันทึกงานรายวัน" อัตโนมัติ <span style="color:#64748B;font-weight:500;">(ตัดชื่อ/รหัสพนักงานออก 100%)</span></span>' +
              '<input type="checkbox" id="whUsePastCases" checked>' +
            '</label>' +
            '<div class="wh-field" style="margin-top:10px;">' +
              '<label for="whCustomPrompt">กฎและบุคลิกเพิ่มเติมของบอต (Custom System Prompt)</label>' +
              '<textarea id="whCustomPrompt" placeholder="เช่น แทนตัวเองว่า น้อง IT PTTLNG, ตอบกระชับเป็นข้อๆ, ถ้าเรื่องเร่งด่วนให้โทรเบอร์ต่อ xxxx..."></textarea>' +
            '</div>' +
          '</div>' +
          '<div id="whWebhookFields" style="display:none;">' +
            '<div class="wh-field">' +
              '<label for="whUrl">Webhook URL (จาก OpenBot Routines)</label>' +
              '<input type="url" id="whUrl" placeholder="https://signal.openbot.run/v1/webhooks/...">' +
            '</div>' +
            '<div class="wh-field" style="margin-top:10px;">' +
              '<label for="whSecret">Signing Secret <span id="whSecretBadge" style="font-weight:600;color:#059669;"></span></label>' +
              '<input type="password" id="whSecret" autocomplete="off" placeholder="วาง Signing Secret (ไม่ใช่ลิงก์ URL · เก็บลับบนเซิร์ฟเวอร์ Google)">' +
            '</div>' +
          '</div>' +
          '<div id="whTestOut" class="wh-test-out"></div>' +
          '<div class="wh-btns">' +
            '<button type="button" id="btnWhSave" class="wh-btn-save" onclick="saveWebhookSettings()">💾 บันทึกการตั้งค่า</button>' +
            '<button type="button" id="btnWhTest" class="wh-btn-test" onclick="runWebhookTest()">⚡ ทดสอบตอบสด</button>' +
          '</div>' +
          '<div id="whGuideBox" class="wh-guide"></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
  }
}

function getSubWh_(wh, target) {
  if (!wh) return { target: target, enabled: true, url: '', hasSecret: false, lastStatus: '', lastSentAt: '' };
  if (target === 'chat' && wh.chat) return wh.chat;
  if (target === 'ticket' && wh.ticket) return wh.ticket;
  return wh;
}

function getFastAi_(wh) {
  if (wh && wh.fastAi) return wh.fastAi;
  return { enabled: true, provider: 'gemini', model: 'gemini-flash-lite-latest', baseUrl: '', logToOpenBot: false, usePastCases: true, customPrompt: '', kbSheetUrl: '', kbCount: 0, pastCasesCount: 0, hasKey: false, lastStatus: '', lastSentAt: '' };
}

function onFastProviderChange() {
  const prov = document.getElementById('whFastProvider').value;
  document.getElementById('whFastModel').value = FAST_AI_DEFAULTS[prov] || 'gemini-flash-lite-latest';
  document.getElementById('whFastUrlWrap').style.display = prov === 'custom' ? 'block' : 'none';
}

function renderWebhookStatusPill(wh) {
  ensureWebhookUi_();
  LAST_WEBHOOK_CFG = wh || LAST_WEBHOOK_CFG;
  const btn = document.getElementById('btnWebhookCfg');
  if (!btn) return;
  const f = getFastAi_(LAST_WEBHOOK_CFG);
  const t = getSubWh_(LAST_WEBHOOK_CFG, 'ticket');
  const c = getSubWh_(LAST_WEBHOOK_CFG, 'chat');
  const fOk = !!(f.enabled && f.hasKey);
  const tOk = !!(t.enabled && t.hasSecret);
  const cOk = !!(c.enabled && c.hasSecret);
  const cnt = (tOk ? 1 : 0) + (cOk ? 1 : 0);
  if (fOk) {
    btn.className = 'wh-pill ready';
    btn.innerHTML = '<span class="wh-dot"></span><span>⚡ AI ไว' + (tOk ? ' + Bot' : '') + '</span>';
  } else {
    btn.className = 'wh-pill ' + (cnt > 0 ? 'ready' : 'pending');
    btn.innerHTML = '<span class="wh-dot"></span><span>' + (cnt === 2 ? 'OpenBot 2/2' : (cnt === 1 ? 'OpenBot 1/2' : 'ตั้งค่า AI / Bot')) + '</span>';
  }
}

function switchWhTarget(target) {
  ACTIVE_WH_TARGET = (target === 'ticket' || target === 'chat' || target === 'train') ? target : 'fast';
  document.getElementById('whTabFast').classList.toggle('active', ACTIVE_WH_TARGET === 'fast');
  document.getElementById('whTabTrain').classList.toggle('active', ACTIVE_WH_TARGET === 'train');
  document.getElementById('whTabTicket').classList.toggle('active', ACTIVE_WH_TARGET === 'ticket');
  document.getElementById('whTabChat').classList.toggle('active', ACTIVE_WH_TARGET === 'chat');
  const out = document.getElementById('whTestOut');
  if (out) { out.className = 'wh-test-out'; out.textContent = ''; }
  populateWebhookModal_(LAST_WEBHOOK_CFG);
}

function populateWebhookModal_(wh) {
  if (!wh) return;
  LAST_WEBHOOK_CFG = wh;
  renderWebhookStatusPill(wh);

  const isFast = ACTIVE_WH_TARGET === 'fast';
  const isTrain = ACTIVE_WH_TARGET === 'train';
  const isWh = !isFast && !isTrain;
  const fastWrap = document.getElementById('whFastFields');
  const trainWrap = document.getElementById('whTrainFields');
  const whWrap = document.getElementById('whWebhookFields');
  const mainToggle = document.getElementById('whMainToggleRow');
  const emCard = document.getElementById('whEmailAlertCard');
  if (fastWrap) fastWrap.style.display = isFast ? 'block' : 'none';
  if (trainWrap) trainWrap.style.display = isTrain ? 'block' : 'none';
  if (whWrap) whWrap.style.display = isWh ? 'block' : 'none';
  if (mainToggle) mainToggle.style.display = isTrain ? 'none' : 'flex';
  if (emCard) emCard.style.display = (ACTIVE_WH_TARGET === 'ticket') ? 'block' : 'none';

  if (ACTIVE_WH_TARGET === 'ticket') {
    const em = (wh && wh.email) || {};
    document.getElementById('emAlertEnabled').checked = em.alertEnabled !== false;
    document.getElementById('emAlertTo').value = em.alertTo || '';
    document.getElementById('emDefForwardTo').value = em.defaultForwardTo || '';
    document.getElementById('emDefCc').value = em.defaultCc || '';
    const qb = document.getElementById('emQuotaBadge');
    if (qb) {
      qb.textContent = em.mailAuthorized === false
        ? '⚠ รออนุญาตส่งเมลในสคริปต์'
        : (em.quotaRemaining !== null && em.quotaRemaining !== undefined ? 'ส่งฟรีได้อีก ' + em.quotaRemaining + '/วัน' : '');
    }
    const emOut = document.getElementById('emAlertOut');
    if (emOut && em.lastStatus) {
      emOut.className = 'wh-test-out show ' + (em.lastStatus.indexOf('ไม่สำเร็จ') >= 0 ? 'err' : 'ok');
      emOut.textContent = 'ล่าสุด: ' + em.lastStatus + (em.lastSentAt ? ' (' + em.lastSentAt + ')' : '');
    } else if (emOut) {
      emOut.className = 'wh-test-out';
      emOut.textContent = '';
    }
  }

  const stBox = document.getElementById('whStatusBox');
  const btnSave = document.getElementById('btnWhSave');
  const btnTest = document.getElementById('btnWhTest');

  if (isTrain) {
    const f = getFastAi_(wh);
    const kbCnt = f.kbCount || 0;
    const caseCnt = f.pastCasesCount || 0;
    stBox.className = 'wh-status-box ok';
    stBox.innerHTML =
      '<span><strong>🧠 คลังความรู้ ' + kbCnt + ' หัวข้อ · เคสจริงที่เรียนรู้ได้ ' + caseCnt + ' เคส</strong></span>' +
      '<span style="font-size:11.5px;">' + (f.usePastCases !== false ? '✓ เรียนรู้จากเคสจริงเปิดอยู่' : '⏸ ปิดเรียนรู้จากเคสจริง') + '</span>';
    const sheetBtn = document.getElementById('btnOpenKbSheet');
    if (sheetBtn) {
      const sheetHref = f.kbSheetUrl || (APP && APP.sheetUrl) || '#';
      sheetBtn.href = sheetHref;
    }
    document.getElementById('whUsePastCases').checked = f.usePastCases !== false;
    document.getElementById('whCustomPrompt').value = f.customPrompt || '';
    if (btnSave) btnSave.textContent = '💾 บันทึกกฎและตั้งค่า';
    if (btnTest) btnTest.textContent = '⚡ ทดสอบตอบสด';
    document.getElementById('whGuideBox').innerHTML =
      '<strong>วิธีเทรนบอตให้ฉลาดขึ้น (ฟรี 0 บาท):</strong><br>' +
      '• <b>เพิ่มด่วนจากมือถือ:</b> กรอกด้านบนแล้วกด <b>เพิ่มลงคลังความรู้_AI ทันที</b> บอตจำและตอบตามนั้นทันที<br>' +
      '• <b>แก้หลายรายการ:</b> กด <b>เปิดแท็บ คลังความรู้_AI ในชีต</b> เพื่อแก้/เพิ่ม/ติ๊กเปิด-ปิดแถวได้อิสระ (อัปเดตอัตโนมัติใน 5 นาที หรือกด <b>โหลดความรู้ใหม่ทันที</b>)<br>' +
      '• <b>เคสจริง:</b> เมื่อเปิดไว้ บอตจะนำวิธีแก้ไขของเคสที่ปิดงานแล้ว (`Complete`) มาช่วยตอบเคสที่เกิดซ้ำโดยไม่ส่งชื่อหรือรหัสพนักงาน';
    return;
  }

  if (btnSave) btnSave.textContent = '💾 บันทึกการตั้งค่า';

  if (isFast) {
    const f = getFastAi_(wh);
    const ready = !!(f.enabled && f.hasKey);
    document.getElementById('whToggleLbl').textContent = 'เปิดแชท AI ตอบไว 1–3 วิ (ฟรี · ไม่ใช้โทเคน OpenBot)';
    stBox.className = 'wh-status-box ' + (ready ? 'ok' : 'warn');
    stBox.innerHTML =
      '<span><strong>' + (ready ? '⚡ พร้อมตอบไว 1–3 วิ (' + escapeHtml(f.model || 'gemini-flash-lite-latest') + ')' : (f.hasKey ? '⏸ ปิดชั่วคราว' : '⚠ รอวาง Gemini API Key (ฟรี)')) + '</strong></span>' +
      (f.lastStatus ? '<span style="font-size:11.5px;">ล่าสุด: ' + escapeHtml(f.lastStatus) + (f.lastSentAt ? ' (' + escapeHtml(f.lastSentAt) + ')' : '') + '</span>' : '');
    document.getElementById('whEnabled').checked = f.enabled !== false;
    document.getElementById('whFastProvider').value = f.provider || 'gemini';
    document.getElementById('whFastModel').value = f.model || FAST_AI_DEFAULTS[f.provider || 'gemini'] || 'gemini-flash-lite-latest';
    document.getElementById('whFastBaseUrl').value = f.baseUrl || '';
    document.getElementById('whFastUrlWrap').style.display = (f.provider === 'custom') ? 'block' : 'none';
    document.getElementById('whFastKey').value = '';
    document.getElementById('whFastKeyBadge').textContent = f.hasKey ? '· ✓ บันทึกแล้ว (เว้นว่างหากไม่เปลี่ยน)' : '· ยังไม่ได้ใส่';
    document.getElementById('whFastLogOb').checked = f.logToOpenBot === true;
    if (btnTest) btnTest.textContent = '⚡ ทดสอบตอบสด (1–3 วิ)';
    document.getElementById('whGuideBox').innerHTML =
      '<strong>วิธีรับคีย์ฟรี 0 บาท (ไม่ต้องผูกบัตร · ไม่ใช้โทเคน OpenBot):</strong><br>' +
      '1) กดลิงก์ Google AI Studio ด้านล่าง → เข้าบัญชี Google → กด <b>Create API Key</b> → คัดลอก<br>' +
      '2) วางในช่อง <b>API Key</b> ด้านบน → กด <b>บันทึกการตั้งค่า</b> → กด <b>ทดสอบตอบสด</b><br>' +
      '3) ทุกคำถามพนักงานจะถูกเก็บลงแท็บ <b>คลังคำถาม_AI</b> ใน Google Sheets อัตโนมัติ (ทำงาน 24 ชม. แม้ปิดคอม)<br>' +
      '<div class="wh-free-links">' +
        '<a class="wh-free-link" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">🔑 รับ Gemini API Key ฟรี</a>' +
        '<a class="wh-free-link" href="https://console.groq.com/keys" target="_blank" rel="noopener">⚡ รับ Groq API Key ฟรี</a>' +
      '</div>';
    return;
  }

  const sub = getSubWh_(wh, ACTIVE_WH_TARGET);
  const isChat = ACTIVE_WH_TARGET === 'chat';
  const ready = !!(sub.enabled && sub.hasSecret);

  document.getElementById('whToggleLbl').textContent = isChat
    ? 'เปิดแชทสำรองผ่าน OpenBot (LNG-HelpDesk-AI)'
    : 'เปิดแจ้งเตือนอัตโนมัติทุกคิวซ่อมใหม่ (BOT-สรุปงานPTTLNG)';

  stBox.className = 'wh-status-box ' + (ready ? 'ok' : 'warn');
  stBox.innerHTML =
    '<span><strong>' + (ready ? '● พร้อมทำงานอัตโนมัติ' : (sub.hasSecret ? '⏸ ปิดชั่วคราว' : '⚠ รอใส่ Signing Secret')) + '</strong></span>' +
    (sub.lastStatus ? '<span style="font-size:11.5px;">ล่าสุด: ' + escapeHtml(sub.lastStatus) + (sub.lastSentAt ? ' (' + escapeHtml(sub.lastSentAt) + ')' : '') + '</span>' : '');

  document.getElementById('whEnabled').checked = sub.enabled !== false;
  document.getElementById('whUrl').value = sub.url || sub.defaultUrl || '';
  document.getElementById('whSecret').value = '';
  document.getElementById('whSecretBadge').textContent = sub.hasSecret ? '· ✓ บันทึกแล้ว (เว้นว่างหากไม่เปลี่ยน)' : '· ยังไม่ได้ใส่';
  if (btnTest) btnTest.textContent = '🚀 ทดสอบส่งเข้า OpenBot';

  document.getElementById('whGuideBox').innerHTML = isChat
    ? '<strong>แชทสำรองผ่าน OpenBot:</strong> ใช้เป็นตัวสำรองอัตโนมัติหากปิดโหมดแชทไวหรือคีย์เต็มโควต้า (คัดลอก <b>Signing Secret</b> ไม่ใช่ลิงก์ URL จาก Routine ของ LNG-HelpDesk-AI)'
    : '<strong>แจ้งเตือนคิวซ่อมใหม่:</strong> คัดลอก <b>Signing Secret</b> (ไม่ใช่ลิงก์ URL) ของ Routine <b>รับแจ้งคิวซ่อมใหม่ PTTLNG ผ่าน Webhook</b> จากหน้า Routines Settings ใน OpenBot → วางด้านบน → กดบันทึก';
}

function addQuickKnowledgeItem() {
  const cat = document.getElementById('kbNewCat').value;
  const topic = document.getElementById('kbNewTopic').value.trim();
  const answer = document.getElementById('kbNewAnswer').value.trim();
  if (!topic || !answer) {
    showToast('กรุณากรอกทั้ง "หัวข้อ / คำสำคัญ" และ "คำตอบ / วิธีแก้" ครับ', 'error');
    return;
  }
  const btn = document.getElementById('btnAddKbItem');
  btn.disabled = true;
  btn.textContent = 'กำลังเพิ่มลงชีต...';
  apiCall('addKnowledgeItem', { category: cat, topic: topic, answer: answer }, ACTIVE_PIN)
    .then(function (res) {
      btn.disabled = false;
      btn.textContent = '➕ เพิ่มลงคลังความรู้_AI ทันที';
      document.getElementById('kbNewTopic').value = '';
      document.getElementById('kbNewAnswer').value = '';
      if (res && res.webhook) populateWebhookModal_(res.webhook);
      showToast('✓ เพิ่มความรู้ใหม่ลง คลังความรู้_AI และเปิดใช้ทันทีแล้ว', 'success');
    })
    .catch(function (err) {
      btn.disabled = false;
      btn.textContent = '➕ เพิ่มลงคลังความรู้_AI ทันที';
      showToast(err.message || String(err), 'error');
    });
}

function refreshAiKnowledgeNow() {
  const btn = document.getElementById('btnRefreshKb');
  if (btn) { btn.disabled = true; btn.textContent = '🔄 กำลังโหลด...'; }
  apiCall('refreshAiKnowledge', {}, ACTIVE_PIN)
    .then(function (res) {
      if (btn) { btn.disabled = false; btn.textContent = '🔄 โหลดความรู้ใหม่ทันที'; }
      if (res && res.webhook) populateWebhookModal_(res.webhook);
      showToast('✓ รีเฟรชคลังความรู้และเคสจริงล่าสุดแล้ว', 'success');
    })
    .catch(function (err) {
      if (btn) { btn.disabled = false; btn.textContent = '🔄 โหลดความรู้ใหม่ทันที'; }
      showToast(err.message || String(err), 'error');
    });
}

function openWebhookModal() {
  ensureWebhookUi_();
  const out = document.getElementById('whTestOut');
  if (out) { out.className = 'wh-test-out'; out.textContent = ''; }
  populateWebhookModal_(LAST_WEBHOOK_CFG);
  document.getElementById('webhookModal').classList.add('show');
  apiCall('getWebhookConfig', {}, ACTIVE_PIN)
    .then(function (wh) { populateWebhookModal_(wh); })
    .catch(function () {});
}

function closeWebhookModal() {
  const el = document.getElementById('webhookModal');
  if (el) el.classList.remove('show');
}

function buildFastAiPayload_() {
  return {
    enabled: document.getElementById('whEnabled').checked,
    provider: document.getElementById('whFastProvider').value,
    model: document.getElementById('whFastModel').value.trim(),
    baseUrl: document.getElementById('whFastBaseUrl').value.trim(),
    apiKey: document.getElementById('whFastKey').value.trim(),
    logToOpenBot: document.getElementById('whFastLogOb').checked
  };
}

function saveWebhookSettings() {
  const btn = document.getElementById('btnWhSave');
  if (ACTIVE_WH_TARGET === 'train') {
    const payload = {
      usePastCases: document.getElementById('whUsePastCases').checked,
      customPrompt: document.getElementById('whCustomPrompt').value.trim()
    };
    btn.disabled = true;
    btn.textContent = 'กำลังบันทึก...';
    apiCall('saveAiTrainingConfig', payload, ACTIVE_PIN)
      .then(function (res) {
        btn.disabled = false;
        btn.textContent = '💾 บันทึกกฎและตั้งค่า';
        if (res && res.webhook) populateWebhookModal_(res.webhook);
        showToast('✓ บันทึกกฎและตั้งค่าการเรียนรู้ของบอตแล้ว', 'success');
      })
      .catch(function (err) {
        btn.disabled = false;
        btn.textContent = '💾 บันทึกกฎและตั้งค่า';
        showToast(err.message || String(err), 'error');
      });
    return;
  }

  if (ACTIVE_WH_TARGET === 'fast') {
    const payload = buildFastAiPayload_();
    if (payload.apiKey && /^https?:\/\//i.test(payload.apiKey)) {
      showToast('ค่าในช่อง API Key ดูเหมือนลิงก์ URL กรุณาวาง API Key (เช่น AIza...) ครับ', 'error');
      return;
    }
    btn.disabled = true;
    btn.textContent = 'กำลังบันทึก...';
    apiCall('saveFastAiConfig', payload, ACTIVE_PIN)
      .then(function (res) {
        btn.disabled = false;
        btn.textContent = '💾 บันทึกการตั้งค่า';
        if (res && res.webhook) populateWebhookModal_(res.webhook);
        showToast('✓ บันทึกการตั้งค่าแชทไว (' + payload.provider + ') แล้ว', 'success');
      })
      .catch(function (err) {
        btn.disabled = false;
        btn.textContent = '💾 บันทึกการตั้งค่า';
        showToast(err.message || String(err), 'error');
      });
    return;
  }

  const secretVal = document.getElementById('whSecret').value.trim();
  if (secretVal && /^https?:\/\//i.test(secretVal)) {
    showToast('ช่อง Signing Secret ห้ามวางลิงก์ URL ครับ กรุณาวาง Signing Secret เท่านั้น', 'error');
    return;
  }
  const payload = {
    target: ACTIVE_WH_TARGET,
    enabled: document.getElementById('whEnabled').checked,
    url: document.getElementById('whUrl').value.trim(),
    secret: secretVal
  };
  btn.disabled = true;
  btn.textContent = 'กำลังบันทึก...';
  apiCall('saveWebhookConfig', payload, ACTIVE_PIN)
    .then(function (res) {
      btn.disabled = false;
      btn.textContent = '💾 บันทึกการตั้งค่า';
      if (res && res.webhook) populateWebhookModal_(res.webhook);
      showToast('✓ บันทึกการตั้งค่า Webhook (' + (ACTIVE_WH_TARGET === 'chat' ? 'OpenBot สำรอง' : 'แจ้งคิวใหม่') + ') แล้ว', 'success');
    })
    .catch(function (err) {
      btn.disabled = false;
      btn.textContent = '💾 บันทึกการตั้งค่า';
      showToast(err.message || String(err), 'error');
    });
}

function runWebhookTest() {
  const btn = document.getElementById('btnWhTest');
  const out = document.getElementById('whTestOut');

  if (ACTIVE_WH_TARGET === 'fast' || ACTIVE_WH_TARGET === 'train') {
    const isTrain = ACTIVE_WH_TARGET === 'train';
    const draft = isTrain ? null : buildFastAiPayload_();
    if (draft && draft.apiKey && /^https?:\/\//i.test(draft.apiKey)) {
      out.className = 'wh-test-out show err';
      out.textContent = '❌ ค่าในช่อง API Key เป็นลิงก์ URL ครับ กรุณาวาง API Key (เช่น AIza...)';
      return;
    }
    btn.disabled = true;
    btn.textContent = '⚡ กำลังทดสอบ...';
    out.className = 'wh-test-out';
    const doFastTest = function () { return apiCall('testFastAiChat', {}, ACTIVE_PIN); };
    const chain = isTrain
      ? apiCall('saveAiTrainingConfig', {
          usePastCases: document.getElementById('whUsePastCases').checked,
          customPrompt: document.getElementById('whCustomPrompt').value.trim()
        }, ACTIVE_PIN).then(doFastTest)
      : (draft && draft.apiKey
          ? apiCall('saveFastAiConfig', draft, ACTIVE_PIN).then(doFastTest)
          : doFastTest());
    chain.then(function (res) {
      btn.disabled = false;
      btn.textContent = isTrain ? '⚡ ทดสอบตอบสด' : '⚡ ทดสอบตอบสด (1–3 วิ)';
      if (res && res.webhook) populateWebhookModal_(res.webhook);
      const ok = !!(res && res.ok);
      out.className = 'wh-test-out show ' + (ok ? 'ok' : 'err');
      out.textContent = ok
        ? '✅ ตอบใน ' + (res.latencyMs ? (res.latencyMs / 1000).toFixed(2) + ' วิ' : 'ทันที') + ' (' + (res.model || '') + ' · ความรู้ ' + (res.kbUsedCount || 0) + ' + เคสจริง ' + (res.casesUsedCount || 0) + '): ' + (res.replyText || '')
        : '❌ ' + (res && res.message ? res.message : 'ไม่สำเร็จ (กรุณาเช็ก API Key)');
    }).catch(function (err) {
      btn.disabled = false;
      btn.textContent = isTrain ? '⚡ ทดสอบตอบสด' : '⚡ ทดสอบตอบสด (1–3 วิ)';
      out.className = 'wh-test-out show err';
      out.textContent = '❌ ' + (err.message || String(err));
    });
    return;
  }

  const secretDraft = document.getElementById('whSecret').value.trim();
  if (secretDraft && /^https?:\/\//i.test(secretDraft)) {
    out.className = 'wh-test-out show err';
    out.textContent = '❌ ช่อง Signing Secret ห้ามวางลิงก์ URL ครับ กรุณาวาง Signing Secret เท่านั้น';
    return;
  }
  btn.disabled = true;
  btn.textContent = 'กำลังส่งทดสอบ...';
  out.className = 'wh-test-out';

  const doTest = function () {
    return apiCall('testOpenBotWebhook', { target: ACTIVE_WH_TARGET }, ACTIVE_PIN);
  };
  const chain = secretDraft
    ? apiCall('saveWebhookConfig', {
        target: ACTIVE_WH_TARGET,
        enabled: document.getElementById('whEnabled').checked,
        url: document.getElementById('whUrl').value.trim(),
        secret: secretDraft
      }, ACTIVE_PIN).then(doTest)
    : doTest();

  chain.then(function (res) {
    btn.disabled = false;
    btn.textContent = '🚀 ทดสอบส่งเข้า OpenBot';
    if (res && res.webhook) populateWebhookModal_(res.webhook);
    const ok = !!(res && res.ok);
    out.className = 'wh-test-out show ' + (ok ? 'ok' : 'err');
    out.textContent = (ok ? '✅ ' : '❌ ') + (res.message || 'ไม่ทราบสถานะ') + (res.latencyMs ? ' · ' + res.latencyMs + ' ms' : '');
  }).catch(function (err) {
    btn.disabled = false;
    btn.textContent = '🚀 ทดสอบส่งเข้า OpenBot';
    out.className = 'wh-test-out show err';
    out.textContent = '❌ ' + (err.message || String(err));
  });
}


/* ==================== Live New-Ticket Alert (Auto-Poll + Chime + Banner) ==================== */

const LIVE_ALERT_KEY = 'pttlng_live_alert_v1';
let SEEN_WAITING_IDS = null;
let LIVE_POLL_TIMER = null;
let LAST_ALERT_TICKET_UID = '';

function isLiveAlertOn_() {
  try { return localStorage.getItem(LIVE_ALERT_KEY) !== '0'; } catch (e) { return true; }
}

function toggleLiveAlert_() {
  const next = !isLiveAlertOn_();
  try { localStorage.setItem(LIVE_ALERT_KEY, next ? '1' : '0'); } catch (e) {}
  const btn = document.getElementById('btnLiveAlert');
  if (btn) {
    btn.className = 'alert-pill' + (next ? ' on' : '');
    btn.textContent = next ? '🔔 แจ้งเตือน' : '🔕 ปิดเสียง';
  }
  if (next) {
    playNewTicketChime_();
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try { Notification.requestPermission(); } catch (e) {}
    }
    showToast('🔔 เปิดแจ้งเตือนคิวใหม่สด (อัปเดตทุก 20 วิ + เสียงเตือน)', 'success');
  } else {
    showToast('🔕 ปิดเสียงแจ้งเตือนสดชั่วคราว', '');
  }
}

function ensureLiveAlertBanner_() {
  if (document.getElementById('liveTicketBanner')) return;
  const bar = document.createElement('div');
  bar.id = 'liveTicketBanner';
  bar.className = 'live-alert-bar';
  bar.innerHTML =
    '<div class="live-alert-txt" id="liveAlertTxt"><strong>🔔 มีงานแจ้งซ่อมใหม่เข้า!</strong><span></span></div>' +
    '<div class="live-alert-btns">' +
      '<button type="button" class="live-alert-btn" onclick="jumpToNewTicketAlert_()">ดูคิวเลย</button>' +
      '<button type="button" class="live-alert-btn" onclick="openEmailFromBanner_()">✉️ ส่งเมล</button>' +
      '<button type="button" class="live-alert-x" onclick="hideLiveAlertBanner_()">✕</button>' +
    '</div>';
  document.body.appendChild(bar);
}

function hideLiveAlertBanner_() {
  const b = document.getElementById('liveTicketBanner');
  if (b) b.classList.remove('show');
}

function jumpToNewTicketAlert_() {
  hideLiveAlertBanner_();
  switchTab('queue');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openEmailFromBanner_() {
  hideLiveAlertBanner_();
  if (LAST_ALERT_TICKET_UID && window.TICKET_CARD_MAP && window.TICKET_CARD_MAP[LAST_ALERT_TICKET_UID]) {
    openTicketEmailModal(LAST_ALERT_TICKET_UID);
  } else {
    switchTab('queue');
  }
}

function playNewTicketChime_() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const notes = [880, 1174.66];
    notes.forEach(function (freq, idx) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t0 = ctx.currentTime + idx * 0.16;
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.exponentialRampToValueAtTime(0.22, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.26);
    });
    setTimeout(function () { try { ctx.close(); } catch (e) {} }, 900);
  } catch (e) {}
}

function checkNewTicketsAlert_(waitList) {
  const list = Array.isArray(waitList) ? waitList : [];
  if (SEEN_WAITING_IDS === null) {
    SEEN_WAITING_IDS = {};
    list.forEach(function (t) { SEEN_WAITING_IDS[t.ticketId] = true; });
    return;
  }
  const newlyArrived = [];
  list.forEach(function (t, i) {
    if (!SEEN_WAITING_IDS[t.ticketId]) {
      SEEN_WAITING_IDS[t.ticketId] = true;
      newlyArrived.push({ ticket: t, uid: 'qw-' + i });
    }
  });
  if (!newlyArrived.length || !isLiveAlertOn_()) return;

  const first = newlyArrived[0];
  LAST_ALERT_TICKET_UID = first.uid;
  const t = first.ticket;
  playNewTicketChime_();

  const bar = document.getElementById('liveTicketBanner');
  const txt = document.getElementById('liveAlertTxt');
  if (bar && txt) {
    txt.innerHTML =
      '<strong>🔔 คิวใหม่เข้า ' + escapeHtml(t.ticketId) + ' (' + escapeHtml(t.urgency || 'ปกติ') + ')</strong>' +
      '<span>' + escapeHtml(t.location || '') + ' · ' + escapeHtml(t.name || t.empId || '') + ' — ' + escapeHtml((t.detail || '').slice(0, 65)) + '</span>';
    bar.classList.add('show');
  }
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    try {
      new Notification('🔔 คิวซ่อมใหม่ PTTLNG: ' + t.ticketId, {
        body: (t.location || '') + ' · ' + (t.category || '') + ' — ' + (t.detail || '').slice(0, 90)
      });
    } catch (e) {}
  }
}

function startLiveQueuePolling_() {
  if (LIVE_POLL_TIMER) return;
  LIVE_POLL_TIMER = setInterval(function () {
    if (!ACTIVE_PIN || document.hidden || !isLiveAlertOn_() || window.__pollBusy) return;
    const modalOpen = document.querySelector('.wh-overlay.show');
    const activeEl = document.activeElement;
    const typingInField = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT');
    if (modalOpen || typingInField) return;
    window.__pollBusy = true;
    apiCall('getAppData', null, ACTIVE_PIN)
      .then(function (data) {
        window.__pollBusy = false;
        if (data && data.queue) {
          APP = data;
          renderHeader(data);
          renderOnsiteAdminBar(data);
          renderAdminQueue(data);
        }
      })
      .catch(function () { window.__pollBusy = false; });
  }, 20000);
}

/* ==================== Email Alert Config & 1-Click Forward Email Modal ==================== */

let ACTIVE_EMAIL_TICKET_ID = '';

function saveEmailAlertSettings() {
  const btn = document.getElementById('btnEmSave');
  const out = document.getElementById('emAlertOut');
  const payload = {
    alertEnabled: document.getElementById('emAlertEnabled').checked,
    alertTo: document.getElementById('emAlertTo').value.trim(),
    defaultForwardTo: document.getElementById('emDefForwardTo').value.trim(),
    defaultCc: document.getElementById('emDefCc').value.trim()
  };
  btn.disabled = true;
  btn.textContent = 'กำลังบันทึก...';
  apiCall('saveEmailConfig', payload, ACTIVE_PIN)
    .then(function (res) {
      btn.disabled = false;
      btn.textContent = '💾 บันทึกตั้งค่าเมล';
      if (res && res.webhook) populateWebhookModal_(res.webhook);
      if (out) { out.className = 'wh-test-out show ok'; out.textContent = '✅ บันทึกตั้งค่าอีเมลแจ้งเตือนและผู้รับเริ่มต้นเรียบร้อย'; }
      showToast('✓ บันทึกตั้งค่าอีเมลแล้ว', 'success');
    })
    .catch(function (err) {
      btn.disabled = false;
      btn.textContent = '💾 บันทึกตั้งค่าเมล';
      if (out) { out.className = 'wh-test-out show err'; out.textContent = '❌ ' + (err.message || String(err)); }
      showToast(err.message || String(err), 'error');
    });
}

function runEmailAlertTest() {
  const btn = document.getElementById('btnEmTest');
  const out = document.getElementById('emAlertOut');
  const payload = {
    alertEnabled: document.getElementById('emAlertEnabled').checked,
    alertTo: document.getElementById('emAlertTo').value.trim(),
    defaultForwardTo: document.getElementById('emDefForwardTo').value.trim(),
    defaultCc: document.getElementById('emDefCc').value.trim()
  };
  if (!payload.alertTo) {
    if (out) { out.className = 'wh-test-out show err'; out.textContent = '❌ กรุณากรอกอีเมลรับแจ้งเตือนคิวใหม่ก่อนครับ'; }
    return;
  }
  btn.disabled = true;
  btn.textContent = 'กำลังส่งเมลทดสอบ...';
  apiCall('saveEmailConfig', payload, ACTIVE_PIN)
    .then(function () { return apiCall('testEmailAlert', {}, ACTIVE_PIN); })
    .then(function (res) {
      btn.disabled = false;
      btn.textContent = '📧 ทดสอบส่งเมลแจ้ง';
      if (res && res.webhook) populateWebhookModal_(res.webhook);
      if (out) {
        out.className = 'wh-test-out show ok';
        out.textContent = '✅ ' + (res.message || 'ส่งอีเมลทดสอบแล้ว') + (res.quotaRemaining !== undefined ? ' (โควต้าคงเหลือ ' + res.quotaRemaining + '/วัน)' : '');
      }
      showToast('✓ ส่งอีเมลทดสอบเรียบร้อย', 'success');
    })
    .catch(function (err) {
      btn.disabled = false;
      btn.textContent = '📧 ทดสอบส่งเมลแจ้ง';
      if (out) { out.className = 'wh-test-out show err'; out.textContent = '❌ ' + (err.message || String(err)); }
    });
}

function ensureEmailForwardModal_() {
  if (document.getElementById('emailForwardModal')) return;
  const ov = document.createElement('div');
  ov.id = 'emailForwardModal';
  ov.className = 'wh-overlay';
  ov.onclick = function (e) { if (e.target === ov) closeEmailForwardModal(); };
  ov.innerHTML =
    '<div class="wh-sheet">' +
      '<div class="wh-head">' +
        '<div><h3>✉️ ดึงข้อมูลส่งอีเมลต่องาน</h3><p>ดึงข้อมูลครบทุกช่อง พร้อมส่งผ่าน Outlook หรือส่งตรงจากระบบ</p></div>' +
        '<button type="button" class="wh-close" onclick="closeEmailForwardModal()">✕</button>' +
      '</div>' +
      '<div class="wh-body">' +
        '<div class="wh-field">' +
          '<label for="emFwdTo">ถึง (To) — ใส่อีเมลผู้รับ (คั่นหลายคนด้วย ,)</label>' +
          '<input type="text" id="emFwdTo" placeholder="เช่น helpdesk@pttdigital.com, team@pttdigital.com">' +
        '</div>' +
        '<div class="wh-field">' +
          '<label for="emFwdCc">สำเนา (CC) — ไม่บังคับ</label>' +
          '<input type="text" id="emFwdCc" placeholder="เช่น supervisor@pttdigital.com">' +
        '</div>' +
        '<div class="wh-field">' +
          '<label for="emFwdSubj">หัวข้ออีเมล (Subject)</label>' +
          '<input type="text" id="emFwdSubj">' +
        '</div>' +
        '<div class="wh-field">' +
          '<label for="emFwdBody">เนื้อหาอีเมล (ดึงข้อมูลงานมาให้แล้ว แก้ไขเพิ่มเติมได้)</label>' +
          '<textarea id="emFwdBody" style="min-height:175px;"></textarea>' +
        '</div>' +
        '<label id="emFwdEtaRow" class="wh-toggle-row">' +
          '<span style="font-size:12.5px;">อัปเดตหมายเหตุบนคิวงานอัตโนมัติว่า "ส่งเมลต่องานแล้ว"</span>' +
          '<input type="checkbox" id="emFwdUpdateEta" checked>' +
        '</label>' +
        '<div id="emFwdOut" class="wh-test-out"></div>' +
        '<div class="em-btns-3">' +
          '<button type="button" class="em-btn-outlook" onclick="openInMailClient()">📨 เปิดใน Outlook / แอปเมล</button>' +
          '<button type="button" id="btnEmFwdSend" class="em-btn-send" onclick="sendForwardEmailDirect()">🚀 ส่งทันทีผ่านระบบ</button>' +
          '<button type="button" class="em-btn-copy" onclick="copyForwardEmailText()">📋 คัดลอกหัวข้อ + เนื้อหา (วางใน Teams / เมลเว็บ)</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(ov);
}

function closeEmailForwardModal() {
  const el = document.getElementById('emailForwardModal');
  if (el) el.classList.remove('show');
}

function showEmailForwardWithDraft_(opts) {
  ensureEmailForwardModal_();
  ACTIVE_EMAIL_TICKET_ID = opts.ticketId || '';
  const em = (LAST_WEBHOOK_CFG && LAST_WEBHOOK_CFG.email) || {};
  document.getElementById('emFwdTo').value = em.defaultForwardTo || '';
  document.getElementById('emFwdCc').value = em.defaultCc || '';
  document.getElementById('emFwdSubj').value = opts.subject || '';
  document.getElementById('emFwdBody').value = opts.body || '';
  const etaRow = document.getElementById('emFwdEtaRow');
  if (etaRow) etaRow.style.display = ACTIVE_EMAIL_TICKET_ID ? 'flex' : 'none';
  const out = document.getElementById('emFwdOut');
  if (out) { out.className = 'wh-test-out'; out.textContent = ''; }
  document.getElementById('emailForwardModal').classList.add('show');
}

function openTicketEmailModal(uid) {
  const t = window.TICKET_CARD_MAP && window.TICKET_CARD_MAP[uid];
  if (!t) { showToast('ไม่พบข้อมูลคิวงานนี้', 'error'); return; }
  const urgTag = t.urgency && t.urgency !== 'ปกติ' ? ' [' + t.urgency + ']' : '';
  const subject = '[PTTLNG IT ต่องาน] ' + t.ticketId + ' — ' + (t.category || 'แจ้งซ่อม') + ' (' + (t.location || '-') + ')' + urgTag;
  const lines = [
    'เรียน ทีมงานที่เกี่ยวข้อง,',
    '',
    'ขอส่งต่อข้อมูลเคสงาน IT Support PTTLNG เพื่อประสานดำเนินการต่อ ดังนี้ครับ:',
    '',
    '• หมายเลขคิว: ' + t.ticketId + (t.linkedNo ? ' (เคส #' + t.linkedNo + ')' : ''),
    '• วัน-เวลาที่แจ้ง: ' + (t.createdAt || '-'),
    '• ระดับความเร่งด่วน: ' + (t.urgency || 'ปกติ'),
    '• ผู้แจ้ง: ' + (t.name || '-') + (t.empId ? ' (รหัสพนักงาน: ' + t.empId + ')' : ''),
    '• รหัสเครื่อง: ' + (t.device || '-'),
    '• เบอร์ติดต่อ: ' + (t.contact || '-'),
    '• สถานที่: ' + (t.location || '-'),
    '• หมวดปัญหา: ' + (t.category || '-'),
    '• รายละเอียดอาการ: ' + (t.detail || '-'),
    t.etaNote ? ('• สถานะ/อัปเดตล่าสุด: ' + t.etaNote) : '',
    t.solution ? ('• ผลการตรวจสอบเบื้องต้น / วิธีแก้ไข: ' + t.solution) : '',
    t.photoUrl ? ('• รูปภาพอาการเสีย: ' + t.photoUrl) : '',
    '',
    'หมายเหตุเพิ่มเติม:',
    '- ',
    '',
    'ขอบคุณครับ',
    'ทีม IT Support Onsite PTTLNG'
  ].filter(function (v) { return v !== ''; });
  showEmailForwardWithDraft_({ ticketId: t.ticketId, subject: subject, body: lines.join('\n') });
}

function openCaseEmailModal(uid) {
  const c = window.CASE_CARD_MAP && window.CASE_CARD_MAP[uid];
  if (!c) { showToast('ไม่พบข้อมูลเคสนี้', 'error'); return; }
  const subject = '[PTTLNG IT ต่องาน] เคส #' + (c.no || '-') + ' — ' + (c.caseType || '') + '/' + (c.subType || '') + ' (' + (c.location || '-') + ')';
  const lines = [
    'เรียน ทีมงานที่เกี่ยวข้อง,',
    '',
    'ขอส่งต่อข้อมูลเคสงาน IT Support PTTLNG จากบันทึกงานรายวัน ดังนี้ครับ:',
    '',
    '• เลขที่เคส: #' + (c.no || '-') + ' (วันที่ ' + (c.dateDisplay || '-') + ')',
    '• สถานะปัจจุบัน: ' + (c.status || '-'),
    '• ผู้แจ้ง: ' + (c.name || '-') + (c.empId ? ' (รหัสพนักงาน: ' + c.empId + ')' : ''),
    '• รหัสเครื่อง: ' + (c.device || '-'),
    '• สถานที่: ' + (c.location || '-'),
    '• หมวด / ประเภท: ' + (c.caseType || '-') + ' / ' + (c.subType || '-'),
    '• รายละเอียดปัญหา: ' + (c.detail || '-'),
    '• วิธีแก้ไข / ผลตรวจสอบเบื้องต้น: ' + (c.solution || '-'),
    '',
    'หมายเหตุเพิ่มเติม:',
    '- ',
    '',
    'ขอบคุณครับ',
    'ทีม IT Support Onsite PTTLNG'
  ];
  showEmailForwardWithDraft_({ ticketId: '', subject: subject, body: lines.join('\n') });
}

function openInMailClient() {
  const to = document.getElementById('emFwdTo').value.trim();
  const cc = document.getElementById('emFwdCc').value.trim();
  const subj = document.getElementById('emFwdSubj').value.trim();
  const body = document.getElementById('emFwdBody').value;
  const params = [];
  if (cc) params.push('cc=' + encodeURIComponent(cc));
  if (subj) params.push('subject=' + encodeURIComponent(subj));
  if (body) params.push('body=' + encodeURIComponent(body));
  const mailtoUrl = 'mailto:' + encodeURIComponent(to).replace(/%2C/gi, ',') + (params.length ? '?' + params.join('&') : '');
  window.location.href = mailtoUrl;
  showToast('📨 กำลังเปิดแอปอีเมลพร้อมข้อมูลครบแล้วครับ', 'success');
}

function sendForwardEmailDirect() {
  const to = document.getElementById('emFwdTo').value.trim();
  const cc = document.getElementById('emFwdCc').value.trim();
  const subj = document.getElementById('emFwdSubj').value.trim();
  const body = document.getElementById('emFwdBody').value.trim();
  const updateEta = document.getElementById('emFwdUpdateEta').checked;
  const out = document.getElementById('emFwdOut');
  const btn = document.getElementById('btnEmFwdSend');

  if (!to) {
    out.className = 'wh-test-out show err';
    out.textContent = '❌ กรุณาระบุอีเมลผู้รับ (To) ก่อนส่งครับ';
    return;
  }
  btn.disabled = true;
  btn.textContent = 'กำลังส่งอีเมล...';
  out.className = 'wh-test-out';

  apiCall('sendTicketEmail', {
    to: to,
    cc: cc,
    subject: subj,
    body: body,
    ticketId: ACTIVE_EMAIL_TICKET_ID,
    updateEta: updateEta
  }, ACTIVE_PIN)
    .then(function (res) {
      btn.disabled = false;
      btn.textContent = '🚀 ส่งทันทีผ่านระบบ';
      if (res && res.appData) applyLoadedData(res.appData, false);
      out.className = 'wh-test-out show ok';
      out.textContent = '✅ ' + (res.message || 'ส่งอีเมลเรียบร้อย') + (res.quotaRemaining !== undefined ? ' (โควต้าคงเหลือ ' + res.quotaRemaining + '/วัน)' : '');
      showToast('✓ ส่งอีเมลต่องานเรียบร้อย', 'success');
    })
    .catch(function (err) {
      btn.disabled = false;
      btn.textContent = '🚀 ส่งทันทีผ่านระบบ';
      out.className = 'wh-test-out show err';
      out.textContent = '❌ ' + (err.message || String(err));
    });
}

function copyForwardEmailText() {
  const subj = document.getElementById('emFwdSubj').value.trim();
  const body = document.getElementById('emFwdBody').value;
  const full = 'หัวข้อ: ' + subj + '\n\n' + body;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(full)
      .then(function () { showToast('📋 คัดลอกหัวข้อและเนื้อหาอีเมลแล้ว', 'success'); })
      .catch(function () { fallbackCopyText_(full); });
  } else {
    fallbackCopyText_(full);
  }
}

function fallbackCopyText_(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); showToast('📋 คัดลอกหัวข้อและเนื้อหาอีเมลแล้ว', 'success'); }
  catch (e) { showToast('คัดลอกไม่สำเร็จ กรุณาเลือกข้อความด้านบนแทน', 'error'); }
  document.body.removeChild(ta);
}