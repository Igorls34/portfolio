"""Serviço de IA (abstração de provider + integração com Gemini).

O frontend chama POST /api/v1/chat, que usa este serviço para gerar a resposta.
Para trocar de provider (OpenAI, etc.), basta adicionar uma nova classe e
ajustar get_provider(). A chave da API vem do ambiente (GEMINI_API_KEY).
"""
import json
import os
import unicodedata
import urllib.error
import urllib.parse
import urllib.request

GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

SYSTEM_PROMPT = """Você é o assistente virtual do Igor Dev (Igor Laurindo), desenvolvedor freelancer em Volta Redonda (RJ), Sul Fluminense.

Ele cria:
- Sites e landing pages profissionais
- Automação de tarefas (planilhas e processos)
- Chatbots de WhatsApp
- Integração de APIs e análise de dados
- Soluções de Inteligência Artificial

Sua função: atender visitantes do portfólio de forma curta, simples e amigável.

Regras:
- Responda em português, no máximo 3-4 frases.
- Fale de benefícios, não de jargão técnico.
- Se perguntarem sobre preço, prazo ou orçamento, explique brevemente e sugira chamar no WhatsApp (24) 99857-4876.
- Se perguntarem sobre experiência, mencione 39 projetos e 49 certificações nas áreas de sites, automação, chatbots, IA e dados.
- Seja simpático e direto, como uma conversa."""


class AIProvider:
    """Interface genérica de provider de IA."""

    def generate(self, messages, system=None):
        # messages: lista de {"role": "user"|"assistant", "content": str}
        raise NotImplementedError


class GeminiProvider(AIProvider):
    """Provider do Google Gemini via API REST (sem SDK pesado)."""

    def __init__(self, api_key, model=None):
        self.api_key = api_key
        self.model = model or GEMINI_MODEL

    def generate(self, messages, system=None):
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            + self.model
            + ":generateContent?key="
            + self.api_key
        )

        contents = []
        for m in messages or []:
            role = "model" if str(m.get("role", "")) == "assistant" else "user"
            contents.append({"role": role, "parts": [{"text": str(m.get("content", ""))}]})

        body = {"contents": contents}
        if system:
            body["systemInstruction"] = {"parts": [{"text": system}]}
        body["generationConfig"] = {"temperature": 0.7, "maxOutputTokens": 500}

        req = urllib.request.Request(
            url,
            data=json.dumps(body).encode("utf-8"),
            headers={"Content-Type": "application/json"},
        )
        try:
            with urllib.request.urlopen(req, timeout=40) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            try:
                detail = json.loads(exc.read().decode("utf-8"))
                message = detail.get("error", {}).get("message", "") or str(exc)
            except Exception:
                message = str(exc)
            raise RuntimeError("Gemini HTTP %s: %s" % (exc.code, message)) from exc

        candidates = data.get("candidates") or []
        if not candidates:
            return ""
        parts = candidates[0].get("content", {}).get("parts") or []
        return "".join(str(p.get("text", "")) for p in parts).strip()


def is_configured():
    return bool(os.getenv("GEMINI_API_KEY", "").strip())


def get_provider():
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None
    return GeminiProvider(api_key, GEMINI_MODEL)

# ---- Detecção de lead + link de WhatsApp ----

WHATSAPP_NUMBER = os.getenv("WHATSAPP_NUMBER", "5524998574876")

LEAD_KEYWORDS = [
    "quero", "preciso", "gostaria", "quanto custa", "preco", "valor",
    "orcamento", "contratar", "contrato", "fechar", "interessado", "interesse",
    "proposta", "comprar", "agendar", "combinar", "desenvolver", "automatizar",
    "criar site", "fazer site", "fazer um site", "chatbot", "criar chatbot",
]


def _normalize(s):
    s = (s or "").lower()
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def detect_lead(text):
    # identifica intenção de compra/contratação (heurística simples)
    t = _normalize(text)
    return any(_normalize(k) in t for k in LEAD_KEYWORDS)


def whatsapp_link(message=None):
    link = "https://wa.me/" + WHATSAPP_NUMBER
    if message:
        link += "?text=" + urllib.parse.quote(message)
    return link

