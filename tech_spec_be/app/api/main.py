from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from typing import Optional, List
from datetime import datetime
import uuid
import json
from deepdiff import DeepDiff

from ..db import models
from ..db.database import get_db
from ..models import schemas
from ..api.deps import DBSession
from ..api.auth import get_current_user

router = APIRouter(prefix="/api", tags=["api"])


# Helper function to create change history
def create_change_history(
    db: Session,
    entity_type: str,
    entity_uid: uuid.UUID,
    old_data: dict,
    new_data: dict,
    changed_by: str
):
    """Create change history entry with field-level diff."""
    diff = DeepDiff(old_data, new_data, ignore_order=True)

    changes = {}
    if diff:
        # Extract changed fields
        if 'values_changed' in diff:
            for key, value in diff['values_changed'].items():
                field_name = key.replace("root['", "").replace("']", "")
                old_val = value.get('old_value')
                new_val = value.get('new_value')
                # Convert values to strings for JSON serialization
                changes[field_name] = {
                    "old": str(old_val) if old_val is not None else None,
                    "new": str(new_val) if new_val is not None else None
                }

        # Skip type_changes as they're not relevant for audit trail
        # The type_changes contain Python type objects which aren't JSON serializable

        if 'dictionary_item_added' in diff:
            for key in diff['dictionary_item_added']:
                field_name = key.replace("root['", "").replace("']", "")
                val = new_data.get(field_name)
                changes[field_name] = {"old": None, "new": str(val) if val is not None else None}

        if 'dictionary_item_removed' in diff:
            for key in diff['dictionary_item_removed']:
                field_name = key.replace("root['", "").replace("']", "")
                val = old_data.get(field_name)
                changes[field_name] = {"old": str(val) if val is not None else None, "new": None}

    if changes:
        history = models.ChangeHistory(
            entity_type=entity_type,
            entity_uid=entity_uid,
            changed_by=changed_by,
            changes=json.dumps(changes)
        )
        db.add(history)


# ============ SPEC LISTS ENDPOINTS ============

@router.get("/spec-lists", response_model=List[schemas.TechnicalSpecificationsListWithSpecsResponse])
async def get_spec_lists(
    db: DBSession,
    version: Optional[str] = None,
    name: Optional[str] = None,
    owner: Optional[str] = None,
    approver_client: Optional[str] = None,
    approver_security: Optional[str] = None,
    approver_owner: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """Get filtered list of technical specifications lists with pagination."""
    query = db.query(models.TechnicalSpecificationsList)

    if version:
        query = query.filter(models.TechnicalSpecificationsList.version == version)
    if name:
        query = query.filter(models.TechnicalSpecificationsList.name.ilike(f"%{name}%"))
    if owner:
        query = query.filter(models.TechnicalSpecificationsList.approver_owner.ilike(f"%{owner}%"))
    if approver_client:
        query = query.filter(models.TechnicalSpecificationsList.approver_client.ilike(f"%{approver_client}%"))
    if approver_security:
        query = query.filter(models.TechnicalSpecificationsList.approver_security.ilike(f"%{approver_security}%"))
    if approver_owner:
        query = query.filter(models.TechnicalSpecificationsList.approver_owner.ilike(f"%{approver_owner}%"))

    # Get total count
    total = query.count()

    spec_lists = query.order_by(
        models.TechnicalSpecificationsList.created_at.desc()
    ).options(
        joinedload(models.TechnicalSpecificationsList.specifications)
    ).offset(skip).limit(limit).all()

    # Add specifications count
    result = []
    for spec_list in spec_lists:
        spec_dict = {
            'uid': spec_list.uid,
            'name': spec_list.name,
            'version': spec_list.version,
            'approver_client': spec_list.approver_client,
            'approved_client_date': spec_list.approved_client_date,
            'approver_security': spec_list.approver_security,
            'approved_security_date': spec_list.approved_security_date,
            'approver_owner': spec_list.approver_owner,
            'approver_owner_date': spec_list.approver_owner_date,
            'created_at': spec_list.created_at,
            'updated_at': spec_list.updated_at,
            'specifications_count': len(spec_list.specifications)
        }
        result.append(schemas.TechnicalSpecificationsListWithSpecsResponse.model_validate(spec_dict))
    return result


@router.get("/spec-lists/{uid}", response_model=schemas.TechnicalSpecificationsListResponse)
async def get_spec_list(uid: uuid.UUID, db: DBSession):
    """Get a single spec list by UID."""
    spec_list = db.query(models.TechnicalSpecificationsList).filter(
        models.TechnicalSpecificationsList.uid == uid
    ).first()

    if not spec_list:
        raise HTTPException(status_code=404, detail="Spec list not found")

    return spec_list


@router.post("/spec-lists", response_model=schemas.TechnicalSpecificationsListResponse, status_code=status.HTTP_201_CREATED)
async def create_spec_list(
    spec_list_data: schemas.TechnicalSpecificationsListCreate,
    db: DBSession,
    current_user: dict = Depends(get_current_user)
):
    """Create a new spec list."""
    # Check if spec list with same name and version exists
    existing = db.query(models.TechnicalSpecificationsList).filter(
        models.TechnicalSpecificationsList.name == spec_list_data.name,
        models.TechnicalSpecificationsList.version == spec_list_data.version
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="Spec list with this name and version already exists")

    spec_list = models.TechnicalSpecificationsList(**spec_list_data.model_dump())
    db.add(spec_list)
    db.commit()
    db.refresh(spec_list)

    # Create initial change history
    create_change_history(
        db, 'spec_list', spec_list.uid,
        {}, spec_list_data.model_dump(),
        current_user['username']
    )
    db.commit()

    return spec_list


@router.put("/spec-lists/{uid}", response_model=schemas.TechnicalSpecificationsListResponse)
async def update_spec_list(
    uid: uuid.UUID,
    spec_list_data: schemas.TechnicalSpecificationsListUpdate,
    db: DBSession,
    current_user: dict = Depends(get_current_user)
):
    """Update a spec list with change history tracking."""
    spec_list = db.query(models.TechnicalSpecificationsList).filter(
        models.TechnicalSpecificationsList.uid == uid
    ).first()

    if not spec_list:
        raise HTTPException(status_code=404, detail="Spec list not found")

    # Store old data for change history
    old_data = {
        'name': spec_list.name,
        'version': spec_list.version,
        'approver_client': spec_list.approver_client,
        'approved_client_date': spec_list.approved_client_date.isoformat() if spec_list.approved_client_date else None,
        'approver_security': spec_list.approver_security,
        'approved_security_date': spec_list.approved_security_date.isoformat() if spec_list.approved_security_date else None,
        'approver_owner': spec_list.approver_owner,
        'approver_owner_date': spec_list.approver_owner_date.isoformat() if spec_list.approver_owner_date else None
    }

    # Update fields
    update_data = spec_list_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(spec_list, field, value)

    db.commit()
    db.refresh(spec_list)

    # Create change history
    new_data = {**old_data, **update_data}
    create_change_history(db, 'spec_list', uid, old_data, new_data, current_user['username'])
    db.commit()

    return spec_list


@router.post("/spec-lists/{uid}/copy", response_model=schemas.TechnicalSpecificationsListResponse, status_code=status.HTTP_201_CREATED)
async def copy_spec_list(
    uid: uuid.UUID,
    copy_data: schemas.CopySpecListRequest,
    db: DBSession,
    current_user: dict = Depends(get_current_user)
):
    """Create a new version from an existing spec list."""
    original = db.query(models.TechnicalSpecificationsList).filter(
        models.TechnicalSpecificationsList.uid == uid
    ).first()

    if not original:
        raise HTTPException(status_code=404, detail="Spec list not found")

    # Check if new version already exists
    existing = db.query(models.TechnicalSpecificationsList).filter(
        models.TechnicalSpecificationsList.name == original.name,
        models.TechnicalSpecificationsList.version == copy_data.new_version
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="Spec list with this name and version already exists")

    # Create new spec list
    new_spec_list = models.TechnicalSpecificationsList(
        name=original.name,
        version=copy_data.new_version,
        approver_client=None,
        approved_client_date=None,
        approver_security=None,
        approved_security_date=None,
        approver_owner=None,
        approver_owner_date=None
    )
    db.add(new_spec_list)
    db.flush()  # Get the new UID

    # Copy all specifications
    for spec in original.specifications:
        new_spec = models.TechnicalSpecification(
            spec_list_uid=new_spec_list.uid,
            section_type=spec.section_type,
            section_id=spec.section_id,
            security_heading=spec.security_heading,
            system_value=spec.system_value,
            description=spec.description,
            recommended_value=spec.recommended_value,
            security_rationale=spec.security_rationale,
            guideline_to_validate=spec.guideline_to_validate,
            guideline_to_configure=spec.guideline_to_configure,
            security_value=spec.security_value,
            notes=spec.notes,
            automatize=spec.automatize,
            cis_id=spec.cis_id,
            version=copy_data.new_version,
            status='Changed',  # Status changed when copied to new version
            comment=spec.comment
        )
        db.add(new_spec)

    db.commit()
    db.refresh(new_spec_list)

    return new_spec_list


# ============ SPECIFICATIONS ENDPOINTS ============

@router.get("/specifications", response_model=List[schemas.TechnicalSpecificationResponse])
async def get_specifications(
    db: DBSession,
    spec_list_uid: uuid.UUID = Query(...),
    section_type: Optional[str] = Query(None, pattern=r'^[BSI]$'),
    status_filter: Optional[str] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """Get specifications for a spec list with filters."""
    query = db.query(models.TechnicalSpecification).filter(
        models.TechnicalSpecification.spec_list_uid == spec_list_uid
    )

    if section_type:
        query = query.filter(models.TechnicalSpecification.section_type == section_type)
    if status_filter:
        query = query.filter(models.TechnicalSpecification.status == status_filter)

    specifications = query.order_by(
        models.TechnicalSpecification.section_type,
        models.TechnicalSpecification.section_id
    ).offset(skip).limit(limit).all()

    return specifications


@router.post("/specifications", response_model=schemas.TechnicalSpecificationResponse, status_code=status.HTTP_201_CREATED)
async def create_specification(
    spec_data: schemas.TechnicalSpecificationCreate,
    db: DBSession,
    current_user: dict = Depends(get_current_user)
):
    """Create a new specification."""
    # Verify spec list exists
    spec_list = db.query(models.TechnicalSpecificationsList).filter(
        models.TechnicalSpecificationsList.uid == spec_data.spec_list_uid
    ).first()

    if not spec_list:
        raise HTTPException(status_code=404, detail="Spec list not found")

    spec = models.TechnicalSpecification(**spec_data.model_dump())
    db.add(spec)
    db.commit()
    db.refresh(spec)

    # Create initial change history
    create_change_history(
        db, 'specification', spec.uid,
        {}, spec_data.model_dump(),
        current_user['username']
    )
    db.commit()

    return spec


@router.get("/specifications/{uid}", response_model=schemas.TechnicalSpecificationResponse)
async def get_specification(uid: uuid.UUID, db: DBSession):
    """Get a single specification by UID."""
    spec = db.query(models.TechnicalSpecification).filter(
        models.TechnicalSpecification.uid == uid
    ).first()

    if not spec:
        raise HTTPException(status_code=404, detail="Specification not found")

    return spec


@router.put("/specifications/{uid}", response_model=schemas.TechnicalSpecificationResponse)
async def update_specification(
    uid: uuid.UUID,
    spec_data: schemas.TechnicalSpecificationUpdate,
    db: DBSession,
    current_user: dict = Depends(get_current_user)
):
    """Update a specification with change history tracking."""
    spec = db.query(models.TechnicalSpecification).filter(
        models.TechnicalSpecification.uid == uid
    ).first()

    if not spec:
        raise HTTPException(status_code=404, detail="Specification not found")

    # Store old data for change history
    old_data = {
        'spec_list_uid': str(spec.spec_list_uid),
        'section_type': spec.section_type,
        'section_id': spec.section_id,
        'security_heading': spec.security_heading,
        'system_value': spec.system_value,
        'description': spec.description,
        'recommended_value': spec.recommended_value,
        'security_rationale': spec.security_rationale,
        'guideline_to_validate': spec.guideline_to_validate,
        'guideline_to_configure': spec.guideline_to_configure,
        'security_value': spec.security_value,
        'notes': spec.notes,
        'automatize': spec.automatize,
        'cis_id': spec.cis_id,
        'version': spec.version,
        'status': spec.status,
        'comment': spec.comment
    }

    # Update fields
    update_data = spec_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(spec, field, value)

    db.commit()
    db.refresh(spec)

    # Create change history
    new_data = {**old_data, **update_data}
    create_change_history(db, 'specification', uid, old_data, new_data, current_user['username'])
    db.commit()

    return spec


# ============ COMMENTS ENDPOINTS ============

@router.get("/specifications/{uid}/comments", response_model=List[schemas.CommentResponse])
async def get_comments(uid: uuid.UUID, db: DBSession):
    """Get all comments for a specification."""
    comments = db.query(models.Comment).filter(
        models.Comment.spec_section_uid == uid
    ).order_by(models.Comment.date.desc()).all()

    return comments


@router.post("/specifications/{uid}/comments", response_model=schemas.CommentResponse, status_code=status.HTTP_201_CREATED)
async def add_comment(
    uid: uuid.UUID,
    comment_data: schemas.CommentCreate,
    db: DBSession,
    current_user: dict = Depends(get_current_user)
):
    """Add a comment to a specification."""
    # Verify specification exists
    spec = db.query(models.TechnicalSpecification).filter(
        models.TechnicalSpecification.uid == uid
    ).first()

    if not spec:
        raise HTTPException(status_code=404, detail="Specification not found")

    comment = models.Comment(
        spec_section_uid=uid,
        comment_owner=comment_data.comment_owner,
        text=comment_data.text,
        username=current_user['username'],
        date=datetime.utcnow()
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)

    return comment


# ============ CHANGE HISTORY ENDPOINTS ============

@router.get("/history/{entity_type}/{entity_uid}", response_model=List[schemas.ChangeHistoryResponse])
async def get_change_history(
    entity_type: str,
    entity_uid: uuid.UUID,
    db: DBSession,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """Get change history for an entity."""
    if entity_type not in ['spec_list', 'specification']:
        raise HTTPException(status_code=400, detail="Invalid entity_type. Must be 'spec_list' or 'specification'")

    history = db.query(models.ChangeHistory).filter(
        models.ChangeHistory.entity_type == entity_type,
        models.ChangeHistory.entity_uid == entity_uid
    ).order_by(models.ChangeHistory.changed_at.desc()).offset(skip).limit(limit).all()

    result = []
    for h in history:
        changes_dict = json.loads(h.changes)
        result.append(schemas.ChangeHistoryResponse(
            uid=h.uid,
            entity_type=h.entity_type,
            entity_uid=h.entity_uid,
            changed_by=h.changed_by,
            changed_at=h.changed_at,
            changes=changes_dict
        ))

    return result


# ============ HEALTH ENDPOINT ============

@router.get("/health", response_model=schemas.HealthResponse)
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow()
    }
