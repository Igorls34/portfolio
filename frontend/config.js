/* Configuração do frontend — fonte única da URL da API.
 *
 * Em produção, o backend (Flask) roda no homesrv e é exposto pelo gateway
 * ngrok. O frontend (Netlify) consome esta URL. Em desenvolvimento local,
 * basta não carregar este arquivo (ou sobrescrever window.PORTFOLIO_API_BASE
 * antes dele) para usar o fallback http://127.0.0.1:5000/api/v1.
 */
window.PORTFOLIO_API_BASE = window.PORTFOLIO_API_BASE || 'https://unoptimistical-claudine-commissarial.ngrok-free.dev/portfolio/api/v1';
