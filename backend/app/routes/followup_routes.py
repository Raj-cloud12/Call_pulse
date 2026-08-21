from datetime import datetime, date
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from sqlalchemy import desc, asc, and_

from ..database import get_db
from ..models import FollowUp, Lead, User, UserRole, Activity, Notification, FollowUpStatus
from ..schemas import FollowUpCreate, FollowUpUpdate, FollowUpResponse
from ..auth import get_current_user

router = APIRouter(prefix="/followups", tags=["Follow-ups"])

@router.get("", response_model=List[FollowUpResponse])
async def get_followups(
    status: Optional[str] = None,
    priority: Optional[str] = None,
    salesperson_id: Optional[int] = None,
    filter_period: Optional[str] = None, # today, overdue, upcoming, all
    my_only: Optional[bool] = False,
    limit: int = Query(100, le=500),
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = (
        select(FollowUp)
        .options(
            selectinload(FollowUp.lead).selectinload(Lead.assigned_salesperson),
            selectinload(FollowUp.user)
        )
        .order_by(asc(FollowUp.scheduled_date), asc(FollowUp.scheduled_time))
    )

    if my_only or (current_user.role == UserRole.SALESPERSON.value and not salesperson_id):
        query = query.where(FollowUp.user_id == current_user.id)
    elif salesperson_id:
        query = query.where(FollowUp.user_id == salesperson_id)

    if status and status.upper() != "ALL":
        query = query.where(FollowUp.status == status.upper())
    if priority and priority.upper() != "ALL":
        query = query.where(FollowUp.priority == priority.upper())

    today_str = date.today().isoformat()
    if filter_period == "today":
        query = query.where(FollowUp.scheduled_date == today_str)
    elif filter_period == "overdue":
        query = query.where(
            and_(
                FollowUp.scheduled_date < today_str,
                FollowUp.status == FollowUpStatus.PENDING.value
            )
        )
    elif filter_period == "upcoming":
        query = query.where(FollowUp.scheduled_date > today_str)

    query = query.offset(offset).limit(limit)
    res = await db.execute(query)
    return res.scalars().all()

@router.post("", response_model=FollowUpResponse)
async def create_followup(
    req: FollowUpCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    lead_res = await db.execute(select(Lead).where(Lead.id == req.lead_id))
    lead = lead_res.scalars().first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    new_fup = FollowUp(
        lead_id=lead.id,
        user_id=current_user.id,
        scheduled_date=req.scheduled_date,
        scheduled_time=req.scheduled_time,
        reason=req.reason,
        priority=req.priority.upper(),
        status=FollowUpStatus.PENDING.value,
        notes=req.notes
    )
    db.add(new_fup)

    # Update lead's next follow-up date
    try:
        dt_combined = datetime.strptime(f"{req.scheduled_date} {req.scheduled_time}", "%Y-%m-%d %H:%M")
        lead.next_followup_at = dt_combined
    except Exception:
        lead.next_followup_at = datetime.utcnow()

    # Log activity
    act = Activity(
        user_id=current_user.id,
        lead_id=lead.id,
        activity_type="FOLLOWUP_SCHEDULED",
        description=f"{current_user.name} scheduled follow-up with '{lead.name}' for {req.scheduled_date} at {req.scheduled_time} ({req.reason})"
    )
    db.add(act)

    await db.commit()
    await db.refresh(new_fup)

    res = await db.execute(
        select(FollowUp)
        .options(selectinload(FollowUp.lead), selectinload(FollowUp.user))
        .where(FollowUp.id == new_fup.id)
    )
    return res.scalars().first()

@router.put("/{followup_id}", response_model=FollowUpResponse)
async def update_followup(
    followup_id: int,
    req: FollowUpUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    res = await db.execute(
        select(FollowUp)
        .options(selectinload(FollowUp.lead), selectinload(FollowUp.user))
        .where(FollowUp.id == followup_id)
    )
    fup = res.scalars().first()
    if not fup:
        raise HTTPException(status_code=404, detail="Follow-up not found")

    old_status = fup.status
    update_data = req.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        if field == "status" and val:
            val = val.upper()
            if val == FollowUpStatus.COMPLETED.value:
                fup.completed_at = datetime.utcnow()
        if field == "priority" and val:
            val = val.upper()
        setattr(fup, field, val)

    await db.commit()
    await db.refresh(fup)

    if req.status and req.status.upper() != old_status:
        act = Activity(
            user_id=current_user.id,
            lead_id=fup.lead_id,
            activity_type="FOLLOWUP_STATUS_CHANGED",
            description=f"{current_user.name} marked follow-up for '{fup.lead.name if fup.lead else 'Lead'}' as {fup.status}"
        )
        db.add(act)
        await db.commit()

    return fup

@router.delete("/{followup_id}")
async def delete_followup(
    followup_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    res = await db.execute(select(FollowUp).where(FollowUp.id == followup_id))
    fup = res.scalars().first()
    if not fup:
        raise HTTPException(status_code=404, detail="Follow-up not found")

    await db.delete(fup)
    await db.commit()
    return {"message": "Follow-up deleted successfully", "id": followup_id}
