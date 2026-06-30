"""Integration tests for POST /api/auth/register and POST /api/auth/token."""
import uuid
from unittest.mock import AsyncMock, MagicMock

from app.core.security import hash_password
from app.models.user import User, UserRole


# ── register ───────────────────────────────────────────────────────────────────

def test_register_success(client, mock_session):
    no_user = MagicMock()
    no_user.scalar_one_or_none.return_value = None
    mock_session.execute = AsyncMock(return_value=no_user)

    def populate_defaults(obj):
        if isinstance(obj, User) and obj.role is None:
            obj.role = UserRole.patient

    mock_session.refresh = AsyncMock(side_effect=populate_defaults)

    resp = client.post("/api/auth/register", json={
        "email": "newuser@example.com",
        "password": "password123",
        "full_name": "Nouvel Utilisateur",
    })

    assert resp.status_code == 201
    data = resp.json()
    assert data["email"] == "newuser@example.com"
    assert data["full_name"] == "Nouvel Utilisateur"
    assert data["role"] == "patient"


def test_register_duplicate_email_returns_409(client, mock_session):
    existing_result = MagicMock()
    existing_result.scalar_one_or_none.return_value = MagicMock(spec=User)
    mock_session.execute = AsyncMock(return_value=existing_result)

    resp = client.post("/api/auth/register", json={
        "email": "dup@example.com",
        "password": "password123",
        "full_name": "Dup User",
    })

    assert resp.status_code == 409
    assert "existe déjà" in resp.json()["detail"]


def test_register_missing_email_returns_422(client, mock_session):
    resp = client.post("/api/auth/register", json={
        "password": "password123",
    })
    assert resp.status_code == 422


# ── login ──────────────────────────────────────────────────────────────────────

def test_login_success_returns_token(client, mock_session):
    user = MagicMock(spec=User)
    user.hashed_password = hash_password("correctpass")
    user.is_active = True
    user.id = uuid.uuid4()

    result = MagicMock()
    result.scalar_one_or_none.return_value = user
    mock_session.execute = AsyncMock(return_value=result)

    resp = client.post("/api/auth/token", data={
        "username": "user@example.com",
        "password": "correctpass",
    })

    assert resp.status_code == 200
    data = resp.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_wrong_password_returns_401(client, mock_session):
    user = MagicMock(spec=User)
    user.hashed_password = hash_password("correctpass")
    user.is_active = True
    user.id = uuid.uuid4()

    result = MagicMock()
    result.scalar_one_or_none.return_value = user
    mock_session.execute = AsyncMock(return_value=result)

    resp = client.post("/api/auth/token", data={
        "username": "user@example.com",
        "password": "wrongpass",
    })

    assert resp.status_code == 401


def test_login_unknown_user_returns_401(client, mock_session):
    result = MagicMock()
    result.scalar_one_or_none.return_value = None
    mock_session.execute = AsyncMock(return_value=result)

    resp = client.post("/api/auth/token", data={
        "username": "nobody@example.com",
        "password": "anypass",
    })

    assert resp.status_code == 401


def test_login_inactive_user_returns_403(client, mock_session):
    user = MagicMock(spec=User)
    user.hashed_password = hash_password("pass123")
    user.is_active = False
    user.id = uuid.uuid4()

    result = MagicMock()
    result.scalar_one_or_none.return_value = user
    mock_session.execute = AsyncMock(return_value=result)

    resp = client.post("/api/auth/token", data={
        "username": "inactive@example.com",
        "password": "pass123",
    })

    assert resp.status_code == 403
