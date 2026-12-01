/* ISPN — registration form. Builds the fields for the chosen profile type
   from the shared data model, validates, and saves to the preview store.
   Copyright (c) Ayush Patel. All rights reserved. */
(function () {
  'use strict';

  var ISPN = window.ISPN;
  var form = document.getElementById('join-form');
  if (!ISPN || !form) return;

  var esc = ISPN.esc, icon = ISPN.icon;
  var fieldsBox = document.getElementById('join-fields');
  var success = document.getElementById('join-success');
  var notice = document.getElementById('join-notice');
  var consent = document.getElementById('f-consent');
  var consentErr = document.getElementById('err-consent');
  var values = {};          // survives switching between profile types
  var GROUPS = { study: 'Study plans', fresher: 'Education & goals', experienced: 'Experience', network: 'Your work in Korea' };

  function currentDb() {
    return form.querySelector('input[name="db"]:checked').value;
  }

  /* ---------- Rendering ---------- */
  function control(f, value) {
    var id = 'f-' + f.id;
    var described = (f.hint ? 'hint-' + f.id + ' ' : '') + 'err-' + f.id;
    var common = ' id="' + id + '" name="' + f.id + '" aria-describedby="' + described + '"' + (f.required ? ' aria-required="true"' : '');

    if (f.type === 'select' || f.type === 'major') {
      var opts = f.type === 'major'
        ? ISPN.MAJORS.map(function (m) { return { v: m.id, l: m.label }; })
        : f.options.map(function (o) { return { v: o, l: o }; });
      return '<select class="select"' + common + '><option value="">Select…</option>' +
        opts.map(function (o) {
          return '<option value="' + esc(o.v) + '"' + (o.v === value ? ' selected' : '') + '>' + esc(o.l) + '</option>';
        }).join('') + '</select>';
    }
    if (f.type === 'textarea') {
      return '<textarea class="textarea"' + common + ' maxlength="' + f.max + '" rows="3">' + esc(value || '') + '</textarea>' +
        '<span class="counter" id="count-' + f.id + '" aria-hidden="true">' + (value || '').length + ' / ' + f.max + '</span>';
    }
    if (f.type === 'checks') {
      var chosen = value || [];
      return '<div class="chips" role="group" aria-labelledby="label-' + f.id + '" aria-describedby="' + described + '" id="' + id + '">' +
        f.options.map(function (o) {
          return '<label class="chip"><input type="checkbox" name="' + f.id + '" value="' + esc(o) + '"' +
            (chosen.indexOf(o) > -1 ? ' checked' : '') + '><span>' + esc(o) + '</span></label>';
        }).join('') + '</div>';
    }
    var type = f.type === 'tags' ? 'text' : f.type;
    var shown = Array.isArray(value) ? value.join(', ') : (value == null ? '' : value);
    return '<input class="input" type="' + type + '"' + common +
      (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : '') +
      (f.autocomplete ? ' autocomplete="' + f.autocomplete + '"' : '') +
      (f.type === 'number' ? ' inputmode="numeric" min="' + f.min + '" max="' + f.max + '"' : '') +
      ' value="' + esc(shown) + '">';
  }

  function fieldHtml(f) {
    var isGroup = f.type === 'checks';
    var labelInner = esc(f.label) +
      (f.required ? '<span class="req" aria-hidden="true">*</span>' : '<span class="opt">Optional</span>') +
      (f.personal ? '<span class="lock" title="Hidden from partners">' + icon('lock') + '<span class="sr-only"> (hidden from partners)</span></span>' : '');
    return '<div class="field' + (f.wide ? ' field-wide' : '') + '" data-field="' + f.id + '">' +
      (isGroup
        ? '<span class="label" id="label-' + f.id + '">' + labelInner + '</span>'
        : '<label for="f-' + f.id + '">' + labelInner + '</label>') +
      control(f, values[f.id]) +
      (f.hint ? '<p class="hint" id="hint-' + f.id + '">' + esc(f.hint) + '</p>' : '') +
      '<p class="error" id="err-' + f.id + '" hidden></p></div>';
  }

  function render() {
    var dbId = currentDb();
    var db = ISPN.byId(ISPN.DATABASES, dbId);
    var all = ISPN.fieldsFor(dbId);
    var own = db.fields.length;
    var common = all.length - own - 3;
    var html = '<p class="field-group-title">About you</p>';
    all.forEach(function (f, i) {
      if (i === common) html += '<p class="field-group-title">' + esc(GROUPS[dbId]) + '</p>';
      if (i === common + own) html += '<p class="field-group-title">Highlights</p>';
      html += fieldHtml(f);
    });
    fieldsBox.innerHTML = html;
    renderAside(db);
  }

  function renderAside(db) {
    document.getElementById('aside-db').textContent = db.label;
    var viewers = ISPN.ROLES.filter(function (r) { return r.id !== 'admin' && r.dbs.indexOf(db.id) > -1; });
    document.getElementById('aside-viewers').innerHTML = viewers.map(function (r) {
      return '<li><span>' + icon(r.icon) + '</span><div>' + esc(r.label === 'Company in India' ? 'Companies in India' : r.label + 's') +
        '<small>' + esc(r.scope) + '</small></div></li>';
    }).join('') +
      '<li class="is-admin"><span>' + icon('shield') + '</span><div>ISPN / Embassy admins<small>Verification and oversight</small></div></li>';
  }

  /* ---------- Reading & validating ---------- */
  function readField(f) {
    if (f.type === 'checks') {
      return Array.prototype.map.call(
        fieldsBox.querySelectorAll('input[name="' + f.id + '"]:checked'), function (el) { return el.value; });
    }
    var el = document.getElementById('f-' + f.id);
    var raw = el ? el.value.trim() : '';
    if (f.type === 'tags') {
      var seen = {};
      return raw.split(',').map(function (s) { return s.trim(); }).filter(function (s) {
        var key = s.toLowerCase();
        if (!s || seen[key]) return false;
        seen[key] = true;
        return true;
      }).slice(0, 8);
    }
    return raw;
  }

  function snapshot() {
    ISPN.fieldsFor(currentDb()).forEach(function (f) {
      if (document.querySelector('[data-field="' + f.id + '"]')) values[f.id] = readField(f);
    });
  }

  function problem(f, v) {
    var empty = Array.isArray(v) ? v.length === 0 : v === '';
    if (empty) {
      if (!f.required) return '';
      if (f.type === 'select' || f.type === 'major') return 'Select an option.';
      if (f.type === 'checks') return 'Choose at least one.';
      if (f.type === 'tags') return 'Add at least one skill.';
      return 'Enter your ' + f.label.toLowerCase().replace(' / ', ' or ') + '.';
    }
    if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter a valid email, like name@example.com.';
    if (f.type === 'url' && !/^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(v)) return 'Enter a full link starting with https://';
    if (f.type === 'number') {
      var n = Number(v);
      if (!/^\d+$/.test(v) || n < f.min || n > f.max) return 'Enter a whole number from ' + f.min + ' to ' + f.max + '.';
    }
    return '';
  }

  function showError(id, message) {
    var err = document.getElementById('err-' + id);
    var el = document.getElementById('f-' + id);
    if (err) {
      err.hidden = !message;
      err.textContent = message;
    }
    if (el) {
      if (message) el.setAttribute('aria-invalid', 'true');
      else el.removeAttribute('aria-invalid');
    }
  }

  function validate() {
    var first = null;
    ISPN.fieldsFor(currentDb()).forEach(function (f) {
      var message = problem(f, values[f.id]);
      showError(f.id, message);
      if (message && !first) {
        first = f.type === 'checks'
          ? fieldsBox.querySelector('input[name="' + f.id + '"]')
          : document.getElementById('f-' + f.id);
      }
    });
    var consentMsg = consent.checked ? '' : 'Tick the box to give your consent.';
    consentErr.hidden = !consentMsg;
    consentErr.textContent = consentMsg;
    if (consentMsg) consent.setAttribute('aria-invalid', 'true'); else consent.removeAttribute('aria-invalid');
    if (consentMsg && !first) first = consent;
    return first;
  }

  /* ---------- Success ---------- */
  function showSuccess(profile) {
    var db = ISPN.byId(ISPN.DATABASES, profile.db);
    document.getElementById('success-text').innerHTML = profile.saved
      ? 'Profile <strong>' + esc(profile.id) + '</strong> was saved in this browser with the status <strong>Pending</strong>. ' +
        'In the live platform, ISPN admins verify each profile before matched partners can see it.'
      : 'This browser blocked local storage, so the preview could not keep profile <strong>' + esc(profile.id) + '</strong>. Your entries were valid.';
    var rows = [
      ['Profile ID', profile.id], ['Database', db.label],
      ['Major', ISPN.majorLabel(profile.major)], ['Based in', profile.city + ', ' + profile.country],
      ['Listed as', ISPN.headline(profile)], ['Status', 'Pending verification']
    ];
    document.getElementById('success-summary').innerHTML = rows.map(function (r) {
      return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
    }).join('');
    form.hidden = true;
    notice.hidden = true;
    success.hidden = false;
    success.focus();
    success.scrollIntoView({ block: 'start' });
  }

  /* ---------- Events ---------- */
  form.addEventListener('change', function (e) {
    if (e.target.name === 'db') {
      snapshot();
      render();
    }
  });

  fieldsBox.addEventListener('input', function (e) {
    var holder = e.target.closest('[data-field]');
    if (!holder) return;
    var id = holder.getAttribute('data-field');
    var counter = document.getElementById('count-' + id);
    if (counter) counter.textContent = e.target.value.length + ' / ' + e.target.maxLength;
    var err = document.getElementById('err-' + id);
    if (err && !err.hidden) showError(id, '');
  });

  consent.addEventListener('change', function () {
    if (consent.checked) {
      consentErr.hidden = true;
      consent.removeAttribute('aria-invalid');
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    snapshot();
    var firstInvalid = validate();
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    var dbId = currentDb();
    var profile = { db: dbId };
    ISPN.fieldsFor(dbId).forEach(function (f) {
      profile[f.id] = f.type === 'number' ? Number(values[f.id]) : values[f.id];
    });
    showSuccess(ISPN.store.add(profile));
  });

  document.getElementById('join-again').addEventListener('click', function () {
    values = {};
    consent.checked = false;
    success.hidden = true;
    form.hidden = false;
    notice.hidden = false;
    render();
    form.scrollIntoView({ block: 'start' });
    document.getElementById('f-name').focus();
  });

  /* ---------- Start ---------- */
  var wanted = new URLSearchParams(window.location.search).get('type');
  var radio = wanted && form.querySelector('input[name="db"][value="' + wanted.replace(/[^a-z]/g, '') + '"]');
  if (radio) radio.checked = true;
  render();
})();
