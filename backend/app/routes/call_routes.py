import json
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from sqlalchemy import desc, or_

from ..database import get_db
from ..models import Call, CallAnalysis, Lead, User, UserRole, Activity, Notification, LeadStatus, CallStatus, CallOutcome
from ..schemas import (
    CallStartRequest, CallEndRequest, CallResponse, 
    CallAnalysisResponse, AnalyzeCallRequest
)
from ..auth import get_current_user
from ..ai_service import analyze_call
import httpx
from pydantic import BaseModel

router = APIRouter(prefix="/calls", tags=["Calls"])

class TwilioOutboundRequest(BaseModel):
    lead_id: int
    account_sid: str
    auth_token_or_secret: str
    api_key_sid: Optional[str] = None
    from_phone: str
    to_phone: str

@router.post("/twilio/outbound")
async def trigger_twilio_outbound_call(
    req: TwilioOutboundRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Trigger a real physical phone call using Twilio Voice API
    """
    username = req.api_key_sid if req.api_key_sid else req.account_sid
    password = req.auth_token_or_secret

    twilio_url = f"https://api.twilio.com/2010-04-01/Accounts/{req.account_sid}/Calls.json"
    twiml_msg = (
        "<Response>"
        "<Say voice='Polly.Joanna'>Hello! This is a live demonstration call from CallPulse AI Sales Intelligence platform.</Say>"
        "<Pause length='1'/>"
        "<Say voice='Polly.Joanna'>Your real-time sales dialer is connected and tracking this conversation. Thank you for testing CallPulse AI.</Say>"
        "</Response>"
    )

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                twilio_url,
                auth=(username, password),
                data={
                    "To": req.to_phone,
                    "From": req.from_phone,
                    "Twiml": twiml_msg
                }
            )

            if resp.status_code not in [200, 201]:
                return {
                    "success": False,
                    "status_code": resp.status_code,
                    "error": resp.text,
                    "message": "Twilio rejected the request. Please verify your Account SID, Auth Token / Secret, and Twilio verified Phone Number."
                }

            twilio_data = resp.json()

            # Record call in database
            new_call = Call(
                lead_id=req.lead_id,
                user_id=current_user.id,
                start_time=datetime.utcnow(),
                status=CallStatus.CONNECTED.value,
                duration_seconds=0,
                notes=f"Twilio Call SID: {twilio_data.get('sid')}"
            )
            db.add(new_call)
            await db.commit()
            await db.refresh(new_call)

            return {
                "success": True,
                "call_id": new_call.id,
                "twilio_sid": twilio_data.get("sid"),
                "status": twilio_data.get("status"),
                "to": req.to_phone,
                "from": req.from_phone
            }
    except Exception as err:
        return {
            "success": False,
            "error": str(err),
            "message": "Failed to connect to Twilio API."
        }

@router.post("/start")
async def start_call(
    req: CallStartRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    lead_res = await db.execute(select(Lead).where(Lead.id == req.lead_id))
    lead = lead_res.scalars().first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    new_call = Call(
        lead_id=lead.id,
        user_id=current_user.id,
        start_time=datetime.utcnow(),
        status=CallStatus.CONNECTED.value,
        duration_seconds=0
    )
    db.add(new_call)
    
    # Update lead status if it was NEW or ASSIGNED
    if lead.status in [LeadStatus.NEW.value, LeadStatus.ASSIGNED.value]:
        lead.status = LeadStatus.CALLED.value
    lead.last_call_at = datetime.utcnow()

    await db.commit()
    await db.refresh(new_call)

    return {
        "call_id": new_call.id,
        "lead_id": lead.id,
        "customer_name": lead.name,
        "phone": lead.phone,
        "start_time": new_call.start_time.isoformat()
    }

@router.post("/end", response_model=CallResponse)
async def end_call(
    req: CallEndRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    call_res = await db.execute(
        select(Call)
        .options(selectinload(Call.lead), selectinload(Call.salesperson), selectinload(Call.analysis))
        .where(Call.id == req.call_id)
    )
    call = call_res.scalars().first()
    if not call:
        raise HTTPException(status_code=404, detail="Call record not found")

    call.end_time = datetime.utcnow()
    call.duration_seconds = req.duration_seconds
    call.status = req.status
    call.outcome = req.outcome
    call.notes = req.notes
    call.transcript = req.transcript

    # Update Lead based on outcome
    lead = call.lead
    if lead:
        lead.last_call_at = datetime.utcnow()
        if req.outcome == CallOutcome.INTERESTED.value:
            lead.status = LeadStatus.INTERESTED.value
        elif req.outcome == CallOutcome.DEMO_REQUESTED.value:
            lead.status = LeadStatus.DEMO.value
        elif req.outcome == CallOutcome.CONVERTED.value:
            lead.status = LeadStatus.CONVERTED.value
        elif req.outcome == CallOutcome.FOLLOW_UP_REQUIRED.value:
            lead.status = LeadStatus.FOLLOW_UP.value
        elif req.outcome == CallOutcome.NOT_INTERESTED.value:
            lead.status = LeadStatus.NOT_INTERESTED.value

    # Log Activity
    formatted_duration = f"{req.duration_seconds // 60:02d}:{req.duration_seconds % 60:02d}"
    act = Activity(
        user_id=current_user.id,
        lead_id=call.lead_id,
        activity_type="CALL_COMPLETED",
        description=f"{current_user.name} completed call with '{lead.name if lead else 'Lead'}' ({formatted_duration}, Outcome: {req.outcome or 'Connected'})"
    )
    db.add(act)

    if req.outcome == CallOutcome.CONVERTED.value:
        conv_act = Activity(
            user_id=current_user.id,
            lead_id=call.lead_id,
            activity_type="LEAD_CONVERTED",
            description=f"🎉 {current_user.name} converted lead '{lead.name if lead else 'Lead'}'!"
        )
        db.add(conv_act)

        notif = Notification(
            title="Lead Converted!",
            message=f"{current_user.name} successfully converted '{lead.name if lead else 'Lead'}'!",
            notification_type="LEAD_CONVERTED"
        )
        db.add(notif)

    await db.commit()
    await db.refresh(call)
    return call

@router.post("/{call_id}/analyze", response_model=CallAnalysisResponse)
async def trigger_call_analysis(
    call_id: int,
    req: Optional[AnalyzeCallRequest] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    call_res = await db.execute(
        select(Call)
        .options(selectinload(Call.lead), selectinload(Call.analysis))
        .where(Call.id == call_id)
    )
    call = call_res.scalars().first()
    if not call:
        raise HTTPException(status_code=404, detail="Call not found")

    lead = call.lead
    transcript = (req.transcript if req and req.transcript else call.transcript) or ""
    outcome = (req.outcome if req and req.outcome else call.outcome) or "Connected"
    notes = (req.notes if req and req.notes else call.notes) or ""
    customer_name = (req.customer_name if req and req.customer_name else (lead.name if lead else "Customer"))
    company = (req.company if req and req.company else (lead.company if lead else ""))

    # Run AI Analysis
    ai_result = await analyze_call(
        transcript=transcript,
        outcome=outcome,
        duration_seconds=call.duration_seconds,
        notes=notes,
        customer_name=customer_name,
        company=company
    )

    # Check if analysis record already exists
    if call.analysis:
        analysis = call.analysis
        analysis.summary = ai_result["summary"]
        analysis.sentiment = ai_result["sentiment"]
        analysis.intent = ai_result["intent"]
        analysis.interest_level = ai_result["interest_level"]
        analysis.lead_score = ai_result["lead_score"]
        analysis.key_topics = json.dumps(ai_result["key_topics"])
        analysis.objections = json.dumps(ai_result["objections"])
        analysis.recommended_next_action = ai_result["recommended_next_action"]
        analysis.recommended_followup_time = ai_result["recommended_followup_time"]
    else:
        analysis = CallAnalysis(
            call_id=call.id,
            summary=ai_result["summary"],
            sentiment=ai_result["sentiment"],
            intent=ai_result["intent"],
            interest_level=ai_result["interest_level"],
            lead_score=ai_result["lead_score"],
            key_topics=json.dumps(ai_result["key_topics"]),
            objections=json.dumps(ai_result["objections"]),
            recommended_next_action=ai_result["recommended_next_action"],
            recommended_followup_time=ai_result["recommended_followup_time"]
        )
        db.add(analysis)

    # Update Lead Score
    if lead:
        lead.lead_score = ai_result["lead_score"]
        if ai_result["lead_score"] >= 85:
            notif = Notification(
                title="High Intent Lead Detected!",
                message=f"Lead '{lead.name}' scored {ai_result['lead_score']}/100 with {ai_result['sentiment']} sentiment.",
                notification_type="HIGH_SCORE"
            )
            db.add(notif)

    await db.commit()
    await db.refresh(analysis)

    return CallAnalysisResponse(
        id=analysis.id,
        call_id=analysis.call_id,
        summary=analysis.summary,
        sentiment=analysis.sentiment,
        intent=analysis.intent,
        interest_level=analysis.interest_level,
        lead_score=analysis.lead_score,
        key_topics=json.loads(analysis.key_topics) if analysis.key_topics else [],
        objections=json.loads(analysis.objections) if analysis.objections else [],
        recommended_next_action=analysis.recommended_next_action,
        recommended_followup_time=analysis.recommended_followup_time,
        created_at=analysis.created_at
    )

@router.get("", response_model=List[CallResponse])
async def get_calls(
    lead_id: Optional[int] = None,
    salesperson_id: Optional[int] = None,
    outcome: Optional[str] = None,
    status: Optional[str] = None,
    my_calls_only: Optional[bool] = False,
    limit: int = Query(100, le=500),
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = (
        select(Call)
        .options(
            selectinload(Call.lead).selectinload(Lead.assigned_salesperson),
            selectinload(Call.salesperson),
            selectinload(Call.analysis)
        )
        .order_by(desc(Call.created_at))
    )

    if my_calls_only or (current_user.role == UserRole.SALESPERSON.value and not salesperson_id):
        query = query.where(Call.user_id == current_user.id)
    elif salesperson_id:
        query = query.where(Call.user_id == salesperson_id)

    if lead_id:
        query = query.where(Call.lead_id == lead_id)
    if outcome and outcome.upper() != "ALL":
        query = query.where(Call.outcome == outcome)
    if status and status.upper() != "ALL":
        query = query.where(Call.status == status)

    query = query.offset(offset).limit(limit)
    res = await db.execute(query)
    calls = res.scalars().all()

    # Convert analysis key_topics / objections for pydantic serialization
    results = []
    for c in calls:
        analysis_resp = None
        if c.analysis:
            analysis_resp = CallAnalysisResponse(
                id=c.analysis.id,
                call_id=c.analysis.call_id,
                summary=c.analysis.summary,
                sentiment=c.analysis.sentiment,
                intent=c.analysis.intent,
                interest_level=c.analysis.interest_level,
                lead_score=c.analysis.lead_score,
                key_topics=json.loads(c.analysis.key_topics) if c.analysis.key_topics else [],
                objections=json.loads(c.analysis.objections) if c.analysis.objections else [],
                recommended_next_action=c.analysis.recommended_next_action,
                recommended_followup_time=c.analysis.recommended_followup_time,
                created_at=c.analysis.created_at
            )
        results.append(CallResponse(
            id=c.id,
            lead_id=c.lead_id,
            user_id=c.user_id,
            start_time=c.start_time,
            end_time=c.end_time,
            duration_seconds=c.duration_seconds,
            status=c.status,
            outcome=c.outcome,
            notes=c.notes,
            transcript=c.transcript,
            created_at=c.created_at,
            lead=c.lead,
            salesperson=c.salesperson,
            analysis=analysis_resp
        ))
    return results

@router.get("/{call_id}", response_model=CallResponse)
async def get_call(
    call_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    res = await db.execute(
        select(Call)
        .options(
            selectinload(Call.lead).selectinload(Lead.assigned_salesperson),
            selectinload(Call.salesperson),
            selectinload(Call.analysis)
        )
        .where(Call.id == call_id)
    )
    c = res.scalars().first()
    if not c:
        raise HTTPException(status_code=404, detail="Call record not found")

    analysis_resp = None
    if c.analysis:
        analysis_resp = CallAnalysisResponse(
            id=c.analysis.id,
            call_id=c.analysis.call_id,
            summary=c.analysis.summary,
            sentiment=c.analysis.sentiment,
            intent=c.analysis.intent,
            interest_level=c.analysis.interest_level,
            lead_score=c.analysis.lead_score,
            key_topics=json.loads(c.analysis.key_topics) if c.analysis.key_topics else [],
            objections=json.loads(c.analysis.objections) if c.analysis.objections else [],
            recommended_next_action=c.analysis.recommended_next_action,
            recommended_followup_time=c.analysis.recommended_followup_time,
            created_at=c.analysis.created_at
        )

    return CallResponse(
        id=c.id,
        lead_id=c.lead_id,
        user_id=c.user_id,
        start_time=c.start_time,
        end_time=c.end_time,
        duration_seconds=c.duration_seconds,
        status=c.status,
        outcome=c.outcome,
        notes=c.notes,
        transcript=c.transcript,
        created_at=c.created_at,
        lead=c.lead,
        salesperson=c.salesperson,
        analysis=analysis_resp
    )
