(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PortfolioAPI = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DEFAULT_BASE = 'http://127.0.0.1:5000/api/v1';

  function getBaseUrl() {
    var fromWindow = (typeof window !== 'undefined' && window.PORTFOLIO_API_BASE) ? String(window.PORTFOLIO_API_BASE) : '';
    var base = fromWindow || DEFAULT_BASE;
    return base.replace(/\/+$/, '');
  }

  var adminTokenMemory = '';

  function getAdminToken() {
    if (adminTokenMemory) return adminTokenMemory;
    try { return sessionStorage.getItem('portfolio_admin_token') || ''; } catch (e) { return ''; }
  }

  function setAdminToken(token) {
    adminTokenMemory = token || '';
    try {
      if (adminTokenMemory) sessionStorage.setItem('portfolio_admin_token', adminTokenMemory);
      else sessionStorage.removeItem('portfolio_admin_token');
      // limpeza de versão antiga (menos segura)
      localStorage.removeItem('portfolio_admin_token');
    } catch (e) {}
  }

  function clearAdminToken() { setAdminToken(''); }

  async function fetchJson(path, options) {
    options = options || {};
    var url = getBaseUrl() + path;
    var headers = Object.assign({ 'Accept': 'application/json', 'ngrok-skip-browser-warning': 'true' }, options.headers || {});
    if (options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    if (options.admin) {
      var token = options.token || getAdminToken();
      if (token) headers['Authorization'] = 'Bearer ' + token;
    }
    var response = await fetch(url, Object.assign({}, options, { headers: headers }));

    var payload = null;
    var text = '';
    try {
      text = await response.text();
      payload = text ? JSON.parse(text) : null;
    } catch (err) {
      payload = null;
    }

    if (!response.ok) {
      var message = (payload && payload.error && payload.error.message) || ('Erro HTTP ' + response.status);
      var error = new Error(message);
      error.status = response.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  }

  function unwrap(res) { return res && Object.prototype.hasOwnProperty.call(res, 'data') ? res.data : res; }

  async function getPortfolio() { return unwrap(await fetchJson('/portfolio')); }
  async function getProfile() { return unwrap(await fetchJson('/profile')); }
  async function getSkills() { return unwrap(await fetchJson('/skills')); }
  async function getSkill(id) { return unwrap(await fetchJson('/skills/' + encodeURIComponent(id))); }
  async function getProjects() { return unwrap(await fetchJson('/projects')); }
  async function getProject(id) { return unwrap(await fetchJson('/projects/' + encodeURIComponent(id))); }
  async function getCertifications() { return unwrap(await fetchJson('/certifications')); }
  async function getCertification(id) { return unwrap(await fetchJson('/certifications/' + encodeURIComponent(id))); }

  async function saveProfile(data) { return unwrap(await fetchJson('/profile', { method: 'PUT', admin: true, body: JSON.stringify(data) })); }

  async function createSkill(data) { return unwrap(await fetchJson('/skills', { method: 'POST', admin: true, body: JSON.stringify(data) })); }
  async function updateSkill(id, data) { return unwrap(await fetchJson('/skills/' + encodeURIComponent(id), { method: 'PUT', admin: true, body: JSON.stringify(data) })); }
  async function deleteSkill(id) { return unwrap(await fetchJson('/skills/' + encodeURIComponent(id), { method: 'DELETE', admin: true })); }

  async function createProject(data) { return unwrap(await fetchJson('/projects', { method: 'POST', admin: true, body: JSON.stringify(data) })); }
  async function updateProject(id, data) { return unwrap(await fetchJson('/projects/' + encodeURIComponent(id), { method: 'PUT', admin: true, body: JSON.stringify(data) })); }
  async function deleteProject(id) { return unwrap(await fetchJson('/projects/' + encodeURIComponent(id), { method: 'DELETE', admin: true })); }

  async function createCertification(data) { return unwrap(await fetchJson('/certifications', { method: 'POST', admin: true, body: JSON.stringify(data) })); }
  async function updateCertification(id, data) { return unwrap(await fetchJson('/certifications/' + encodeURIComponent(id), { method: 'PUT', admin: true, body: JSON.stringify(data) })); }
  async function deleteCertification(id) { return unwrap(await fetchJson('/certifications/' + encodeURIComponent(id), { method: 'DELETE', admin: true })); }

  async function loginAdmin(username, password) {
    var res = unwrap(await fetchJson('/admin/login', { method: 'POST', body: JSON.stringify({ username: username, password: password }) }));
    if (res && res.token) setAdminToken(res.token);
    return res;
  }
  async function getAdminSession() { return unwrap(await fetchJson('/admin/session', { admin: true })); }
  async function logoutAdmin() {
    try { await fetchJson('/admin/logout', { method: 'POST', admin: true }); } catch (e) { /* ignore */ }
    clearAdminToken();
    return { authenticated: false };
  }

  return {
    getBaseUrl: getBaseUrl,
    getAdminToken: getAdminToken,
    setAdminToken: setAdminToken,
    clearAdminToken: clearAdminToken,
    fetchJson: fetchJson,
    getPortfolio: getPortfolio,
    getProfile: getProfile,
    getSkills: getSkills,
    getSkill: getSkill,
    getProjects: getProjects,
    getProject: getProject,
    getCertifications: getCertifications,
    getCertification: getCertification,
    saveProfile: saveProfile,
    createSkill: createSkill,
    updateSkill: updateSkill,
    deleteSkill: deleteSkill,
    createProject: createProject,
    updateProject: updateProject,
    deleteProject: deleteProject,
    createCertification: createCertification,
    updateCertification: updateCertification,
    deleteCertification: deleteCertification,
    loginAdmin: loginAdmin,
    getAdminSession: getAdminSession,
    logoutAdmin: logoutAdmin
  };
}));
