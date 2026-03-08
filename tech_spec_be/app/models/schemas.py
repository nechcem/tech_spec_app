from pydantic import BaseModel, Field, field_validator
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid


# TechnicalSpecificationsList Schemas
class TechnicalSpecificationsListBase(BaseModel):
    name: str = Field(..., min_length=1)
    version: str = Field(..., pattern=r'^\d{8}$')
    approver_client: Optional[str] = None
    approved_client_date: Optional[datetime] = None
    approver_security: Optional[str] = None
    approved_security_date: Optional[datetime] = None
    approver_owner: Optional[str] = None
    approver_owner_date: Optional[datetime] = None


class TechnicalSpecificationsListCreate(TechnicalSpecificationsListBase):
    pass


class TechnicalSpecificationsListUpdate(TechnicalSpecificationsListBase):
    pass


class TechnicalSpecificationsListResponse(TechnicalSpecificationsListBase):
    uid: uuid.UUID
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class TechnicalSpecificationsListWithSpecsResponse(TechnicalSpecificationsListResponse):
    specifications_count: int = 0

    model_config = {"from_attributes": True}


# TechnicalSpecification Schemas
class TechnicalSpecificationBase(BaseModel):
    spec_list_uid: uuid.UUID
    section_type: str = Field(..., pattern=r'^[BSI]$')
    section_id: str = Field(..., min_length=1)
    security_heading: Optional[str] = None
    system_value: Optional[str] = None
    description: Optional[str] = None
    recommended_value: Optional[str] = None
    security_rationale: Optional[str] = None
    guideline_to_validate: Optional[str] = None
    guideline_to_configure: Optional[str] = None
    security_value: Optional[str] = None
    notes: Optional[str] = None
    automatize: bool = False
    cis_id: Optional[str] = Field(None, max_length=50)
    version: str = Field(..., pattern=r'^\d{8}$')
    status: str = Field(..., pattern=r'^(Done|Out of scope|New|Changed|Removed)$')
    comment: Optional[str] = None


class TechnicalSpecificationCreate(TechnicalSpecificationBase):
    pass


class TechnicalSpecificationUpdate(TechnicalSpecificationBase):
    pass


class TechnicalSpecificationResponse(TechnicalSpecificationBase):
    uid: uuid.UUID
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# Comment Schemas
class CommentBase(BaseModel):
    spec_section_uid: uuid.UUID
    comment_owner: str = Field(..., min_length=1)
    text: str = Field(..., min_length=1)


class CommentCreate(CommentBase):
    pass


class CommentResponse(CommentBase):
    uid: uuid.UUID
    date: datetime
    username: str
    created_at: datetime

    model_config = {"from_attributes": True}


# Change History Schemas
class ChangeRecord(BaseModel):
    old: Optional[Any] = None
    new: Optional[Any] = None


class ChangeHistoryBase(BaseModel):
    entity_type: str = Field(..., pattern=r'^(spec_list|specification)$')
    entity_uid: uuid.UUID
    changed_by: str
    changes: Dict[str, ChangeRecord]


class ChangeHistoryResponse(ChangeHistoryBase):
    uid: uuid.UUID
    changed_at: datetime

    model_config = {"from_attributes": True}


# Copy Spec List Schema
class CopySpecListRequest(BaseModel):
    new_version: str = Field(..., pattern=r'^\d{8}$')


# Query Parameters
class SpecListQueryParams(BaseModel):
    version: Optional[str] = None
    name: Optional[str] = None
    owner: Optional[str] = None
    approver_client: Optional[str] = None
    approver_security: Optional[str] = None
    approver_owner: Optional[str] = None
    skip: int = Field(0, ge=0)
    limit: int = Field(100, ge=1, le=1000)


class SpecificationQueryParams(BaseModel):
    spec_list_uid: uuid.UUID
    section_type: Optional[str] = None
    status: Optional[str] = None
    skip: int = Field(0, ge=0)
    limit: int = Field(100, ge=1, le=1000)


# Auth Schemas
class AuthRequest(BaseModel):
    uid: str = Field(..., description="User ID/username")
    password: str = Field(..., description="User password")


class UserInfo(BaseModel):
    uid: str
    dn: str
    cn: str
    mail: str
    groups: List[str]


class AuthResponse(BaseModel):
    success: bool
    message: str
    token: Optional[str] = None
    user: Optional[UserInfo] = None


# Message Schemas
class MessageResponse(BaseModel):
    message: str


# Health Schema
class HealthResponse(BaseModel):
    status: str
    timestamp: datetime
