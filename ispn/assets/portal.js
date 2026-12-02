/* ISPN — portal preview: role switching, the Tier 1 ISPN admin panel and the
   role-based views (Advisor, Tier 2, Tier 3).
   Copyright (c) Ayush Patel. All rights reserved. */
(function () {
  'use strict';

  var ISPN = window.ISPN;
  var summary = document.getElementById('role-summary');
  if (!ISPN || !summary) return;

  var esc = ISPN.esc, icon = ISPN.icon, store = ISPN.store;
  var $ = function (id) { return document.getElementById(id); };
  var dialog = $('profile-dialog');

  var state = { role: 'admin', scope: {}, db: {}, search: '' };
  ISPN.ROLES.forEach(function (r) {
    state.scope[r.id] = (r.defaults || []).slice();
    state.db[r.id] = r.dbs[0];
  });

  function role() { return ISPN.byId(ISPN.ROLES, state.role); }
  function dbOf(p) { return ISPN.byId(ISPN.DATABASES, p.db); }
  function place(p) { return p.city + ', ' + p.country; }
  function statusTag(p) {
    return p.status === 'verified'
      ? '<span class="tag tag-ok">' + icon('check') + 'Verified</span>'
      : '<span class="tag tag-wait">Pending</span>';
  }
  function haystack(p) {
    return [p.name, p.id, ISPN.headline(p), ISPN.majorLabel(p.major), p.summary, p.city, p.country,
      (p.skills || []).join(' '), p.research, p.roles, p.title, p.degree, p.sector, p.organisation,
      (p.openTo || []).join(' ')].join(' ').toLowerCase();
  }
  function matches(p, query) {
    return !query || haystack(p).indexOf(query.toLowerCase()) > -1;
  }

  /* ---------- Role summary ---------- */
  function renderSummary() {
    var r = role();
    summary.innerHTML =
      '<div class="rs-role"><dt>Role</dt><dd><span class="tier-badge tier-' + r.tier + '">' + esc(r.tier ? 'Tier ' + r.tier : r.badge) + '</span>' + esc(r.label) + '</dd></div>' +
      '<div><dt>Accessible data</dt><dd>' + esc(r.data) + '</dd></div>' +
      '<div><dt>Filtering scope</dt><dd>' + esc(r.scope) + '</dd></div>' +
      '<div><dt>Control level</dt><dd>' + esc(r.control) + '</dd></div>';
  }

  /* ---------- Tier 1: admin panel ---------- */
  function renderStats(all) {
    var pending = all.filter(function (p) { return p.status !== 'verified'; }).length;
    var tiles = [{ label: 'Total profiles', value: all.length, sub: (all.length - pending) + ' verified', icon: 'database', lead: true }];
    ISPN.DATABASES.forEach(function (d) {
      var mine = all.filter(function (p) { return p.db === d.id; });
      var wait = mine.filter(function (p) { return p.status !== 'verified'; }).length;
      tiles.push({ label: d.short, value: mine.length, sub: wait ? wait + ' pending' : 'All verified', icon: d.icon });
    });
    tiles.push({ label: 'Awaiting verification', value: pending, icon: 'user-check', warn: pending > 0,
      sub: !pending ? 'Nothing to review' : state.role === 'admin' ? 'Review below' : 'With ISPN admins' });
    $('overview-stats').innerHTML = tiles.map(function (t) {
      return '<div class="stat' + (t.lead ? ' stat-lead' : '') + (t.warn ? ' stat-warn' : '') + '">' +
        '<span class="stat-ico">' + icon(t.icon) + '</span>' +
        '<p class="stat-label">' + esc(t.label) + '</p>' +
        '<p class="stat-value">' + t.value + '</p>' +
        '<p class="stat-sub">' + esc(t.sub) + '</p></div>';
    }).join('');
  }

  function renderMajors(all) {
    var rows = ISPN.MAJORS.map(function (m) {
      return { label: m.label, n: all.filter(function (p) { return p.major === m.id; }).length };
    }).filter(function (r) { return r.n > 0; }).sort(function (a, b) { return b.n - a.n; });
    var max = rows.length ? rows[0].n : 1;
    $('admin-majors').innerHTML = rows.map(function (r) {
      return '<li title="' + esc(r.label) + ': ' + r.n + (r.n === 1 ? ' profile' : ' profiles') + '">' +
        '<span class="bar-label">' + esc(r.label) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + (r.n / max * 100).toFixed(1) + '%"></span></span>' +
        '<span class="bar-value">' + r.n + '</span></li>';
    }).join('');
  }

  function renderRequests(all) {
    var list = store.requests();
    var box = $('admin-requests');
    if (!list.length) {
      box.innerHTML = '<li class="requests-empty">' + icon('send') +
        '<span>No requests yet. Switch to a partner role and choose <strong>Request introduction</strong> on a profile to see it arrive here.</span></li>';
      return;
    }
    box.innerHTML = list.map(function (req) {
      var p = ISPN.byId(all, req.profile);
      var r = ISPN.byId(ISPN.ROLES, req.role);
      if (!p || !r) return '';
      return '<li><span class="req-ico">' + icon(r.icon) + '</span><div><strong>' + esc(r.label) + '</strong> asked to meet ' +
        '<button class="linkish" type="button" data-view="' + esc(p.id) + '">' + esc(p.name) + '</button>' +
        '<small>' + esc(p.id) + ' · ' + esc(ISPN.headline(p)) + '</small></div></li>';
    }).join('');
  }

  function adminFiltered(all) {
    var q = $('a-search').value.trim(), db = $('a-db').value, major = $('a-major').value, status = $('a-status').value;
    return all.filter(function (p) {
      return (!db || p.db === db) && (!major || p.major === major) && (!status || p.status === status) && matches(p, q);
    });
  }

  function renderTable(all) {
    var rows = adminFiltered(all);
    $('admin-rows').innerHTML = rows.map(function (p) {
      var verified = p.status === 'verified';
      return '<tr>' +
        '<td class="mono">' + esc(p.id) + '</td>' +
        '<th scope="row"><span class="cell-name">' + esc(p.name) + (p.local ? '<span class="tag tag-plain">Added here</span>' : '') + '</span>' +
          '<span class="cell-sub">' + esc(p.email) + '</span></th>' +
        '<td>' + esc(dbOf(p).short) + '<span class="cell-sub">' + esc(ISPN.headline(p)) + '</span></td>' +
        '<td>' + esc(ISPN.majorLabel(p.major)) + '</td>' +
        '<td>' + esc(place(p)) + '</td>' +
        '<td>' + statusTag(p) + '</td>' +
        '<td class="cell-actions">' +
          '<button class="btn btn-ghost btn-xs" type="button" data-view="' + esc(p.id) + '" aria-label="View ' + esc(p.name) + '">View</button>' +
          '<button class="btn btn-ghost btn-xs" type="button" data-status="' + esc(p.id) + '" data-to="' + (verified ? 'pending' : 'verified') + '" aria-label="' +
            (verified ? 'Mark ' + esc(p.name) + ' as pending' : 'Verify ' + esc(p.name)) + '">' + (verified ? 'Unverify' : 'Verify') + '</button>' +
        '</td></tr>';
    }).join('');
    $('admin-empty').hidden = rows.length > 0;
    $('admin-count').textContent = 'Showing ' + rows.length + ' of ' + all.length + ' profiles';
    return rows;
  }

  function renderAdmin() {
    var all = store.list();
    renderMajors(all);
    renderRequests(all);
    renderTable(all);
  }

  function exportCsv() {
    var rows = adminFiltered(store.list());
    var head = ['ID', 'Database', 'Name', 'Email', 'Major', 'City', 'Country', 'Status', 'Listed as', 'Skills'];
    var cell = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    var lines = [head.map(cell).join(',')].concat(rows.map(function (p) {
      return [p.id, dbOf(p).label, p.name, p.email, ISPN.majorLabel(p.major), p.city, p.country, p.status,
        ISPN.headline(p), (p.skills || []).join('; ')].map(cell).join(',');
    }));
    var url = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    var a = document.createElement('a');
    a.href = url;
    a.download = 'ispn-profiles-preview.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* ---------- Advisor and partners: role-based views ---------- */
  function renderScope() {
    var r = role(), chosen = state.scope[r.id];
    $('scope-title').textContent = r.tier === 3 ? 'Access scope · field expertise' : 'Access scope · majors';
    $('scope-chips').innerHTML = ISPN.MAJORS.map(function (m) {
      return '<label class="chip"><input type="checkbox" name="scope" value="' + m.id + '"' +
        (chosen.indexOf(m.id) > -1 ? ' checked' : '') + '><span>' + esc(m.label) + '</span></label>';
    }).join('');
    $('scope-count').textContent = chosen.length + ' of ' + ISPN.MAJORS.length + ' selected';
  }

  function renderTabs() {
    var r = role();
    $('db-tabs').innerHTML = ISPN.DATABASES.map(function (d) {
      var open = r.dbs.indexOf(d.id) > -1;
      return '<label class="chip"' + (open ? '' : ' title="Not available to this role"') + '>' +
        '<input type="radio" name="dbtab" value="' + d.id + '"' + (state.db[r.id] === d.id ? ' checked' : '') + (open ? '' : ' disabled') + '>' +
        '<span>' + icon(open ? d.icon : 'lock') + esc(d.short) + (open ? '' : '<span class="sr-only"> (locked for this role)</span>') + '</span></label>';
    }).join('');
  }

  function facts(p) {
    if (p.db === 'study') return [['Research', p.research], ['Korean', p.korean]];
    if (p.db === 'network') return [['Organisation', p.organisation], ['In Korea', p.yearsInKorea + ' yrs'], ['Open to', (p.openTo || []).join(', ')]];
    return [['Target roles', p.roles], ['Korean', p.korean], ['Visa', p.visa]];
  }

  function requestButton(p) {
    var on = store.hasRequest(state.role, p.id);
    return '<button class="btn ' + (on ? 'btn-ghost is-requested' : 'btn-primary') + ' btn-sm" type="button" data-request="' + esc(p.id) + '" aria-pressed="' + on + '">' +
      icon(on ? 'check' : 'send') + (on ? 'Introduction requested' : 'Request introduction') + '</button>';
  }

  function renderCards() {
    var r = role(), scope = state.scope[r.id], dbId = state.db[r.id];
    var db = ISPN.byId(ISPN.DATABASES, dbId);
    var list = store.list().filter(function (p) {
      return p.status === 'verified' && p.db === dbId && scope.indexOf(p.major) > -1 && matches(p, state.search);
    });
    $('scoped-cards').innerHTML = list.map(function (p) {
      return '<article class="pcard">' +
        '<header><span class="pcard-id">' + icon(db.icon) + esc(p.id) + '</span>' + statusTag(p) + '</header>' +
        '<h3>' + esc(ISPN.headlineParts(p)[0]) + '</h3>' +
        '<p class="pcard-sub">' + esc(ISPN.headlineParts(p)[1]) + '</p>' +
        '<p class="pcard-major">' + esc(ISPN.majorLabel(p.major)) + ' · ' + esc(place(p)) + '</p>' +
        '<p class="pcard-summary">' + esc(p.summary) + '</p>' +
        '<dl class="pcard-facts">' + facts(p).map(function (f) {
          return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>';
        }).join('') + '</dl>' +
        '<ul class="pcard-tags">' + (p.skills || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
        '<footer><button class="btn btn-ghost btn-sm" type="button" data-view="' + esc(p.id) + '" aria-label="View profile ' + esc(p.id) + '">View profile</button>' +
        requestButton(p) + '</footer></article>';
    }).join('');

    var empty = $('scoped-empty');
    empty.hidden = list.length > 0;
    if (!scope.length) {
      empty.innerHTML = icon('lock') + '<h3>No scope selected</h3><p>Profiles are unlocked strictly by major alignment. Select at least one major above.</p>';
    } else if (!list.length) {
      empty.innerHTML = icon('search') + '<h3>No matching profiles</h3><p>No verified ' + esc(db.short.toLowerCase()) + ' profiles match this scope' +
        (state.search ? ' and search' : '') + ' yet.</p>';
    }
    $('scoped-count').innerHTML = scope.length
      ? '<strong>' + list.length + '</strong> ' + (list.length === 1 ? 'verified profile' : 'verified profiles') + ' in <strong>' + esc(db.label) + '</strong> within your scope'
      : 'Select a major to unlock matched profiles';
  }

  function renderScoped() {
    renderScope();
    renderTabs();
    renderCards();
  }

  /* ---------- Profile dialog ---------- */
  function showProfile(id) {
    var p = ISPN.byId(store.list(), id);
    if (!p) return;
    var admin = state.role === 'admin';
    var fields = ISPN.fieldsFor(p.db).filter(function (f) {
      return admin || !f.personal;
    });
    var rows = fields.map(function (f) {
      var v = p[f.id];
      if (f.type === 'major') v = ISPN.majorLabel(v);
      if (Array.isArray(v)) v = v.join(', ');
      if (v === '' || v == null) return '';
      return '<div' + (f.wide ? ' class="wide"' : '') + '><dt>' + esc(f.label) + (f.personal ? icon('lock') : '') + '</dt><dd>' + esc(v) + '</dd></div>';
    }).join('');
    $('dialog-body').innerHTML =
      '<p class="dialog-kicker">' + icon(dbOf(p).icon) + esc(dbOf(p).label) + ' · ' + esc(p.id) + '</p>' +
      '<h2 id="dialog-title">' + esc(admin ? p.name : ISPN.headline(p)) + '</h2>' +
      '<p class="dialog-sub">' + (admin ? esc(ISPN.headline(p)) + ' · ' : '') + statusTag(p) + '</p>' +
      '<dl class="dialog-fields">' + rows + '</dl>' +
      (admin ? '' :
        '<div class="dialog-locked">' + icon('lock') + '<p><strong>Personal details are protected.</strong> Name, email and links are shared by ISPN once an introduction is accepted.</p></div>' +
        '<div class="dialog-actions">' + requestButton(p) + '</div>');
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }
  function closeProfile() {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  /* ---------- Wiring ---------- */
  function render() {
    var admin = state.role === 'admin';
    renderSummary();
    var overview = role().dbs.length === ISPN.DATABASES.length;   // ISPN Admin and the Embassy advisor
    $('overview-stats').hidden = !overview;
    if (overview) renderStats(store.list());
    $('view-admin').hidden = !admin;
    $('view-scoped').hidden = admin;
    if (admin) renderAdmin(); else renderScoped();
  }

  document.querySelectorAll('input[name="role"]').forEach(function (input) {
    input.addEventListener('change', function () {
      state.role = input.value;
      state.search = '';
      $('s-search').value = '';
      try { window.history.replaceState(null, '', '?role=' + state.role); } catch (e) { /* file:// */ }
      render();
    });
  });

  ['a-search', 'a-db', 'a-major', 'a-status'].forEach(function (id) {
    $(id).addEventListener('input', function () { renderTable(store.list()); });
  });
  $('admin-export').addEventListener('click', exportCsv);
  $('admin-reset').addEventListener('click', function () {
    if (window.confirm('Reset the preview? This removes profiles, verification changes and requests saved in this browser.')) {
      store.reset();
      render();
    }
  });

  $('scope-chips').addEventListener('change', function () {
    state.scope[state.role] = Array.prototype.map.call(
      $('scope-chips').querySelectorAll('input:checked'), function (el) { return el.value; });
    $('scope-count').textContent = state.scope[state.role].length + ' of ' + ISPN.MAJORS.length + ' selected';
    renderCards();
  });
  $('db-tabs').addEventListener('change', function (e) {
    state.db[state.role] = e.target.value;
    renderCards();
  });
  $('s-search').addEventListener('input', function (e) {
    state.search = e.target.value.trim();
    renderCards();
  });

  document.addEventListener('click', function (e) {
    var view = e.target.closest('[data-view]');
    if (view) { showProfile(view.getAttribute('data-view')); return; }

    var status = e.target.closest('[data-status]');
    if (status) {
      store.setStatus(status.getAttribute('data-status'), status.getAttribute('data-to'));
      render();
      return;
    }

    var request = e.target.closest('[data-request]');
    if (request) {
      var id = request.getAttribute('data-request');
      store.toggleRequest(state.role, id);
      var inDialog = !!request.closest('dialog');
      renderCards();
      if (inDialog) {
        request.outerHTML = requestButton(ISPN.byId(store.list(), id));
        dialog.querySelector('[data-request]').focus();
      } else {
        var again = document.querySelector('#scoped-cards [data-request="' + id + '"]');
        if (again) again.focus();
      }
    }
  });

  $('dialog-close').addEventListener('click', closeProfile);
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) closeProfile();      // click on the backdrop
  });

  /* ---------- Start ---------- */
  $('a-db').insertAdjacentHTML('beforeend', ISPN.DATABASES.map(function (d) {
    return '<option value="' + d.id + '">' + esc(d.label) + '</option>';
  }).join(''));
  $('a-major').insertAdjacentHTML('beforeend', ISPN.MAJORS.map(function (m) {
    return '<option value="' + m.id + '">' + esc(m.label) + '</option>';
  }).join(''));

  var wanted = new URLSearchParams(window.location.search).get('role');
  if (wanted && ISPN.byId(ISPN.ROLES, wanted)) {
    state.role = wanted;
    document.querySelector('input[name="role"][value="' + wanted + '"]').checked = true;
  }
  render();
})();
