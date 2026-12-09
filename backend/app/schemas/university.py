from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UniversityBase(BaseModel):
    name: str = Field(..., max_length=150, example="Daffodil International University")
    slug: str = Field(..., max_length=50, example="diu")
    email_domain: str = Field(..., max_length=100, example="diu.edu.bd")
    logo_url: Optional[str] = Field(None, max_length=255)
    primary_color: Optional[str] = Field("#16a34a", max_length=20)
    is_active: bool = Field(default=True)


class UniversityCreate(UniversityBase):
    pass


class UniversityResponse(UniversityBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UniversityOnboardingRequestCreate(BaseModel):
    university_name: str = Field(..., min_length=2, max_length=150)
    slug: str = Field(..., min_length=2, max_length=50)
    email_domain: str = Field(..., min_length=3, max_length=100)
    campus_location: Optional[str] = Field(None, max_length=255)
    admin_full_name: str = Field(..., min_length=2, max_length=100)
    admin_email: EmailStr
    admin_username: str = Field(..., min_length=3, max_length=50)
    admin_password: str = Field(..., min_length=6, max_length=100)


class UniversityOnboardingRequestResponse(BaseModel):
    id: int
    university_name: str
    slug: str
    email_domain: str
    campus_location: Optional[str] = None
    admin_full_name: str
    admin_email: str
    admin_username: str
    status: str
    rejection_reason: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    created_university_id: Optional[int] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UniversityOnboardingRejectBody(BaseModel):
    reason: Optional[str] = Field(None, max_length=500)

