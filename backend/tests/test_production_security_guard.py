import pytest
from pydantic import ValidationError
from app.core.config import Settings


def test_development_settings_accepts_configured_credentials():
    """Confirms development settings accept explicitly configured credentials."""
    s = Settings(
        ENVIRONMENT="development",
        DEBUG=True,
        SECRET_KEY="development-secret-key-that-is-not-a-default",
        ADMIN_PASSWORD="development-admin-password-123",
    )
    assert s.ENVIRONMENT == "development"
    assert s.DEBUG is True
    assert "SECRET_KEY" not in repr(s)
    assert "development-admin-password-123" not in repr(s)


def test_production_rejects_default_dev_secret_key():
    """Verifies that production strictly rejects the default dev key."""
    with pytest.raises(ValidationError) as exc_info:
        Settings(
            ENVIRONMENT="production",
            DEBUG=False,
            SECRET_KEY="varsity_chaka_super_secret_jwt_key_2026_phase2_dev_only",
            ADMIN_PASSWORD="a_very_secure_admin_password_9988!",
        )
    assert "CRITICAL SECURITY VIOLATION" in str(exc_info.value)
    assert "weak or placeholder value" in str(exc_info.value)


def test_production_rejects_short_secret_key():
    """Verifies that production strictly rejects short keys (< 32 chars)."""
    with pytest.raises(ValidationError) as exc_info:
        Settings(
            ENVIRONMENT="production",
            DEBUG=False,
            SECRET_KEY="short_key_12345",
            ADMIN_PASSWORD="a_very_secure_admin_password_9988!",
        )
    assert "at least 32 characters" in str(exc_info.value)


def test_production_rejects_placeholder_secret_key():
    """Verifies that production strictly rejects keys containing 'changeme' or 'replace_with'."""
    with pytest.raises(ValidationError) as exc_info:
        Settings(
            ENVIRONMENT="production",
            DEBUG=False,
            SECRET_KEY="CHANGEME_64_CHARACTER_CRYPTOGRAPHICALLY_SECURE_KEY_IN_PRODUCTION",
            ADMIN_PASSWORD="a_very_secure_admin_password_9988!",
        )
    assert "weak or placeholder value" in str(exc_info.value)


def test_production_rejects_debug_mode_enabled():
    """Verifies that production strictly rejects DEBUG=True."""
    with pytest.raises(ValidationError) as exc_info:
        Settings(
            ENVIRONMENT="production",
            DEBUG=True,
            SECRET_KEY="f8a7e4b9c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8",
            ADMIN_PASSWORD="a_very_secure_admin_password_9988!",
        )
    assert "DEBUG mode cannot be enabled in a production environment" in str(exc_info.value)


def test_production_rejects_placeholder_admin_password():
    """Verifies that production rejects placeholder administrator credentials."""
    with pytest.raises(ValidationError) as exc_info:
        Settings(
            ENVIRONMENT="production",
            DEBUG=False,
            SECRET_KEY="f8a7e4b9c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8",
            ADMIN_PASSWORD="replace_with_a_unique_strong_admin_password",
        )
    assert "ADMIN_PASSWORD must be at least 12 characters" in str(exc_info.value)


def test_production_accepts_valid_cryptographic_configuration():
    """Verifies that production initializes cleanly with genuine 64-char key and secure config."""
    valid_key = "f8a7e4b9c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8"
    s = Settings(
        ENVIRONMENT="production",
        DEBUG=False,
        SECRET_KEY=valid_key,
        ADMIN_PASSWORD="a_very_secure_admin_password_9988!",
    )
    assert s.ENVIRONMENT == "production"
    assert s.DEBUG is False
    assert valid_key not in repr(s)
    masked = s.get_masked_secret_key()
    assert masked.startswith("f8a...")
    assert masked.endswith("7f8 (64 chars)")
    assert valid_key not in masked
