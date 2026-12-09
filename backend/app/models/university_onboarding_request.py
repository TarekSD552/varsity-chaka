from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, Text, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column
from app.db.base import Base


class UniversityOnboardingRequest(Base):
    """Stores public university onboarding requests awaiting Super Admin approval."""

    __tablename__ = "university_onboarding_requests"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    university_name: Mapped[str] = mapped_column(String(150), nullable=False)
    slug: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    email_domain: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    campus_location: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    admin_full_name: Mapped[str] = mapped_column(String(100), nullable=False)
    admin_email: Mapped[str] = mapped_column(String(150), nullable=False)
    admin_username: Mapped[str] = mapped_column(String(50), nullable=False)
    admin_password_hash: Mapped[str] = mapped_column(String(255), nullable=False)

    status: Mapped[str] = mapped_column(String(20), nullable=False, default="pending", index=True)
    rejection_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    reviewed_by_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    reviewed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_university_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("universities.id", ondelete="SET NULL"), nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
