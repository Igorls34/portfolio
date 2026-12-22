from functools import wraps
import os
import secrets
import time

from flask import Blueprint, jsonify, request

from ..services.content_service import (
    delete_certification,
    delete_project,
    delete_skill,
    get_cert_by_id,
    get_profile,
    get_project_by_id,
    get_skill_by_id,
    load_portfolio,
    update_profile,
    upsert_certification,
    upsert_project,
    upsert_skill,
)

bp = Blueprint("portfolio", __name__)


def ok(data, meta=None, status=200):
    payload = {"data": data}
    if meta is not None:
        payload["meta"] = meta
    return jsonify(payload), status


def err(code, message, status=404):
    return jsonify({"error": {"code": code, "message": message}}), status


# Sess?es de admin em mem?ria (prot?tipo local). Reiniciar o backend invalida sess?es.
_ADMIN_SESSIONS = {}
_ADMIN_SESSION_TTL_SECONDS = int(os.getenv("ADMIN_SESSION_TTL_SECONDS", "43200"))  # 12h
_LOGIN_FAILURES = {}  # ip -> {"count": int, "reset_at": ts, "blocked_until": ts}
_LOGIN_MAX_ATTEMPTS = 8
_LOGIN_WINDOW_SECONDS = 300
_LOGIN_BLOCK_SECONDS = 900


def _admin_user():
    return os.getenv("ADMIN_USER", "admin")


def _admin_password():
    # Prot?tipo local: defina ADMIN_PASSWORD no ambiente.
    return os.getenv("ADMIN_PASSWORD", "admin123")


def _client_ip():
    fwd = request.headers.get("X-Forwarded-For", "")
    if fwd:
        return fwd.split(",")[0].strip()
    return request.remote_addr or "unknown"


def _check_login_rate_limit(ip):
    now = time.time()
    entry = _LOGIN_FAILURES.get(ip)
    if not entry:
        return None
    if entry.get("blocked_until", 0) > now:
        return int(entry["blocked_until"] - now)
    if entry.get("reset_at", 0) <= now:
        _LOGIN_FAILURES.pop(ip, None)
    return None


def _register_login_failure(ip):
    now = time.time()
    entry = _LOGIN_FAILURES.get(ip)
    if not entry or entry.get("reset_at", 0) <= now:
        entry = {"count": 0, "reset_at": now + _LOGIN_WINDOW_SECONDS, "blocked_until": 0}
    entry["count"] += 1
    if entry["count"] >= _LOGIN_MAX_ATTEMPTS:
        entry["blocked_until"] = now + _LOGIN_BLOCK_SECONDS
        entry["count"] = 0
        entry["reset_at"] = now + _LOGIN_WINDOW_SECONDS
    _LOGIN_FAILURES[ip] = entry


def _clear_login_failures(ip):
    _LOGIN_FAILURES.pop(ip, None)


def _issue_admin_token():
    token = secrets.token_urlsafe(32)
    _ADMIN_SESSIONS[token] = {"exp": time.time() + _ADMIN_SESSION_TTL_SECONDS, "user": _admin_user()}
    return token


def _extract_token():
    auth = request.headers.get("Authorization", "")
    if auth.lower().startswith("bearer "):
        return auth.split(" ", 1)[1].strip()
    token = request.headers.get("X-Admin-Token", "").strip()
    return token


def _is_valid_token(token: str) -> bool:
    if not token:
        return False
    session = _ADMIN_SESSIONS.get(token)
    if not session:
        return False
    if session.get("exp", 0) < time.time():
        _ADMIN_SESSIONS.pop(token, None)
        return False
    # sliding expiration
    session["exp"] = time.time() + _ADMIN_SESSION_TTL_SECONDS
    return True


def require_admin(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = _extract_token()
        if not _is_valid_token(token):
            return err("unauthorized", "Autentica??o necess?ria.", 401)
        return fn(*args, **kwargs)
    return wrapper


@bp.post("/admin/login")
def admin_login():
    ip = _client_ip()
    blocked_for = _check_login_rate_limit(ip)
    if blocked_for:
        return err("too_many_attempts", "Muitas tentativas. Tente novamente mais tarde.", 429)

    payload = request.get_json(silent=True) or {}
    username = str(payload.get("username", "")).strip()
    password = str(payload.get("password", ""))
    if not username or not password or username != _admin_user() or password != _admin_password():
        _register_login_failure(ip)
        return err("invalid_credentials", "Credenciais inv?lidas.", 401)

    _clear_login_failures(ip)
    token = _issue_admin_token()
    return ok({"authenticated": True, "token": token, "expires_in": _ADMIN_SESSION_TTL_SECONDS, "user": _admin_user()})


@bp.get("/admin/session")
@require_admin
def admin_session():
    token = _extract_token()
    session = _ADMIN_SESSIONS.get(token, {})
    return ok({"authenticated": True, "user": session.get("user", _admin_user())})


@bp.post("/admin/logout")
def admin_logout():
    token = _extract_token()
    if token:
        _ADMIN_SESSIONS.pop(token, None)
    return ok({"authenticated": False})


@bp.get("/portfolio")
def portfolio():
    data = load_portfolio()
    return ok(data, {
        "skills": len(data.get("skills", [])),
        "projects": len(data.get("projects", [])),
        "certifications": len(data.get("certifications", [])),
    })


@bp.get("/profile")
def profile():
    data = load_portfolio()
    return ok(get_profile(data))


@bp.put("/profile")
@require_admin
def profile_update():
    payload = request.get_json(silent=True) or {}
    updated = update_profile(payload)
    return ok(updated, {"updated": True})


@bp.get("/skills")
def skills():
    data = load_portfolio()
    items = data.get("skills", [])
    return ok(items, {"total": len(items)})


@bp.get("/skills/<skill_id>")
def skill_detail(skill_id):
    data = load_portfolio()
    item = get_skill_by_id(data, skill_id)
    if not item:
        return err("skill_not_found", "Habilidade não encontrada.", 404)
    return ok(item)


@bp.post("/skills")
@require_admin
def skill_create():
    payload = request.get_json(silent=True) or {}
    try:
        item = upsert_skill(payload)
    except ValueError as e:
        return err("validation_error", str(e), 400)
    return ok(item, {"created": True}, 201)


@bp.put("/skills/<skill_id>")
@require_admin
def skill_update(skill_id):
    payload = request.get_json(silent=True) or {}
    try:
        item = upsert_skill(payload, skill_id=skill_id)
    except ValueError as e:
        return err("validation_error", str(e), 400)
    except KeyError:
        return err("skill_not_found", "Habilidade não encontrada.", 404)
    return ok(item, {"updated": True})


@bp.delete("/skills/<skill_id>")
@require_admin
def skill_delete(skill_id):
    deleted = delete_skill(skill_id)
    if not deleted:
        return err("skill_not_found", "Habilidade não encontrada.", 404)
    return ok({"id": skill_id, "deleted": True})


@bp.get("/projects")
def projects():
    data = load_portfolio()
    items = data.get("projects", [])
    return ok(items, {"total": len(items)})


@bp.get("/projects/<project_id>")
def project_detail(project_id):
    data = load_portfolio()
    item = get_project_by_id(data, project_id)
    if not item:
        return err("project_not_found", "Projeto não encontrado.", 404)
    return ok(item)


@bp.post("/projects")
@require_admin
def project_create():
    payload = request.get_json(silent=True) or {}
    try:
        item = upsert_project(payload)
    except ValueError as e:
        return err("validation_error", str(e), 400)
    return ok(item, {"created": True}, 201)


@bp.put("/projects/<project_id>")
@require_admin
def project_update(project_id):
    payload = request.get_json(silent=True) or {}
    try:
        item = upsert_project(payload, project_id=project_id)
    except ValueError as e:
        return err("validation_error", str(e), 400)
    except KeyError:
        return err("project_not_found", "Projeto não encontrado.", 404)
    return ok(item, {"updated": True})


@bp.delete("/projects/<project_id>")
@require_admin
def project_delete(project_id):
    deleted = delete_project(project_id)
    if not deleted:
        return err("project_not_found", "Projeto não encontrado.", 404)
    return ok({"id": project_id, "deleted": True})


@bp.get("/certifications")
def certifications():
    data = load_portfolio()
    items = data.get("certifications", [])
    issuer = request.args.get("issuer")
    year = request.args.get("year")
    if issuer:
        items = [c for c in items if str(c.get("issuer", "")).lower() == issuer.lower()]
    if year:
        items = [c for c in items if str(c.get("year", "")) == str(year)]
    return ok(items, {"total": len(items)})


@bp.get("/certifications/<cert_id>")
def certification_detail(cert_id):
    data = load_portfolio()
    item = get_cert_by_id(data, cert_id)
    if not item:
        return err("certification_not_found", "Certificação não encontrada.", 404)
    return ok(item)


@bp.post("/certifications")
@require_admin
def certification_create():
    payload = request.get_json(silent=True) or {}
    try:
        item = upsert_certification(payload)
    except ValueError as e:
        return err("validation_error", str(e), 400)
    return ok(item, {"created": True}, 201)


@bp.put("/certifications/<cert_id>")
@require_admin
def certification_update(cert_id):
    payload = request.get_json(silent=True) or {}
    try:
        item = upsert_certification(payload, cert_id=cert_id)
    except ValueError as e:
        return err("validation_error", str(e), 400)
    except KeyError:
        return err("certification_not_found", "Certificação não encontrada.", 404)
    return ok(item, {"updated": True})


@bp.delete("/certifications/<cert_id>")
@require_admin
def certification_delete(cert_id):
    deleted = delete_certification(cert_id)
    if not deleted:
        return err("certification_not_found", "Certificação não encontrada.", 404)
    return ok({"id": cert_id, "deleted": True})
