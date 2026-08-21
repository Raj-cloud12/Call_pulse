import csv
import io
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from sqlalchemy import or_, desc, asc

from ..database import get_db
from ..models import Lead, User, UserRole, Activity, LeadStatus, PriorityLevel
from ..schemas import LeadCreate, LeadUpdate, LeadResponse, LeadAssignRequest
from ..auth import get_current_user

router = APIRouter(prefix="/leads", tags=["Leads"])

@router.get("", response_model=List[LeadResponse])
async def get_leads(
    status: Optional[str] = None,
    priority: Optional[str] = None,
    assigned_to_id: Optional[int] = None,
    search: Optional[str] = None,
    source: Optional[str] = None,
    sort_by: Optional[str] = "created_at",
    sort_order: Optional[str] = "desc",
    my_leads_only: Optional[bool] = False,
    limit: int = Query(200, le=1000),
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = select(Lead).options(selectinload(Lead.assigned_salesperson))

    if my_leads_only or (current_user.role == UserRole.SALESPERSON.value and assigned_to_id == current_user.id):
        query = query.where(Lead.assigned_to_id == current_user.id)
    elif assigned_to_id:
        query = query.where(Lead.assigned_to_id == assigned_to_id)

    if status and status.upper() != "ALL":
        query = query.where(Lead.status == status.upper())
    if priority and priority.upper() != "ALL":
        query = query.where(Lead.priority == priority.upper())
    if source and source.upper() != "ALL":
        query = query.where(Lead.source == source)

    if search:
        search_filter = f"%{search.strip()}%"
        query = query.where(
            or_(
                Lead.name.ilike(search_filter),
                Lead.phone.ilike(search_filter),
                Lead.email.ilike(search_filter),
                Lead.company.ilike(search_filter)
            )
        )

    # Sort
    sort_column = getattr(Lead, sort_by, Lead.created_at)
    if sort_order == "asc":
        query = query.order_by(asc(sort_column))
    else:
        query = query.order_by(desc(sort_column))

    query = query.offset(offset).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()

@router.post("", response_model=LeadResponse)
async def create_lead(
    lead_in: LeadCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_lead = Lead(
        name=lead_in.name,
        phone=lead_in.phone,
        email=lead_in.email,
        company=lead_in.company,
        source=lead_in.source or "Website",
        status=lead_in.status or LeadStatus.NEW.value,
        priority=lead_in.priority or PriorityLevel.MEDIUM.value,
        lead_score=lead_in.lead_score or 50,
        assigned_to_id=lead_in.assigned_to_id,
        notes=lead_in.notes
    )
    db.add(new_lead)
    await db.commit()
    await db.refresh(new_lead)

    # Log activity
    act = Activity(
        user_id=current_user.id,
        lead_id=new_lead.id,
        activity_type="LEAD_CREATED",
        description=f"{current_user.name} created new lead '{new_lead.name}' ({new_lead.company or 'Direct'})"
    )
    db.add(act)
    await db.commit()

    # Reload with relationship
    res = await db.execute(
        select(Lead).options(selectinload(Lead.assigned_salesperson)).where(Lead.id == new_lead.id)
    )
    return res.scalars().first()

@router.get("/{lead_id}", response_model=LeadResponse)
async def get_lead(
    lead_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    res = await db.execute(
        select(Lead).options(selectinload(Lead.assigned_salesperson)).where(Lead.id == lead_id)
    )
    lead = res.scalars().first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    return lead

@router.put("/{lead_id}", response_model=LeadResponse)
async def update_lead(
    lead_id: int,
    lead_update: LeadUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    res = await db.execute(
        select(Lead).options(selectinload(Lead.assigned_salesperson)).where(Lead.id == lead_id)
    )
    lead = res.scalars().first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    old_status = lead.status
    update_data = lead_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(lead, field, value)
    
    lead.updated_at = datetime.utcnow()
    await db.commit()
    await db.refresh(lead)

    # Log activity if status changed
    if lead_update.status and lead_update.status != old_status:
        act = Activity(
            user_id=current_user.id,
            lead_id=lead.id,
            activity_type="STATUS_CHANGED",
            description=f"{current_user.name} moved '{lead.name}' from {old_status} to {lead.status}"
        )
        db.add(act)
        await db.commit()

    return lead

@router.delete("/{lead_id}")
async def delete_lead(
    lead_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    res = await db.execute(select(Lead).where(Lead.id == lead_id))
    lead = res.scalars().first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    await db.delete(lead)
    await db.commit()
    return {"message": "Lead deleted successfully", "id": lead_id}

@router.post("/assign")
async def bulk_assign_leads(
    req: LeadAssignRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    rep_res = await db.execute(select(User).where(User.id == req.assigned_to_id))
    rep = rep_res.scalars().first()
    if not rep:
        raise HTTPException(status_code=404, detail="Salesperson not found")

    res = await db.execute(select(Lead).where(Lead.id.in_(req.lead_ids)))
    leads = res.scalars().all()
    
    assigned_count = 0
    for lead in leads:
        lead.assigned_to_id = req.assigned_to_id
        if lead.status == LeadStatus.NEW.value:
            lead.status = LeadStatus.ASSIGNED.value
        assigned_count += 1

    act = Activity(
        user_id=current_user.id,
        activity_type="LEADS_ASSIGNED",
        description=f"{current_user.name} assigned {assigned_count} leads to {rep.name}"
    )
    db.add(act)
    await db.commit()

    return {
        "success": True,
        "assigned_count": assigned_count,
        "salesperson": {"id": rep.id, "name": rep.name, "email": rep.email}
    }

@router.post("/import")
async def import_leads_csv(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    content = await file.read()
    try:
        decoded = content.decode("utf-8-sig")
    except UnicodeDecodeError:
        decoded = content.decode("latin-1")

    reader = csv.DictReader(io.StringIO(decoded))
    
    imported = []
    failed = []
    
    for row_idx, row in enumerate(reader, start=1):
        # Normalize header keys
        clean_row = {k.strip().lower(): (v.strip() if v else "") for k, v in row.items() if k}
        
        name = clean_row.get("name") or clean_row.get("customer name") or clean_row.get("lead name")
        phone = clean_row.get("phone") or clean_row.get("phone number") or clean_row.get("mobile")
        email = clean_row.get("email") or clean_row.get("email address") or ""
        company = clean_row.get("company") or clean_row.get("organization") or ""
        source = clean_row.get("source") or "CSV Import"
        priority = (clean_row.get("priority") or "MEDIUM").upper()

        if not name or not phone:
            failed.append({
                "row": row_idx,
                "error": "Missing required 'name' or 'phone' column",
                "data": row
            })
            continue

        lead = Lead(
            name=name,
            phone=phone,
            email=email or None,
            company=company or None,
            source=source,
            status=LeadStatus.NEW.value,
            priority=priority if priority in ["LOW", "MEDIUM", "HIGH"] else "MEDIUM",
            lead_score=50,
            notes=f"Imported from CSV ({file.filename})"
        )
        db.add(lead)
        imported.append(name)

    await db.commit()

    if imported:
        act = Activity(
            user_id=current_user.id,
            activity_type="LEADS_IMPORTED",
            description=f"{current_user.name} imported {len(imported)} leads from file '{file.filename}'"
        )
        db.add(act)
        await db.commit()

    return {
        "success": True,
        "imported_count": len(imported),
        "failed_count": len(failed),
        "imported_samples": imported[:5],
        "failed_records": failed
    }

@router.get("/export/csv")
async def export_leads_csv(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = select(Lead).options(selectinload(Lead.assigned_salesperson)).order_by(desc(Lead.created_at))
    result = await db.execute(query)
    leads = result.scalars().all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Lead ID", "Name", "Phone", "Email", "Company", "Source", 
        "Status", "Priority", "Lead Score", "Assigned Salesperson", "Created Date"
    ])

    for l in leads:
        writer.writerow([
            l.id,
            l.name,
            l.phone,
            l.email or "",
            l.company or "",
            l.source,
            l.status,
            l.priority,
            l.lead_score,
            l.assigned_salesperson.name if l.assigned_salesperson else "Unassigned",
            l.created_at.strftime("%Y-%m-%d %H:%M") if l.created_at else ""
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=callpulse_leads_export.csv"}
    )
