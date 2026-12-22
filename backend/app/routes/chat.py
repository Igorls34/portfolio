from flask import Blueprint, jsonify, request

from ..services.ai_service import SYSTEM_PROMPT, detect_lead, get_provider, is_configured, whatsapp_link

bp = Blueprint("chat", __name__)

MAX_HISTORY = 20


@bp.post("/chat")
def chat():
    if not is_configured():
        return (
            jsonify(
                {
                    "error": {
                        "code": "ai_not_configured",
                        "message": "IA não configurada. Defina a variável GEMINI_API_KEY no backend.",
                    }
                }
            ),
            503,
        )

    payload = request.get_json(silent=True) or {}
    message = str(payload.get("message", "")).strip()
    history = payload.get("history") or []

    if not message:
        return jsonify({"error": {"code": "empty_message", "message": "Mensagem vazia."}}), 400
    if not isinstance(history, list):
        history = []

    # Normaliza o histórico (só role + content), mantendo os últimos MAX_HISTORY.
    messages = []
    for h in history[-MAX_HISTORY:]:
        if isinstance(h, dict) and str(h.get("content", "")).strip():
            messages.append(
                {"role": "user" if str(h.get("role", "")) != "assistant" else "assistant",
                 "content": str(h["content"]).strip()}
            )
    messages.append({"role": "user", "content": message})

    provider = get_provider()
    try:
        reply = provider.generate(messages, system=SYSTEM_PROMPT)
    except Exception as exc:  # noqa: BLE001
        return jsonify({"error": {"code": "ai_error", "message": str(exc) or "Falha ao gerar resposta."}}), 502

    reply = (reply or "").strip() or "Desculpe, não consegui responder agora. Tente novamente."

    # mini tool de lead: se o usuário demonstrou intenção, manda o link de WhatsApp
    user_msgs = [m["content"] for m in messages if m["role"] == "user"]
    is_lead = any(detect_lead(m) for m in user_msgs[-3:])

    payload_resp = {"reply": reply}
    if is_lead:
        payload_resp["is_lead"] = True
        payload_resp["whatsapp_link"] = whatsapp_link(
            "Oi Igor! Vim pelo chat do seu portfólio e quero falar sobre um projeto."
        )
    return jsonify(payload_resp)
