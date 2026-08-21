from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from sqlalchemy import desc, or_

from ..database import get_db
from ..models import Activity, Notification, User
from ..schemas import ActivityResponse, NotificationResponse
from ..auth import get_current_user

router = APIRouter(tags=["Activities & Notifications"])

from ..models import Activity, Notification, User, Lead

@router.get("/activities", response_model=List[ActivityResponse])
async def get_activities(
    limit: int = Query(30, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = (
        select(Activity)
        .options(
            selectinload(Activity.user),
            selectinload(Activity.lead).selectinload(Lead.assigned_salesperson)
        )
        .order_by(desc(Activity.created_at))
        .limit(limit)
    )
    res = await db.execute(query)
    return res.scalars().all()

@router.get("/notifications", response_model=List[NotificationResponse])
async def get_notifications(
    limit: int = Query(20, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = (
        select(Notification)
        .where(or_(Notification.user_id == current_user.id, Notification.user_id == None))
        .order_by(desc(Notification.created_at))
        .limit(limit)
    )
    res = await db.execute(query)
    return res.scalars().all()

@router.put("/notifications/{notification_id}/read")
async def mark_notification_read(
    notification_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    res = await db.execute(select(Notification).where(Notification.id == notification_id))
    notif = res.scalars().first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    notif.is_read = True
    await db.commit()
    return {"success": True, "id": notification_id}

@router.put("/notifications/read-all")
async def mark_all_notifications_read(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = select(Notification).where(
        or_(Notification.user_id == current_user.id, Notification.user_id == None),
        Notification.is_read == False
    )
    res = await db.execute(query)
    notifications = res.scalars().all()
    for n in notifications:
        n.is_read = True
    await db.commit()
    return {"success": True, "marked_count": len(notifications)}
