/* PTTLNG IT Support: คู่มือแก้ปัญหาเบื้องต้นแบบมีภาพประกอบทีละขั้น
 * ภาพทั้งหมดเป็นภาพจำลองหน้าจอ (SVG) วาดในไฟล์นี้ ไม่ต้องโหลดรูปจากภายนอก
 * ถ้าต้องการใช้ภาพหน้าจอจริงแทน ให้ใส่ img: 'URL รูป' ในขั้นตอนนั้น ระบบจะแสดงรูปจริงแทนภาพจำลอง
 */
(function () {
  'use strict';

  /* ---------- ชุดวาดภาพจำลอง ---------- */
  function e(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function T(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 10) + '" fill="' + (o.c || '#0F172A') +
      '" font-weight="' + (o.w || 400) + '" text-anchor="' + (o.a || 'start') + '">' + e(s) + '</text>';
  }
  function R(x, y, w, h, o) {
    o = o || {};
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.r == null ? 6 : o.r) +
      '" fill="' + (o.f || '#fff') + '"' + (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.sw || 1) + '"' : '') + '/>';
  }
  function C(x, y, r, f, st) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (st ? ' stroke="' + st + '" stroke-width="1.3"' : '') + '/>';
  }
  function L(x1, y1, x2, y2, c, w) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || '#E2E8F0') + '" stroke-width="' + (w || 1) + '" stroke-linecap="round"/>';
  }
  // กรอบแดงไฮไลต์ + เลขลำดับ
  function HL(x, y, w, h, n) {
    let s = '<rect x="' + (x - 3) + '" y="' + (y - 3) + '" width="' + (w + 6) + '" height="' + (h + 6) +
      '" rx="7" fill="none" stroke="#E11D48" stroke-width="2.6"/>';
    if (n) {
      const cx = x - 3, cy = y - 3;
      s += C(cx, cy, 8, '#E11D48') + T(cx, cy + 3.6, n, { s: 10, c: '#fff', w: 700, a: 'middle' });
    }
    return s;
  }
  function WIFI(x, y, c) {
    c = c || '#0F172A';
    return '<g fill="none" stroke="' + c + '" stroke-width="1.6" stroke-linecap="round">' +
      '<path d="M' + (x - 7) + ' ' + (y - 5) + 'q7 -6 14 0"/><path d="M' + (x - 4.5) + ' ' + (y - 2.2) + 'q4.5 -3.6 9 0"/></g>' +
      C(x, y + 0.8, 1.5, c);
  }
  function CLOUD(x, y, c) {
    return '<path d="M' + (x - 7) + ' ' + (y + 4) + 'h13a4 4 0 0 0 0 -8a5.5 5.5 0 0 0 -10.5 -1a4.5 4.5 0 0 0 -2.5 9z" fill="' + (c || '#0EA5E9') + '"/>';
  }
  function PWR(x, y, c) {
    return '<g fill="none" stroke="' + (c || '#334155') + '" stroke-width="1.5" stroke-linecap="round">' +
      '<path d="M' + (x - 3.4) + ' ' + (y - 3.2) + 'a4.8 4.8 0 1 0 6.8 0"/><path d="M' + x + ' ' + (y - 5.6) + 'v4.6"/></g>';
  }
  function TOG(x, y, on, onColor) {
    return R(x, y, 26, 14, { r: 7, f: on ? (onColor || '#0B5D8C') : '#fff', s: on ? null : '#94A3B8' }) +
      C(on ? x + 19 : x + 7, y + 7, 4.5, on ? '#fff' : '#94A3B8');
  }
  function SVG(inner) {
    return '<svg viewBox="0 0 360 210" xmlns="http://www.w3.org/2000/svg" role="img" ' +
      'font-family="IBM Plex Sans Thai, Sarabun, Segoe UI, sans-serif">' + inner + '</svg>';
  }
  function PLAIN(c) { return R(0, 0, 360, 210, { f: c || '#F1F5F9', r: 0 }); }

  // เดสก์ท็อป Windows + ทาสก์บาร์ (ไอคอนมุมขวา: OneDrive 282, Wi-Fi 300)
  function DESK(inner) {
    return R(0, 0, 360, 210, { f: '#DBEAFE', r: 0 }) +
      '<path d="M0 150 Q120 110 360 160 V210 H0z" fill="#BFDBFE"/>' +
      R(0, 188, 360, 22, { f: '#F8FAFC', r: 0 }) + L(0, 188, 360, 188, '#CBD5E1') +
      R(170, 193, 5, 5, { f: '#0B5D8C', r: 1 }) + R(176, 193, 5, 5, { f: '#0B5D8C', r: 1 }) +
      R(170, 199, 5, 5, { f: '#0B5D8C', r: 1 }) + R(176, 199, 5, 5, { f: '#0B5D8C', r: 1 }) +
      CLOUD(282, 199, '#64748B') + WIFI(300, 201, '#334155') +
      R(311, 195, 11, 7, { f: 'none', s: '#334155', r: 1.5 }) + T(343, 202, '10:30', { s: 8, a: 'middle', c: '#334155' }) +
      inner;
  }
  function WINF(x, y, w, h, title, barColor, titleColor) {
    return R(x, y, w, h, { f: '#fff', s: '#94A3B8', r: 8 }) +
      '<path d="M' + x + ' ' + (y + 8) + 'a8 8 0 0 1 8 -8h' + (w - 16) + 'a8 8 0 0 1 8 8v14h-' + w + 'z" fill="' + (barColor || '#F1F5F9') + '"/>' +
      L(x, y + 22, x + w, y + 22, '#E2E8F0') +
      T(x + 10, y + 15, title, { s: 9, c: titleColor || '#334155', w: 700 }) +
      T(x + w - 10, y + 15, '—   ▢   ✕', { s: 8, c: titleColor || '#64748B', a: 'end' });
  }
  // โทรศัพท์ (พื้นที่จอ x 117-243)
  function PHONE(inner, dark) {
    return PLAIN('#E2E8F0') + R(112, 5, 136, 200, { f: '#0F172A', r: 20 }) +
      R(117, 10, 126, 190, { f: dark ? '#1E293B' : '#fff', r: 16 }) +
      T(130, 23, '9:41', { s: 8, w: 700, c: dark ? '#fff' : '#0F172A' }) + R(160, 14, 40, 9, { f: '#0F172A', r: 5 }) +
      inner;
  }
  function BROWSER(tab, url, inner) {
    return PLAIN('#E2E8F0') + R(10, 10, 340, 190, { f: '#fff', s: '#94A3B8', r: 8 }) +
      '<path d="M10 18a8 8 0 0 1 8 -8h324a8 8 0 0 1 8 8v14h-340z" fill="#E2E8F0"/>' +
      R(18, 14, 110, 18, { f: '#fff', r: 5 }) + T(26, 26, tab, { s: 8, c: '#334155' }) +
      T(18, 50, '←  →', { s: 9, c: '#64748B' }) + T(57, 50, '⟳', { s: 11, c: '#334155', a: 'middle' }) +
      R(70, 38, 250, 18, { f: '#F1F5F9', r: 9 }) + T(82, 50, '🔒 ' + url, { s: 8.5, c: '#334155' }) +
      L(10, 62, 350, 62, '#E2E8F0') + inner;
  }

  /* ---------- ฉากภาพแต่ละขั้น ---------- */
  function sWinWifiList(ssid) {
    ssid = (typeof ssid === 'string') ? ssid : 'PTTLNG-WLAN';
    return SVG(DESK(
      R(168, 22, 184, 160, { f: '#fff', s: '#CBD5E1', r: 10 }) +
      T(180, 40, 'Wi-Fi', { s: 11, w: 700 }) + TOG(316, 30, true) +
      R(176, 50, 168, 36, { f: '#EFF8FF', r: 6 }) + WIFI(190, 68) +
      T(204, 65, ssid, { s: 10, w: 700 }) + T(204, 78, 'Connected, secured', { s: 8, c: '#047857' }) +
      WIFI(190, 104, '#64748B') + T(204, 107, 'Guest-WiFi', { s: 10, c: '#334155' }) + T(330, 107, '✕', { s: 11, c: '#E11D48', w: 700, a: 'middle' }) +
      WIFI(190, 132, '#64748B') + T(204, 135, 'iPhone Hotspot', { s: 10, c: '#334155' }) + T(330, 135, '✕', { s: 11, c: '#E11D48', w: 700, a: 'middle' }) +
      T(180, 170, 'More Wi-Fi settings', { s: 8, c: '#0B5D8C' }) +
      HL(292, 192, 16, 14, '1') + HL(176, 50, 168, 36, '2')
    ));
  }
  function sPrinter() {
    return SVG(PLAIN() +
      R(100, 40, 160, 22, { f: '#CBD5E1', r: 4 }) +
      R(70, 56, 220, 110, { f: '#E2E8F0', s: '#94A3B8', r: 12 }) +
      R(92, 72, 120, 58, { f: '#0F172A', r: 6 }) +
      T(100, 90, '⚠ กระดาษหมด', { s: 10, c: '#FCD34D', w: 700 }) +
      T(100, 104, 'Paper Empty: Tray 1', { s: 8, c: '#E2E8F0' }) +
      T(100, 120, 'งานรอพิมพ์: 3 งาน', { s: 8, c: '#7DD3FC' }) +
      C(236, 88, 7, '#94A3B8') + C(258, 88, 7, '#94A3B8') +
      R(228, 106, 40, 14, { f: '#10B981', r: 4 }) + T(248, 116, 'OK', { s: 8, c: '#fff', a: 'middle', w: 700 }) +
      R(96, 144, 168, 16, { f: '#F8FAFC', s: '#94A3B8', r: 3 }) + T(180, 155, 'ถาดกระดาษ', { s: 8, c: '#64748B', a: 'middle' }) +
      HL(92, 72, 120, 58, '1') + HL(96, 144, 168, 16, '2') +
      T(180, 192, 'ภาพจำลองแผงเครื่องพิมพ์ (แต่ละรุ่นต่างกันเล็กน้อย)', { s: 8, c: '#64748B', a: 'middle' })
    );
  }
  function sRestart() {
    let grid = '';
    const cols = ['#0EA5E9', '#10B981', '#F59E0B', '#6366F1', '#EF4444', '#0891B2'];
    for (let i = 0; i < 6; i++) {
      grid += R(96 + (i % 3) * 34, 70 + Math.floor(i / 3) * 34, 24, 24, { f: cols[i], r: 5 });
    }
    return SVG(DESK(
      R(80, 20, 200, 162, { f: '#fff', s: '#CBD5E1', r: 10 }) +
      R(92, 30, 176, 16, { f: '#F1F5F9', r: 8 }) + T(102, 41, '🔍 Search', { s: 8, c: '#64748B' }) +
      T(92, 62, 'Pinned', { s: 9, w: 700 }) + grid +
      L(80, 150, 280, 150) + C(100, 166, 7, '#94A3B8') + T(112, 169, 'ผู้ใช้', { s: 8 }) + PWR(262, 167) +
      R(196, 92, 80, 54, { f: '#fff', s: '#94A3B8', r: 6 }) +
      T(208, 107, 'Sleep', { s: 8.5 }) + T(208, 122, 'Shut down', { s: 8.5 }) +
      R(199, 128, 74, 15, { f: '#EFF8FF', r: 4 }) + T(208, 139, 'Restart', { s: 8.5, w: 700, c: '#0B5D8C' }) +
      HL(168, 191, 15, 15, '1') + HL(255, 160, 14, 14, '2') + HL(199, 128, 74, 15, '3')
    ));
  }
  function sQuickSettings(mode) {
    const tiles = [
      { l: 'Wi-Fi', on: true, ic: 'wifi' }, { l: 'Bluetooth', on: true, ic: 'ᛒ' }, { l: 'Airplane mode', on: false, ic: '✈' },
      { l: 'VPN', on: false, ic: '🛡' }, { l: 'Battery saver', on: false, ic: '🔋' }, { l: 'Accessibility', on: false, ic: '♿' }
    ];
    let s = R(150, 40, 200, 142, { f: '#fff', s: '#CBD5E1', r: 10 });
    tiles.forEach(function (t, i) {
      const x = 160 + (i % 3) * 62, y = 52 + Math.floor(i / 3) * 50;
      s += R(x, y, 56, 40, { f: t.on ? '#0B5D8C' : '#F1F5F9', s: t.on ? null : '#CBD5E1', r: 6 });
      s += t.ic === 'wifi' ? WIFI(x + 12, y + 15, '#fff') : T(x + 7, y + 19, t.ic, { s: 11, c: t.on ? '#fff' : '#334155' });
      s += T(x + 5, y + 34, t.l, { s: 7, c: t.on ? '#fff' : '#334155' });
    });
    s += L(162, 160, 336, 160, '#CBD5E1', 3) + L(162, 160, 270, 160, '#0B5D8C', 3) + C(270, 160, 5, '#0B5D8C');
    s += T(162, 176, '🔋 85%', { s: 8, c: '#334155' });
    if (mode === 'wifi') s += HL(292, 192, 16, 14, '1') + HL(160, 52, 56, 40, '2');
    else s += HL(284, 52, 56, 40, '1') + HL(160, 102, 56, 40, '2');
    return SVG(DESK(s));
  }
  function sWinForget(ssid) {
    ssid = (typeof ssid === 'string') ? ssid : 'PTTLNG-WLAN';
    function row(y, name, hl) {
      return R(24, y, 312, 30, { f: hl ? '#EFF8FF' : '#F8FAFC', s: '#E2E8F0', r: 6 }) + WIFI(40, y + 17, hl ? '#0F172A' : '#64748B') +
        T(54, y + 19, name, { s: 10, w: hl ? 700 : 400, c: hl ? '#0F172A' : '#334155' }) +
        R(272, y + 6, 54, 18, { f: '#fff', s: '#94A3B8', r: 4 }) + T(299, y + 18, 'Forget', { s: 8.5, a: 'middle', w: 600 });
    }
    return SVG(PLAIN('#E2E8F0') + WINF(12, 10, 336, 190, 'Settings') +
      T(24, 50, 'Network & internet  ›  Wi-Fi  ›  Manage known networks', { s: 9.5, w: 700 }) +
      row(62, ssid, true) + row(98, 'Guest-WiFi') + row(134, 'Home-WiFi') +
      HL(272, 68, 54, 18, '1') +
      T(24, 188, 'จากนั้นเลือก ' + ssid + ' ในรายการ Wi-Fi แล้วกด Connect ใหม่', { s: 8.5, c: '#0B5D8C', w: 600 })
    );
  }
  function sLan() {
    return SVG(PLAIN() +
      T(30, 40, 'ด้านหลังเครื่อง PC / ข้างโน้ตบุ๊ก', { s: 10, w: 700 }) +
      R(40, 56, 230, 84, { f: '#334155', r: 10 }) +
      R(150, 86, 46, 36, { f: '#0F172A', s: '#64748B', r: 3 }) +
      C(158, 78, 3.5, '#22C55E') + C(188, 78, 3.5, '#F59E0B') +
      R(194, 92, 42, 24, { f: '#E2E8F0', s: '#94A3B8', r: 3 }) +
      L(236, 104, 350, 104, '#0EA5E9', 8) +
      R(64, 90, 24, 10, { f: '#0F172A', r: 1 }) + R(100, 90, 24, 10, { f: '#0F172A', r: 1 }) +
      HL(146, 72, 54, 52, '1') +
      T(30, 166, '✓ มีไฟติดหรือกระพริบที่พอร์ต = สายมีสัญญาณ', { s: 9, c: '#047857', w: 600 }) +
      T(30, 184, '✕ ไฟไม่ติดเลย = ถอดสายแล้วเสียบใหม่ให้แน่นจนมีเสียงคลิก', { s: 9, c: '#B91C1C', w: 600 })
    );
  }
  function sIosWifi() {
    return SVG(PHONE(
      T(124, 40, '‹ Settings', { s: 8, c: '#0B5D8C' }) + T(124, 58, 'Wi-Fi', { s: 14, w: 700 }) +
      R(121, 66, 118, 20, { f: '#F1F5F9', r: 6 }) + T(127, 79, 'Wi-Fi', { s: 9 }) + TOG(208, 69, true, '#22C55E') +
      R(121, 92, 118, 22, { f: '#F1F5F9', r: 6 }) + T(126, 106, '✓ PTTLNG-WLAN', { s: 8.5, w: 700 }) +
      C(228, 103, 5.5, 'none', '#0B5D8C') + T(228, 106, 'i', { s: 8, c: '#0B5D8C', w: 700, a: 'middle' }) +
      T(124, 132, 'MY NETWORKS', { s: 7, c: '#64748B' }) +
      R(121, 138, 118, 20, { f: '#F1F5F9', r: 6 }) + T(127, 151, 'Guest-WiFi', { s: 8.5, c: '#334155' }) +
      HL(221, 96, 14, 14, '1')
    ));
  }
  function sIosForget() {
    return SVG(PHONE(
      T(124, 40, '‹ Wi-Fi', { s: 8, c: '#0B5D8C' }) + T(124, 58, 'PTTLNG-WLAN', { s: 11, w: 700 }) +
      R(121, 66, 118, 20, { f: '#F1F5F9', r: 6 }) + T(127, 79, 'Forget This Network', { s: 8.5, c: '#0B5D8C' }) +
      R(121, 92, 118, 20, { f: '#F1F5F9', r: 6 }) + T(127, 105, 'Auto-Join', { s: 8.5 }) + TOG(208, 95, true, '#22C55E') +
      R(128, 126, 104, 54, { f: '#F8FAFC', s: '#CBD5E1', r: 8 }) +
      T(180, 142, 'Forget Wi-Fi Network?', { s: 7.5, a: 'middle', w: 700 }) + L(128, 154, 232, 154, '#CBD5E1') +
      T(180, 170, 'Forget', { s: 9, c: '#DC2626', a: 'middle', w: 700 }) +
      HL(121, 66, 118, 20, '1') + HL(150, 159, 60, 15, '2')
    ));
  }
  function sIosAir() {
    return SVG(PHONE(
      R(124, 34, 60, 60, { f: '#334155', r: 12 }) +
      C(140, 50, 9, '#64748B') + T(140, 54, '✈', { s: 10, c: '#fff', a: 'middle' }) +
      C(168, 50, 9, '#22C55E') + T(168, 54, '📶', { s: 8, c: '#fff', a: 'middle' }) +
      C(140, 78, 9, '#0EA5E9') + WIFI(140, 80, '#fff') +
      C(168, 78, 9, '#0EA5E9') + T(168, 82, 'ᛒ', { s: 10, c: '#fff', a: 'middle' }) +
      R(190, 34, 46, 60, { f: '#334155', r: 12 }) + T(213, 68, '♫', { s: 14, c: '#94A3B8', a: 'middle' }) +
      T(136, 112, 'Settings › VPN', { s: 8, c: '#CBD5E1' }) +
      R(124, 122, 112, 22, { f: '#F1F5F9', r: 6 }) + T(130, 136, 'VPN', { s: 9, w: 700 }) +
      T(232, 136, 'Not Connected', { s: 7.5, c: '#64748B', a: 'end' }) +
      HL(131, 41, 18, 18, '1') + HL(124, 122, 112, 22, '2'), true
    ));
  }
  function sAndList() {
    return SVG(PHONE(
      T(124, 42, '←  Internet', { s: 10, w: 700 }) +
      R(121, 52, 118, 20, { f: '#F1F5F9', r: 8 }) + T(127, 65, 'Wi-Fi', { s: 9 }) + TOG(208, 55, true) +
      R(121, 78, 118, 28, { f: '#EFF8FF', r: 8 }) + WIFI(133, 93) +
      T(144, 90, 'PTTLNG-WLAN', { s: 8.5, w: 700 }) + T(144, 101, 'Connected', { s: 7, c: '#047857' }) +
      T(229, 97, '⚙', { s: 12, a: 'middle', c: '#0B5D8C' }) +
      WIFI(133, 122, '#64748B') + T(144, 125, 'Guest-WiFi', { s: 8.5, c: '#334155' }) +
      WIFI(133, 146, '#64748B') + T(144, 149, 'Home-WiFi', { s: 8.5, c: '#334155' }) +
      HL(221, 85, 16, 16, '1')
    ));
  }
  function sAndForget() {
    return SVG(PHONE(
      T(124, 42, '←  Network details', { s: 9, w: 700 }) +
      '<g transform="translate(180 72) scale(2.2) translate(-180 -72)">' + WIFI(180, 72, '#0B5D8C') + '</g>' +
      T(180, 100, 'PTTLNG-WLAN', { s: 10, w: 700, a: 'middle' }) +
      C(140, 124, 9, '#E0F2FE') + R(137, 121, 6, 7, { f: '#0B5D8C', r: 1 }) + L(135.5, 120, 144.5, 120, '#0B5D8C', 1.4) +
      T(140, 146, 'Forget', { s: 7.5, a: 'middle', w: 700 }) +
      C(180, 124, 9, '#E0F2FE') + T(180, 128, '⏻', { s: 9, a: 'middle', c: '#0B5D8C' }) + T(180, 146, 'Disconnect', { s: 7, a: 'middle' }) +
      C(220, 124, 9, '#E0F2FE') + T(220, 128, '⌗', { s: 9, a: 'middle', c: '#0B5D8C' }) + T(220, 146, 'Share', { s: 7, a: 'middle' }) +
      T(180, 172, 'แล้วกลับไปเลือก PTTLNG-WLAN ใหม่', { s: 7.5, a: 'middle', c: '#0B5D8C' }) +
      HL(126, 111, 28, 40, '1')
    ));
  }
  function sAndAir() {
    const tiles = [['Internet', true], ['Bluetooth', true], ['Airplane mode', false], ['VPN', false], ['Flashlight', false], ['Hotspot', false]];
    let s = '';
    tiles.forEach(function (t, i) {
      const x = 124 + (i % 2) * 60, y = 40 + Math.floor(i / 2) * 32;
      s += R(x, y, 52, 26, { f: t[1] ? '#0B5D8C' : '#334155', r: 13 }) + T(x + 26, y + 16, t[0], { s: 7, c: '#fff', a: 'middle' });
    });
    return SVG(PHONE(s + T(180, 150, 'ปัดจากขอบจอบนลงมา 2 ครั้ง', { s: 7.5, c: '#CBD5E1', a: 'middle' }) +
      HL(124, 72, 52, 26, '1') + HL(184, 72, 52, 26, '2'), true));
  }
  function OD(inner) {
    return SVG(DESK(
      R(166, 26, 186, 156, { f: '#fff', s: '#CBD5E1', r: 10 }) +
      CLOUD(182, 42, '#0EA5E9') + T(194, 46, 'OneDrive', { s: 10, w: 700 }) +
      T(334, 47, '⚙', { s: 11, a: 'middle', c: '#334155' }) + L(166, 56, 352, 56) + inner
    ));
  }
  function sOdSignin() {
    return OD(
      R(174, 64, 170, 48, { f: '#FFFBEB', s: '#FCD34D', r: 6 }) +
      T(182, 80, '⚠ ต้องลงชื่อเข้าใช้ (Sign in)', { s: 8.5, c: '#B45309', w: 700 }) +
      R(182, 89, 56, 16, { f: '#0B5D8C', r: 4 }) + T(210, 100, 'Sign in', { s: 8, c: '#fff', a: 'middle', w: 700 }) +
      R(176, 124, 12, 14, { f: '#10B981', r: 2 }) + T(194, 134, 'รายงานประจำเดือน.xlsx', { s: 8 }) +
      R(176, 148, 12, 14, { f: '#2563EB', r: 2 }) + T(194, 158, 'บันทึกการประชุม.docx', { s: 8 }) +
      HL(274, 192, 16, 14, '1') + HL(182, 89, 56, 16, '2')
    );
  }
  function sOdPath() {
    return OD(
      R(174, 64, 170, 40, { f: '#FEF2F2', s: '#FCA5A5', r: 6 }) +
      T(182, 79, '✕ ซิงก์ไม่ได้: Path too long', { s: 8.5, c: '#B91C1C', w: 700 }) +
      T(182, 94, '...\\โครงการปี2569\\เอกสารประกอบการประชุม\\...', { s: 6.8, c: '#334155' }) +
      T(176, 122, 'แก้: ย่อชื่อโฟลเดอร์/ไฟล์ให้สั้นลง', { s: 8.5, w: 700, c: '#047857' }) +
      R(174, 130, 170, 34, { f: '#ECFDF5', s: '#6EE7B7', r: 6 }) +
      T(182, 144, '✓ ...\\2569\\ประชุม\\รายงาน_Q4.xlsx', { s: 7.5, c: '#047857', w: 600 }) +
      T(182, 157, 'Up to date', { s: 7, c: '#047857' }) +
      HL(174, 64, 170, 40, '1')
    );
  }
  function sOdQuit() {
    return OD(
      R(240, 60, 106, 66, { f: '#fff', s: '#94A3B8', r: 6 }) +
      T(250, 76, 'Settings', { s: 8.5 }) + T(250, 94, 'Pause syncing  ›', { s: 8.5 }) +
      R(244, 102, 98, 18, { f: '#EFF8FF', r: 4 }) + T(250, 114, 'Quit OneDrive', { s: 8.5, w: 700, c: '#0B5D8C' }) +
      T(176, 150, 'จากนั้นเปิด OneDrive ใหม่', { s: 8.5, c: '#0B5D8C', w: 600 }) +
      T(176, 164, 'จาก Start Menu', { s: 8.5, c: '#0B5D8C', w: 600 }) +
      HL(274, 192, 16, 14, '1') + HL(326, 37, 16, 16, '2') + HL(244, 102, 98, 18, '3')
    );
  }
  function essPage(extra) {
    return R(30, 74, 110, 16, { f: '#fff', r: 0 }) + T(30, 86, 'ข้อมูลเงินเดือน', { s: 11, w: 700 }) +
      R(30, 98, 90, 22, { f: '#0B5D8C', r: 6 }) + T(75, 113, 'ดูสลิปเงินเดือน', { s: 8.5, c: '#fff', a: 'middle', w: 600 }) +
      L(30, 134, 150, 134, '#E2E8F0', 6) + L(30, 148, 130, 148, '#E2E8F0', 6) + (extra || '');
  }
  function popIcon() {
    return R(300, 41, 13, 11, { f: 'none', s: '#334155', r: 2 }) + L(298, 55, 315, 39, '#DC2626', 1.6);
  }
  function sEssIcon() {
    return SVG(BROWSER('D-ESS', 'เว็บ D-ESS', popIcon() + essPage(
      T(30, 172, 'กดปุ่มแล้วไม่มีหน้าต่างเด้งขึ้นมา = Pop-up ถูกบล็อก', { s: 8.5, c: '#B91C1C', w: 600 })
    ) + HL(297, 39, 20, 16, '1')));
  }
  function sEssAllow() {
    return SVG(BROWSER('D-ESS', 'เว็บ D-ESS', popIcon() + essPage() +
      R(176, 64, 170, 96, { f: '#fff', s: '#94A3B8', r: 8 }) +
      T(186, 80, 'Pop-ups blocked:', { s: 9, w: 700 }) +
      C(191, 97, 4, '#0B5D8C') + T(199, 99, 'Always allow pop-ups and', { s: 7.5 }) + T(199, 109, 'redirects from this site', { s: 7.5 }) +
      C(191, 125, 4, '#fff', '#64748B') + T(199, 128, 'Continue blocking', { s: 7.5, c: '#475569' }) +
      R(290, 138, 48, 16, { f: '#0B5D8C', r: 4 }) + T(314, 149, 'Done', { s: 8, c: '#fff', a: 'middle', w: 700 }) +
      HL(184, 89, 154, 24, '1') + HL(290, 138, 48, 16, '2')
    ));
  }
  function sEssReload() {
    return SVG(BROWSER('D-ESS', 'เว็บ D-ESS', essPage() +
      R(170, 72, 168, 112, { f: '#fff', s: '#0B5D8C', sw: 1.5, r: 6 }) +
      R(170, 72, 168, 16, { f: '#0B5D8C', r: 0 }) + T(178, 84, 'สลิปเงินเดือน (หน้าต่างใหม่)', { s: 7.5, c: '#fff', w: 600 }) +
      L(182, 102, 320, 102, '#E2E8F0', 6) + L(182, 118, 300, 118, '#E2E8F0', 6) + L(182, 134, 310, 134, '#E2E8F0', 6) +
      L(182, 150, 270, 150, '#E2E8F0', 6) +
      HL(50, 41, 14, 14, '1') + HL(30, 98, 90, 22, '2')
    ));
  }
  function OUTLOOK(inner) {
    const folders = ['Inbox', 'Sent Items', 'Deleted Items', 'Archive'];
    let f = '';
    folders.forEach(function (n, i) { f += T(18, 96 + i * 16, n, { s: 8, c: '#334155' }); });
    let mails = '';
    for (let i = 0; i < 4; i++) {
      mails += L(100, 92 + i * 22, 300, 92 + i * 22, '#E2E8F0', 5) + L(100, 100 + i * 22, 250, 100 + i * 22, '#F1F5F9', 4);
    }
    return SVG(PLAIN('#E2E8F0') + WINF(10, 10, 340, 190, 'Outlook', '#0B5D8C', '#fff') +
      T(18, 42, 'File', { s: 8.5, c: '#334155' }) + T(44, 42, 'Home', { s: 8.5, c: '#334155' }) +
      T(76, 42, 'Send / Receive', { s: 8.5, c: '#0B5D8C', w: 700 }) + L(76, 46, 136, 46, '#0B5D8C', 2) +
      T(146, 42, 'View', { s: 8.5, c: '#334155' }) +
      R(11, 50, 338, 24, { f: '#F8FAFC', r: 0 }) +
      R(20, 53, 60, 18, { f: '#fff', s: '#CBD5E1', r: 4 }) + T(50, 65, 'Send/Receive', { s: 7, a: 'middle' }) +
      R(150, 53, 70, 18, { f: '#fff', s: '#CBD5E1', r: 4 }) + T(185, 65, 'Work Offline', { s: 8, a: 'middle' }) +
      L(90, 74, 90, 186, '#E2E8F0') + f + mails +
      R(11, 186, 338, 13, { f: '#E2E8F0', r: 0 }) + T(18, 195, 'Items: 1,245', { s: 7, c: '#334155' }) +
      T(342, 195, 'Connected to: Microsoft Exchange', { s: 7, a: 'end', c: '#047857', w: 700 }) + inner);
  }
  function sOutStatus() { return OUTLOOK(HL(222, 186, 122, 11, '1') + HL(150, 53, 70, 18, '2')); }
  function sOutSearch() {
    return OUTLOOK(
      R(120, 13, 140, 14, { f: '#fff', r: 7 }) + T(130, 23, '🔍 Search', { s: 7.5, c: '#64748B' }) +
      R(176, 30, 118, 56, { f: '#fff', s: '#94A3B8', r: 6 }) +
      T(184, 44, 'Current Folder', { s: 8 }) +
      R(180, 50, 110, 16, { f: '#EFF8FF', r: 4 }) + T(186, 62, 'All Mailboxes', { s: 8, w: 700, c: '#0B5D8C' }) +
      T(184, 78, 'All Outlook Items', { s: 8 }) +
      HL(120, 13, 52, 14, '1') + HL(180, 50, 110, 16, '2') + HL(14, 117, 72, 30, '3')
    );
  }
  function sOutWeb() {
    let rows = '';
    for (let i = 0; i < 5; i++) rows += C(80, 84 + i * 22, 6, '#CBD5E1') + L(94, 82 + i * 22, 220, 82 + i * 22, '#E2E8F0', 5) + L(94, 90 + i * 22, 180, 90 + i * 22, '#F1F5F9', 4);
    return SVG(BROWSER('Outlook', 'outlook.office.com', R(11, 63, 50, 136, { f: '#0B5D8C', r: 0 }) +
      T(36, 84, '✉', { s: 13, c: '#fff', a: 'middle' }) + T(36, 108, '📅', { s: 11, a: 'middle' }) + rows +
      R(236, 74, 104, 110, { f: '#F8FAFC', s: '#E2E8F0', r: 6 }) + T(244, 92, 'เข้าด้วยบัญชีบริษัท', { s: 8, w: 700 }) +
      T(244, 106, 'ถ้าเว็บเห็นอีเมลครบ', { s: 7.5, c: '#334155' }) + T(244, 118, 'แต่โปรแกรมไม่เห็น =', { s: 7.5, c: '#334155' }) +
      T(244, 130, 'ปัญหาที่ตัวโปรแกรม', { s: 7.5, c: '#334155' }) + T(244, 142, 'แจ้งซ่อมได้เลย', { s: 7.5, c: '#B91C1C', w: 700 }) +
      HL(70, 38, 250, 18, '1')));
  }
  function sDiskC() {
    return SVG(PLAIN('#E2E8F0') + WINF(12, 10, 336, 190, 'File Explorer › This PC') +
      T(24, 50, 'Devices and drives', { s: 9.5, w: 700 }) +
      R(30, 64, 26, 20, { f: '#CBD5E1', r: 3 }) + R(34, 78, 18, 3, { f: '#0EA5E9', r: 1 }) +
      T(64, 71, 'Local Disk (C:)', { s: 9, w: 700 }) +
      R(64, 76, 180, 8, { f: '#E2E8F0', r: 4 }) + R(64, 76, 172, 8, { f: '#DC2626', r: 4 }) +
      T(64, 97, '8.2 GB free of 237 GB', { s: 8, c: '#B91C1C', w: 700 }) +
      R(30, 116, 26, 20, { f: '#CBD5E1', r: 3 }) + T(64, 123, 'Data (D:)', { s: 9 }) +
      R(64, 128, 180, 8, { f: '#E2E8F0', r: 4 }) + R(64, 128, 80, 8, { f: '#0B5D8C', r: 4 }) +
      T(64, 149, '120 GB free of 237 GB', { s: 8, c: '#64748B' }) +
      HL(26, 60, 222, 42, '1') +
      T(24, 184, 'เหลือต่ำกว่า 10 GB → ล้าง Recycle Bin และโฟลเดอร์ Downloads', { s: 8.5, c: '#0B5D8C', w: 600 })
    );
  }
  function sPorts() {
    return SVG(PLAIN() +
      T(30, 42, 'พอร์ตข้างโน้ตบุ๊ก / หลังเครื่อง PC', { s: 10, w: 700 }) +
      R(30, 62, 300, 34, { f: '#94A3B8', r: 8 }) +
      R(66, 73, 26, 11, { f: '#0F172A', r: 1 }) + R(106, 74, 18, 9, { f: '#0F172A', r: 4.5 }) +
      '<path d="M140 73h32v7l-4 4h-24l-4 -4z" fill="#0F172A"/>' + C(196, 79, 4, '#0F172A') +
      T(79, 112, 'USB', { s: 8.5, a: 'middle', w: 700 }) + T(115, 112, 'USB-C', { s: 8.5, a: 'middle', w: 700 }) +
      T(156, 112, 'HDMI', { s: 8.5, a: 'middle', w: 700 }) +
      HL(60, 68, 118, 20, '1') +
      T(30, 148, '• เมาส์/คีย์บอร์ดไม่ติด → ย้ายไปเสียบอีกพอร์ต USB', { s: 9 }) +
      T(30, 166, '• จอไม่ขึ้นภาพ → ถอดสาย HDMI แล้วเสียบใหม่ให้แน่น', { s: 9 }) +
      T(30, 184, '• ใช้ Dock/Hub อยู่ → ลองเสียบตรงเข้าตัวเครื่อง', { s: 9 })
    );
  }

  function KEY(x, y, label, w) {
    w = w || Math.max(22, label.length * 6 + 12);
    return R(x, y, w, 20, { f: '#fff', s: '#94A3B8', sw: 1.2, r: 4 }) + L(x + 2, y + 19, x + w - 2, y + 19, '#CBD5E1', 2) +
      T(x + w / 2, y + 13.5, label, { s: 8.5, w: 700, a: 'middle', c: '#334155' });
  }
  function sTaskMgr() {
    const rows = [['Microsoft Excel', 'Not responding', '#B91C1C', '0%', '1,204 MB'], ['Microsoft Edge', '', '', '3%', '612 MB'], ['Outlook', '', '', '1%', '288 MB']];
    let s = '';
    rows.forEach(function (r, i) {
      const y = 70 + i * 22;
      if (i === 0) s += R(20, y - 13, 320, 20, { f: '#FEF2F2', r: 4 });
      s += T(28, y, r[0], { s: 8.5, w: i === 0 ? 700 : 400 }) + T(130, y, r[1], { s: 8, c: r[2] || '#64748B', w: 700 }) +
        T(262, y, r[3], { s: 8, a: 'end', c: '#334155' }) + T(330, y, r[4], { s: 8, a: 'end', c: '#334155' });
    });
    return SVG(PLAIN('#E2E8F0') + WINF(12, 10, 336, 150, 'Task Manager') +
      R(276, 36, 64, 16, { f: '#0B5D8C', r: 4 }) + T(308, 47, 'End task', { s: 8, c: '#fff', a: 'middle', w: 700 }) +
      T(28, 47, 'Processes', { s: 9, w: 700 }) + L(20, 54, 340, 54, '#E2E8F0') + s +
      KEY(80, 176, 'Ctrl') + T(124, 190, '+', { s: 11, a: 'middle', w: 700 }) + KEY(132, 176, 'Shift') +
      T(182, 190, '+', { s: 11, a: 'middle', w: 700 }) + KEY(190, 176, 'Esc') +
      HL(80, 176, 146, 20, '1') + HL(20, 57, 320, 20, '2') + HL(276, 36, 64, 16, '3')
    );
  }
  function sPcRear() {
    return SVG(PLAIN() +
      T(24, 24, 'หลังเครื่อง PC', { s: 9.5, w: 700 }) +
      R(30, 32, 110, 166, { f: '#334155', r: 8 }) +
      R(48, 42, 44, 28, { f: '#0F172A', s: '#64748B', r: 3 }) + R(60, 50, 20, 12, { f: '#1E293B', r: 2 }) +
      R(100, 46, 14, 20, { f: '#0F172A', r: 2 }) + T(107, 60, 'I', { s: 8, c: '#fff', a: 'middle', w: 700 }) +
      T(70, 82, 'สายไฟ', { s: 7.5, c: '#CBD5E1', a: 'middle' }) +
      R(50, 98, 16, 8, { f: '#0F172A', r: 1 }) + R(72, 98, 16, 8, { f: '#0F172A', r: 1 }) +
      R(50, 112, 16, 8, { f: '#0F172A', r: 1 }) + R(72, 112, 16, 8, { f: '#0F172A', r: 1 }) +
      T(69, 132, 'USB', { s: 7.5, c: '#CBD5E1', a: 'middle' }) +
      '<path d="M50 148h24v6l-3 3h-18l-3 -3z" fill="#0F172A"/>' + R(82, 148, 22, 9, { f: '#0F172A', r: 1 }) +
      T(77, 172, 'HDMI / DP', { s: 7.5, c: '#CBD5E1', a: 'middle' }) +
      R(190, 36, 150, 96, { f: '#0F172A', r: 6 }) + R(196, 42, 138, 80, { f: '#1E3A5F', r: 2 }) +
      T(265, 86, 'No Signal', { s: 9, c: '#94A3B8', a: 'middle' }) +
      R(254, 132, 22, 22, { f: '#64748B', r: 0 }) + R(234, 154, 62, 6, { f: '#64748B', r: 3 }) +
      C(326, 127, 2.5, '#F59E0B') +
      HL(46, 40, 72, 30, '1') + HL(46, 144, 62, 16, '2') + HL(318, 122, 16, 10, '3') +
      T(190, 178, 'ไฟจอสีส้ม/No Signal = สายจอหลวม', { s: 8.5, c: '#B91C1C', w: 600 }) +
      T(190, 194, 'ไฟจอดับ = กดปุ่มเปิดจอ หรือเช็กปลั๊ก', { s: 8.5, c: '#334155', w: 600 })
    );
  }
  function sBattery() {
    return SVG(DESK(
      R(168, 50, 184, 128, { f: '#fff', s: '#CBD5E1', r: 10 }) +
      R(182, 66, 26, 13, { f: 'none', s: '#047857', sw: 1.5, r: 2 }) + R(184, 68, 17, 9, { f: '#10B981', r: 1 }) +
      R(208, 69, 2.5, 7, { f: '#047857', r: 1 }) + T(216, 77, '78%', { s: 12, w: 700 }) +
      T(182, 98, 'Plugged in, charging', { s: 9, c: '#047857', w: 700 }) +
      L(176, 110, 344, 110) +
      T(182, 128, 'ถ้าขึ้น Not charging หรือไม่มีรูปปลั๊ก', { s: 8, c: '#B91C1C', w: 600 }) +
      T(182, 142, '→ เช็กสายชาร์จทั้งฝั่งปลั๊กและฝั่งเครื่อง', { s: 8, c: '#334155' }) +
      T(182, 156, '→ ดูไฟชาร์จข้างเครื่องว่าติดไหม', { s: 8, c: '#334155' }) +
      HL(309, 192, 15, 12, '1') + HL(178, 62, 160, 42, '2')
    ));
  }
  function sWinP() {
    const opts = ['PC screen only', 'Duplicate', 'Extend', 'Second screen only'];
    let s = R(214, 14, 136, 170, { f: '#fff', s: '#CBD5E1', r: 10 }) + T(226, 32, 'Project', { s: 10, w: 700 });
    opts.forEach(function (o, i) {
      const y = 42 + i * 34;
      const on = i === 1;
      s += R(222, y, 120, 28, { f: on ? '#EFF8FF' : '#F8FAFC', s: on ? '#0B5D8C' : '#E2E8F0', r: 6 }) +
        R(230, y + 8, 14, 11, { f: 'none', s: '#334155', r: 1.5 }) + (i > 0 ? R(236, y + 11, 14, 11, { f: '#fff', s: '#334155', r: 1.5 }) : '') +
        T(258, y + 18, o, { s: 8, w: on ? 700 : 400 });
    });
    return SVG(DESK(s +
      R(24, 40, 170, 104, { f: '#fff', s: '#CBD5E1', r: 10 }) +
      T(36, 60, 'ต่อจอ / โปรเจกเตอร์แล้วภาพไม่ขึ้น', { s: 8.5, w: 700 }) +
      KEY(40, 74, '⊞ Win', 46) + T(96, 88, '+', { s: 12, a: 'middle', w: 700 }) + KEY(106, 74, 'P') +
      T(36, 116, 'Duplicate = ภาพเหมือนกันทั้ง 2 จอ', { s: 7.5, c: '#334155' }) +
      T(36, 130, 'Extend = ขยายเป็นจอที่ 2', { s: 7.5, c: '#334155' }) +
      HL(40, 74, 88, 20, '1') + HL(222, 76, 120, 62, '2')
    ));
  }
  function sTouchpad() {
    return SVG(PLAIN('#E2E8F0') + WINF(12, 10, 336, 120, 'Settings') +
      T(24, 50, 'Bluetooth & devices  ›  Touchpad', { s: 9.5, w: 700 }) +
      R(24, 62, 312, 30, { f: '#F8FAFC', s: '#E2E8F0', r: 6 }) +
      R(36, 70, 18, 14, { f: 'none', s: '#334155', r: 2 }) + L(36, 80, 54, 80, '#334155') +
      T(64, 81, 'Touchpad', { s: 10, w: 700 }) + T(276, 81, 'On', { s: 8.5, a: 'end' }) + TOG(290, 70, true) +
      T(24, 116, 'ทัชแพดไม่ขยับ: ตรวจว่าสวิตช์เป็น On', { s: 8.5, c: '#0B5D8C', w: 600 }) +
      T(24, 156, 'บางรุ่นมีปุ่มลัดเปิด/ปิดทัชแพด:', { s: 8.5, w: 600 }) +
      KEY(196, 142, 'Fn') + T(228, 156, '+', { s: 12, a: 'middle', w: 700 }) +
      R(236, 142, 30, 20, { f: '#fff', s: '#94A3B8', sw: 1.2, r: 4 }) +
      R(243, 146, 16, 11, { f: 'none', s: '#334155', r: 1.5 }) + L(243, 154, 259, 154, '#334155') +
      T(24, 186, 'คีย์บอร์ดพิมพ์ตัวเลขแทนตัวอักษร → กด Num Lock หรือ Fn + Num Lk', { s: 8, c: '#334155' }) +
      HL(286, 67, 34, 20, '1') + HL(196, 142, 70, 20, '2')
    );
  }

  /* ---------- ไดรฟ์ C เต็ม ---------- */
  function CHK(x, y, on) {
    return R(x, y, 11, 11, { f: on ? '#0B5D8C' : '#fff', s: on ? null : '#94A3B8', r: 2 }) +
      (on ? '<path d="M' + (x + 2.5) + ' ' + (y + 5.8) + 'l2.2 2.2l4 -4.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>' : '');
  }
  function sStorageTemp() {
    const rows = [['Temporary files', '2.1 GB', true], ['Recycle Bin', '3.4 GB', true], ['Delivery Optimization Files', '1.2 GB', true], ['Downloads (เช็กก่อนลบ)', '6.8 GB', false]];
    let s = '';
    rows.forEach(function (r, i) {
      const y = 76 + i * 20;
      s += CHK(28, y - 9, r[2]) + T(46, y, r[0], { s: 8.5, w: r[2] ? 600 : 400, c: i === 3 ? '#B45309' : '#0F172A' }) +
        T(330, y, r[1], { s: 8, a: 'end', c: '#334155' });
    });
    return SVG(PLAIN('#E2E8F0') + WINF(12, 10, 336, 190, 'Settings') +
      T(24, 50, 'System  ›  Storage  ›  Temporary files', { s: 9.5, w: 700 }) +
      s + L(24, 144, 336, 144) +
      R(24, 152, 96, 16, { f: '#0B5D8C', r: 4 }) + T(72, 163, 'Remove files', { s: 8, c: '#fff', a: 'middle', w: 700 }) +
      T(128, 163, 'รวมที่เลือก 6.7 GB', { s: 8, c: '#047857', w: 600 }) +
      HL(26, 64, 306, 56, '1') + HL(24, 152, 96, 16, '2') +
      T(24, 184, 'Downloads มีไฟล์ของเราอยู่ ให้เปิดดูและย้ายไฟล์สำคัญก่อนติ๊ก', { s: 8.5, c: '#B45309', w: 600 })
    );
  }
  function sStorageSense() {
    return SVG(PLAIN('#E2E8F0') + WINF(12, 10, 336, 190, 'Settings') +
      T(24, 50, 'System  ›  Storage', { s: 9.5, w: 700 }) +
      T(24, 70, 'Local Disk (C:)  229 GB used / 237 GB', { s: 8.5, c: '#B91C1C', w: 600 }) +
      R(24, 76, 312, 8, { f: '#E2E8F0', r: 4 }) + R(24, 76, 300, 8, { f: '#DC2626', r: 4 }) +
      R(24, 96, 312, 30, { f: '#F8FAFC', s: '#E2E8F0', r: 6 }) +
      T(36, 109, 'Storage Sense', { s: 9.5, w: 700 }) + T(36, 120, 'ล้างไฟล์ชั่วคราวให้อัตโนมัติ', { s: 7.5, c: '#64748B' }) +
      T(276, 115, 'On', { s: 8.5, a: 'end' }) + TOG(290, 104, true) +
      R(24, 132, 312, 26, { f: '#F8FAFC', s: '#E2E8F0', r: 6 }) +
      T(36, 149, 'Cleanup recommendations', { s: 9, w: 600 }) + T(326, 149, '›', { s: 11, a: 'end', c: '#64748B' }) +
      HL(286, 101, 34, 20, '1') + HL(24, 132, 312, 26, '2') +
      T(24, 184, 'เปิดครั้งเดียว Windows จะล้างไฟล์ขยะและถังขยะให้เองเป็นระยะ', { s: 8.5, c: '#0B5D8C', w: 600 })
    );
  }
  function sOdFree() {
    function file(y, name, ic) {
      return R(26, y - 9, 12, 12, { f: '#FCD34D', r: 2 }) + T(44, y, name, { s: 8.5 }) + ic;
    }
    return SVG(PLAIN('#E2E8F0') + WINF(12, 10, 336, 190, 'File Explorer › OneDrive - PTTLNG') +
      R(20, 44, 150, 18, { f: '#EFF8FF', r: 4 }) +
      file(57, 'รูปงานอีเวนต์ 2568', '') + file(81, 'เอกสารโครงการ', '') + file(105, 'วิดีโอประชุม', '') +
      R(180, 48, 160, 76, { f: '#fff', s: '#94A3B8', r: 6 }) +
      T(190, 64, 'Open', { s: 8.5 }) + T(190, 82, 'Always keep on this device', { s: 8.5 }) +
      R(184, 90, 152, 18, { f: '#EFF8FF', r: 4 }) + T(190, 103, 'Free up space', { s: 8.5, w: 700, c: '#0B5D8C' }) +
      T(190, 119, 'Share', { s: 8.5, c: '#64748B' }) +
      CLOUD(36, 140, '#0EA5E9') + T(50, 144, '= อยู่บนคลาวด์ ไม่กินพื้นที่ C: (เปิดได้เมื่อต่อเน็ต)', { s: 8, c: '#334155' }) +
      C(36, 162, 6, '#10B981') + T(50, 165, '= เก็บไว้ในเครื่องด้วย (กินพื้นที่ C:)', { s: 8, c: '#334155' }) +
      HL(20, 44, 150, 18, '1') + HL(184, 90, 152, 18, '2') +
      T(24, 190, 'คลิกขวาโฟลเดอร์ใหญ่ใน OneDrive แล้วเลือก Free up space ไฟล์ไม่หาย', { s: 8, c: '#047857', w: 600 })
    );
  }

  /* ---------- ฟอนต์เพี้ยน ---------- */
  function WORD(inner) {
    return SVG(PLAIN('#E2E8F0') + WINF(10, 10, 340, 190, 'Word', '#2B579A', '#fff') +
      T(18, 42, 'File', { s: 8.5, c: '#334155' }) + T(44, 42, 'Home', { s: 8.5, c: '#2B579A', w: 700 }) + L(44, 46, 70, 46, '#2B579A', 2) +
      T(80, 42, 'Insert', { s: 8.5, c: '#334155' }) + T(114, 42, 'Layout', { s: 8.5, c: '#334155' }) +
      R(11, 50, 338, 26, { f: '#F8FAFC', r: 0 }) + inner);
  }
  function sFontWord() {
    return WORD(
      R(18, 54, 110, 18, { f: '#fff', s: '#CBD5E1', r: 3 }) + T(24, 66, 'TH SarabunPSK', { s: 8.5, w: 600 }) + T(122, 66, '▾', { s: 7, a: 'end', c: '#64748B' }) +
      R(132, 54, 28, 18, { f: '#fff', s: '#CBD5E1', r: 3 }) + T(146, 66, '16', { s: 8.5, a: 'middle' }) +
      R(60, 84, 240, 102, { f: '#fff', s: '#E2E8F0', r: 2 }) +
      '<text x="74" y="106" font-size="12" font-family="Courier New, monospace" fill="#0F172A">รายงานประจำเดือน</text>' +
      '<text x="74" y="124" font-size="9" font-family="Courier New, monospace" fill="#334155">สรุปผลการดำเนินงาน ไตรมาสที่ 4</text>' +
      T(74, 146, '✕ ตัวอักษรถูกแทนด้วยฟอนต์อื่น สระลอย/ซ้อน', { s: 8, c: '#B91C1C', w: 600 }) +
      T(74, 162, 'แปลว่าเครื่องนี้ยังไม่มีฟอนต์ที่เอกสารใช้', { s: 8, c: '#334155' }) +
      HL(18, 54, 110, 18, '1') + HL(70, 92, 160, 38, '2')
    );
  }
  function sFontInstall() {
    return SVG(DESK(
      R(22, 34, 48, 58, { f: '#fff', s: '#CBD5E1', r: 4 }) + T(46, 64, 'Aa', { s: 15, a: 'middle', w: 700, c: '#0B5D8C' }) +
      T(46, 104, 'THSarabunNew.ttf', { s: 7, a: 'middle', c: '#0F172A' }) +
      R(96, 20, 252, 160, { f: '#fff', s: '#94A3B8', r: 8 }) +
      '<path d="M96 28a8 8 0 0 1 8 -8h236a8 8 0 0 1 8 8v12h-252z" fill="#F1F5F9"/>' +
      T(106, 33, 'TH Sarabun New (TrueType)', { s: 8.5, w: 700, c: '#334155' }) +
      R(106, 46, 40, 16, { f: '#fff', s: '#94A3B8', r: 3 }) + T(126, 57, 'Print', { s: 8, a: 'middle' }) +
      R(150, 46, 44, 16, { f: '#0B5D8C', r: 3 }) + T(172, 57, 'Install', { s: 8, a: 'middle', c: '#fff', w: 700 }) +
      L(96, 70, 348, 70) +
      T(108, 92, 'ก ข ค ง จ ฉ ช ซ  ๑๒๓', { s: 13, c: '#0F172A' }) +
      T(108, 118, 'สวัสดีครับ ฟอนต์ไทยพร้อมใช้งาน', { s: 11, c: '#0F172A' }) +
      T(108, 142, 'abcdefghijklmnopqrstuvwxyz 0123456789', { s: 8, c: '#64748B' }) +
      HL(22, 34, 48, 58, '1') + HL(150, 46, 44, 16, '2') +
      T(108, 168, 'ติดตั้งเสร็จ ปิด Word แล้วเปิดเอกสารใหม่', { s: 8.5, c: '#047857', w: 600 })
    ));
  }
  function sFontEmbed() {
    const menu = ['General', 'Display', 'Proofing', 'Save', 'Language', 'Advanced'];
    let m = '';
    menu.forEach(function (n, i) {
      const y = 48 + i * 18;
      if (n === 'Save') m += R(16, y - 11, 74, 16, { f: '#E0F2FE', r: 3 });
      m += T(22, y, n, { s: 8.5, w: n === 'Save' ? 700 : 400, c: n === 'Save' ? '#0B5D8C' : '#334155' });
    });
    return SVG(PLAIN('#E2E8F0') + WINF(10, 10, 340, 190, 'Word Options') + m + L(96, 32, 96, 198, '#E2E8F0') +
      T(106, 48, 'Preserve fidelity when sharing this document:', { s: 8, w: 700 }) +
      CHK(108, 60, true) + T(124, 69, 'Embed fonts in the file', { s: 8.5, w: 600 }) +
      CHK(122, 80, false) + T(138, 89, 'Embed only the characters used', { s: 8, c: '#64748B' }) +
      CHK(122, 98, false) + T(138, 107, 'Do not embed common system fonts', { s: 8, c: '#64748B' }) +
      R(292, 172, 50, 18, { f: '#0B5D8C', r: 4 }) + T(317, 184, 'OK', { s: 8.5, c: '#fff', a: 'middle', w: 700 }) +
      HL(16, 91, 74, 16, '1') + HL(106, 58, 130, 15, '2') + HL(292, 172, 50, 18, '3') +
      T(106, 140, 'สำหรับคนส่งไฟล์: ฝังฟอนต์ไปกับเอกสาร', { s: 8.5, c: '#0B5D8C', w: 600 }) +
      T(106, 154, 'คนรับเปิดแล้วตัวอักษรไม่เพี้ยน', { s: 8.5, c: '#0B5D8C', w: 600 })
    );
  }

  /* ---------- PTT-WLAN ---------- */
  function sWlanLogin(ssid) {
    const id = (ssid ? ' + ' : '') + 'รหัสพนักงาน';
    ssid = ssid || 'PTT-WLAN';
    return SVG(DESK(
      R(168, 14, 184, 170, { f: '#fff', s: '#CBD5E1', r: 10 }) +
      T(180, 32, 'Wi-Fi', { s: 11, w: 700 }) + TOG(316, 22, true) +
      R(176, 40, 168, 120, { f: '#EFF8FF', r: 6 }) + WIFI(190, 58) +
      T(204, 56, ssid, { s: 10, w: 700 }) + T(204, 68, 'Secured', { s: 8, c: '#64748B' }) +
      T(184, 84, 'Enter your user name and password', { s: 7, c: '#334155' }) +
      R(184, 90, 152, 18, { f: '#fff', s: '#94A3B8', r: 3 }) + T(190, 102, 'pttgrp\\lng' + id, { s: 8 }) +
      R(184, 112, 152, 18, { f: '#fff', s: '#94A3B8', r: 3 }) + T(190, 124, '••••••••', { s: 9 }) +
      R(184, 136, 72, 18, { f: '#0B5D8C', r: 4 }) + T(220, 148, 'OK', { s: 8.5, c: '#fff', a: 'middle', w: 700 }) +
      R(262, 136, 74, 18, { f: '#fff', s: '#94A3B8', r: 4 }) + T(299, 148, 'Cancel', { s: 8.5, a: 'middle' }) +
      HL(176, 44, ssid === 'PTT-WLAN' ? 90 : 106, 28, '1') + HL(184, 90, 152, 40, '2') + HL(184, 136, 72, 18, '3') +
      R(10, 30, 146, 108, { f: '#fff', s: '#CBD5E1', r: 8 }) +
      T(18, 46, 'พนักงาน', { s: 8.5, w: 700, c: '#0B5D8C' }) +
      T(18, 60, 'pttgrp\\lng' + id, { s: 7.5 }) + T(18, 72, 'หรือ pe' + id, { s: 7.5 }) +
      T(18, 92, 'พนักงานผู้ช่วย', { s: 8.5, w: 700, c: '#0B5D8C' }) +
      T(18, 106, 'pttgrp\\clng' + id, { s: 7.5 }) + T(18, 118, 'หรือ olng' + id, { s: 7.5 }) +
      T(18, 132, 'รหัสผ่าน = รหัสเข้าเครื่อง', { s: 7.5, c: '#047857', w: 600 })
    ));
  }
  function sIosWlanLogin(ssid) {
    ssid = ssid || 'PTT-WLAN';
    return SVG(PHONE(
      T(124, 40, 'Enter the password for', { s: 7, c: '#64748B' }) + T(124, 52, '"' + ssid + '"', { s: 10, w: 700 }) +
      R(121, 62, 118, 20, { f: '#F1F5F9', r: 6 }) + T(126, 75, 'Username', { s: 7, c: '#64748B' }) + T(166, 75, 'pttgrp\\lng…', { s: 7.5 }) +
      R(121, 86, 118, 20, { f: '#F1F5F9', r: 6 }) + T(126, 99, 'Password', { s: 7, c: '#64748B' }) + T(166, 99, '••••••••', { s: 8 }) +
      T(232, 40, 'Join', { s: 8.5, c: '#0B5D8C', w: 700, a: 'end' }) +
      T(124, 126, 'ใช้ Username / Password', { s: 7.5, c: '#334155' }) + T(124, 138, 'แบบเดียวกับบนคอม', { s: 7.5, c: '#334155' }) +
      HL(121, 62, 118, 44, '1') + HL(212, 31, 22, 13, '2')
    ));
  }
  function sIosTrust() {
    return SVG(PHONE(
      T(124, 40, 'Cancel', { s: 8, c: '#0B5D8C' }) + T(180, 52, 'Certificate', { s: 10, w: 700, a: 'middle' }) +
      T(232, 40, 'Trust', { s: 8.5, c: '#0B5D8C', w: 700, a: 'end' }) +
      R(121, 62, 118, 52, { f: '#F1F5F9', r: 6 }) +
      R(128, 70, 18, 22, { f: '#fff', s: '#94A3B8', r: 2 }) + C(137, 88, 4, '#F59E0B') +
      T(152, 78, 'เซิร์ฟเวอร์ Wi-Fi', { s: 7.5, w: 700 }) + T(152, 90, 'Not Verified', { s: 7, c: '#B91C1C' }) +
      T(124, 134, 'ถ้าเชื่อมต่อในบริษัท', { s: 7.5, c: '#334155' }) + T(124, 146, 'และขึ้นหน้านี้ให้กด Trust', { s: 7.5, c: '#334155' }) +
      HL(210, 31, 24, 13, '1')
    ));
  }

  /* ---------- PTTLNG-WLAN: ลบแล้วเชื่อมต่อใหม่ ---------- */
  function wifiPanel(inner) {
    return SVG(DESK(R(168, 22, 184, 160, { f: '#fff', s: '#CBD5E1', r: 10 }) +
      T(180, 40, '←  Wi-Fi', { s: 11, w: 700 }) + TOG(316, 30, true) + inner));
  }
  function sLngMore() {
    return wifiPanel(WIFI(190, 66) + T(204, 69, 'PTTLNG-WLAN', { s: 10, w: 700 }) +
      WIFI(190, 94, '#64748B') + T(204, 97, 'Guest-WiFi', { s: 10, c: '#334155' }) + L(168, 150, 352, 150) +
      T(180, 170, 'More Wi-Fi settings', { s: 9.5, c: '#0B5D8C', w: 600 }) +
      HL(292, 192, 16, 14, '1') + HL(176, 158, 102, 17, '2'));
  }
  function sLngKnown() {
    function row(y, a, b) {
      return R(24, y, 312, 30, { f: '#F8FAFC', s: '#E2E8F0' }) + T(36, y + 14, a, { s: 9.5, w: 600 }) +
        T(36, y + 25, b, { s: 7.5, c: '#64748B' }) + T(324, y + 19, '›', { s: 13, a: 'middle', c: '#334155' });
    }
    return SVG(PLAIN('#E2E8F0') + WINF(12, 10, 336, 190, 'Settings') +
      T(24, 50, 'Network & internet  ›  Wi-Fi', { s: 10.5, w: 700 }) +
      R(24, 60, 312, 26, { f: '#F8FAFC', s: '#E2E8F0' }) + WIFI(40, 75) + T(54, 77, 'Wi-Fi', { s: 9.5, w: 600 }) + TOG(300, 66, true) +
      row(92, 'Show available networks', 'View all networks in range') +
      row(128, 'Manage known networks', 'Add, remove, and edit networks') + HL(24, 128, 312, 30, '1'));
  }
  function sLngPick() {
    return wifiPanel(R(176, 50, 168, 92, { f: '#EFF8FF' }) + WIFI(190, 68) +
      T(204, 65, 'PTTLNG-WLAN', { s: 10, w: 700 }) + T(204, 77, 'Secured', { s: 8, c: '#64748B' }) +
      R(186, 91, 10, 10, { f: '#0B5D8C', r: 2 }) + T(191, 99.5, '✓', { s: 8.5, c: '#fff', a: 'middle', w: 700 }) +
      T(202, 100, 'Connect automatically', { s: 8.5 }) +
      R(258, 118, 78, 17, { f: '#0B5D8C', r: 4 }) + T(297, 130, 'Connect', { s: 8.5, c: '#fff', a: 'middle', w: 700 }) +
      WIFI(190, 160, '#64748B') + T(204, 163, 'Guest-WiFi', { s: 10, c: '#334155' }) +
      HL(176, 52, 168, 28, '1') + HL(184, 90, 112, 13, '2') + HL(258, 118, 78, 17, '3'));
  }
  function sLngDone() {
    return wifiPanel(R(176, 48, 168, 66, { f: '#EFF8FF' }) + WIFI(190, 68) +
      T(204, 61, 'PTTLNG-WLAN', { s: 10, w: 700 }) + T(204, 79, 'Connected, secured', { s: 8.5, c: '#047857', w: 600 }) +
      R(258, 92, 78, 16, { f: '#fff', s: '#94A3B8', r: 4 }) + T(297, 103, 'Disconnect', { s: 8, a: 'middle' }) +
      WIFI(190, 128, '#64748B') + T(204, 131, 'Guest-WiFi', { s: 10, c: '#334155' }) + HL(203, 71, 84, 11, '1') +
      R(14, 50, 140, 64, { f: '#ECFDF5', s: '#10B981', r: 8 }) + T(84, 74, '✓ สำเร็จ', { s: 12, w: 700, c: '#047857', a: 'middle' }) +
      T(84, 94, 'เปิดเว็บทดสอบได้เลย', { s: 9, c: '#065F46', a: 'middle' }));
  }
  function sLngAndLogin() {
    return SVG(PHONE(T(124, 42, 'PTTLNG-WLAN', { s: 10.5, w: 700 }) +
      T(130, 57, 'Identity (Username)', { s: 7, c: '#64748B' }) + R(121, 64, 118, 20, { f: '#F1F5F9' }) + T(127, 77, 'pttgrp\\lng…', { s: 8 }) +
      T(124, 98, 'Password', { s: 7, c: '#64748B' }) + R(121, 102, 118, 20, { f: '#F1F5F9' }) + T(127, 115, '••••••••', { s: 8 }) +
      R(178, 138, 58, 20, { f: '#0B5D8C', r: 10 }) + T(207, 151, 'Connect', { s: 8, c: '#fff', a: 'middle', w: 700 }) +
      HL(121, 64, 118, 58, '1') + HL(178, 138, 58, 20, '2')));
  }

  /* ---------- Outlook โปรไฟล์ใหม่ ---------- */
  function sMailCp() {
    return SVG(PLAIN('#E2E8F0') + WINF(12, 10, 336, 190, 'Control Panel') +
      R(206, 36, 132, 18, { f: '#fff', s: '#0B5D8C', r: 4 }) + T(214, 48, '🔍 Mail', { s: 8.5 }) +
      T(24, 50, 'All Control Panel Items', { s: 9.5, w: 700 }) +
      R(24, 66, 22, 18, { f: '#0B5D8C', r: 3 }) + T(35, 79, '✉', { s: 10, c: '#fff', a: 'middle' }) +
      T(54, 79, 'Mail (Microsoft Outlook)', { s: 9, w: 700, c: '#0B5D8C' }) +
      T(24, 120, 'วิธีเปิด: กดปุ่ม Start พิมพ์ Control Panel', { s: 8.5, c: '#334155' }) +
      T(24, 136, 'แล้วพิมพ์ Mail ในช่องค้นหามุมขวาบน', { s: 8.5, c: '#334155' }) +
      T(24, 166, '⚠ ปิด Outlook ให้หมดก่อน (ถ้าค้างให้ End task)', { s: 8.5, c: '#B91C1C', w: 600 }) +
      HL(206, 36, 132, 18, '1') + HL(24, 66, 160, 18, '2')
    );
  }
  function sMailSetup() {
    return SVG(PLAIN('#E2E8F0') + WINF(40, 24, 280, 160, 'Mail Setup - Outlook') +
      T(52, 66, 'Email Accounts', { s: 9, w: 700 }) +
      R(208, 54, 100, 18, { f: '#fff', s: '#94A3B8', r: 3 }) + T(258, 66, 'Email Accounts...', { s: 7.5, a: 'middle' }) +
      T(52, 98, 'Data Files', { s: 9, w: 700 }) +
      R(208, 86, 100, 18, { f: '#fff', s: '#94A3B8', r: 3 }) + T(258, 98, 'Data Files...', { s: 7.5, a: 'middle' }) +
      T(52, 130, 'Profiles', { s: 9, w: 700 }) +
      R(208, 118, 100, 18, { f: '#EFF8FF', s: '#0B5D8C', r: 3 }) + T(258, 130, 'Show Profiles...', { s: 7.5, a: 'middle', w: 700, c: '#0B5D8C' }) +
      HL(208, 118, 100, 18, '1')
    );
  }
  function sMailList(mode) {
    let s = PLAIN('#E2E8F0') + WINF(30, 10, 300, 190, 'Mail') +
      T(42, 48, 'The following profiles are set up on this computer:', { s: 7.5 }) +
      R(42, 56, 190, 56, { f: '#fff', s: '#94A3B8', r: 2 }) +
      T(48, 70, 'Outlook', { s: 8.5 }) +
      (mode === 'pick' ? R(43, 77, 188, 14, { f: '#EFF8FF', r: 0 }) + T(48, 88, 'Outlook-New', { s: 8.5, w: 700, c: '#0B5D8C' }) : '');
    ['Add...', 'Remove', 'Properties', 'Copy...'].forEach(function (b, i) {
      s += R(242, 56 + i * 20, 76, 16, { f: (mode === 'add' && i === 0) ? '#EFF8FF' : '#fff', s: (mode === 'add' && i === 0) ? '#0B5D8C' : '#94A3B8', r: 3 }) +
        T(280, 67 + i * 20, b, { s: 7.5, a: 'middle', w: (mode === 'add' && i === 0) ? 700 : 400 });
    });
    s += T(42, 136, 'When starting Microsoft Outlook, use this profile:', { s: 7.5 }) +
      C(48, 150, 4, '#fff', '#64748B') + T(58, 153, 'Prompt for a profile to be used', { s: 7.5 }) +
      C(48, 166, 4, '#0B5D8C') + T(58, 169, 'Always use this profile', { s: 7.5, w: 600 }) +
      R(170, 160, 100, 15, { f: '#fff', s: '#94A3B8', r: 2 }) + T(176, 171, mode === 'pick' ? 'Outlook-New' : 'Outlook', { s: 7.5, w: mode === 'pick' ? 700 : 400 }) +
      T(264, 171, '▾', { s: 7, a: 'end', c: '#64748B' }) +
      R(280, 180, 44, 16, { f: '#0B5D8C', r: 3 }) + T(302, 191, 'OK', { s: 8, c: '#fff', a: 'middle', w: 700 });
    if (mode === 'add') {
      s += '<rect x="30" y="32" width="300" height="168" fill="#0F172A" opacity=".28"/>' +
        R(242, 56, 76, 16, { f: '#EFF8FF', s: '#0B5D8C', r: 3 }) + T(280, 67, 'Add...', { s: 7.5, a: 'middle', w: 700 }) +
        R(56, 104, 248, 64, { f: '#fff', s: '#0B5D8C', sw: 1.5, r: 8 }) +
        T(68, 122, 'New Profile', { s: 8.5, w: 700 }) +
        T(68, 142, 'Profile Name:', { s: 7.5, w: 700 }) + R(136, 132, 156, 15, { f: '#fff', s: '#94A3B8', r: 2 }) +
        T(141, 143, 'Outlook-New', { s: 7.5 }) + T(68, 160, 'ตั้งชื่อใหม่ แล้วกด OK', { s: 7.5, c: '#0B5D8C' });
      s += HL(242, 56, 76, 16, '1') + HL(136, 132, 156, 15, '2');
    } else {
      s += HL(44, 162, 228, 15, '1') + HL(280, 180, 44, 16, '2');
    }
    return SVG(s);
  }
  function sMailAdd() {
    return SVG(PLAIN('#E2E8F0') + R(60, 16, 240, 178, { f: '#fff', s: '#94A3B8', r: 10 }) +
      R(170, 30, 20, 20, { f: '#0B5D8C', r: 4 }) + T(180, 44, 'O', { s: 11, c: '#fff', a: 'middle', w: 700 }) +
      T(180, 66, 'Outlook', { s: 11, w: 700, a: 'middle' }) +
      R(80, 78, 200, 20, { f: '#fff', s: '#0B5D8C', r: 4 }) + T(88, 92, 'ชื่อ@pttlng.com', { s: 8.5 }) +
      R(140, 108, 80, 20, { f: '#0B5D8C', r: 4 }) + T(180, 122, 'Connect', { s: 8.5, c: '#fff', a: 'middle', w: 700 }) +
      T(180, 148, 'ลงชื่อเข้าใช้ด้วยบัญชีบริษัท', { s: 8, a: 'middle', c: '#334155' }) +
      T(180, 162, 'จนขึ้น Account successfully added → Done', { s: 8, a: 'middle', c: '#047857', w: 600 }) +
      HL(80, 78, 200, 20, '1') + HL(140, 108, 80, 20, '2')
    );
  }

  /* ---------- เนื้อหาคู่มือ ---------- */
  const GUIDES = {
    printer: {
      platforms: [{
        id: 'win', label: 'Windows', steps: [
          { svg: function () { return sWinWifiList('PTT-WLAN'); }, cap: 'คลิกไอคอน Wi-Fi มุมขวาล่าง (1) ตรวจว่าต่อ <b>PTT-WLAN</b> หรือ <b>PTT-PE</b> อยู่ (2) ถ้าต่อ Guest หรือ Hotspot จะสั่งพิมพ์ไม่ได้' },
          { svg: sPrinter, cap: 'ดูหน้าจอเครื่องพิมพ์ (1) ว่ามีงานคนอื่นค้าง กระดาษติด หรือหมึกหมดไหม ถ้ากระดาษหมดให้เติมที่ถาด (2)' },
          { svg: sRestart, cap: 'กด Start (1) → ปุ่ม Power (2) → <b>Restart</b> (3) แล้วลองสั่งพิมพ์ใหม่อีกครั้ง' }
        ]
      }]
    },
    wifi: {
      platforms: [
        {
          id: 'win', label: 'Windows', steps: [
            { svg: function () { return sQuickSettings('wifi'); }, cap: 'คลิกไอคอน Wi-Fi มุมขวาล่าง (1) → กดปุ่ม Wi-Fi (2) ให้ปิด รอ 5 วินาที แล้วกดเปิดใหม่' },
            { svg: sWinForget, cap: 'ถ้ายังไม่ได้ ไปที่ Settings → Network & internet → Wi-Fi → Manage known networks → กด <b>Forget</b> ที่ PTTLNG-WLAN (1) แล้วเชื่อมต่อใหม่' },
            { svg: function () { return sQuickSettings('air'); }, cap: 'ตรวจว่า <b>Airplane mode</b> (1) และ <b>VPN</b> (2) ปิดอยู่ (ปุ่มต้องเป็นสีเทา ไม่ใช่สีน้ำเงิน)' },
            { svg: sLan, cap: 'ถ้าใช้สาย LAN ให้ดูไฟที่พอร์ต (1) ถ้าไม่ติดให้ถอดแล้วเสียบใหม่ หรือลองเปลี่ยนสาย' }
          ]
        },
        {
          id: 'ios', label: 'iPhone / iPad', steps: [
            { svg: sIosWifi, cap: 'เปิด Settings → Wi-Fi → แตะปุ่ม <b>ⓘ</b> ท้ายชื่อ PTTLNG-WLAN (1)' },
            { svg: sIosForget, cap: 'แตะ <b>Forget This Network</b> (1) → ยืนยัน <b>Forget</b> (2) แล้วกลับไปเลือก PTTLNG-WLAN เชื่อมต่อใหม่' },
            { svg: sIosAir, cap: 'ปัดเปิด Control Center ตรวจว่า <b>Airplane Mode</b> ปิดอยู่ (1) และใน Settings → VPN ต้องเป็น Not Connected (2)' }
          ]
        },
        {
          id: 'android', label: 'Android', steps: [
            { svg: sAndList, cap: 'เปิด Settings → Network & internet → Internet → แตะ <b>⚙</b> ท้ายชื่อ PTTLNG-WLAN (1)' },
            { svg: sAndForget, cap: 'แตะ <b>Forget</b> (1) แล้วกลับไปเลือก PTTLNG-WLAN เชื่อมต่อใหม่ (ชื่อเมนูอาจต่างกันตามยี่ห้อมือถือ)' },
            { svg: sAndAir, cap: 'ปัดแผงด่วนลงมา ตรวจว่า <b>Airplane mode</b> (1) และ <b>VPN</b> (2) ปิดอยู่' }
          ]
        }
      ]
    },
    onedrive: {
      platforms: [{
        id: 'win', label: 'Windows', steps: [
          { svg: sOdSignin, cap: 'คลิกไอคอนก้อนเมฆ OneDrive มุมขวาล่าง (1) ถ้าขึ้นแถบเหลืองให้กด <b>Sign in</b> (2) แล้วยืนยันตัวตนด้วยบัญชีบริษัท' },
          { svg: sOdPath, cap: 'ถ้าขึ้น <b>Path too long</b> (1) ให้ย่อชื่อโฟลเดอร์หรือชื่อไฟล์ให้สั้นลง แล้วรอให้ซิงก์ใหม่' },
          { svg: sOdQuit, cap: 'คลิกไอคอน OneDrive (1) → ⚙ (2) → <b>Quit OneDrive</b> (3) แล้วเปิด OneDrive ใหม่จาก Start Menu' }
        ]
      }]
    },
    ess: {
      platforms: [{
        id: 'web', label: 'Edge / Chrome', steps: [
          { svg: sEssIcon, cap: 'สังเกตไอคอน <b>Pop-up blocked</b> ที่ท้ายช่อง URL (1) จะขึ้นหลังจากกดดูสลิปแล้วไม่มีหน้าต่างเด้ง' },
          { svg: sEssAllow, cap: 'คลิกไอคอนนั้น เลือก <b>Always allow pop-ups and redirects</b> (1) แล้วกด <b>Done</b> (2)' },
          { svg: sEssReload, cap: 'กดรีเฟรชหน้าเว็บ (1) แล้วกดดูข้อมูลเงินเดือนอีกครั้ง (2) หน้าต่างสลิปจะเปิดขึ้นมา' }
        ]
      }]
    },
    outlook: {
      platforms: [{
        id: 'win', label: 'Outlook (Windows)', steps: [
          { svg: sOutStatus, cap: 'ดูมุมขวาล่างต้องขึ้น <b>Connected</b> (1) ถ้าขึ้น Working Offline ให้ไปแท็บ Send / Receive แล้วกด <b>Work Offline</b> (2) เพื่อปิด' },
          { svg: sOutSearch, cap: 'ค้นหาอีเมลไม่เจอ: คลิกช่อง Search (1) เปลี่ยนเป็น <b>All Mailboxes</b> (2) และลองดูในโฟลเดอร์ Deleted Items / Archive (3)' },
          { svg: sOutWeb, cap: 'ลองเปิดเว็บ <b>outlook.office.com</b> (1) ถ้าเว็บเห็นอีเมลครบแต่โปรแกรมไม่เห็น แปลว่าปัญหาอยู่ที่โปรแกรม แจ้งซ่อมได้เลย' }
        ]
      }]
    },
    pc: {
      platforms: [
        {
          id: 'desktop', label: '🖥️ คอมตั้งโต๊ะ (PC)', steps: [
            { svg: sRestart, cap: 'กด Start (1) → Power (2) → <b>Restart</b> (3) ใช้ Restart ไม่ใช่ Shut down เพื่อเคลียร์หน่วยความจำและอัปเดตที่ค้าง' },
            { svg: sTaskMgr, cap: 'โปรแกรมค้าง: กด <b>Ctrl + Shift + Esc</b> (1) เลือกโปรแกรมที่ขึ้น Not responding (2) แล้วกด <b>End task</b> (3) งานที่ยังไม่บันทึกในโปรแกรมนั้นอาจหาย' },
            { svg: sDiskC, cap: 'เปิด File Explorer → This PC ดูไดรฟ์ <b>C:</b> (1) ถ้าแถบเป็นสีแดงหรือเหลือต่ำกว่า 10 GB ให้ล้าง Recycle Bin และ Downloads' },
            { svg: sPcRear, cap: 'เปิดไม่ติดหรือจอไม่ขึ้น: เช็กสายไฟหลังเครื่องและสวิตช์ I/O (1) สายจอ HDMI / DisplayPort (2) และไฟสถานะที่ปุ่มเปิดจอ (3)' },
            { svg: sPorts, cap: 'เมาส์ / คีย์บอร์ดไม่ติด ให้ย้ายไปเสียบพอร์ต USB อื่น (1) ควรเสียบพอร์ตด้านหลังเครื่องโดยตรง' }
          ]
        },
        {
          id: 'notebook', label: '💻 โน้ตบุ๊ก', steps: [
            { svg: sRestart, cap: 'กด Start (1) → Power (2) → <b>Restart</b> (3) ใช้ Restart ไม่ใช่ Shut down หรือปิดฝาจอ เพื่อเคลียร์หน่วยความจำและอัปเดตที่ค้าง' },
            { svg: sTaskMgr, cap: 'โปรแกรมค้าง: กด <b>Ctrl + Shift + Esc</b> (1) เลือกโปรแกรมที่ขึ้น Not responding (2) แล้วกด <b>End task</b> (3)' },
            { svg: sDiskC, cap: 'เปิด File Explorer → This PC ดูไดรฟ์ <b>C:</b> (1) ถ้าเหลือต่ำกว่า 10 GB ให้ล้าง Recycle Bin และ Downloads' },
            { svg: sBattery, cap: 'แบตไม่เข้า: คลิกไอคอนแบตมุมขวาล่าง (1) ต้องขึ้น <b>Plugged in, charging</b> (2) ถ้าไม่ขึ้นให้เช็กสายชาร์จทั้ง 2 ฝั่งและไฟชาร์จข้างเครื่อง' },
            { svg: sWinP, cap: 'ต่อจอหรือโปรเจกเตอร์แล้วภาพไม่ขึ้น: กด <b>Win + P</b> (1) แล้วเลือก <b>Duplicate</b> หรือ <b>Extend</b> (2)' },
            { svg: sTouchpad, cap: 'ทัชแพดไม่ขยับ: Settings → Bluetooth & devices → Touchpad ตรวจว่าเป็น <b>On</b> (1) หรือกดปุ่มลัด <b>Fn + ปุ่มรูปทัชแพด</b> (2) ตำแหน่งปุ่มต่างกันตามยี่ห้อ' },
            { svg: sPorts, cap: 'อุปกรณ์ต่อพ่วงไม่ติด ให้ลองย้ายพอร์ต USB / HDMI (1) หรือถอด Dock / Hub แล้วเสียบตรงเข้าตัวเครื่อง' }
          ]
        }
      ]
    },
    diskc: {
      platforms: [{
        id: 'win', label: 'Windows', steps: [
          { svg: sDiskC, cap: 'เปิด File Explorer → <b>This PC</b> ดูไดรฟ์ C: (1) ถ้าแถบเป็นสีแดงหรือเหลือต่ำกว่า 10 GB เครื่องจะช้า อัปเดตไม่ได้ และ Outlook / OneDrive อาจค้าง' },
          { svg: sStorageTemp, cap: 'Settings → System → Storage → <b>Temporary files</b> ติ๊ก Temporary files, Recycle Bin, Delivery Optimization (1) แล้วกด <b>Remove files</b> (2) ส่วน Downloads ให้เปิดดูก่อน เพราะมีไฟล์ของเราอยู่' },
          { svg: sStorageSense, cap: 'เปิด <b>Storage Sense</b> เป็น On (1) Windows จะล้างไฟล์ขยะให้อัตโนมัติ และดู <b>Cleanup recommendations</b> (2) เพื่อหาไฟล์ใหญ่ที่ไม่ได้ใช้' },
          { svg: sOdFree, cap: 'ไฟล์ใหญ่ที่เก็บใน OneDrive: คลิกขวาโฟลเดอร์ (1) → <b>Free up space</b> (2) ไฟล์ยังอยู่บนคลาวด์ครบ แต่ไม่กินพื้นที่ C: แล้ว' }
        ]
      }]
    },
    font: {
      platforms: [{
        id: 'win', label: 'Word / Windows', steps: [
          { svg: sFontWord, cap: 'คลิกที่ข้อความที่เพี้ยน แล้วดูชื่อฟอนต์ที่แท็บ Home (1) ถ้าเป็น <b>TH SarabunPSK / TH Sarabun New</b> แต่ตัวอักษรหน้าตาไม่ใช่ (2) แปลว่าเครื่องยังไม่มีฟอนต์นี้' },
          { svg: sFontInstall, cap: 'ขอไฟล์ฟอนต์ (.ttf) จากเจ้าหน้าที่ IT แล้วดับเบิลคลิกไฟล์ (1) กด <b>Install</b> (2) จากนั้นปิด Word ทั้งหมดแล้วเปิดเอกสารใหม่ ถ้ากด Install ไม่ได้ (ไม่มีสิทธิ์) ให้แจ้งซ่อม' },
          { svg: sFontEmbed, cap: 'สำหรับคนส่งไฟล์: Word → File → Options → <b>Save</b> (1) ติ๊ก <b>Embed fonts in the file</b> (2) กด OK (3) คนรับเปิดไฟล์แล้วฟอนต์ไม่เพี้ยน หรือส่งเป็น PDF แทน' }
        ]
      }]
    },
    pttwlan: {
      platforms: [
        {
          id: 'win', label: 'Windows', steps: [
            { svg: function () { return sWinForget('PTT-WLAN'); }, cap: 'ถ้าเคยต่อแล้วใช้ไม่ได้ หรือเพิ่งเปลี่ยนรหัสผ่าน: Settings → Network & internet → Wi-Fi → Manage known networks → <b>Forget</b> ที่ PTT-WLAN (1)' },
            { svg: sWlanLogin, cap: 'คลิกไอคอน Wi-Fi เลือก <b>PTT-WLAN</b> (1) ใส่ Username (2) พนักงาน <b>pttgrp\\lngรหัสพนักงาน</b> หรือ <b>peรหัสพนักงาน</b> / พนักงานผู้ช่วย <b>pttgrp\\clngรหัสพนักงาน</b> หรือ <b>olngรหัสพนักงาน</b> Password คือรหัสเข้าเครื่อง แล้วกด OK (3)' }
          ]
        },
        {
          id: 'ios', label: 'iPhone / iPad', steps: [
            { svg: sIosWlanLogin, cap: 'Settings → Wi-Fi → เลือก <b>PTT-WLAN</b> ใส่ Username / Password แบบเดียวกับบนคอม (1) แล้วกด <b>Join</b> (2)' },
            { svg: sIosTrust, cap: 'ถ้าขึ้นหน้า <b>Certificate</b> ขณะอยู่ในบริษัท ให้กด <b>Trust</b> (1) ถ้าต่อไม่ได้ ให้ Forget This Network แล้วลองใหม่' }
          ]
        }
      ]
    },
    lngwlan: {
      pdf: 'manual-wifi-pttlng-wlan.pdf',
      platforms: [
        {
          id: 'win', label: 'Windows', steps: [
            { svg: sLngMore, cap: 'คลิกไอคอน Wi-Fi มุมขวาล่าง (1) กดลูกศร <b>›</b> ข้างปุ่ม Wi-Fi แล้วเลือก <b>More Wi-Fi settings</b> (2)' },
            { svg: sLngKnown, cap: 'เลือก <b>Manage known networks</b> (1)' },
            { svg: sWinForget, cap: 'หา <b>PTTLNG-WLAN</b> แล้วกด <b>Forget</b> (1) ถ้าไม่มีปุ่ม Forget ให้แจ้งซ่อม' },
            { svg: sLngPick, cap: 'คลิกไอคอน Wi-Fi เลือก <b>PTTLNG-WLAN</b> (1) ติ๊ก <b>Connect automatically</b> (2) แล้วกด <b>Connect</b> (3)' },
            { svg: function () { return sWlanLogin('PTTLNG-WLAN'); }, cap: 'ใส่ Username (2) พนักงาน <b>pttgrp\\lng</b> + รหัสพนักงาน หรือ <b>pe</b> + รหัสพนักงาน / พนักงานผู้ช่วย <b>pttgrp\\clng</b> + รหัสพนักงาน หรือ <b>olng</b> + รหัสพนักงาน Password คือรหัสเข้าเครื่อง แล้วกด <b>OK</b> (3) บางเครื่องล็อกอินให้เอง จะไม่ขึ้นช่องนี้' },
            { svg: sLngDone, cap: 'ต้องขึ้น <b>Connected, secured</b> (1) ถ้าถาม <b>Continue connecting?</b> ขณะอยู่ในบริษัท ให้กด <b>Connect</b>' }
          ]
        },
        {
          id: 'ios', label: 'iPhone / iPad', steps: [
            { svg: sIosWifi, cap: 'เปิด Settings → Wi-Fi → แตะปุ่ม <b>ⓘ</b> ท้ายชื่อ PTTLNG-WLAN (1)' },
            { svg: sIosForget, cap: 'แตะ <b>Forget This Network</b> (1) → ยืนยัน <b>Forget</b> (2)' },
            { svg: function () { return sIosWlanLogin('PTTLNG-WLAN'); }, cap: 'เลือก <b>PTTLNG-WLAN</b> ใส่ Username / Password (1) พนักงาน <b>pttgrp\\lng</b> + รหัสพนักงาน หรือ <b>pe</b> + รหัสพนักงาน / พนักงานผู้ช่วย <b>pttgrp\\clng</b> + รหัสพนักงาน หรือ <b>olng</b> + รหัสพนักงาน แล้วกด <b>Join</b> (2) ถ้าขึ้น Certificate ขณะอยู่ในบริษัท ให้กด <b>Trust</b>' }
          ]
        },
        {
          id: 'android', label: 'Android', steps: [
            { svg: sAndList, cap: 'เปิด Settings → Network & internet → Internet → แตะ <b>⚙</b> ท้ายชื่อ PTTLNG-WLAN (1)' },
            { svg: sAndForget, cap: 'แตะ <b>Forget</b> (1) ชื่อเมนูอาจต่างกันตามยี่ห้อมือถือ' },
            { svg: sLngAndLogin, cap: 'เลือก <b>PTTLNG-WLAN</b> ใส่ Username / Password (1) พนักงาน <b>pttgrp\\lng</b> + รหัสพนักงาน หรือ <b>pe</b> + รหัสพนักงาน / พนักงานผู้ช่วย <b>pttgrp\\clng</b> + รหัสพนักงาน หรือ <b>olng</b> + รหัสพนักงาน แล้วกด <b>Connect</b> (2) ถ้าถาม EAP หรือ CA certificate ให้ติดต่อ IT' }
          ]
        }
      ]
    },
    outprofile: {
      platforms: [{
        id: 'win', label: 'Outlook (Windows)', steps: [
          { svg: sMailCp, cap: 'ปิด Outlook ให้หมดก่อน แล้วเปิด <b>Control Panel</b> พิมพ์ Mail ในช่องค้นหา (1) → เลือก <b>Mail (Microsoft Outlook)</b> (2)' },
          { svg: sMailSetup, cap: 'กด <b>Show Profiles...</b> (1)' },
          { svg: function () { return sMailList('add'); }, cap: 'กด <b>Add...</b> (1) ตั้งชื่อโปรไฟล์ใหม่ เช่น Outlook-New (2) แล้วกด OK โปรไฟล์เดิมยังไม่ต้องลบ' },
          { svg: sMailAdd, cap: 'ใส่อีเมลบริษัท (1) → <b>Connect</b> (2) ลงชื่อเข้าใช้ให้เสร็จ จนขึ้น Account successfully added แล้วกด Done' },
          { svg: function () { return sMailList('pick'); }, cap: 'เลือก <b>Always use this profile</b> เป็นโปรไฟล์ใหม่ (1) → OK (2) เปิด Outlook รออีเมลโหลดสักครู่ ถ้ามีไฟล์เก็บอีเมลเก่า (.pst) ให้แจ้ง IT ช่วยย้าย' }
        ]
      }]
    }
  };

  /* ---------- หน้าต่างคู่มือ ---------- */
  const CSS = [
    '.gd-bg{position:fixed;inset:0;background:rgba(4,30,51,.62);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);z-index:210;display:none;align-items:flex-end;justify-content:center}',
    '.gd-bg.show{display:flex}',
    '.gd-card{width:100%;max-width:560px;max-height:94vh;background:#fff;border-radius:22px 22px 0 0;display:flex;flex-direction:column;box-shadow:0 20px 44px -12px rgba(4,30,51,.28);animation:gdUp .22s ease}',
    '@keyframes gdUp{from{transform:translateY(30px);opacity:.4}to{transform:none;opacity:1}}',
    '@media(min-width:640px){.gd-bg{align-items:center;padding:18px}.gd-card{border-radius:22px}}',
    '.gd-head{display:flex;gap:10px;align-items:flex-start;padding:16px 18px 10px}',
    '.gd-ico{flex:0 0 38px;height:38px;border-radius:12px;background:#E0F2FE;display:flex;align-items:center;justify-content:center;font-size:19px}',
    '.gd-title{font-weight:700;font-size:16px;color:#063552;line-height:1.35}',
    '.gd-sub{font-size:12px;color:#64748B}',
    '.gd-x{margin-left:auto;flex:0 0 32px;height:32px;border:none;background:#F1F5F9;border-radius:10px;font-size:15px;cursor:pointer;color:#334155}',
    '.gd-tabs{display:flex;gap:6px;padding:0 18px 10px;flex-wrap:wrap;border-bottom:1px solid #E2E8F0}',
    '.gd-tab{padding:6px 13px;border-radius:999px;border:1.5px solid #CBD5E1;background:#fff;color:#063552;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}',
    '.gd-tab.on{background:#063552;border-color:#063552;color:#fff}',
    '.gd-body{overflow-y:auto;padding:14px 18px 4px;-webkit-overflow-scrolling:touch}',
    '.gd-step{border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;margin-bottom:14px;background:#fff;box-shadow:0 1px 3px rgba(15,23,42,.05)}',
    '.gd-img{background:#F8FAFC;border-bottom:1px solid #E2E8F0}',
    '.gd-img svg,.gd-img img{display:block;width:100%;height:auto}',
    '.gd-cap{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;font-size:13.5px;color:#334155;line-height:1.55}',
    '.gd-num{flex:0 0 24px;height:24px;border-radius:50%;background:#0B5D8C;color:#fff;font-weight:700;font-size:12.5px;display:flex;align-items:center;justify-content:center;margin-top:1px}',
    '.gd-note{font-size:11.5px;color:#64748B;padding:0 2px 10px}',
    '.gd-pdf{display:block;text-align:center;padding:10px;margin-bottom:12px;border:1.5px solid #0B5D8C;border-radius:12px;color:#0B5D8C;font-weight:700;font-size:13.5px;text-decoration:none}',
    '.gd-foot{padding:10px 18px calc(14px + env(safe-area-inset-bottom,0px));border-top:1px solid #E2E8F0}',
    '.gd-cta{width:100%;padding:11px;border-radius:12px;border:none;background:linear-gradient(135deg,#0B5D8C,#063552);color:#fff;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}',
    '.h-guide{background:linear-gradient(135deg,#0B5D8C,#063552)!important;color:#fff!important;border-color:transparent!important}',
    '.h-guide:hover{filter:brightness(1.08)}'
  ].join('\n');

  const ICONS = { printer: '🖨️', wifi: '📶', onedrive: '☁️', ess: '🧾', outlook: '📧', pc: '💻', diskc: '🧹', font: '🔤', pttwlan: '📡', lngwlan: '♻️', outprofile: '🔁' };
  let current = { key: '', plat: 0 };

  function ensureModal() {
    if (document.getElementById('guideModal')) return;
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    const m = document.createElement('div');
    m.id = 'guideModal';
    m.className = 'gd-bg';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.innerHTML =
      '<div class="gd-card">' +
      '<div class="gd-head"><div class="gd-ico" id="gdIco">📖</div><div><div class="gd-title" id="gdTitle"></div>' +
      '<div class="gd-sub">ทำตามทีละขั้น ดูจุดที่มีกรอบสีแดงในภาพ</div></div>' +
      '<button type="button" class="gd-x" aria-label="ปิด" onclick="closeHelpGuide()">✕</button></div>' +
      '<div class="gd-tabs" id="gdTabs"></div>' +
      '<div class="gd-body" id="gdBody"></div>' +
      '<div class="gd-foot"><button type="button" class="gd-cta" id="gdCta">🛠️ ลองแล้วยังไม่หาย เปิดใบแจ้งซ่อมหมวดนี้</button></div>' +
      '</div>';
    m.addEventListener('click', function (ev) { if (ev.target === m) closeHelpGuide(); });
    document.body.appendChild(m);
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && m.classList.contains('show')) closeHelpGuide();
    });
  }

  function defaultPlatform(g) {
    const ua = navigator.userAgent || '';
    const want = /iPhone|iPad|iPod/i.test(ua) ? 'ios' : (/Android/i.test(ua) ? 'android' : 'win');
    const idx = g.platforms.findIndex(function (p) { return p.id === want; });
    return idx >= 0 ? idx : 0;
  }

  function render() {
    const g = GUIDES[current.key];
    const tabs = document.getElementById('gdTabs');
    if (g.platforms.length > 1) {
      tabs.style.display = '';
      tabs.innerHTML = g.platforms.map(function (p, i) {
        return '<button type="button" class="gd-tab' + (i === current.plat ? ' on' : '') + '" onclick="openHelpGuide(\'' + current.key + '\',' + i + ')">' + e(p.label) + '</button>';
      }).join('');
    } else {
      tabs.style.display = 'none';
    }
    const p = g.platforms[current.plat];
    const body = document.getElementById('gdBody');
    body.innerHTML = p.steps.map(function (s, i) {
      const pic = s.img
        ? '<img src="' + e(s.img) + '" alt="ขั้นตอนที่ ' + (i + 1) + '" loading="lazy">'
        : s.svg();
      return '<div class="gd-step"><div class="gd-img">' + pic + '</div>' +
        '<div class="gd-cap"><span class="gd-num">' + (i + 1) + '</span><div>' + s.cap + '</div></div></div>';
    }).join('') +
      (g.pdf ? '<a class="gd-pdf" href="' + e(g.pdf) + '" target="_blank" rel="noopener">📄 เปิดคู่มือฉบับ PDF (พิมพ์ได้ 2 หน้า)</a>' : '') +
      '<div class="gd-note">ภาพประกอบเป็นภาพจำลอง หน้าจอจริงอาจต่างกันเล็กน้อยตามรุ่นและเวอร์ชัน</div>';
    body.scrollTop = 0;
  }

  window.HELP_GUIDES = GUIDES;
  window.hasHelpGuide = function (key) { return !!GUIDES[key]; };
  window.openHelpGuide = function (key, platIdx) {
    const g = GUIDES[key];
    if (!g) return;
    ensureModal();
    current.key = key;
    current.plat = (typeof platIdx === 'number') ? platIdx : defaultPlatform(g);
    const kb = (typeof HELP_KB !== 'undefined' && HELP_KB[key]) ? HELP_KB[key] : null;
    document.getElementById('gdIco').textContent = ICONS[key] || '📖';
    document.getElementById('gdTitle').textContent = kb ? kb.title : 'ขั้นตอนแก้ไขเบื้องต้น';
    document.getElementById('gdCta').onclick = function () {
      closeHelpGuide();
      if (typeof jumpToReportForm === 'function') jumpToReportForm(kb ? kb.cat : '', '');
    };
    render();
    const m = document.getElementById('guideModal');
    m.classList.add('show');
    document.body.style.overflow = 'hidden';
  };
  window.closeHelpGuide = function () {
    const m = document.getElementById('guideModal');
    if (m) m.classList.remove('show');
    document.body.style.overflow = '';
  };
  window.helpGuideButton = function (key) {
    return GUIDES[key]
      ? '<button type="button" class="h-cta h-guide" onclick="openHelpGuide(\'' + key + '\')">📖 ดูขั้นตอนแบบมีภาพประกอบ</button>'
      : '';
  };
})();
