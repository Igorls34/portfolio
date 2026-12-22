/* Renderiza o conteúdo do portfólio consumindo a API REST. */
(function () {
  'use strict';

  var API = window.PortfolioAPI;
  var CORE = window.PortfolioCore || {};

  function esc(value) {
    if (CORE.escapeHtml) return CORE.escapeHtml(value == null ? '' : value);
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolveAssetUrl(url) {
    if (!url) return '';
    var s = String(url);
    if (/^(https?:)?\/\//i.test(s) || s.indexOf('data:') === 0 || s.indexOf('blob:') === 0) return s;
    // Assets served by the backend ( /static/... ) must point to backend origin
    if (s.charAt(0) === '/') {
      var base = (API && API.getBaseUrl) ? API.getBaseUrl() : '';
      var origin = base.replace(/\/api\/v1\/?$/, '');
      return origin ? (origin + s) : s;
    }
    return s;
  }

  function revealClass(index) {
    return 'reveal reveal-d' + Math.min(index + 1, 4);
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value || '';
  }

  function showError(message) {
    var box = document.getElementById('content-error');
    if (!box) return;
    box.style.display = 'block';
    box.innerHTML = '<div class="content-error__inner" role="alert">'
      + '<p class="content-error__title">Não foi possível carregar o conteúdo</p>'
      + '<p class="content-error__msg">' + esc(message || 'Erro ao conectar com a API.') + '</p>'
      + '<button type="button" class="btn btn-primary" id="retry-load">Tentar novamente</button>'
      + '</div>';
    var retry = document.getElementById('retry-load');
    if (retry) retry.addEventListener('click', function () { window.location.reload(); });
  }

  function clearError() {
    var box = document.getElementById('content-error');
    if (box) { box.style.display = 'none'; box.innerHTML = ''; }
  }

  function resetReveal(el) {
    if (!el) return;
    el.dataset.revealReady = '';
    el.classList.remove('revealed');
  }

  function typeGreeting(el, phrases) {
    if (!el) return;
    phrases = (Array.isArray(phrases) && phrases.length) ? phrases.filter(Boolean) : [];
    if (!phrases.length) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = phrases[0];
      return;
    }
    var pi = 0, ci = 0, deleting = false;
    var TYPE_MS = 75, DEL_MS = 40, HOLD_MS = 1800, PAUSE_MS = 500;
    el.textContent = '';
    function tick() {
      var phrase = phrases[pi];
      if (!deleting) {
        ci += 1;
        el.textContent = phrase.slice(0, ci);
        if (ci >= phrase.length) {
          deleting = true;
          setTimeout(tick, HOLD_MS);
          return;
        }
        setTimeout(tick, TYPE_MS);
      } else {
        ci -= 1;
        el.textContent = phrase.slice(0, ci);
        if (ci <= 0) {
          deleting = false;
          pi = (pi + 1) % phrases.length;
          setTimeout(tick, PAUSE_MS);
          return;
        }
        setTimeout(tick, DEL_MS);
      }
    }
    tick();
  }

function renderHero(profile) {
    var hero = (profile && profile.hero) || {};
    var contact = (profile && profile.contact) || {};
    var whatsappLink = contact.whatsapp_link
      ? contact.whatsapp_link + '?text=' + encodeURIComponent('Oi IgorDev! Gostaria de falar sobre um projeto...')
      : '#contact';

    setText('hero-greeting', hero.greeting || '');
    var greetingEl = document.getElementById('hero-greeting');
    if (greetingEl) {
      var phrases = Array.isArray(hero.greeting_phrases) ? hero.greeting_phrases.filter(Boolean) : [];
      typeGreeting(greetingEl, phrases.length ? phrases : [hero.greeting || '']);
    }
    var heroTitle = document.getElementById('hero-title');
    if (heroTitle) { resetReveal(heroTitle); heroTitle.textContent = hero.title || ''; }

    var tagline = document.getElementById('hero-tagline');
    if (tagline) {
      var t = String(hero.tagline || '');
      var hl = String(hero.tagline_highlight || '');
      if (hl && t.indexOf(hl) !== -1) {
        var idx = t.indexOf(hl);
        tagline.innerHTML = esc(t.slice(0, idx)) + '<em class="hl">' + esc(hl) + '</em>' + esc(t.slice(idx + hl.length));
      } else {
        tagline.textContent = t;
      }
    }

    setText('hero-description', hero.description || '');

    var cta = document.getElementById('hero-whatsapp-cta');
    if (cta) cta.href = whatsappLink;
  }

  function renderWhatsAppFloat(profile) {
    var contact = (profile && profile.contact) || {};
    var floatLink = document.getElementById('whatsapp-float');
    if (!floatLink) return;
    if (contact.whatsapp_link) {
      floatLink.href = contact.whatsapp_link + '?text=' + encodeURIComponent('Oi IgorDev! Vi seu portfólio e gostaria de falar com você.');
      floatLink.style.display = '';
    } else {
      floatLink.style.display = 'none';
    }
  }

  function renderAbout(profile) {
    var about = (profile && profile.about) || {};
    setText('about-eyebrow', about.eyebrow || '');

    var title = document.getElementById('about-title');
    if (title) {
      resetReveal(title);
      var raw = String(about.title || '');
      var highlights = Array.isArray(about.title_highlights) ? about.title_highlights.slice() : [];
      var html = esc(raw);
      highlights.forEach(function (word) {
        var safe = esc(word);
        if (!safe) return;
        html = html.replace(safe, '<em class="hl">' + safe + '</em>');
      });
      title.innerHTML = html;
    }

    var paragraphs = document.getElementById('about-paragraphs');
    if (paragraphs) {
      var list = Array.isArray(about.paragraphs) ? about.paragraphs : [];
      paragraphs.innerHTML = list.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    }

    var resume = document.getElementById('about-resume');
    if (resume) {
      var url = about.resume_url || (profile && profile.resume_url) || '#';
      resume.href = resolveAssetUrl(url);
    }
  }

  function renderSkills(skills) {
    var grid = document.getElementById('skills-grid');
    if (!grid) return;
    if (!Array.isArray(skills) || !skills.length) {
      grid.innerHTML = '<p class="text-muted">Nenhuma habilidade cadastrada.</p>';
      return;
    }
    grid.innerHTML = skills.map(function (skill, index) {
      var detailHref = './item.html?type=skill&id=' + encodeURIComponent(skill.id || '');
      return ''
        + '<div class="col-6 col-lg-3 ' + revealClass(index) + '">'
        + '  <article class="skill-item h-100">'
        + '    <i class="' + esc(skill.icon || '') + '" aria-hidden="true"></i>'
        + '    <h3>' + esc(skill.title || '') + '</h3>'
        + '    <p>' + esc(skill.description || '') + '</p>'
        + '    <a class="btn-link" href="' + detailHref + '" style="margin-top:14px;display:inline-flex;">Ver detalhes <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>'
        + '  </article>'
        + '</div>';
    }).join('');
  }

  function renderProjectLinks(project) {
    var links = Array.isArray(project && project.links) ? project.links : [];
    var linksHtml = links.map(function (link) {
      var label = esc(link.label || 'Ver');
      return ''
        + '<a href="' + esc(link.href || '#') + '" class="btn-link project-link" '
        + 'data-track="' + esc(link.track || '') + '" data-track-kind="project_repo" '
        + 'target="_blank" rel="noopener">'
        + '<span>' + label + '</span> <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>';
    }).join('');
    var detail = '<a href="./item.html?type=project&id=' + encodeURIComponent((project && project.id) || '') + '" class="btn-link project-link project-link-primary">'
      + '<span>Detalhes</span> <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>';
    return '<div class="project-links" aria-label="Ações do projeto">' + detail + linksHtml + '</div>';
  }

  function renderProjects(projects) {
    var grid = document.getElementById('projects-grid');
    if (!grid) return;
    if (!Array.isArray(projects) || !projects.length) {
      grid.innerHTML = '<p class="text-muted">Nenhum projeto cadastrado.</p>';
      return;
    }
    grid.innerHTML = projects.map(function (project, index) {
      var techs = Array.isArray(project.techs) ? project.techs : [];
      var techHtml = techs.length
        ? '<div class="project-techs" aria-label="Tecnologias">' + techs.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>'
        : '';
      var searchBlob = [project.title, project.description, project.category, techs.join(' '), (project.links||[]).map(function(l){return l.label;}).join(' ')].join(' ').toLowerCase();
      var detailHref = './item.html?type=project&id=' + encodeURIComponent((project && project.id) || '');
      var media = project.image || project.media || project.image_url || project.screenshot || '';
      var mediaHtml = media
        ? '<div class="project-media"><img src="' + esc(resolveAssetUrl(media)) + '" alt="' + esc(project.title || 'Projeto') + '" loading="lazy" decoding="async"></div>'
        : '';
      return ''
        + '<div class="col-6 col-lg-4 ' + revealClass(index) + '" data-search-item data-search="' + esc(searchBlob) + '" data-category="' + esc(project.category || '') + '">'
        + '  <article class="project-card h-100" data-track="card_' + esc(project.id || '') + '" data-track-kind="project">'
        + mediaHtml
        + '    <div class="project-card__top">'
        + '      <div class="project-icon"><i class="' + esc(project.icon || 'fa-solid fa-code') + '" aria-hidden="true"></i></div>'
        + '      <a class="project-open" href="' + detailHref + '" aria-label="Abrir detalhes de ' + esc(project.title || 'projeto') + '" title="Ver detalhes">'
        + '        <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>'
        + '      </a>'
        + '    </div>'
        + '    <p class="project-eyebrow">Projeto</p>'
        + '    <h3 class="project-title"><a class="project-title-link" href="' + detailHref + '">' + esc(project.title || '') + '</a></h3>'
        + '    <p class="project-desc">' + esc(project.description || '') + '</p>'
        + techHtml
        + renderProjectLinks(project)
        + '  </article>'
        + '</div>';
    }).join('');
  }

  function renderCertifications(certs) {
    var section = document.getElementById('certifications');
    var navItem = document.querySelector('[data-cert-nav]');
    var grid = document.getElementById('certs-grid');
    if (!grid) return;

    if (!Array.isArray(certs) || !certs.length) {
      grid.innerHTML = '';
      if (section) section.hidden = true;
      if (navItem) navItem.hidden = true;
      return;
    }

    if (section) section.hidden = false;
    if (navItem) navItem.hidden = false;

    grid.innerHTML = certs.map(function (cert, index) {
      var name = String(cert.name || 'Certificado').replace(/^Certificado\s+/i, '');
      var issuer = cert.issuer ? String(cert.issuer) : '';
      var alt = issuer ? ('Certificado de ' + issuer + ': ' + name) : ('Certificado: ' + name);
      var img = resolveAssetUrl(cert.image_url || cert.image || '');
      var id = cert.id || name;
      var detailHref = './item.html?type=certification&id=' + encodeURIComponent(String(id));
      var searchBlob = [name, issuer, cert.year, cert.description, cert.credential_id, cert.category].join(' ').toLowerCase();
      return ''
        + '<div class="col-6 col-lg-4 ' + revealClass(index) + '" data-search-item data-search="' + esc(searchBlob) + '" data-category="' + esc(cert.category || '') + '">'
        + '  <figure class="cert-card" data-track="cert_' + esc(id) + '" data-track-kind="certification">'
        + '    <button class="cert-preview" type="button" aria-label="Ampliar ' + esc(alt) + '">'
        + '      <img class="cert-img" src="' + esc(img) + '" alt="' + esc(alt) + '" loading="lazy" decoding="async">'
        + '    </button>'
        + '    <div class="cert-overlay">'
        + '      <a class="cert-link" href="' + detailHref + '" aria-label="Abrir página de ' + esc(alt) + '" title="Abrir página"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>'
        + '    </div>'
        + '  </figure>'
        + '</div>';
    }).join('');
  }

  function renderContact(profile) {
    var contact = (profile && profile.contact) || {};
    var social = Array.isArray(profile && profile.social) ? profile.social : [];

    var title = document.getElementById('contact-title');
    if (title) {
      resetReveal(title);
      var raw = String(contact.title || 'Vamos Conectar?');
      var hl = String(contact.title_highlight || '');
      if (hl && raw.indexOf(hl) !== -1) {
        var idx = raw.indexOf(hl);
        title.innerHTML = esc(raw.slice(0, idx)) + '<em class="hl">' + esc(hl) + '</em>' + esc(raw.slice(idx + hl.length));
      } else {
        title.textContent = raw;
      }
    }

    setText('contact-description', contact.description || '');

    var channel = document.getElementById('contact-channel');
    if (channel) {
      if (contact.whatsapp_link) {
        var msg = encodeURIComponent('Oi IgorDev! Gostaria de falar sobre...');
        channel.innerHTML = ''
          + '<a href="' + esc(contact.whatsapp_link + '?text=' + msg) + '" data-track="whatsapp_contato" data-track-kind="whatsapp" class="channel-item" target="_blank" rel="noopener">'
          + '  <div class="icon-box whatsapp"><i class="fa-brands fa-whatsapp"></i></div>'
          + '  <div class="channel-text"><span>WhatsApp</span><strong>' + esc(contact.whatsapp_display || contact.whatsapp_number || '') + '</strong></div>'
          + '</a>';
        channel.style.display = '';
      } else {
        channel.innerHTML = '';
        channel.style.display = 'none';
      }
    }

    var socialWrap = document.getElementById('contact-social');
    if (socialWrap) {
      socialWrap.innerHTML = social.map(function (s) {
        return '<a href="' + esc(s.href || '#') + '" class="social-icon" data-track="' + esc(s.track || '') + '" data-track-kind="social" target="_blank" rel="noopener" aria-label="' + esc(s.label || 'Rede social') + '">'
          + '<i class="' + esc(s.icon || '') + '"></i></a>';
      }).join('');
    }

    // expose contact for the form script
    window.PORTFOLIO_PROFILE = profile;
  }

  function markRevealVisible() {
    // The existing visual-effects uses IntersectionObserver on .reveal elements.
    // After dynamic render we trigger a re-init hook if available; otherwise
    // make above-the-fold/reveals visible by nudging the observer.
    if (typeof window.initRevealAnimations === 'function') {
      window.initRevealAnimations();
    } else {
      // fallback: ensure hero greeting becomes visible
      document.querySelectorAll('.hero-greeting.reveal').forEach(function (el) { el.classList.add('visible'); });
      // force observer to re-check by toggling a class
      document.querySelectorAll('.reveal:not(.visible)').forEach(function (el) {
        // let existing observer pick it up; if none, reveal on scroll manually
      });
      if (typeof window.refreshPortfolioUI === 'function') window.refreshPortfolioUI();
    }
  }

  function countUp(el, target, duration) {
    if (!el) return;
    var finalVal = Math.max(0, Number(target) || 0);
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = String(finalVal);
      return;
    }
    var startTs = null;
    var dur = (typeof duration === 'number' && duration > 0) ? duration : 1200;
    function step(ts) {
      if (startTs === null) startTs = ts;
      var p = Math.min((ts - startTs) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(eased * finalVal));
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = String(finalVal);
    }
    requestAnimationFrame(step);
  }

  function renderCertificationsCount(certs) {
    var n = (certs && certs.length) || 0;
    ['certs-count','certs-count-2'].forEach(function(id){ var el=document.getElementById(id); if(el) countUp(el, n, 1200); });
  }
  function renderProjectsCount(projects) {
    var n = (projects && projects.length) || 0;
    ['projects-count','projects-count-2'].forEach(function(id){ var el=document.getElementById(id); if(el) countUp(el, n, 1200); });
  }

  async function loadAndRender() {
    clearError();
    var page = document.body.getAttribute('data-page') || 'home';
    try {
      var data = await API.getPortfolio();
      var profile = {
        hero: (data.site || {}).hero || {},
        about: (data.site || {}).about || {},
        contact: (data.site || {}).contact || {},
        social: (data.site || {}).social || [],
        resume_url: ((data.site || {}).about || {}).resume_url
      };
      // normalize whatsapp link (backend already provides it in /profile, but /portfolio returns raw site)
      var num = String((profile.contact.whatsapp_number || '')).replace(/\D/g, '');
      profile.contact.whatsapp_number = num;
      profile.contact.whatsapp_link = num ? ('https://wa.me/' + num) : null;
      profile.resume_url = profile.about.resume_url || profile.resume_url;

      // Render only what exists on the current page
      if (document.getElementById('hero-title')) renderHero(profile);
      renderWhatsAppFloat(profile);
      if (document.getElementById('about-title')) renderAbout(profile);
      if (document.getElementById('skills-grid')) renderSkills(data.skills || []);
      if (document.getElementById('projects-grid')) renderProjects(data.projects || []);
      if (document.getElementById('certs-grid')) renderCertifications(data.certifications || []);
      if (document.getElementById('contact-title')) renderContact(profile);
      renderProjectsCount(data.projects || []);
      renderCertificationsCount(data.certifications || []);

      markRevealVisible();

      document.dispatchEvent(new CustomEvent('portfolio:rendered', { detail: { data: data, page: page } }));
    } catch (err) {
      console.error('[Portfolio] Falha ao carregar conteudo da API:', err);
      showError((err && err.message) || 'Falha ao conectar com a API. Verifique se o backend esta rodando em http://127.0.0.1:5000.');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadAndRender);
  } else {
    loadAndRender();
  }
})();
