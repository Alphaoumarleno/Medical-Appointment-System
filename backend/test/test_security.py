from datetime import timedelta

import pytest
from fastapi import HTTPException

from app.core.security import (
    create_access_token,
    decode_token,
    hash_password,
    verify_password,
)


# ── hash_password / verify_password ───────────────────────────────────────────

def test_hash_password_differs_from_plaintext():
    hashed = hash_password("mypassword")
    assert hashed != "mypassword"
    assert hashed.startswith("$2b$")


def test_verify_password_correct():
    hashed = hash_password("secret123")
    assert verify_password("secret123", hashed) is True


def test_verify_password_wrong_password():
    hashed = hash_password("secret123")
    assert verify_password("wrongpassword", hashed) is False


def test_verify_password_empty_string():
    hashed = hash_password("secret")
    assert verify_password("", hashed) is False


def test_two_hashes_of_same_password_differ():
    """bcrypt salting: identical inputs produce different hashes."""
    h1 = hash_password("same")
    h2 = hash_password("same")
    assert h1 != h2
    assert verify_password("same", h1) is True
    assert verify_password("same", h2) is True


# ── create_access_token ────────────────────────────────────────────────────────

def test_create_access_token_returns_string():
    token = create_access_token("user-id-123")
    assert isinstance(token, str)
    assert len(token) > 0


def test_create_access_token_encodes_subject():
    token = create_access_token("user-id-abc")
    payload = decode_token(token)
    assert payload["sub"] == "user-id-abc"


def test_create_access_token_with_custom_expiry():
    token = create_access_token("user-123", expires_delta=timedelta(hours=2))
    payload = decode_token(token)
    assert payload["sub"] == "user-123"
    assert "exp" in payload


# ── decode_token ───────────────────────────────────────────────────────────────

def test_decode_token_valid_contains_sub_and_exp():
    token = create_access_token("abc-123")
    payload = decode_token(token)
    assert payload["sub"] == "abc-123"
    assert "exp" in payload


def test_decode_token_invalid_jwt_raises_401():
    with pytest.raises(HTTPException) as exc_info:
        decode_token("not.a.valid.token")
    assert exc_info.value.status_code == 401


def test_decode_token_garbage_raises_401():
    with pytest.raises(HTTPException) as exc_info:
        decode_token("garbage")
    assert exc_info.value.status_code == 401


def test_decode_token_tampered_signature_raises_401():
    token = create_access_token("user-1")
    tampered = token[:-5] + "XXXXX"
    with pytest.raises(HTTPException) as exc_info:
        decode_token(tampered)
    assert exc_info.value.status_code == 401


def test_decode_token_expired_raises_401():
    token = create_access_token("user-1", expires_delta=timedelta(seconds=-1))
    with pytest.raises(HTTPException) as exc_info:
        decode_token(token)
    assert exc_info.value.status_code == 401
