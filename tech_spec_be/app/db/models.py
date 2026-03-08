from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, CheckConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from .database import Base


class TechnicalSpecificationsList(Base):
    __tablename__ = "technical_specifications_list"

    uid = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    version = Column(String, nullable=False)
    approver_client = Column(String)
    approved_client_date = Column(DateTime)
    approver_security = Column(String)
    approved_security_date = Column(DateTime)
    approver_owner = Column(String)
    approver_owner_date = Column(DateTime)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    __table_args__ = (
        CheckConstraint("version ~ '^\\d{8}$'", name="check_version_format"),
    )

    # Relationships
    specifications = relationship("TechnicalSpecification", back_populates="spec_list", cascade="all, delete-orphan")


class TechnicalSpecification(Base):
    __tablename__ = "technical_specifications"

    uid = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    spec_list_uid = Column(UUID(as_uuid=True), ForeignKey("technical_specifications_list.uid", ondelete="CASCADE"), nullable=False)
    section_type = Column(String, nullable=False)
    section_id = Column(String, nullable=False)
    security_heading = Column(String)
    system_value = Column(String)
    description = Column(String)
    recommended_value = Column(String)
    security_rationale = Column(String)
    guideline_to_validate = Column(String)
    guideline_to_configure = Column(String)
    security_value = Column(String)
    notes = Column(String)
    automatize = Column(Boolean, default=False)
    cis_id = Column(String(50))
    version = Column(String, nullable=False)
    status = Column(String, nullable=False)
    comment = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    __table_args__ = (
        CheckConstraint("version ~ '^\\d{8}$'", name="check_spec_version_format"),
        CheckConstraint("section_type IN ('B', 'S', 'I')", name="check_section_type"),
        CheckConstraint("status IN ('Done', 'Out of scope', 'New', 'Changed', 'Removed')", name="check_status"),
    )

    # Relationships
    spec_list = relationship("TechnicalSpecificationsList", back_populates="specifications")
    comments = relationship("Comment", back_populates="spec_section", cascade="all, delete-orphan")
    change_history = relationship("ChangeHistory", primaryjoin="and_(ChangeHistory.entity_type=='specification', foreign(ChangeHistory.entity_uid)==TechnicalSpecification.uid)", cascade="all, delete-orphan")


class Comment(Base):
    __tablename__ = "comments"

    uid = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    spec_section_uid = Column(UUID(as_uuid=True), ForeignKey("technical_specifications.uid", ondelete="CASCADE"), nullable=False)
    comment_owner = Column(String, nullable=False)
    text = Column(String, nullable=False)
    date = Column(DateTime(timezone=True), server_default=func.now())
    username = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    spec_section = relationship("TechnicalSpecification", back_populates="comments")


class ChangeHistory(Base):
    __tablename__ = "change_history"

    uid = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    entity_type = Column(String, nullable=False)
    entity_uid = Column(UUID(as_uuid=True), nullable=False)
    changed_by = Column(String, nullable=False)
    changed_at = Column(DateTime(timezone=True), server_default=func.now())
    changes = Column(String, nullable=False)  # JSONB stored as String in SQLAlchemy

    __table_args__ = (
        CheckConstraint("entity_type IN ('spec_list', 'specification')", name="check_entity_type"),
    )
