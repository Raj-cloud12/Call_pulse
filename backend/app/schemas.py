from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime

# Auth schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    user: "UserResponse"

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

class LoginRequest(BaseModel):
    email: str
    password: str

class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    role: str = "SALESPERSON"
    phone: Optional[str] = None
    avatar_url: Optional[str] = None

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    phone: Optional[str] = None
    avatar_url: Optional[str] = None
    is_active: bool
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Lead schemas
class LeadBase(BaseModel):
    name: str
    phone: str
    email: Optional[str] = None
    company: Optional[str] = None
    source: Optional[str] = "Website"
    status: Optional[str] = "NEW"
    priority: Optional[str] = "MEDIUM"
    lead_score: Optional[int] = 50
    assigned_to_id: Optional[int] = None
    notes: Optional[str] = None

class LeadCreate(LeadBase):
    pass

class LeadUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    company: Optional[str] = None
    source: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    lead_score: Optional[int] = None
    assigned_to_id: Optional[int] = None
    notes: Optional[str] = None
    next_followup_at: Optional[datetime] = None

class LeadAssignRequest(BaseModel):
    lead_ids: List[int]
    assigned_to_id: int

class LeadResponse(LeadBase):
    id: int
    last_call_at: Optional[datetime] = None
    next_followup_at: Optional[datetime] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    assigned_salesperson: Optional[UserResponse] = None

    class Config:
        from_attributes = True

# Call & Analysis schemas
class CallStartRequest(BaseModel):
    lead_id: int

class CallEndRequest(BaseModel):
    call_id: int
    duration_seconds: int
    status: str = "CONNECTED"
    outcome: Optional[str] = None
    notes: Optional[str] = None
    transcript: Optional[str] = None

class CallAnalysisResponse(BaseModel):
    id: int
    call_id: int
    summary: str
    sentiment: str
    intent: str
    interest_level: str
    lead_score: int
    key_topics: List[str]
    objections: List[str]
    recommended_next_action: Optional[str] = None
    recommended_followup_time: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class CallResponse(BaseModel):
    id: int
    lead_id: int
    user_id: int
    start_time: datetime
    end_time: Optional[datetime] = None
    duration_seconds: int
    status: str
    outcome: Optional[str] = None
    notes: Optional[str] = None
    transcript: Optional[str] = None
    created_at: datetime
    lead: Optional[LeadResponse] = None
    salesperson: Optional[UserResponse] = None
    analysis: Optional[CallAnalysisResponse] = None

    class Config:
        from_attributes = True

class AnalyzeCallRequest(BaseModel):
    call_id: int
    transcript: Optional[str] = None
    outcome: Optional[str] = None
    notes: Optional[str] = None
    customer_name: Optional[str] = None
    company: Optional[str] = None

# Follow-up schemas
class FollowUpCreate(BaseModel):
    lead_id: int
    scheduled_date: str # YYYY-MM-DD
    scheduled_time: str # HH:MM
    reason: str
    priority: str = "MEDIUM"
    notes: Optional[str] = None

class FollowUpUpdate(BaseModel):
    scheduled_date: Optional[str] = None
    scheduled_time: Optional[str] = None
    reason: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None

class FollowUpResponse(BaseModel):
    id: int
    lead_id: int
    user_id: int
    scheduled_date: str
    scheduled_time: str
    reason: str
    priority: str
    status: str
    notes: Optional[str] = None
    created_at: datetime
    completed_at: Optional[datetime] = None
    lead: Optional[LeadResponse] = None
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True

# Activity & Notification schemas
class ActivityResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    lead_id: Optional[int] = None
    activity_type: str
    description: str
    created_at: datetime
    user: Optional[UserResponse] = None
    lead: Optional[LeadResponse] = None

    class Config:
        from_attributes = True

class NotificationResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    title: str
    message: str
    notification_type: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Dashboard / Analytics schemas
class DashboardSummary(BaseModel):
    total_leads: int
    total_calls: int
    calls_today: int
    connected_calls: int
    missed_calls: int
    followups_due: int
    followups_overdue: int
    interested_leads: int
    converted_leads: int
    conversion_rate: float
    avg_call_duration: str
    avg_lead_score: float

class SalespersonMetric(BaseModel):
    user_id: int
    name: str
    email: str
    avatar_url: Optional[str] = None
    assigned_leads: int
    total_calls: int
    connected_calls: int
    interested_leads: int
    followups_count: int
    conversions: int
    conversion_rate: float
    avg_duration_seconds: int
    avg_duration_formatted: str
    avg_lead_score: float
