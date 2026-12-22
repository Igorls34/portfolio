(function () {
  'use strict';

  var API = window.PortfolioAPI;
  var state = { skills: [], projects: [], certifications: [], profile: null, user: null };

  function $(id) { return document.getElementById(id); }
  function esc(v) { return String(v == null ? '' : v); }
  function val(id) { var el = $(id); return el ? el.value.trim() : ''; }
  function setVal(id, v) { var el = $(id); if (el) el.value = v == null ? '' : v; }

  function showStatus(msg, type) {
    var el = $('admin-status');
    if (!el) return;
    el.className = 'admin-status show ' + (type || 'ok');
    el.textContent = msg;
  }
  function clearStatus() {
    var el = $('admin-status');
    if (el) { el.className = 'admin-status'; el.textContent = ''; }
  }

  function isUnauthorized(err) {
    if (!err) return false;
    var msg = String(err.message || '').toLowerCase();
    return err.status === 401 || msg.indexOf('autentica') !== -1 || msg.indexOf('unauthorized') !== -1 || msg.indexOf('sessão') !== -1;
  }

  async function guard(fn, opts) {
    opts = opts || {};
    if (!opts.keepStatus) clearStatus();
    try { await fn(); }
    catch (err) {
      console.error(err);
      if (isUnauthorized(err)) {
        handleSessionExpired();
        return;
      }
      showStatus((err && err.message) ? err.message : 'Erro inesperado.', 'err');
    }
  }

  function parseLines(text) {
    return String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  /* Tabs */
  function initTabs() {
    var buttons = document.querySelectorAll('[data-tab]');
    var panels = document.querySelectorAll('[data-panel]');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tab = btn.getAttribute('data-tab');
        buttons.forEach(function (b) { b.classList.toggle('active', b === btn); });
        panels.forEach(function (p) { p.style.display = p.getAttribute('data-panel') === tab ? '' : 'none'; });
      });
    });
  }

  function showLoginView(message, type) {
    var app = $('admin-app');
    var login = $('admin-login-view');
    var bar = $('admin-userbar');
    if (app) app.hidden = true;
    if (login) login.hidden = false;
    if (bar) bar.classList.remove('show');
    setVal('admin-password', '');
    if (message) showStatus(message, type || 'err');
  }

  function showAppView() {
    var app = $('admin-app');
    var login = $('admin-login-view');
    var bar = $('admin-userbar');
    if (app) app.hidden = false;
    if (login) login.hidden = true;
    if (bar) bar.classList.add('show');
    var label = $('admin-user-label');
    if (label) label.textContent = state.user || 'admin';
  }

  function handleSessionExpired() {
    state.user = null;
    if (API && API.clearAdminToken) API.clearAdminToken();
    showLoginView('Sessão expirada ou inválida. Faça login novamente.', 'err');
  }

  async function loadAllData() {
    await Promise.all([loadProfile(), loadSkills(), loadProjects(), loadCerts()]);
  }

  /* Auth */
  function bindAuth() {
    var form = $('admin-login-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        guard(async function () {
          var btn = $('admin-login-btn');
          if (btn) btn.disabled = true;
          try {
            var res = await API.loginAdmin(val('admin-username'), val('admin-password'));
            state.user = (res && res.user) ? res.user : val('admin-username');
            showAppView();
            showStatus('Login realizado. Carregando dados...', 'ok');
            await loadAllData();
            showStatus('Dados carregados. Voc? já pode editar o conteúdo.', 'ok');
            setVal('admin-password', '');
          } finally {
            if (btn) btn.disabled = false;
          }
        }, { keepStatus: true });
      });
    }

    var logout = $('admin-logout-btn');
    if (logout) {
      logout.addEventListener('click', function () {
        guard(async function () {
          await API.logoutAdmin();
          state.user = null;
          showLoginView('Sessão encerrada.', 'ok');
        });
      });
    }
  }

  async function restoreSession() {
    if (!API.getAdminToken()) {
      showLoginView('Faça login para acessar o painel.', 'ok');
      clearStatus();
      return false;
    }
    try {
      var session = await API.getAdminSession();
      state.user = (session && session.user) ? session.user : 'admin';
      showAppView();
      return true;
    } catch (err) {
      if (API.clearAdminToken) API.clearAdminToken();
      showLoginView('Faça login para acessar o painel.', 'ok');
      clearStatus();
      return false;
    }
  }

  /* Profile */
  function fillProfile(profile) {
    state.profile = profile || {};
    var hero = profile.hero || {};
    var about = profile.about || {};
    var contact = profile.contact || {};
    var social = Array.isArray(profile.social) ? profile.social : [];
    setVal('hero_greeting', hero.greeting);
    setVal('hero_title', hero.title);
    setVal('hero_tagline', hero.tagline);
    setVal('hero_tagline_highlight', hero.tagline_highlight);
    setVal('hero_description', hero.description);
    setVal('about_eyebrow', about.eyebrow);
    setVal('about_title', about.title);
    setVal('about_title_highlights', (about.title_highlights || []).join(', '));
    setVal('about_resume_url', about.resume_url);
    setVal('about_paragraphs', (about.paragraphs || []).join('\n'));
    setVal('contact_title', contact.title);
    setVal('contact_title_highlight', contact.title_highlight);
    setVal('contact_description', contact.description);
    setVal('contact_whatsapp_number', contact.whatsapp_number);
    setVal('contact_whatsapp_display', contact.whatsapp_display);
    setVal('social_lines', social.map(function (s) {
      return [s.label || '', s.href || '', s.icon || ''].join('|');
    }).join('\n'));
  }

  function readProfileForm() {
    var social = parseLines(val('social_lines')).map(function (line) {
      var parts = line.split('|');
      return { label: (parts[0] || '').trim(), href: (parts[1] || '').trim(), icon: (parts[2] || '').trim() || 'fa-solid fa-link' };
    }).filter(function (s) { return s.label || s.href; });
    return {
      hero: {
        greeting: val('hero_greeting'),
        title: val('hero_title'),
        tagline: val('hero_tagline'),
        tagline_highlight: val('hero_tagline_highlight'),
        description: val('hero_description')
      },
      about: {
        eyebrow: val('about_eyebrow'),
        title: val('about_title'),
        title_highlights: val('about_title_highlights').split(',').map(function (s) { return s.trim(); }).filter(Boolean),
        paragraphs: parseLines(val('about_paragraphs')),
        resume_url: val('about_resume_url')
      },
      contact: {
        title: val('contact_title'),
        title_highlight: val('contact_title_highlight'),
        description: val('contact_description'),
        whatsapp_number: val('contact_whatsapp_number'),
        whatsapp_display: val('contact_whatsapp_display')
      },
      social: social
    };
  }

  async function loadProfile() { fillProfile(await API.getProfile()); }

  /* Skills */
  function renderSkills() {
    var el = $('skills-list');
    if (!state.skills.length) { el.innerHTML = '<div class="detail-empty">Nenhuma habilidade cadastrada.</div>'; return; }
    el.innerHTML = state.skills.map(function (s) {
      return '<div class="admin-item">' +
        '<div><div class="admin-item__title">' + escapeHtml(s.title) + '</div>' +
        '<div class="admin-item__meta">' + escapeHtml(s.description || '') + '<br><small>ID: ' + escapeHtml(s.id) + '</small></div></div>' +
        '<div class="admin-item__actions">' +
          '<button class="admin-btn" type="button" data-edit-skill="' + escapeAttr(s.id) + '">Editar</button>' +
          '<a class="admin-btn" href="./item.html?type=skill&id=' + encodeURIComponent(s.id) + '" target="_blank">Abrir página</a>' +
        '</div></div>';
    }).join('');
    el.querySelectorAll('[data-edit-skill]').forEach(function (btn) {
      btn.addEventListener('click', function () { editSkill(btn.getAttribute('data-edit-skill')); });
    });
  }

  function editSkill(id) {
    var s = state.skills.find(function (x) { return String(x.id) === String(id); });
    if (!s) return;
    setVal('skill_id', s.id);
    setVal('skill_title', s.title);
    setVal('skill_icon', s.icon);
    setVal('skill_description', s.description);
    showStatus('Editando habilidade: ' + s.title, 'ok');
  }
  function clearSkillForm() { setVal('skill_id', ''); setVal('skill_title', ''); setVal('skill_icon', 'fa-solid fa-code'); setVal('skill_description', ''); }
  async function loadSkills() { state.skills = await API.getSkills(); renderSkills(); }

  /* Projects */
  function renderProjects() {
    var el = $('projects-list');
    if (!state.projects.length) { el.innerHTML = '<div class="detail-empty">Nenhum projeto cadastrado.</div>'; return; }
    el.innerHTML = state.projects.map(function (p) {
      return '<div class="admin-item">' +
        '<div><div class="admin-item__title">' + escapeHtml(p.title) + '</div>' +
        '<div class="admin-item__meta">' + escapeHtml(p.description || '') + '<br><small>ID: ' + escapeHtml(p.id) + '</small></div></div>' +
        '<div class="admin-item__actions">' +
          '<button class="admin-btn" type="button" data-edit-project="' + escapeAttr(p.id) + '">Editar</button>' +
          '<a class="admin-btn" href="./item.html?type=project&id=' + encodeURIComponent(p.id) + '" target="_blank">Abrir página</a>' +
        '</div></div>';
    }).join('');
    el.querySelectorAll('[data-edit-project]').forEach(function (btn) {
      btn.addEventListener('click', function () { editProject(btn.getAttribute('data-edit-project')); });
    });
  }

  function editProject(id) {
    var p = state.projects.find(function (x) { return String(x.id) === String(id); });
    if (!p) return;
    setVal('project_id', p.id);
    setVal('project_title', p.title);
    setVal('project_icon', p.icon);
    setVal('project_description', p.description);
    setVal('project_techs', (p.techs || []).join(', '));
    setVal('project_links', (p.links || []).map(function (l) { return (l.label || '') + '|' + (l.href || ''); }).join('\n'));
    showStatus('Editando projeto: ' + p.title, 'ok');
  }
  function clearProjectForm() { setVal('project_id',''); setVal('project_title',''); setVal('project_icon','fa-solid fa-code'); setVal('project_description',''); setVal('project_techs',''); setVal('project_links',''); }
  async function loadProjects() { state.projects = await API.getProjects(); renderProjects(); }

  /* Certs */
  function renderCerts() {
    var el = $('certs-list');
    if (!state.certifications.length) { el.innerHTML = '<div class="detail-empty">Nenhuma certificação cadastrada.</div>'; return; }
    el.innerHTML = state.certifications.map(function (c) {
      return '<div class="admin-item">' +
        '<div><div class="admin-item__title">' + escapeHtml(c.name) + '</div>' +
        '<div class="admin-item__meta">' + escapeHtml(c.issuer || '') + ' ? ' + escapeHtml(c.year || '') + '<br><small>ID: ' + escapeHtml(c.id) + '</small></div></div>' +
        '<div class="admin-item__actions">' +
          '<button class="admin-btn" type="button" data-edit-cert="' + escapeAttr(c.id) + '">Editar</button>' +
          '<a class="admin-btn" href="./item.html?type=certification&id=' + encodeURIComponent(c.id) + '" target="_blank">Abrir página</a>' +
        '</div></div>';
    }).join('');
    el.querySelectorAll('[data-edit-cert]').forEach(function (btn) {
      btn.addEventListener('click', function () { editCert(btn.getAttribute('data-edit-cert')); });
    });
  }

  function editCert(id) {
    var c = state.certifications.find(function (x) { return String(x.id) === String(id); });
    if (!c) return;
    setVal('cert_id', c.id);
    setVal('cert_name', c.name);
    setVal('cert_issuer', c.issuer);
    setVal('cert_year', c.year);
    setVal('cert_credential_id', c.credential_id);
    setVal('cert_image', c.image);
    setVal('cert_description', c.description || '');
    showStatus('Editando certificação: ' + c.name, 'ok');
  }
  function clearCertForm() { setVal('cert_id',''); setVal('cert_name',''); setVal('cert_issuer',''); setVal('cert_year','2026'); setVal('cert_credential_id',''); setVal('cert_image',''); setVal('cert_description',''); }
  async function loadCerts() { state.certifications = await API.getCertifications(); renderCerts(); }

  function escapeHtml(v) { return esc(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function escapeAttr(v) { return escapeHtml(v); }

  function bindActions() {
    $('reload-profile').addEventListener('click', function () { guard(async function(){ await loadProfile(); showStatus('Perfil recarregado.', 'ok'); }); });
    $('save-profile').addEventListener('click', function () {
      guard(async function () {
        await API.saveProfile(readProfileForm());
        await loadProfile();
        showStatus('Perfil salvo com sucesso.', 'ok');
      });
    });

    $('reload-skills').addEventListener('click', function () { guard(async function(){ await loadSkills(); showStatus('Habilidades recarregadas.', 'ok'); }); });
    $('new-skill').addEventListener('click', function () { clearSkillForm(); showStatus('Nova habilidade.', 'ok'); });
    $('skill-form').addEventListener('submit', function (e) {
      e.preventDefault();
      guard(async function () {
        var id = val('skill_id');
        var payload = { title: val('skill_title'), icon: val('skill_icon') || 'fa-solid fa-code', description: val('skill_description') };
        if (id) await API.updateSkill(id, payload); else await API.createSkill(payload);
        clearSkillForm();
        await loadSkills();
        showStatus('Habilidade salva.', 'ok');
      });
    });
    $('delete-skill').addEventListener('click', function () {
      guard(async function () {
        var id = val('skill_id');
        if (!id) { showStatus('Selecione uma habilidade para excluir.', 'err'); return; }
        if (!confirm('Excluir esta habilidade?')) return;
        await API.deleteSkill(id);
        clearSkillForm();
        await loadSkills();
        showStatus('Habilidade excluída.', 'ok');
      });
    });

    $('reload-projects').addEventListener('click', function () { guard(async function(){ await loadProjects(); showStatus('Projetos recarregados.', 'ok'); }); });
    $('new-project').addEventListener('click', function () { clearProjectForm(); showStatus('Novo projeto.', 'ok'); });
    $('project-form').addEventListener('submit', function (e) {
      e.preventDefault();
      guard(async function () {
        var id = val('project_id');
        var links = parseLines(val('project_links')).map(function (line) {
          var parts = line.split('|');
          return { label: (parts[0] || 'Link').trim(), href: (parts.slice(1).join('|') || '').trim() };
        }).filter(function (l) { return l.href; });
        var payload = {
          title: val('project_title'),
          icon: val('project_icon') || 'fa-solid fa-code',
          description: val('project_description'),
          techs: val('project_techs').split(',').map(function (s) { return s.trim(); }).filter(Boolean),
          links: links
        };
        if (id) await API.updateProject(id, payload); else await API.createProject(payload);
        clearProjectForm();
        await loadProjects();
        showStatus('Projeto salvo.', 'ok');
      });
    });
    $('delete-project').addEventListener('click', function () {
      guard(async function () {
        var id = val('project_id');
        if (!id) { showStatus('Selecione um projeto para excluir.', 'err'); return; }
        if (!confirm('Excluir este projeto?')) return;
        await API.deleteProject(id);
        clearProjectForm();
        await loadProjects();
        showStatus('Projeto excluído.', 'ok');
      });
    });

    $('reload-certs').addEventListener('click', function () { guard(async function(){ await loadCerts(); showStatus('Certificações recarregadas.', 'ok'); }); });
    $('new-cert').addEventListener('click', function () { clearCertForm(); showStatus('Nova certificação.', 'ok'); });
    $('cert-form').addEventListener('submit', function (e) {
      e.preventDefault();
      guard(async function () {
        var id = val('cert_id');
        var payload = {
          name: val('cert_name'),
          issuer: val('cert_issuer'),
          year: val('cert_year'),
          credential_id: val('cert_credential_id'),
          image: val('cert_image'),
          description: val('cert_description')
        };
        if (id) await API.updateCertification(id, payload); else await API.createCertification(payload);
        clearCertForm();
        await loadCerts();
        showStatus('Certificação salva.', 'ok');
      });
    });
    $('delete-cert').addEventListener('click', function () {
      guard(async function () {
        var id = val('cert_id');
        if (!id) { showStatus('Selecione uma certificação para excluir.', 'err'); return; }
        if (!confirm('Excluir esta certificação?')) return;
        await API.deleteCertification(id);
        clearCertForm();
        await loadCerts();
        showStatus('Certificação excluída.', 'ok');
      });
    });
  }

  async function init() {
    initTabs();
    bindAuth();
    bindActions();
    var ok = await restoreSession();
    if (ok) {
      await guard(async function () {
        await loadAllData();
        showStatus('Dados carregados. Voc? já pode editar o conteúdo.', 'ok');
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
