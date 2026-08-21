from datetime import datetime, date, timedelta
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from sqlalchemy import func, and_, desc

from ..database import get_db
from ..models import Lead, Call, FollowUp, User, UserRole, CallAnalysis, LeadStatus, CallStatus, CallOutcome, FollowUpStatus
from ..schemas import DashboardSummary, SalespersonMetric
from ..auth import get_current_user

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/dashboard")
async def get_dashboard_analytics(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Total Leads
    leads_res = await db.execute(select(Lead))
    all_leads = leads_res.scalars().all()
    total_leads = len(all_leads)

    # Total Calls & Today's Calls
    today_start = datetime.combine(date.today(), datetime.min.time())
    calls_res = await db.execute(select(Call))
    all_calls = calls_res.scalars().all()
    total_calls = len(all_calls)
    
    calls_today = sum(1 for c in all_calls if c.created_at and c.created_at >= today_start)
    connected_calls = sum(1 for c in all_calls if c.status == CallStatus.CONNECTED.value or (c.outcome and c.outcome not in ["No Answer", "Busy", "Wrong Number"]))
    missed_calls = total_calls - connected_calls

    # Follow-ups
    today_str = date.today().isoformat()
    followups_res = await db.execute(select(FollowUp))
    all_followups = followups_res.scalars().all()
    followups_due = sum(1 for f in all_followups if f.scheduled_date == today_str and f.status == FollowUpStatus.PENDING.value)
    followups_overdue = sum(1 for f in all_followups if f.scheduled_date < today_str and f.status == FollowUpStatus.PENDING.value)

    # Lead Stats
    interested_leads = sum(1 for l in all_leads if l.status in [LeadStatus.INTERESTED.value, LeadStatus.DEMO.value, LeadStatus.NEGOTIATION.value])
    converted_leads = sum(1 for l in all_leads if l.status == LeadStatus.CONVERTED.value)
    conversion_rate = round((converted_leads / total_leads * 100) if total_leads > 0 else 0.0, 1)

    # Average Call Duration
    valid_durations = [c.duration_seconds for c in all_calls if c.duration_seconds and c.duration_seconds > 0]
    avg_duration_sec = int(sum(valid_durations) / len(valid_durations)) if valid_durations else 0
    avg_call_duration = f"{avg_duration_sec // 60:02d}:{avg_duration_sec % 60:02d}"

    # Average Lead Score
    scores = [l.lead_score for l in all_leads if l.lead_score is not None]
    avg_lead_score = round(sum(scores) / len(scores), 1) if scores else 50.0

    # Summary Object
    summary = {
        "total_leads": total_leads,
        "total_calls": total_calls,
        "calls_today": calls_today,
        "connected_calls": connected_calls,
        "missed_calls": missed_calls,
        "followups_due": followups_due,
        "followups_overdue": followups_overdue,
        "interested_leads": interested_leads,
        "converted_leads": converted_leads,
        "conversion_rate": conversion_rate,
        "avg_call_duration": avg_call_duration,
        "avg_lead_score": avg_lead_score
    }

    # Calls per day (Past 7 days)
    daily_calls_data = []
    for i in range(6, -1, -1):
        target_day = date.today() - timedelta(days=i)
        day_str = target_day.strftime("%b %d")
        day_calls = [c for c in all_calls if c.created_at and c.created_at.date() == target_day]
        connected = sum(1 for c in day_calls if c.status == CallStatus.CONNECTED.value or (c.outcome and c.outcome not in ["No Answer", "Busy", "Wrong Number"]))
        missed = len(day_calls) - connected
        daily_calls_data.append({
            "day": day_str,
            "calls": len(day_calls),
            "connected": connected,
            "missed": missed
        })

    # Lead Status Distribution
    status_counts = {}
    for l in all_leads:
        status_counts[l.status] = status_counts.get(l.status, 0) + 1
    lead_status_distribution = [{"status": k, "count": v} for k, v in status_counts.items()]

    # Call Outcome Distribution
    outcome_counts = {}
    for c in all_calls:
        outcome = c.outcome or "Connected"
        outcome_counts[outcome] = outcome_counts.get(outcome, 0) + 1
    call_outcome_distribution = [{"outcome": k, "count": v} for k, v in outcome_counts.items()]

    # Conversion Funnel
    funnel_data = [
        {"stage": "Total Leads", "count": total_leads, "color": "#3b82f6"},
        {"stage": "Contacted / Called", "count": sum(1 for l in all_leads if l.status not in [LeadStatus.NEW.value, LeadStatus.ASSIGNED.value]), "color": "#6366f1"},
        {"stage": "Interested Leads", "count": sum(1 for l in all_leads if l.status in [LeadStatus.INTERESTED.value, LeadStatus.DEMO.value, LeadStatus.NEGOTIATION.value, LeadStatus.CONVERTED.value]), "color": "#8b5cf6"},
        {"stage": "Demo / Negotiation", "count": sum(1 for l in all_leads if l.status in [LeadStatus.DEMO.value, LeadStatus.NEGOTIATION.value, LeadStatus.CONVERTED.value]), "color": "#ec4899"},
        {"stage": "Converted Customers", "count": converted_leads, "color": "#10b981"}
    ]

    # Source Performance
    source_counts = {}
    for l in all_leads:
        src = l.source or "Other"
        if src not in source_counts:
            source_counts[src] = {"source": src, "total": 0, "converted": 0}
        source_counts[src]["total"] += 1
        if l.status == LeadStatus.CONVERTED.value:
            source_counts[src]["converted"] += 1
    
    lead_source_data = list(source_counts.values())

    return {
        "summary": summary,
        "daily_calls": daily_calls_data,
        "lead_status_distribution": lead_status_distribution,
        "call_outcome_distribution": call_outcome_distribution,
        "funnel_data": funnel_data,
        "source_performance": lead_source_data
    }

@router.get("/salespeople", response_model=List[SalespersonMetric])
async def get_salespeople_analytics(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    users_res = await db.execute(select(User).where(User.role == UserRole.SALESPERSON.value))
    salespeople = users_res.scalars().all()

    leads_res = await db.execute(select(Lead))
    all_leads = leads_res.scalars().all()

    calls_res = await db.execute(select(Call))
    all_calls = calls_res.scalars().all()

    followups_res = await db.execute(select(FollowUp))
    all_followups = followups_res.scalars().all()

    metrics = []
    for rep in salespeople:
        rep_leads = [l for l in all_leads if l.assigned_to_id == rep.id]
        rep_calls = [c for c in all_calls if c.user_id == rep.id]
        rep_followups = [f for f in all_followups if f.user_id == rep.id]

        total_rep_calls = len(rep_calls)
        connected_calls = sum(1 for c in rep_calls if c.status == CallStatus.CONNECTED.value or (c.outcome and c.outcome not in ["No Answer", "Busy", "Wrong Number"]))
        interested = sum(1 for l in rep_leads if l.status in [LeadStatus.INTERESTED.value, LeadStatus.DEMO.value, LeadStatus.NEGOTIATION.value])
        conversions = sum(1 for l in rep_leads if l.status == LeadStatus.CONVERTED.value)
        conversion_rate = round((conversions / len(rep_leads) * 100) if rep_leads else 0.0, 1)

        durations = [c.duration_seconds for c in rep_calls if c.duration_seconds > 0]
        avg_dur = int(sum(durations) / len(durations)) if durations else 0
        avg_dur_fmt = f"{avg_dur // 60:02d}:{avg_dur % 60:02d}"

        rep_scores = [l.lead_score for l in rep_leads if l.lead_score is not None]
        avg_score = round(sum(rep_scores) / len(rep_scores), 1) if rep_scores else 50.0

        metrics.append(SalespersonMetric(
            user_id=rep.id,
            name=rep.name,
            email=rep.email,
            avatar_url=rep.avatar_url,
            assigned_leads=len(rep_leads),
            total_calls=total_rep_calls,
            connected_calls=connected_calls,
            interested_leads=interested,
            followups_count=len(rep_followups),
            conversions=conversions,
            conversion_rate=conversion_rate,
            avg_duration_seconds=avg_dur,
            avg_duration_formatted=avg_dur_fmt,
            avg_lead_score=avg_score
        ))

    # Sort by conversions / conversion rate desc
    metrics.sort(key=lambda m: (m.conversions, m.conversion_rate), reverse=True)
    return metrics

@router.get("/ai-insights")
async def get_ai_insights(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    leads_res = await db.execute(
        select(Lead).options(selectinload(Lead.assigned_salesperson)).order_by(desc(Lead.lead_score))
    )
    all_leads = leads_res.scalars().all()

    today_str = date.today().isoformat()
    followups_res = await db.execute(
        select(FollowUp).options(selectinload(FollowUp.lead), selectinload(FollowUp.user))
        .where(FollowUp.status == FollowUpStatus.PENDING.value)
    )
    pending_followups = followups_res.scalars().all()

    high_priority_leads = [
        {
            "id": l.id,
            "name": l.name,
            "company": l.company,
            "lead_score": l.lead_score,
            "status": l.status,
            "assigned_to": l.assigned_salesperson.name if l.assigned_salesperson else "Unassigned",
            "phone": l.phone
        }
        for l in all_leads if l.lead_score and l.lead_score >= 80 and l.status != LeadStatus.CONVERTED.value
    ][:8]

    at_risk_followups = [
        {
            "id": f.id,
            "customer_name": f.lead.name if f.lead else "Lead",
            "company": f.lead.company if f.lead else "",
            "scheduled_date": f.scheduled_date,
            "scheduled_time": f.scheduled_time,
            "reason": f.reason,
            "salesperson": f.user.name if f.user else "Agent",
            "is_overdue": f.scheduled_date < today_str
        }
        for f in pending_followups if f.scheduled_date <= today_str
    ][:6]

    # Best performer
    salespeople_metrics = await get_salespeople_analytics(db, current_user)
    best_performer = salespeople_metrics[0] if salespeople_metrics else None

    recommendations = [
        f"Prioritize the top {len(high_priority_leads)} high-scoring leads (Score 80+) today to maximize week-end deal closures.",
        f"Resolve {len(at_risk_followups)} overdue or urgent follow-ups to prevent lead drop-offs.",
        "Incorporate ROI analysis script into Cold Calling stage to increase Demo conversion from 22% to 30%."
    ]

    return {
        "high_priority_count": len(high_priority_leads),
        "high_priority_leads": high_priority_leads,
        "at_risk_count": len(at_risk_followups),
        "at_risk_followups": at_risk_followups,
        "best_performer": best_performer,
        "recommendations": recommendations,
        "generated_at": datetime.utcnow().isoformat()
    }
