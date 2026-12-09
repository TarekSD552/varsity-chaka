import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.db.session import SessionLocal
from app.db.init_db import init_db
from app.core.security import get_password_hash
from app.models.university import University
from app.models.user import User, UserRole

client = TestClient(app)

def test_diu_uni_admin_workflow():
    init_db()
    db = SessionLocal()
    university = db.query(University).filter(University.slug == "diu").first()
    assert university is not None
    uni_id = university.id

    uni_admin_email = "test.diu.admin@diu.edu.bd"
    uni_admin = db.query(User).filter(User.email == uni_admin_email).first()
    if not uni_admin:
        uni_admin = User(
            university_id=uni_id,
            full_name="Test DIU Administrator",
            username="test_diu_admin",
            email=uni_admin_email,
            password_hash=get_password_hash("TestUniAdminPassword123!"),
            role=UserRole.UNIVERSITY_ADMIN,
            is_active=True,
            is_email_verified=True,
        )
        db.add(uni_admin)
    else:
        uni_admin.password_hash = get_password_hash("TestUniAdminPassword123!")
        uni_admin.role = UserRole.UNIVERSITY_ADMIN
        uni_admin.university_id = uni_id
        uni_admin.is_active = True
        uni_admin.is_email_verified = True

    for email, username, is_rider in (
        ("test.diu.student@diu.edu.bd", "test_diu_student", False),
        ("test.diu.rider@diu.edu.bd", "test_diu_rider", True),
    ):
        user = db.query(User).filter(User.email == email).first()
        if not user:
            user = User(
                university_id=uni_id,
                full_name=username.replace("_", " ").title(),
                username=username,
                email=email,
                password_hash=get_password_hash("TestStudentPassword123!"),
                role=UserRole.STUDENT,
                is_active=True,
                is_email_verified=True,
                is_passenger=True,
            )
            db.add(user)
        user.university_id = uni_id
        user.role = UserRole.STUDENT
        user.is_active = True
        user.is_email_verified = True
        user.is_passenger = True
        user.is_rider = is_rider
        user.rider_verification_status = "approved" if is_rider else "unverified"
        user.student_id_verified = True
        user.uni_admin_approved = True
        user.super_admin_approved = True
    db.commit()
    db.close()

    # 1. Login with the isolated test DIU admin account
    login_res = client.post(
        "/api/v1/auth/login",
        json={"username_or_email": uni_admin_email, "password": "TestUniAdminPassword123!"},
    )
    assert login_res.status_code == 200, f"Login failed: {login_res.text}"
    token_data = login_res.json()
    token = token_data["access_token"]
    user_info = token_data["user"]
    assert user_info["role"] == "university_admin"
    assert user_info["university_id"] == uni_id
    
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Scoped Dashboard Telemetry
    dash_res = client.get("/api/v1/uni-admin/dashboard", headers=headers)
    assert dash_res.status_code == 200, f"Dashboard failed: {dash_res.text}"
    dash_data = dash_res.json()
    assert dash_data["university"]["id"] == uni_id
    assert "Daffodil" in dash_data["university"]["name"]
    assert dash_data["kpi_cards"]["total_students"] > 0
    assert dash_data["kpi_cards"]["total_riders"] > 0
    assert "active_rides" in dash_data["kpi_cards"]

    # 3. Cross-Tenant Forbidden Enforcement
    cross_res = client.get(
        f"/api/v1/uni-admin/dashboard?university_id={uni_id + 1}",
        headers=headers,
    )
    assert cross_res.status_code == 403, f"Expected 403, got {cross_res.status_code}"

    # 4. Scoped Users List
    users_res = client.get("/api/v1/uni-admin/users", headers=headers)
    assert users_res.status_code == 200
    users_data = users_res.json()
    items = users_data if isinstance(users_data, list) else users_data.get("items", [])
    assert len(items) > 0
    for u in items:
        assert u["university_id"] == uni_id

    # 5. Scoped Riders List
    riders_res = client.get("/api/v1/uni-admin/riders", headers=headers)
    assert riders_res.status_code == 200
    riders_data = riders_res.json()
    r_items = riders_data if isinstance(riders_data, list) else riders_data.get("items", [])
    assert len(r_items) > 0

    # 6. Scoped Rides List
    rides_res = client.get("/api/v1/uni-admin/rides", headers=headers)
    assert rides_res.status_code == 200

    # 7. Campus Profile
    campus_res = client.get("/api/v1/uni-admin/campus", headers=headers)
    assert campus_res.status_code == 200
    campus_data = campus_res.json()
    assert "Daffodil" in campus_data["university_name"]
    assert campus_data["university_slug"].lower() == "diu"

    # 8. Broadcast Announcement
    announce_res = client.post(
        "/api/v1/uni-admin/announcements",
        headers=headers,
        json={
            "title": "Automated Test Notice",
            "content": "Helmet check mandatory at Gate 1.",
            "target_audience": "all"
        }
    )
    assert announce_res.status_code in (200, 201)

    # 9. Campus Settings
    settings_res = client.put(
        "/api/v1/uni-admin/settings",
        headers=headers,
        json={
            "operating_hours_start": "07:00",
            "operating_hours_end": "21:30",
            "max_fare_cap": 80,
            "helmet_mandatory": True
        }
    )
    assert settings_res.status_code == 200
