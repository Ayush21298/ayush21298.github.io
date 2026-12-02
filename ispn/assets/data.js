/* ISPN — data model: major taxonomy, four profile structures, access roles
   and a browser-local store used by the preview build.
   Copyright (c) Ayush Patel. All rights reserved. */
(function () {
  'use strict';

  /* ---------- Major-tagging taxonomy ---------- */
  var MAJORS = [
    { id: 'cs', label: 'Computer Science & AI' },
    { id: 'ee', label: 'Electronics & Semiconductors' },
    { id: 'me', label: 'Mechanical & Automotive' },
    { id: 'chem', label: 'Chemical & Materials' },
    { id: 'bio', label: 'Biotechnology & Life Sciences' },
    { id: 'energy', label: 'Energy & Environment' },
    { id: 'biz', label: 'Business & Management' },
    { id: 'design', label: 'Design & Media' },
    { id: 'hum', label: 'Humanities & Korean Studies' }
  ];

  var KOREAN = ['None yet', 'TOPIK 1–2', 'TOPIK 3–4', 'TOPIK 5–6'];
  var COUNTRIES = ['India', 'South Korea', 'Other'];

  /* ---------- Fields shared by every profile ---------- */
  var COMMON = [
    { id: 'name', label: 'Full name', type: 'text', required: true, personal: true, autocomplete: 'name' },
    { id: 'email', label: 'Email address', type: 'email', required: true, personal: true, autocomplete: 'email' },
    { id: 'country', label: 'Currently based in', type: 'select', required: true, options: COUNTRIES },
    { id: 'city', label: 'City', type: 'text', required: true, autocomplete: 'address-level2' },
    { id: 'major', label: 'Primary major / field', type: 'major', required: true,
      hint: 'Partners only see profiles that match the majors in their access scope.' }
  ];

  var CLOSING = [
    { id: 'skills', label: 'Key skills', type: 'tags', wide: true, required: true,
      hint: 'Separate with commas, up to 8.', placeholder: 'e.g. Python, Circuit design, Market research' },
    { id: 'summary', label: 'Short summary', type: 'textarea', wide: true, max: 280,
      hint: 'One or two sentences a partner would read first.' },
    { id: 'link', label: 'LinkedIn or portfolio URL', type: 'url', wide: true, personal: true, placeholder: 'https://' }
  ];

  /* ---------- The four database pillars ---------- */
  var DATABASES = [
    {
      id: 'study', code: 'ST', icon: 'cap',
      label: 'Study Opportunity Seekers', short: 'Study seekers', one: 'Study seeker',
      blurb: 'Students pursuing Korean university admissions.',
      fields: [
        { id: 'degreeTarget', label: 'Degree target', type: 'select', required: true,
          options: ['Bachelor’s', 'Master’s', 'PhD', 'Integrated MS–PhD', 'Postdoctoral', 'Korean language programme'] },
        { id: 'intake', label: 'Intended intake', type: 'select', required: true,
          options: ['Spring 2027', 'Fall 2027', 'Spring 2028', 'Fall 2028 or later'] },
        { id: 'qualification', label: 'Highest qualification', type: 'select', required: true,
          options: ['High school', 'Bachelor’s', 'Master’s', 'PhD'] },
        { id: 'institution', label: 'Current / most recent institution', type: 'text', required: true },
        { id: 'research', label: 'Research interests', type: 'text', wide: true, required: true,
          hint: 'Professors are matched on these.', placeholder: 'e.g. Battery materials, solid-state electrolytes' },
        { id: 'korean', label: 'Korean proficiency', type: 'select', required: true, options: KOREAN }
      ]
    },
    {
      id: 'fresher', code: 'FR', icon: 'briefcase',
      label: 'Fresher Job Seekers', short: 'Freshers', one: 'Fresher',
      blurb: 'Entry-level graduates seeking roles in Korea.',
      fields: [
        { id: 'degree', label: 'Degree', type: 'text', required: true, placeholder: 'e.g. M.S. Computer Science' },
        { id: 'institution', label: 'Institution', type: 'text', required: true },
        { id: 'gradYear', label: 'Graduation year', type: 'select', required: true,
          options: ['2025', '2026', '2027', '2028'] },
        { id: 'korean', label: 'Korean proficiency', type: 'select', required: true, options: KOREAN },
        { id: 'roles', label: 'Preferred roles', type: 'text', wide: true, required: true,
          placeholder: 'e.g. Backend engineer, ML engineer' },
        { id: 'visa', label: 'Visa status', type: 'select', required: true,
          options: ['Not in Korea yet', 'D-2 (Student)', 'D-10 (Job seeker)', 'Other'] }
      ]
    },
    {
      id: 'experienced', code: 'EX', icon: 'trending',
      label: 'Experienced Job Seekers', short: 'Experienced', one: 'Experienced professional',
      blurb: 'Skilled professionals exploring career advancement.',
      fields: [
        { id: 'title', label: 'Current role / title', type: 'text', required: true },
        { id: 'years', label: 'Years of experience', type: 'number', required: true, min: 1, max: 50 },
        { id: 'employer', label: 'Current employer', type: 'text', personal: true,
          hint: 'Never shown to partners.' },
        { id: 'korean', label: 'Korean proficiency', type: 'select', required: true, options: KOREAN },
        { id: 'roles', label: 'Target roles', type: 'text', wide: true, required: true,
          placeholder: 'e.g. Process integration lead' },
        { id: 'visa', label: 'Visa status', type: 'select', required: true,
          options: ['Not in Korea yet', 'E-7 (Professional)', 'E-3 (Research)', 'F-2 (Resident)', 'F-5 (Permanent resident)', 'D-10 (Job seeker)', 'Other'] }
      ]
    },
    {
      id: 'network', code: 'NW', icon: 'network',
      label: 'Professional Network in Korea', short: 'Korea network', one: 'Network expert',
      blurb: 'Field-specific experts organized by domain.',
      fields: [
        { id: 'sector', label: 'Sector', type: 'select', required: true,
          options: ['Engineering', 'Research', 'Business'] },
        { id: 'yearsInKorea', label: 'Years in Korea', type: 'number', required: true, min: 0, max: 60 },
        { id: 'title', label: 'Role / title', type: 'text', required: true },
        { id: 'organisation', label: 'Organisation', type: 'text', required: true,
          hint: 'Shown to partners as an organisation type only.' },
        { id: 'openTo', label: 'Open to', type: 'checks', wide: true, required: true,
          options: ['Mentorship', 'Advisory', 'B2B collaboration', 'Speaking'] }
      ]
    }
  ];

  /* ---------- Stakeholder roles (governance matrix) ----------
     ISPN Admin is the only role with control. The Embassy is an advisor with
     an overview of every database; it is not one of the partners. Tier 0
     marks it as outside the numbered tiers, so it shows its own badge
     instead of a tier number. */
  var ROLES = [
    { id: 'admin', tier: 1, icon: 'shield', label: 'ISPN Admin', many: 'ISPN admins',
      dbs: ['study', 'fresher', 'experienced', 'network'],
      data: 'All 4 databases', scope: 'Unrestricted global view', control: 'Full master admin' },
    { id: 'advisor', tier: 0, icon: 'flag', label: 'Embassy', many: 'Embassy (advisor)', badge: 'Advisor',
      dbs: ['study', 'fresher', 'experienced', 'network'],
      defaults: ['cs', 'ee', 'me', 'chem', 'bio', 'energy', 'biz', 'design', 'hum'],
      data: 'All 4 databases', scope: 'All majors & fields', control: 'Overview access' },
    { id: 'employer', tier: 2, icon: 'briefcase', label: 'Employer', many: 'Employers',
      dbs: ['fresher', 'experienced'], defaults: ['cs', 'ee'],
      data: 'Fresher & Experienced Seekers', scope: 'By major & job interests', control: 'Scoped read access' },
    { id: 'headhunter', tier: 2, icon: 'target', label: 'Headhunter', many: 'Headhunters',
      dbs: ['fresher', 'experienced'], defaults: ['me', 'chem', 'biz'],
      data: 'Fresher & Experienced Seekers', scope: 'By major & job interests', control: 'Scoped read access' },
    { id: 'professor', tier: 2, icon: 'book', label: 'University Professor', many: 'University professors',
      dbs: ['study'], defaults: ['cs'],
      data: 'Study Opportunity Seekers', scope: 'By major & research field', control: 'Scoped read access' },
    { id: 'india', tier: 3, icon: 'globe', label: 'Company in India', many: 'Companies in India',
      dbs: ['network'], defaults: ['ee', 'chem', 'energy'],
      data: 'Korea Professional Network', scope: 'By field expertise', control: 'Network directory' }
  ];

  /* ---------- Fictional sample records (preview only) ---------- */
  function rec(id, db, name, city, country, major, status, skills, summary, extra) {
    var o = {
      id: id, db: db, name: name,
      email: name.toLowerCase().replace(/[^a-z]+/g, '.') + '@example.com',
      city: city, country: country, major: major, status: status,
      skills: skills, summary: summary, link: '', sample: true
    };
    Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
    return o;
  }
  var IN = 'India', KR = 'South Korea';

  var SAMPLE = [
    rec('ST-1001', 'study', 'Aarav Mehta', 'Pune', IN, 'cs', 'verified', ['PyTorch', 'NLP', 'Python'],
      'Master’s graduate looking for a doctoral lab working on multilingual language models.',
      { degreeTarget: 'PhD', intake: 'Fall 2027', qualification: 'Master’s', institution: 'Public engineering university, Pune', research: 'Machine learning, natural language processing', korean: 'TOPIK 1–2' }),
    rec('ST-1002', 'study', 'Diya Krishnan', 'Chennai', IN, 'ee', 'verified', ['VLSI', 'Verilog', 'Device physics'],
      'Final-year undergraduate with two tape-out projects, targeting a semiconductor design lab.',
      { degreeTarget: 'Master’s', intake: 'Spring 2027', qualification: 'Bachelor’s', institution: 'Institute of technology, Chennai', research: 'Semiconductor devices, VLSI design', korean: 'None yet' }),
    rec('ST-1003', 'study', 'Rohan Verma', 'New Delhi', IN, 'me', 'verified', ['ROS', 'Control systems', 'MATLAB'],
      'Robotics team lead interested in autonomous driving and motion planning research.',
      { degreeTarget: 'Master’s', intake: 'Fall 2027', qualification: 'Bachelor’s', institution: 'Technological university, Delhi', research: 'Autonomous vehicles, robotics control', korean: 'None yet' }),
    rec('ST-1004', 'study', 'Sneha Iyer', 'Bengaluru', IN, 'bio', 'verified', ['Protein assays', 'Cell culture', 'R'],
      'Research associate with two years of wet-lab experience seeking a PhD in biologics.',
      { degreeTarget: 'PhD', intake: 'Fall 2027', qualification: 'Master’s', institution: 'Life sciences institute, Bengaluru', research: 'Protein engineering, drug delivery', korean: 'TOPIK 3–4' }),
    rec('ST-1005', 'study', 'Tanvi Deshmukh', 'Mumbai', IN, 'chem', 'verified', ['Electrochemistry', 'XRD', 'Materials synthesis'],
      'Chemical engineering graduate focused on next-generation battery chemistries.',
      { degreeTarget: 'Integrated MS–PhD', intake: 'Spring 2028', qualification: 'Bachelor’s', institution: 'Chemical technology institute, Mumbai', research: 'Battery materials, solid-state electrolytes', korean: 'None yet' }),
    rec('ST-1006', 'study', 'Farhan Ansari', 'Hyderabad', IN, 'cs', 'verified', ['Computer vision', 'C++', 'Embedded ML'],
      'Built on-device vision models for low-power cameras; looking for an edge-AI lab.',
      { degreeTarget: 'Master’s', intake: 'Spring 2027', qualification: 'Bachelor’s', institution: 'Engineering college, Hyderabad', research: 'Computer vision, edge AI', korean: 'TOPIK 1–2' }),
    rec('ST-1007', 'study', 'Nandini Hegde', 'Seoul', KR, 'hum', 'pending', ['Korean', 'Translation', 'Qualitative research'],
      'Language programme graduate planning a master’s in Korean studies.',
      { degreeTarget: 'Master’s', intake: 'Fall 2027', qualification: 'Bachelor’s', institution: 'University language institute, Seoul', research: 'Korean studies, India–Korea cultural exchange', korean: 'TOPIK 5–6' }),

    rec('FR-2001', 'fresher', 'Karthik Subramanian', 'Daejeon', KR, 'cs', 'verified', ['Go', 'Kubernetes', 'PostgreSQL'],
      'Graduating master’s student with distributed-systems thesis and two internships.',
      { degree: 'M.S. Computer Science', institution: 'Science and technology university, Daejeon', gradYear: '2026', korean: 'TOPIK 3–4', roles: 'Backend engineer, ML platform engineer', visa: 'D-2 (Student)' }),
    rec('FR-2002', 'fresher', 'Neha Gupta', 'Seoul', KR, 'ee', 'verified', ['Analog design', 'Cadence', 'SPICE'],
      'Analog circuit designer with a power-management IC thesis.',
      { degree: 'M.S. Electrical Engineering', institution: 'National university, Seoul', gradYear: '2026', korean: 'TOPIK 3–4', roles: 'Circuit design engineer', visa: 'D-10 (Job seeker)' }),
    rec('FR-2003', 'fresher', 'Aditya Kulkarni', 'Pune', IN, 'me', 'verified', ['CATIA', 'FEA', 'GD&T'],
      'Formula student chassis lead seeking a first role in automotive design.',
      { degree: 'B.Tech Mechanical Engineering', institution: 'Engineering college, Pune', gradYear: '2026', korean: 'None yet', roles: 'Automotive design engineer', visa: 'Not in Korea yet' }),
    rec('FR-2004', 'fresher', 'Pooja Pillai', 'Suwon', KR, 'chem', 'verified', ['Cell fabrication', 'SEM', 'DOE'],
      'Materials graduate with hands-on pouch-cell fabrication experience.',
      { degree: 'M.S. Materials Science', institution: 'Private university, Suwon', gradYear: '2026', korean: 'TOPIK 1–2', roles: 'Process engineer, battery R&D', visa: 'D-2 (Student)' }),
    rec('FR-2005', 'fresher', 'Nikhil Saxena', 'Seoul', KR, 'biz', 'verified', ['Market entry', 'Korean', 'Financial modelling'],
      'Bilingual MBA graduate focused on India market expansion for Korean firms.',
      { degree: 'MBA', institution: 'Graduate school of business, Seoul', gradYear: '2026', korean: 'TOPIK 5–6', roles: 'Global business development, India market', visa: 'D-10 (Job seeker)' }),
    rec('FR-2006', 'fresher', 'Shreya Bhat', 'Bengaluru', IN, 'cs', 'pending', ['TypeScript', 'React', 'Accessibility'],
      'Front-end engineer with open-source contributions and a product internship.',
      { degree: 'B.Tech Computer Science', institution: 'Institute of technology, Bengaluru', gradYear: '2026', korean: 'None yet', roles: 'Frontend engineer, product engineer', visa: 'Not in Korea yet' }),
    rec('FR-2007', 'fresher', 'Riya Dutta', 'Busan', KR, 'design', 'verified', ['Figma', 'User research', 'Prototyping'],
      'Interaction designer with a thesis on multilingual mobile experiences.',
      { degree: 'M.Des Interaction Design', institution: 'National university, Busan', gradYear: '2026', korean: 'TOPIK 3–4', roles: 'UX designer', visa: 'D-2 (Student)' }),

    rec('EX-3001', 'experienced', 'Vikram Nair', 'Suwon', KR, 'ee', 'verified', ['Process integration', 'Yield', 'FinFET'],
      'Eight years in advanced-node process integration, leading a yield ramp team.',
      { title: 'Senior Semiconductor Process Engineer', years: 8, employer: 'Semiconductor manufacturer', korean: 'TOPIK 3–4', roles: 'Process integration lead', visa: 'E-7 (Professional)' }),
    rec('EX-3002', 'experienced', 'Meera Joshi', 'Seoul', KR, 'cs', 'verified', ['LLM evaluation', 'MLOps', 'Python'],
      'Ships production ML systems end to end; fluent in Korean workplace settings.',
      { title: 'Machine Learning Engineer', years: 6, employer: 'Internet platform company', korean: 'TOPIK 5–6', roles: 'Senior ML engineer, applied research', visa: 'F-2 (Resident)' }),
    rec('EX-3003', 'experienced', 'Siddharth Banerjee', 'Bengaluru', IN, 'cs', 'verified', ['Cloud architecture', 'Kubernetes', 'Team leadership'],
      'Engineering manager for a 30-person cloud platform group, open to relocating.',
      { title: 'Engineering Manager, Cloud Platforms', years: 10, employer: 'Enterprise software company', korean: 'None yet', roles: 'Engineering manager, platform architect', visa: 'Not in Korea yet' }),
    rec('EX-3004', 'experienced', 'Ishita Malhotra', 'Seoul', KR, 'biz', 'verified', ['Enterprise sales', 'Partnerships', 'Korean'],
      'Seven years building India–Korea channel partnerships in consumer electronics.',
      { title: 'Regional Sales Manager', years: 7, employer: 'Consumer electronics company', korean: 'TOPIK 5–6', roles: 'India business lead, partnerships', visa: 'F-2 (Resident)' }),
    rec('EX-3005', 'experienced', 'Harsh Agarwal', 'Ulsan', KR, 'me', 'verified', ['EV powertrain', 'NVH', 'Systems engineering'],
      'Powertrain engineer who moved from combustion to EV drive units.',
      { title: 'Powertrain Design Engineer', years: 9, employer: 'Automotive manufacturer', korean: 'TOPIK 3–4', roles: 'EV systems lead', visa: 'E-7 (Professional)' }),
    rec('EX-3006', 'experienced', 'Kavya Shetty', 'Daejeon', KR, 'bio', 'pending', ['Antibody engineering', 'CMC', 'GLP'],
      'Research scientist in biologics development looking to move into industry.',
      { title: 'Research Scientist, Biologics', years: 5, employer: 'Research institute', korean: 'TOPIK 1–2', roles: 'Senior scientist', visa: 'E-3 (Research)' }),
    rec('EX-3007', 'experienced', 'Varun Kapoor', 'Hyderabad', IN, 'energy', 'verified', ['Electrolysers', 'Fuel cells', 'Project delivery'],
      'Twelve years across hydrogen production and fuel-cell deployment programmes.',
      { title: 'Principal Engineer, Hydrogen Systems', years: 12, employer: 'Energy engineering company', korean: 'None yet', roles: 'Technical director', visa: 'Not in Korea yet' }),

    rec('NW-4001', 'network', 'Rahul Chatterjee', 'Seoul', KR, 'cs', 'verified', ['On-device AI', 'System software', 'Architecture'],
      'Leads platform software for consumer devices; mentors early-career engineers.',
      { sector: 'Engineering', yearsInKorea: 11, title: 'Principal Software Engineer', organisation: 'Global electronics company', openTo: ['Mentorship', 'Advisory'] }),
    rec('NW-4002', 'network', 'Anjali Mishra', 'Daejeon', KR, 'chem', 'verified', ['Cathode materials', 'Scale-up', 'Patents'],
      'Battery materials researcher with experience taking chemistries to pilot scale.',
      { sector: 'Research', yearsInKorea: 9, title: 'Senior Researcher, Battery Materials', organisation: 'Government research institute', openTo: ['Advisory', 'B2B collaboration'] }),
    rec('NW-4003', 'network', 'Sameer Qureshi', 'Seoul', KR, 'biz', 'verified', ['Market entry', 'Joint ventures', 'Regulation'],
      'Advises Indian and Korean firms on cross-border market entry and partnerships.',
      { sector: 'Business', yearsInKorea: 14, title: 'Managing Partner', organisation: 'Cross-border trade consultancy', openTo: ['B2B collaboration', 'Advisory', 'Speaking'] }),
    rec('NW-4004', 'network', 'Lakshmi Narayanan', 'Suwon', KR, 'ee', 'verified', ['Device integration', 'Memory', 'Reliability'],
      'Twelve years in memory device integration, from development to mass production.',
      { sector: 'Engineering', yearsInKorea: 12, title: 'Staff Engineer, Device Integration', organisation: 'Semiconductor manufacturer', openTo: ['Mentorship', 'Speaking'] }),
    rec('NW-4005', 'network', 'Gurpreet Sandhu', 'Ulsan', KR, 'me', 'verified', ['Vehicle platforms', 'Supplier quality', 'Localisation'],
      'Manages vehicle platform programmes and supplier localisation.',
      { sector: 'Engineering', yearsInKorea: 10, title: 'Senior Manager, Vehicle Platforms', organisation: 'Automotive manufacturer', openTo: ['B2B collaboration', 'Advisory'] }),
    rec('NW-4006', 'network', 'Priya Menon', 'Seoul', KR, 'bio', 'verified', ['Clinical research', 'Immunology', 'Grant writing'],
      'Runs a translational immunology group and supervises international students.',
      { sector: 'Research', yearsInKorea: 8, title: 'Research Professor', organisation: 'University medical research centre', openTo: ['Mentorship', 'Advisory'] }),
    rec('NW-4007', 'network', 'Tenzin Dorjee', 'Incheon', KR, 'energy', 'pending', ['Offshore wind', 'Project finance', 'EPC'],
      'Directs renewable energy projects from permitting through commissioning.',
      { sector: 'Engineering', yearsInKorea: 7, title: 'Project Director', organisation: 'Renewable energy developer', openTo: ['B2B collaboration'] }),
    rec('NW-4008', 'network', 'Ananya Rao', 'Seoul', KR, 'design', 'verified', ['Design systems', 'Product strategy', 'Localisation'],
      'Leads product design for global consumer apps with India-specific launches.',
      { sector: 'Business', yearsInKorea: 6, title: 'Design Lead', organisation: 'Consumer technology company', openTo: ['Mentorship', 'Speaking'] })
  ];

  /* ---------- Browser-local store ----------
     The preview build has no server: profiles a visitor adds, verification
     changes and introduction requests live only in that visitor's browser. */
  var KEYS = { profiles: 'ispn.profiles.v1', status: 'ispn.status.v1', requests: 'ispn.requests.v1' };

  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }

  var store = {
    list: function () {
      var status = read(KEYS.status, {});
      return SAMPLE.concat(read(KEYS.profiles, [])).map(function (p) {
        var copy = Object.assign({}, p);
        if (status[p.id]) copy.status = status[p.id];
        return copy;
      });
    },
    add: function (profile) {
      var mine = read(KEYS.profiles, []);
      var db = byId(DATABASES, profile.db);
      profile.id = db.code + '-' + (9001 + mine.filter(function (p) { return p.db === profile.db; }).length);
      profile.status = 'pending';
      profile.local = true;
      mine.push(profile);
      profile.saved = write(KEYS.profiles, mine);
      return profile;
    },
    setStatus: function (id, value) {
      var status = read(KEYS.status, {});
      status[id] = value;
      write(KEYS.status, status);
    },
    requests: function () { return read(KEYS.requests, []); },
    hasRequest: function (roleId, profileId) {
      return store.requests().some(function (r) { return r.role === roleId && r.profile === profileId; });
    },
    toggleRequest: function (roleId, profileId) {
      var all = store.requests();
      var kept = all.filter(function (r) { return !(r.role === roleId && r.profile === profileId); });
      if (kept.length === all.length) kept.push({ role: roleId, profile: profileId });
      write(KEYS.requests, kept);
      return kept.length > all.length;
    },
    reset: function () {
      try { Object.keys(KEYS).forEach(function (k) { window.localStorage.removeItem(KEYS[k]); }); } catch (e) { /* storage unavailable */ }
    }
  };

  /* ---------- Helpers ---------- */
  function byId(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function icon(name) {
    return '<svg class="ico" aria-hidden="true" focusable="false"><use href="#i-' + name + '"/></svg>';
  }
  function majorLabel(id) {
    var m = byId(MAJORS, id);
    return m ? m.label : id;
  }
  function fieldsFor(dbId) {
    return COMMON.concat(byId(DATABASES, dbId).fields, CLOSING);
  }
  /* One-line description of a profile that never includes personal fields. */
  function headlineParts(p) {
    if (p.db === 'study') return [p.degreeTarget + ' aspirant', p.intake];
    if (p.db === 'fresher') return [p.degree, 'Class of ' + p.gradYear];
    if (p.db === 'experienced') return [p.title, p.years + ' yrs experience'];
    return [p.title, p.sector];
  }
  function headline(p) {
    return headlineParts(p).join(' · ');
  }

  window.ISPN = {
    MAJORS: MAJORS, DATABASES: DATABASES, ROLES: ROLES,
    store: store, byId: byId, esc: esc, icon: icon,
    majorLabel: majorLabel, fieldsFor: fieldsFor, headline: headline, headlineParts: headlineParts
  };
})();
