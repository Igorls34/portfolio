(function () {
  'use strict';

  var API_BASE = (window.PORTFOLIO_API_BASE || 'http://127.0.0.1:5000/api/v1').replace(/\/+$/, '');
  var CHAT_URL = API_BASE + '/chat';
  var MAX_HISTORY = 40;
  var history = [];
  var unread = 0;
  var GREETING = 'Oi! 👋 Sou o assistente do Igor. Me conta o que você precisa:';
  var QUICK_REPLIES = [
    'Quero um site',
    'Quero automatizar tarefas',
    'Quero um chatbot de WhatsApp',
    'Quanto custa?'
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function renderText(text) {
    var safe = esc(text);
    safe = safe.replace(/(https?:\/\/[^\s<>]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
    return safe;
  }

  function createWidget() {
    var btn = document.createElement('button');
    btn.className = 'ai-chat-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Abrir chat com IA');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<i class="fa-solid fa-robot" aria-hidden="true"></i>';
    var badge = document.createElement('span');
    badge.className = 'ai-chat-badge';
    badge.textContent = '0';
    badge.hidden = true;
    btn.appendChild(badge);

    var panel = document.createElement('div');
    panel.className = 'ai-chat-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Chat com IA');
    panel.innerHTML =
      '<div class="ai-chat-header">' +
        '<div class="avatar"><i class="fa-solid fa-robot" aria-hidden="true"></i></div>' +
        '<div class="meta"><strong>Assistente Igor</strong><span><i class="fa-solid fa-circle" aria-hidden="true"></i> Online agora</span></div>' +
        '<button class="ai-chat-close" type="button" aria-label="Fechar chat"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>' +
      '</div>' +
      '<div class="ai-chat-messages"></div>' +
      '<div class="ai-chat-chips"></div>' +
      '<div class="ai-chat-input">' +
        '<input type="text" placeholder="Digite sua mensagem..." aria-label="Mensagem">' +
        '<button class="ai-chat-send" type="button" aria-label="Enviar"><i class="fa-solid fa-paper-plane" aria-hidden="true"></i></button>' +
      '</div>';

    document.body.appendChild(btn);
    document.body.appendChild(panel);

    var messagesEl = panel.querySelector('.ai-chat-messages');
    var chipsEl = panel.querySelector('.ai-chat-chips');
    var input = panel.querySelector('input');
    var sendBtn = panel.querySelector('.ai-chat-send');
    var closeBtn = panel.querySelector('.ai-chat-close');
    var open = false;

    function updateBadge() {
      badge.hidden = unread <= 0;
      badge.textContent = unread > 9 ? '9+' : String(unread);
    }

    function setOpen(value) {
      open = value;
      panel.classList.toggle('is-open', value);
      btn.classList.toggle('is-active', value);
      btn.setAttribute('aria-expanded', value ? 'true' : 'false');
      if (value) {
        unread = 0;
        updateBadge();
        if (messagesEl.childElementCount === 0) {
          addMessage('bot', GREETING);
          showChips();
        }
        input.focus();
      }
    }

    function addMessage(role, text) {
      var div = document.createElement('div');
      div.className = 'ai-msg ' + (role === 'user' ? 'ai-msg--user' : 'ai-msg--bot');
      if (role === 'user') div.textContent = text;
      else div.innerHTML = renderText(text);
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function addWhatsAppCTA(link) {
      var div = document.createElement('div');
      div.className = 'ai-cta';
      div.innerHTML = '<a href="' + esc(link) + '" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Falar com o Igor no WhatsApp</a>';
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function showChips() {
      chipsEl.innerHTML = '';
      QUICK_REPLIES.forEach(function (q) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ai-chip';
        b.textContent = q;
        b.addEventListener('click', function () { send(q); });
        chipsEl.appendChild(b);
      });
    }
    function clearChips() { chipsEl.innerHTML = ''; }

    function setTyping(on) {
      var t = messagesEl.querySelector('.ai-typing');
      if (on) {
        if (!t) {
          t = document.createElement('div');
          t.className = 'ai-typing';
          t.innerHTML = '<span></span><span></span><span></span>';
          messagesEl.appendChild(t);
          messagesEl.scrollTop = messagesEl.scrollHeight;
        }
        sendBtn.disabled = true;
      } else {
        if (t) t.remove();
        sendBtn.disabled = false;
      }
    }

    function send(text) {
      var t = (text !== undefined ? text : input.value).trim();
      if (!t) return;
      if (text === undefined) input.value = '';
      clearChips();
      addMessage('user', t);
      history.push({ role: 'user', content: t });
      if (history.length > MAX_HISTORY) history = history.slice(-MAX_HISTORY);
      setTyping(true);
      fetchReply();
    }

    async function fetchReply() {
      try {
        var res = await fetch(CHAT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
          body: JSON.stringify({
            message: history[history.length - 1].content,
            history: history.slice(0, -1)
          })
        });
        var data = await res.json().catch(function () { return null; });
        var reply;
        if (res.ok && data && data.reply) {
          reply = data.reply;
        } else if (data && data.error && data.error.message) {
          reply = data.error.message;
        } else {
          reply = 'Não consegui responder agora. Tente novamente em instantes.';
        }
        history.push({ role: 'assistant', content: reply });
        addMessage('bot', reply);
        if (data && data.is_lead && data.whatsapp_link) {
          addWhatsAppCTA(data.whatsapp_link);
        }
        if (!open) { unread += 1; updateBadge(); }
        showChips();
      } catch (e) {
        addMessage('bot', 'Falha na conexão com o servidor. Verifique se o backend está rodando.');
      } finally {
        setTyping(false);
      }
    }

    btn.addEventListener('click', function () { setOpen(!open); });
    closeBtn.addEventListener('click', function () { setOpen(false); });
    sendBtn.addEventListener('click', function () { send(); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) setOpen(false); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createWidget);
  } else {
    createWidget();
  }
})();
