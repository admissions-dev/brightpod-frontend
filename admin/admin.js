(function () {
  'use strict';
  var state = { kind: 'admissions', data: null, current: null };
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  var fmt = function (iso) { return new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }); };
  var api = function (path) {
    var base = (window.BP_CONFIG && BP_CONFIG.apiBase) || '';
    if ((!base || base.charAt(0) === '/') && typeof location !== 'undefined' && location.protocol === 'file:') {
      base = 'http://localhost:3000';
    }
    return String(base).replace(/\/$/, '') + path;
  };

  function call(method, url, body) {
    return fetch(api(url), { method: method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Request failed'); return j; }); });
  }
  function say(t) { $('msg').textContent = t || ''; }

  function load() {
    call('GET', '/api/admin/data').then(function (d) {
      state.data = d;
      $('n-admissions').textContent = '(' + d.admissions.length + ')';
      $('n-enquiries').textContent = '(' + d.enquiries.length + ')';
      render();
    }, function (e) { say(e.message); });
  }

  function mobiles(r) {
    return [r.fatherMobile, r.motherMobile].filter(Boolean);
  }
  function link(num) { var a = el('a', num); a.href = 'tel:+91' + num; return a; }

  function statusSelect(kind, row) {
    var s = el('select');
    s.setAttribute('aria-label', 'Status');
    state.data.statuses[kind].forEach(function (v) { var o = el('option', v); o.value = v; s.appendChild(o); });
    s.value = row.status;
    s.onchange = function () {
      call('PATCH', '/api/admin/' + kind + '/' + row.id, { status: s.value }).then(function (r) { row.status = r.row.status; say(''); }, function (e) { say(e.message); s.value = row.status; });
    };
    return s;
  }

  function render() {
    var kind = state.kind, rows = state.data[kind];
    var q = $('q').value.trim().toLowerCase(), f = $('statusFilter').value;
    rows = rows.filter(function (r) {
      return (!f || r.status === f) && (!q || JSON.stringify(r).toLowerCase().indexOf(q) > -1);
    });
    var head = kind === 'admissions'
      ? ['Reg. no.', 'Received', 'Child', 'Programme', 'Parent / mobile', 'Status', '']
      : ['Received', 'Type', 'Name', 'Mobile', 'Programme', 'Preferred', 'Status', ''];
    var thead = document.querySelector('#table thead'), tbody = document.querySelector('#table tbody');
    thead.innerHTML = ''; tbody.innerHTML = '';
    var tr = el('tr'); head.forEach(function (h) { tr.appendChild(el('th', h)); }); thead.appendChild(tr);
    if (!rows.length) { var e = el('tr'); var c = el('td', 'Nothing here yet.'); c.colSpan = head.length; e.appendChild(c); tbody.appendChild(e); }
    rows.forEach(function (r) {
      var t = el('tr');
      if (kind === 'admissions') {
        t.appendChild(el('td', r.regNo));
        t.appendChild(el('td', fmt(r.createdAt)));
        t.appendChild(el('td', r.childName));
        t.appendChild(el('td', r.programme + ', ' + r.schedule));
        var p = el('td', (r.fatherName || r.motherName) + ' ');
        mobiles(r).forEach(function (m, i) { if (i) p.appendChild(document.createTextNode(', ')); p.appendChild(link(m)); });
        t.appendChild(p);
      } else {
        t.appendChild(el('td', fmt(r.createdAt)));
        t.appendChild(el('td', { enquiry: 'Enquiry', visit: 'Campus visit', demo: 'Demo class' }[r.type] || r.type));
        t.appendChild(el('td', r.name));
        var m = el('td'); m.appendChild(link(r.mobile)); t.appendChild(m);
        t.appendChild(el('td', r.programme));
        t.appendChild(el('td', r.date ? r.date + ' ' + (r.time || '') : ''));
      }
      var s = el('td'); s.appendChild(statusSelect(kind, r)); t.appendChild(s);
      var b = el('td'); var btn = el('button', kind === 'admissions' ? 'View' : 'Notes'); btn.type = 'button';
      btn.onclick = function () { openDetail(kind, r); }; b.appendChild(btn); t.appendChild(b);
      tbody.appendChild(t);
    });
  }

  var LABELS = { regNo: 'Reg. no.', createdAt: 'Received', childName: 'Child', dob: 'Date of birth', gender: 'Gender', joiningDate: 'Joining date', programme: 'Programme', schedule: 'Schedule', fatherName: 'Father', fatherOccupation: 'Father’s occupation', fatherMobile: 'Father’s mobile', motherName: 'Mother', motherOccupation: 'Mother’s occupation', motherMobile: 'Mother’s mobile', email: 'Email', address: 'Address', emergencyName: 'Emergency contact', emergencyMobile: 'Emergency mobile', emergencyRelation: 'Relationship', medical: 'Allergies / medical', signedBy: 'Signed by', place: 'Place', name: 'Name', mobile: 'Mobile', type: 'Type', date: 'Date', time: 'Time' };

  function openDetail(kind, row) {
    state.current = { kind: kind, row: row };
    $('dlg-title').textContent = kind === 'admissions' ? row.regNo + ': ' + row.childName : 'Enquiry: ' + row.name;
    var dl = $('dlg-list'); dl.innerHTML = '';
    Object.keys(LABELS).forEach(function (k) {
      if (row[k] === undefined || row[k] === '') return;
      dl.appendChild(el('dt', LABELS[k]));
      dl.appendChild(el('dd', k === 'createdAt' ? fmt(row[k]) : row[k]));
    });
    $('dlg-notes').value = row.notes || '';
    var s = $('dlg-status'); s.innerHTML = '';
    state.data.statuses[kind].forEach(function (v) { var o = el('option', v); o.value = v; s.appendChild(o); });
    s.value = row.status;
    $('dlg-print').style.display = kind === 'admissions' ? '' : 'none';
    $('detail').showModal();
  }

  $('dlg-close').onclick = function () { $('detail').close(); };
  $('dlg-print').onclick = function () { window.print(); };
  $('dlg-save').onclick = function () {
    var c = state.current;
    call('PATCH', '/api/admin/' + c.kind + '/' + c.row.id, { status: $('dlg-status').value, notes: $('dlg-notes').value }).then(function (r) {
      c.row.status = r.row.status; c.row.notes = r.row.notes; $('detail').close(); render();
    }, function (e) { say(e.message); });
  };
  $('dlg-delete').onclick = function () {
    var c = state.current;
    if (!confirm('Delete this record permanently? This cannot be undone.')) return;
    call('DELETE', '/api/admin/' + c.kind + '/' + c.row.id).then(function () { $('detail').close(); load(); }, function (e) { say(e.message); });
  };

  function setKind(k) {
    state.kind = k;
    ['admissions', 'enquiries'].forEach(function (x) { $('tab-' + x).setAttribute('aria-pressed', x === k); });
    $('csv').href = api('/api/admin/export/' + k + '.csv');
    var sf = $('statusFilter'); sf.innerHTML = '';
    var all = el('option', 'All statuses'); all.value = ''; sf.appendChild(all);
    state.data.statuses[k].forEach(function (v) { var o = el('option', v); o.value = v; sf.appendChild(o); });
    render();
  }
  $('tab-admissions').onclick = function () { setKind('admissions'); };
  $('tab-enquiries').onclick = function () { setKind('enquiries'); };
  $('q').oninput = render;
  $('statusFilter').onchange = render;

  call('GET', '/api/admin/data').then(function (d) {
    state.data = d;
    $('n-admissions').textContent = '(' + d.admissions.length + ')';
    $('n-enquiries').textContent = '(' + d.enquiries.length + ')';
    setKind('admissions');
  }, function (e) { say(e.message); });
})();
