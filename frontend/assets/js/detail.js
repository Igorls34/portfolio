(function () {
  'use strict';

  var API = window.PortfolioAPI;

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name) || '';
  }

  function resolveAssetUrl(url) {
    if (!url) return '';
    var s = String(url);
    if (/^(https?:)?\/\//i.test(s) || s.indexOf('data:') === 0) return s;
    if (s.charAt(0) === '/') {
      var base = (API && API.getBaseUrl) ? API.getBaseUrl() : '';
      var origin = base.replace(/\/api\/v1\/?$/, '');
      return origin ? (origin + s) : s;
    }
    return s;
  }

  function setError(msg) {
    var el = document.getElementById('detail-error');
    if (!el) return;
    el.style.display = 'block';
    el.innerHTML = '<div class="content-error__inner"><p class="content-error__title">Não foi possível carregar</p><p class="content-error__msg">' + esc(msg) + '</p><a class="btn btn-primary" href="./index.html">Voltar ao início</a></div>';
  }

  function renderProject(project) {
    document.title = project.title + ' | Projeto | IgorDev';
    document.getElementById('page-kicker').textContent = 'Projeto';
    document.getElementById('page-title').textContent = project.title || 'Projeto';
    document.getElementById('page-subtitle').textContent = project.description || '';

    var techs = Array.isArray(project.techs) ? project.techs : [];
    var links = Array.isArray(project.links) ? project.links : [];
    var linksHtml = links.map(function (l) {
      return '<a class="btn btn-secondary" href="' + esc(l.href || '#') + '" target="_blank" rel="noopener">' + esc(l.label || 'Abrir link') + ' <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>';
    }).join('');

    document.getElementById('detail-main').innerHTML =
      '<div class="detail-card">' +
        '<div class="detail-icon"><i class="' + esc(project.icon || 'fa-solid fa-code') + '" aria-hidden="true"></i></div>' +
        '<h2>Sobre o projeto</h2>' +
        '<p>' + esc(project.description || 'Sem descrição cadastrada.') + '</p>' +
        (techs.length ? '<div class="detail-meta">' + techs.map(function (t) { return '<span class="meta-pill">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        (linksHtml ? '<div class="detail-actions">' + linksHtml + '</div>' : '') +
      '</div>';

    document.getElementById('detail-aside').innerHTML =
      '<aside class="detail-card">' +
        '<h2>Informações</h2>' +
        '<ul class="detail-list">' +
          '<li><strong>ID:</strong> ' + esc(project.id || '-') + '</li>' +
          '<li><strong>Tecnologias:</strong> ' + esc(techs.length ? techs.join(', ') : 'Não informado') + '</li>' +
          '<li><strong>Links:</strong> ' + esc(String(links.length)) + '</li>' +
        '</ul>' +
      '</aside>';
  }

  function renderSkill(skill) {
    document.title = skill.title + ' | Habilidade | IgorDev';
    document.getElementById('page-kicker').textContent = 'Habilidade';
    document.getElementById('page-title').textContent = skill.title || 'Habilidade';
    document.getElementById('page-subtitle').textContent = skill.description || '';

    document.getElementById('detail-main').innerHTML =
      '<div class="detail-card">' +
        '<div class="detail-icon"><i class="' + esc(skill.icon || 'fa-solid fa-code') + '" aria-hidden="true"></i></div>' +
        '<h2>Descrição</h2>' +
        '<p>' + esc(skill.description || 'Sem descrição cadastrada.') + '</p>' +
      '</div>';

    document.getElementById('detail-aside').innerHTML =
      '<aside class="detail-card">' +
        '<h2>Informações</h2>' +
        '<ul class="detail-list">' +
          '<li><strong>ID:</strong> ' + esc(skill.id || '-') + '</li>' +
          '<li><strong>Ícone:</strong> ' + esc(skill.icon || '-') + '</li>' +
        '</ul>' +
      '</aside>';
  }

  function renderCertification(cert) {
    document.title = (cert.name || 'Certificação') + ' | Certificação | IgorDev';
    document.getElementById('page-kicker').textContent = 'Certificação';
    document.getElementById('page-title').textContent = cert.name || 'Certificação';
    document.getElementById('page-subtitle').textContent = (cert.issuer || 'Emissor não informado') + (cert.year ? ' ? ' + cert.year : '');

    var img = resolveAssetUrl(cert.image_url || cert.image || '');
    var pdf = resolveAssetUrl(cert.pdf_url || '');
    var desc = cert.description || 'Certificação adicionada ao portfólio.';
    document.getElementById('detail-main').innerHTML =
      '<div class="detail-card">' +
        '<h2>Certificado</h2>' +
        (img ? '<div class="cert-preview-large"><img src="' + esc(img) + '" alt="' + esc(cert.name || 'Certificado') + '"></div>' : '<div class="detail-empty">Imagem não cadastrada.</div>') +
        '<div style="margin-top:18px;"><h2>Sobre esta certificação</h2><p>' + esc(desc) + '</p></div>' +
        ((img || pdf) ? '<div class="detail-actions">' + (img ? '<a class="btn btn-primary" href="' + esc(img) + '" target="_blank" rel="noopener">Abrir imagem</a>' : '') + (pdf ? '<a class="btn btn-secondary" href="' + esc(pdf) + '" target="_blank" rel="noopener"><i class="fa-solid fa-download" aria-hidden="true"></i> Baixar PDF</a>' : '') + '</div>' : '') +
      '</div>';

    document.getElementById('detail-aside').innerHTML =
      '<aside class="detail-card">' +
        '<h2>Informações</h2>' +
        '<ul class="detail-list">' +
          '<li><strong>Emissor:</strong> ' + esc(cert.issuer || '-') + '</li>' +
          '<li><strong>Ano:</strong> ' + esc(cert.year || '-') + '</li>' +
          '<li><strong>Credencial:</strong> ' + esc(cert.credential_id || cert.id || '-') + '</li>' +
        '</ul>' +
      '</aside>';
  }

  async function init() {
    var type = getParam('type');
    var id = getParam('id');
    if (!type || !id) {
      setError('Parâmetros inválidos. Use ?type=project|skill|certification&id=...');
      return;
    }

    try {
      if (type === 'project') {
        renderProject(await API.getProject(id));
      } else if (type === 'skill') {
        renderSkill(await API.getSkill(id));
      } else if (type === 'certification') {
        renderCertification(await API.getCertification(id));
      } else {
        setError('Tipo inválido: ' + type);
      }
    } catch (err) {
      console.error(err);
      setError(err && err.message ? err.message : 'Erro ao carregar item.');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
