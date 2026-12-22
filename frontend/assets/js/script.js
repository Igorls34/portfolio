/* Número de fallback (usado se a API não carregar o perfil). */
var WHATSAPP_CONTACT = "5524998574876";

const { validateContact } = PortfolioCore;

(function () {
    'use strict';

    function getWhatsAppNumber() {
        // Prefer number from API-loaded profile
        var profile = window.PORTFOLIO_PROFILE;
        var fromApi = profile && profile.contact && profile.contact.whatsapp_number;
        var num = String(fromApi || WHATSAPP_CONTACT || '').replace(/\D/g, '');
        return num || WHATSAPP_CONTACT;
    }

    function montarMensagem({ name, email, phone, message }) {
        return [
            `Olá Igor! Meu nome é ${name}, tudo bem?`,
            '',
            message,
            '',
            '— Enviado pelo seu portfólio',
            `E-mail: ${email}`,
            `WhatsApp: ${phone}`
        ].join('\n');
    }

    function linkDoWhatsApp(texto) {
        return `https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent(texto)}`;
    }

    function setFormMessage(el, tone, html) {
        const colors = {
            ok: ['#22c55e', 'rgba(34,197,94,0.08)', 'rgba(34,197,94,0.3)'],
            warn: ['#f59e0b', 'rgba(245,158,11,0.08)', 'rgba(245,158,11,0.3)'],
            error: ['#ef4444', 'rgba(239,68,68,0.08)', 'rgba(239,68,68,0.3)']
        };
        const [fg, bg, border] = colors[tone];
        el.innerHTML = '<p style="color:' + fg + '; background:' + bg
            + '; padding:16px; border-radius:12px; border:1px solid ' + border + ';">'
            + html + '</p>';
    }

    function initForm() {
        const contactForm = document.getElementById('contact-form');
        if (!contactForm) return;

        const messageDiv = document.getElementById('form-message');
        const honeypot = document.getElementById('website');

        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            // Bot preencheu o campo isca: finge sucesso sem abrir nada.
            if (honeypot && honeypot.value) {
                contactForm.reset();
                return;
            }

            messageDiv.style.display = 'none';
            messageDiv.innerHTML = '';

            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const message = document.getElementById('message').value.trim();

            const check = validateContact({ name, email, phone, message });
            if (!check.valid) {
                messageDiv.style.display = 'block';
                const labels = {
                    email: 'E-mail inválido.',
                    emailInvalid: 'E-mail inválido.',
                    phone: 'Informe seu WhatsApp.',
                    phoneInvalid: 'Número de WhatsApp inválido. Use DDD + número.'
                };
                const first = check.errors.find(err => labels[err]);
                setFormMessage(messageDiv, 'error', first ? labels[first] : 'Confira os campos.');
                return;
            }

            const link = linkDoWhatsApp(montarMensagem({ name, email, phone, message }));
            messageDiv.style.display = 'block';

            const aberto = window.open(link, '_blank', 'noopener');

            if (aberto) {
                setFormMessage(messageDiv, 'ok',
                    'Abri o WhatsApp com a sua mensagem pronta. '
                    + 'É só tocar em <strong>enviar</strong> que ela chega até mim. '
                    + 'Se a aba não abriu, <a href="' + link + '" target="_blank" '
                    + 'rel="noopener">clique aqui</a>.');
            } else {
                setFormMessage(messageDiv, 'warn',
                    'Seu navegador bloqueou a abertura automática. '
                    + '<a href="' + link + '" target="_blank" rel="noopener">'
                    + 'Toque aqui para enviar sua mensagem pelo WhatsApp</a>.');
            }

            contactForm.reset();
        });
    }

    function safely(name, fn) {
        try { fn(); } catch (err) { console.warn('[IgorDev] ' + name + ' nao iniciou:', err); }
    }

    document.addEventListener('DOMContentLoaded', () => safely('formulario', initForm));
})();
