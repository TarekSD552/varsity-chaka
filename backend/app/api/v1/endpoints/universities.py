import re
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.core.security import get_password_hash
from app.db.session import get_db
from app.models.university import University
from app.models.university_onboarding_request import UniversityOnboardingRequest
from app.models.user import User
from app.schemas.university import (
    UniversityResponse,
    UniversityOnboardingRequestCreate,
    UniversityOnboardingRequestResponse,
)
from app.services.university_service import UniversityService

router = APIRouter()


@router.get(
    "/",
    response_model=List[UniversityResponse],
    summary="List Supported Universities",
    description="Returns all active universities supported by the Varsity Chaka platform.",
)
def list_universities(
    active_only: bool = True,
    db: Session = Depends(get_db)
):
    """Retrieve supported university tenants."""
    return UniversityService.get_all(db, active_only=active_only)


@router.post(
    "/onboarding-request",
    response_model=UniversityOnboardingRequestResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Submit University Onboarding Request",
    description="Public endpoint for a university representative to submit a campus tenant & admin setup request.",
)
def submit_onboarding_request(
    req_in: UniversityOnboardingRequestCreate,
    db: Session = Depends(get_db),
):
    name_clean = req_in.university_name.strip()
    slug_clean = req_in.slug.strip().lower()
    domain_clean = req_in.email_domain.strip().lower().lstrip("@")
    admin_email_clean = str(req_in.admin_email).strip().lower()
    admin_username_clean = req_in.admin_username.strip().lower()

    if not re.match(r"^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$|^[a-z0-9]{2,50}$", slug_clean):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="University Short Code (Slug) must be lowercase letters, numbers, or hyphens.",
        )

    if "." not in domain_clean or "@" in domain_clean or " " in domain_clean:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter a valid institutional email domain (e.g., diu.edu.bd).",
        )

    if not admin_email_clean.endswith(f"@{domain_clean}"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Admin Institutional Email must end with '@{domain_clean}'.",
        )

    if not re.match(r"^[a-z0-9_.-]{3,50}$", admin_username_clean):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Admin Login Username must be 3-50 characters (letters, numbers, _, ., -).",
        )

    # Check conflicts with existing universities
    if db.scalars(select(University).where(func.lower(University.name) == name_clean.lower())).first():
        raise HTTPException(status_code=400, detail=f"University '{name_clean}' is already registered.")
    if db.scalars(select(University).where(University.slug == slug_clean)).first():
        raise HTTPException(status_code=400, detail=f"Slug '{slug_clean}' is already in use.")
    if db.scalars(select(University).where(University.email_domain == domain_clean)).first():
        raise HTTPException(status_code=400, detail=f"Domain '@{domain_clean}' is already registered.")

    # Check conflicts with existing users
    if db.scalars(select(User).where(func.lower(User.email) == admin_email_clean)).first():
        raise HTTPException(status_code=400, detail=f"Email '{admin_email_clean}' is already registered.")
    if db.scalars(select(User).where(func.lower(User.username) == admin_username_clean)).first():
        raise HTTPException(status_code=400, detail=f"Username '{admin_username_clean}' is already taken.")

    # Check duplicate pending request
    pending_dup = db.scalars(
        select(UniversityOnboardingRequest).where(
            UniversityOnboardingRequest.status == "pending",
            (UniversityOnboardingRequest.slug == slug_clean)
            | (UniversityOnboardingRequest.email_domain == domain_clean),
        )
    ).first()
    if pending_dup:
        raise HTTPException(
            status_code=400,
            detail=f"A pending onboarding request for '{slug_clean}' / '@{domain_clean}' already exists.",
        )

    record = UniversityOnboardingRequest(
        university_name=name_clean,
        slug=slug_clean,
        email_domain=domain_clean,
        campus_location=req_in.campus_location.strip() if req_in.campus_location else None,
        admin_full_name=req_in.admin_full_name.strip(),
        admin_email=admin_email_clean,
        admin_username=admin_username_clean,
        admin_password_hash=get_password_hash(req_in.admin_password),
        status="pending",
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.get(
    "/{slug}",
    response_model=UniversityResponse,
    summary="Get University by Slug",
    description="Returns details for a specific university tenant by its unique slug identifier.",
)
def get_university_by_slug(
    slug: str,
    db: Session = Depends(get_db)
):
    """Retrieve a specific university tenant by slug (e.g., 'diu')."""
    university = UniversityService.get_by_slug(db, slug=slug)
    if not university:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"University with slug '{slug}' not found"
        )
    return university

