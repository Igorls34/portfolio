import os
from flask import Flask
from flask_cors import CORS


def create_app():
    app = Flask(__name__, static_folder="static", static_url_path="/static")
    app.config["JSON_SORT_KEYS"] = False
    app.config["JSON_AS_ASCII"] = False
    app.config["ADMIN_TOKEN"] = os.getenv("ADMIN_TOKEN", "admin123")

    CORS(app, resources={r"/*": {"origins": "*", "allow_headers": ["Content-Type", "Authorization", "X-Admin-Token", "ngrok-skip-browser-warning"], "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"]}})

    from .routes.chat import bp as chat_bp
    from .routes.health import bp as health_bp
    from .routes.portfolio import bp as portfolio_bp

    app.register_blueprint(chat_bp, url_prefix="/api/v1")
    app.register_blueprint(health_bp, url_prefix="/api/v1")
    app.register_blueprint(portfolio_bp, url_prefix="/api/v1")

    @app.get("/")
    def index():
        return {
            "name": "Portfolio API",
            "status": "ok",
            "docs": "/api/v1/health"
        }

    return app
