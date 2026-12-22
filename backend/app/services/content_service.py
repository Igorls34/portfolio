import json
from copy import deepcopy
from pathlib import Path
from threading import Lock

from flask import current_app

_lock = Lock()


def _data_file() -> Path:
    return Path(current_app.config.get("DATA_FILE", Path(__file__).resolve().parents[1] / "data" / "portfolio.json"))


def _static_url() -> str:
    return current_app.config.get("STATIC_URL", "/static").rstrip("/")


def _slugify(value: str) -> str:
    import re, unicodedata
    value = str(value or "").strip().lower()
    value = unicodedata.normalize("NFKD", value)
    value = "".join(ch for ch in value if not unicodedata.combining(ch))
    value = re.sub(r"[^a-z0-9]+", "-", value).strip("-")
    return value or "item"


def load_portfolio_raw() -> dict:
    data_file = _data_file()
    with data_file.open("r", encoding="utf-8") as f:
        return json.load(f)


def save_portfolio_raw(data: dict) -> None:
    data_file = _data_file()
    data_file.parent.mkdir(parents=True, exist_ok=True)
    tmp = data_file.with_suffix(".json.tmp")
    with tmp.open("w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
    tmp.replace(data_file)


def load_portfolio() -> dict:
    return normalize_portfolio(load_portfolio_raw())


def normalize_portfolio(data: dict) -> dict:
    data = deepcopy(data)
    static = _static_url()

    site = data.setdefault("site", {})
    about = site.setdefault("about", {})
    contact = site.setdefault("contact", {})
    site.setdefault("hero", {})
    site.setdefault("social", [])

    resume = about.get("resume_url")
    if isinstance(resume, str) and resume:
        filename = resume.replace("\\", "/").split("/")[-1]
        if filename:
            about["resume_url"] = f"{static}/resume/{filename}"
    site["resume_url"] = about.get("resume_url")

    # normalize contact
    whatsapp = "".join(ch for ch in str(contact.get("whatsapp_number", "")) if ch.isdigit())
    contact["whatsapp_number"] = whatsapp
    contact["whatsapp_link"] = f"https://wa.me/{whatsapp}" if whatsapp else None

    # ensure IDs
    seen_skill_ids = set()
    for skill in data.get("skills", []):
        sid = str(skill.get("id") or _slugify(skill.get("title")))
        base = sid
        n = 2
        while sid in seen_skill_ids:
            sid = f"{base}-{n}"
            n += 1
        skill["id"] = sid
        seen_skill_ids.add(sid)

    for proj in data.get("projects", []):
        proj["id"] = str(proj.get("id") or _slugify(proj.get("title")))
        proj.setdefault("techs", [])
        proj.setdefault("links", [])
        proj.setdefault("icon", "fa-solid fa-code")
        proj.setdefault("title", "")
        proj.setdefault("description", "")

    for cert in data.get("certifications", []):
        cert["id"] = str(cert.get("id") or _slugify(cert.get("credential_id") or cert.get("name")))
        image = cert.get("image")
        if isinstance(image, str) and image:
            image = image.replace("\\", "/")
            if image.startswith("certificados_webp/"):
                cert["image_url"] = f"{static}/{image}"
            elif image.startswith("assets/certs/"):
                cert["image_url"] = f"{static}/certs/{image.split('/')[-1]}"
            elif image.startswith("http://") or image.startswith("https://") or image.startswith("/static/"):
                cert["image_url"] = image
            else:
                cert["image_url"] = f"{static}/{image.lstrip('/')}"
        else:
            cert["image_url"] = ""
        cert.setdefault("image", cert.get("image_url") or "")

    return data


def get_profile(data: dict) -> dict:
    site = data.get("site", {})
    contact = site.get("contact", {})
    return {
        "hero": site.get("hero", {}),
        "about": site.get("about", {}),
        "contact": contact,
        "social": site.get("social", []),
        "resume_url": site.get("resume_url"),
    }


def get_skill_by_id(data: dict, skill_id: str):
    for item in data.get("skills", []):
        if str(item.get("id")) == str(skill_id):
            return item
    return None


def get_project_by_id(data: dict, project_id: str):
    for item in data.get("projects", []):
        if str(item.get("id")) == str(project_id):
            return item
    return None


def get_cert_by_id(data: dict, cert_id: str):
    for item in data.get("certifications", []):
        if str(item.get("id")) == str(cert_id):
            return item
    return None


def _ensure_unique_id(items: list, desired: str, current_id: str = None) -> str:
    existing = {str(i.get("id")) for i in items if str(i.get("id")) != str(current_id)}
    base = _slugify(desired)
    sid = base
    n = 2
    while sid in existing:
        sid = f"{base}-{n}"
        n += 1
    return sid


def upsert_skill(payload: dict, skill_id: str = None) -> dict:
    with _lock:
        data = load_portfolio_raw()
        items = data.setdefault("skills", [])
        title = str(payload.get("title", "")).strip()
        if not title:
            raise ValueError("title is required")
        new_id = str(payload.get("id") or skill_id or _slugify(title))
        new_id = _ensure_unique_id(items, new_id, current_id=skill_id)

        item = {
            "id": new_id,
            "icon": str(payload.get("icon", "fa-solid fa-code")).strip() or "fa-solid fa-code",
            "title": title,
            "description": str(payload.get("description", "")).strip(),
        }

        if skill_id:
            for idx, existing in enumerate(items):
                if str(existing.get("id")) == str(skill_id):
                    items[idx] = item
                    save_portfolio_raw(data)
                    return normalize_portfolio(data)["skills"][idx]
            raise KeyError("skill not found")
        else:
            items.append(item)
            save_portfolio_raw(data)
            return normalize_portfolio(data)["skills"][-1]


def delete_skill(skill_id: str) -> bool:
    with _lock:
        data = load_portfolio_raw()
        items = data.setdefault("skills", [])
        new_items = [i for i in items if str(i.get("id")) != str(skill_id)]
        if len(new_items) == len(items):
            return False
        data["skills"] = new_items
        save_portfolio_raw(data)
        return True


def upsert_project(payload: dict, project_id: str = None) -> dict:
    with _lock:
        data = load_portfolio_raw()
        items = data.setdefault("projects", [])
        title = str(payload.get("title", "")).strip()
        if not title:
            raise ValueError("title is required")
        new_id = str(payload.get("id") or project_id or _slugify(title))
        new_id = _ensure_unique_id(items, new_id, current_id=project_id)

        techs = payload.get("techs", [])
        if isinstance(techs, str):
            techs = [t.strip() for t in techs.split(",") if t.strip()]
        elif isinstance(techs, list):
            techs = [str(t).strip() for t in techs if str(t).strip()]
        else:
            techs = []

        links = payload.get("links", [])
        clean_links = []
        if isinstance(links, list):
            for l in links:
                if not isinstance(l, dict):
                    continue
                label = str(l.get("label", "")).strip()
                href = str(l.get("href", "")).strip()
                if not href:
                    continue
                clean_links.append({
                    "label": label or "Link",
                    "href": href,
                    "track": str(l.get("track", "")).strip() or _slugify(label or "link"),
                })

        item = {
            "id": new_id,
            "icon": str(payload.get("icon", "fa-solid fa-code")).strip() or "fa-solid fa-code",
            "title": title,
            "description": str(payload.get("description", "")).strip(),
            "techs": techs,
            "links": clean_links,
        }

        if project_id:
            for idx, existing in enumerate(items):
                if str(existing.get("id")) == str(project_id):
                    items[idx] = item
                    save_portfolio_raw(data)
                    return normalize_portfolio(data)["projects"][idx]
            raise KeyError("project not found")
        else:
            items.append(item)
            save_portfolio_raw(data)
            return normalize_portfolio(data)["projects"][-1]


def delete_project(project_id: str) -> bool:
    with _lock:
        data = load_portfolio_raw()
        items = data.setdefault("projects", [])
        new_items = [i for i in items if str(i.get("id")) != str(project_id)]
        if len(new_items) == len(items):
            return False
        data["projects"] = new_items
        save_portfolio_raw(data)
        return True


def upsert_certification(payload: dict, cert_id: str = None) -> dict:
    with _lock:
        data = load_portfolio_raw()
        items = data.setdefault("certifications", [])
        name = str(payload.get("name", "")).strip()
        if not name:
            raise ValueError("name is required")
        new_id = str(payload.get("id") or cert_id or payload.get("credential_id") or _slugify(name)).lower()
        new_id = _ensure_unique_id(items, new_id, current_id=cert_id)

        item = {
            "id": new_id,
            "image": str(payload.get("image", "")).strip(),
            "name": name,
            "issuer": str(payload.get("issuer", "")).strip(),
            "year": str(payload.get("year", "")).strip(),
            "credential_id": str(payload.get("credential_id", "")).strip(),
            "description": str(payload.get("description", "")).strip(),
        }

        if cert_id:
            for idx, existing in enumerate(items):
                if str(existing.get("id")) == str(cert_id):
                    items[idx] = item
                    save_portfolio_raw(data)
                    return normalize_portfolio(data)["certifications"][idx]
            raise KeyError("certification not found")
        else:
            items.append(item)
            save_portfolio_raw(data)
            return normalize_portfolio(data)["certifications"][-1]


def delete_certification(cert_id: str) -> bool:
    with _lock:
        data = load_portfolio_raw()
        items = data.setdefault("certifications", [])
        new_items = [i for i in items if str(i.get("id")) != str(cert_id)]
        if len(new_items) == len(items):
            return False
        data["certifications"] = new_items
        save_portfolio_raw(data)
        return True


def update_profile(payload: dict) -> dict:
    with _lock:
        data = load_portfolio_raw()
        site = data.setdefault("site", {})

        for section in ("hero", "about", "contact"):
            incoming = payload.get(section)
            if isinstance(incoming, dict):
                current = site.setdefault(section, {})
                current.update(incoming)

        social = payload.get("social")
        if isinstance(social, list):
            clean = []
            for item in social:
                if not isinstance(item, dict):
                    continue
                href = str(item.get("href", "")).strip()
                label = str(item.get("label", "")).strip()
                if not href and not label:
                    continue
                clean.append({
                    "label": label,
                    "href": href,
                    "icon": str(item.get("icon", "")).strip() or "fa-solid fa-link",
                    "track": str(item.get("track", "")).strip() or _slugify(label or "social"),
                })
            site["social"] = clean

        save_portfolio_raw(data)
        return get_profile(normalize_portfolio(data))
