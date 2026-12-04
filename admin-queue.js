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

/* ==================== OpenBot Webhook Settings & Test UI ==================== */

let LAST_WEBHOOK_CFG = null;

function ensureWebhookUi_() {
  const topRight = document.querySelector('#onsiteBar .onsite-top > div:last-child');
  if (topRight && !document.getElementById('btnWebhookCfg')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnWebhookCfg';
    btn.className = 'wh-pill pending';
    btn.onclick = openWebhookModal;
    btn.innerHTML = '<span class="wh-dot"></span><span>OpenBot</span>';
    topRight.appendChild(btn);
  }
  if (!document.getElementById('webhookModal')) {
    const ov = document.createElement('div');
    ov.id = 'webhookModal';
    ov.className = 'wh-overlay';
    ov.onclick = function (e) { if (e.target === ov) closeWebhookModal(); };
    ov.innerHTML =
      '<div class="wh-sheet">' +
        '<div class="wh-head">' +
          '<div><h3>🤖 เชื่อมต่อ OpenBot Webhook</h3><p>แจ้งเตือนคิวซ่อมใหม่เข้า OpenBot อัตโนมัติแบบเข้ารหัส</p></div>' +
          '<button type="button" class="wh-close" onclick="closeWebhookModal()">✕</button>' +
        '</div>' +
        '<div class="wh-body">' +
          '<div id="whStatusBox" class="wh-status-box warn"><span>กำลังตรวจสอบสถานะ...</span></div>' +
          '<label class="wh-toggle-row">' +
            '<span>เปิดแจ้งเตือนอัตโนมัติทุกคิวซ่อมใหม่</span>' +
            '<input type="checkbox" id="whEnabled" checked>' +
          '</label>' +
          '<div class="wh-field">' +
            '<label for="whUrl">Webhook URL (จาก OpenBot Routines)</label>' +
            '<input type="url" id="whUrl" placeholder="https://signal.openbot.run/v1/webhooks/...">' +
          '</div>' +
          '<div class="wh-field">' +
            '<label for="whSecret">Signing Secret <span id="whSecretBadge" style="font-weight:600;color:#059669;"></span></label>' +
            '<input type="password" id="whSecret" autocomplete="off" placeholder="วาง Signing Secret (เก็บลับบนเซิร์ฟเวอร์ Google เท่านั้น)">' +
          '</div>' +
          '<div id="whTestOut" class="wh-test-out"></div>' +
          '<div class="wh-btns">' +
            '<button type="button" id="btnWhSave" class="wh-btn-save" onclick="saveWebhookSettings()">💾 บันทึกการตั้งค่า</button>' +
            '<button type="button" id="btnWhTest" class="wh-btn-test" onclick="runWebhookTest()">🚀 ทดสอบส่งเข้า OpenBot</button>' +
          '</div>' +
          '<div class="wh-guide">' +
            '<strong>วิธีเปิดใช้งานครั้งเดียว:</strong> กดปุ่ม <b>สร้าง Secret</b> ในการ์ด Routine ของ OpenBot (หรือเมนู Routines Settings) → คัดลอก Secret มาวางด้านบน → กด <b>บันทึก</b> แล้วกด <b>ทดสอบส่ง</b> ได้เลย (รหัสลับไม่ถูกเก็บในหน้าเว็บ)' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
  }
}

function renderWebhookStatusPill(wh) {
  ensureWebhookUi_();
  LAST_WEBHOOK_CFG = wh || LAST_WEBHOOK_CFG || { enabled: true, url: '', hasSecret: false, lastStatus: '', lastSentAt: '' };
  const btn = document.getElementById('btnWebhookCfg');
  if (!btn) return;
  const ready = !!(LAST_WEBHOOK_CFG.enabled && LAST_WEBHOOK_CFG.hasSecret);
  btn.className = 'wh-pill ' + (ready ? 'ready' : 'pending');
  btn.innerHTML = '<span class="wh-dot"></span><span>' + (ready ? 'OpenBot พร้อม' : 'ตั้งค่า OpenBot') + '</span>';
}

function populateWebhookModal_(wh) {
  if (!wh) return;
  LAST_WEBHOOK_CFG = wh;
  renderWebhookStatusPill(wh);
  const stBox = document.getElementById('whStatusBox');
  const ready = !!(wh.enabled && wh.hasSecret);
  stBox.className = 'wh-status-box ' + (ready ? 'ok' : 'warn');
  stBox.innerHTML =
    '<span><strong>' + (ready ? '● พร้อมแจ้งเตือนอัตโนมัติ' : (wh.hasSecret ? '⏸ ปิดการแจ้งเตือนชั่วคราว' : '⚠ รอใส่ Signing Secret')) + '</strong></span>' +
    (wh.lastStatus ? '<span style="font-size:11.5px;">ล่าสุด: ' + escapeHtml(wh.lastStatus) + (wh.lastSentAt ? ' (' + escapeHtml(wh.lastSentAt) + ')' : '') + '</span>' : '');
  document.getElementById('whEnabled').checked = wh.enabled !== false;
  document.getElementById('whUrl').value = wh.url || wh.defaultUrl || '';
  document.getElementById('whSecret').value = '';
  document.getElementById('whSecretBadge').textContent = wh.hasSecret ? '· ✓ บันทึกแล้ว (เว้นว่างหากไม่เปลี่ยน)' : '· ยังไม่ได้ใส่';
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

function saveWebhookSettings() {
  const btn = document.getElementById('btnWhSave');
  const payload = {
    enabled: document.getElementById('whEnabled').checked,
    url: document.getElementById('whUrl').value.trim(),
    secret: document.getElementById('whSecret').value.trim()
  };
  btn.disabled = true;
  btn.textContent = 'กำลังบันทึก...';
  apiCall('saveWebhookConfig', payload, ACTIVE_PIN)
    .then(function (res) {
      btn.disabled = false;
      btn.textContent = '💾 บันทึกการตั้งค่า';
      if (res && res.webhook) populateWebhookModal_(res.webhook);
      showToast('✓ บันทึกการตั้งค่า OpenBot Webhook แล้ว', 'success');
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
  const secretDraft = document.getElementById('whSecret').value.trim();
  btn.disabled = true;
  btn.textContent = 'กำลังส่งทดสอบ...';
  out.className = 'wh-test-out';

  const doTest = function () {
    return apiCall('testOpenBotWebhook', {}, ACTIVE_PIN);
  };
  const chain = secretDraft
    ? apiCall('saveWebhookConfig', {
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