import enum
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Text, DateTime, ForeignKey, 
    Enum as SQLEnum, Float, Boolean
)
from sqlalchemy.orm import relationship
from .database import Base

class UserRole(str, enum.Enum):
    MANAGER = "MANAGER"
    SALESPERSON = "SALESPERSON"

class LeadStatus(str, enum.Enum):
    NEW = "NEW"
    ASSIGNED = "ASSIGNED"
    CALLED = "CALLED"
    CONNECTED = "CONNECTED"
    INTERESTED = "INTERESTED"
    FOLLOW_UP = "FOLLOW-UP"
    DEMO = "DEMO"
    NEGOTIATION = "NEGOTIATION"
    CONVERTED = "CONVERTED"
    NOT_INTERESTED = "NOT INTERESTED"
    CLOSED = "CLOSED"

class PriorityLevel(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"

class CallStatus(str, enum.Enum):
    CONNECTED = "CONNECTED"
    MISSED = "MISSED"
    BUSY = "BUSY"
    NO_ANSWER = "NO_ANSWER"
    WRONG_NUMBER = "WRONG_NUMBER"

class CallOutcome(str, enum.Enum):
    INTERESTED = "Interested"
    FOLLOW_UP_REQUIRED = "Follow-up Required"
    DEMO_REQUESTED = "Demo Requested"
    CONVERTED = "Converted"
    NOT_INTERESTED = "Not Interested"
    NO_ANSWER = "No Answer"
    BUSY = "Busy"
    WRONG_NUMBER = "Wrong Number"

class FollowUpStatus(str, enum.Enum):
    PENDING = "PENDING"
    COMPLETED = "COMPLETED"
    MISSED = "MISSED"
    RESCHEDULED = "RESCHEDULED"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), default=UserRole.SALESPERSON.value, nullable=False)
    avatar_url = Column(String(255), nullable=True)
    phone = Column(String(30), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    assigned_leads = relationship("Lead", back_populates="assigned_salesperson", foreign_keys="Lead.assigned_to_id")
    calls = relationship("Call", back_populates="salesperson")
    followups = relationship("FollowUp", back_populates="user")
    activities = relationship("Activity", back_populates="user")
    notifications = relationship("Notification", back_populates="user")

class Lead(Base):
    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False, index=True)
    phone = Column(String(40), nullable=False)
    email = Column(String(150), nullable=True)
    company = Column(String(150), nullable=True)
    source = Column(String(60), default="Website")
    status = Column(String(30), default=LeadStatus.NEW.value, index=True)
    priority = Column(String(20), default=PriorityLevel.MEDIUM.value)
    lead_score = Column(Integer, default=50) # 0-100
    assigned_to_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    last_call_at = Column(DateTime, nullable=True)
    next_followup_at = Column(DateTime, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    assigned_salesperson = relationship("User", back_populates="assigned_leads", foreign_keys=[assigned_to_id])
    calls = relationship("Call", back_populates="lead", cascade="all, delete-orphan")
    followups = relationship("FollowUp", back_populates="lead", cascade="all, delete-orphan")
    activities = relationship("Activity", back_populates="lead", cascade="all, delete-orphan")

class Call(Base):
    __tablename__ = "calls"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    start_time = Column(DateTime, default=datetime.utcnow)
    end_time = Column(DateTime, nullable=True)
    duration_seconds = Column(Integer, default=0)
    status = Column(String(30), default=CallStatus.CONNECTED.value)
    outcome = Column(String(50), nullable=True)
    notes = Column(Text, nullable=True)
    transcript = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    lead = relationship("Lead", back_populates="calls")
    salesperson = relationship("User", back_populates="calls")
    analysis = relationship("CallAnalysis", back_populates="call", uselist=False, cascade="all, delete-orphan")

class CallAnalysis(Base):
    __tablename__ = "call_analyses"

    id = Column(Integer, primary_key=True, index=True)
    call_id = Column(Integer, ForeignKey("calls.id"), unique=True, nullable=False)
    summary = Column(Text, nullable=False)
    sentiment = Column(String(30), default="Neutral") # Positive, Neutral, Negative
    intent = Column(String(60), default="Interested") # Buying Intent, Evaluation, Information, etc.
    interest_level = Column(String(20), default="Medium") # High, Medium, Low, None
    lead_score = Column(Integer, default=70) # 0-100
    key_topics = Column(Text, default="[]") # JSON string list
    objections = Column(Text, default="[]") # JSON string list
    recommended_next_action = Column(Text, nullable=True)
    recommended_followup_time = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    call = relationship("Call", back_populates="analysis")

class FollowUp(Base):
    __tablename__ = "followups"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    scheduled_date = Column(String(30), nullable=False) # YYYY-MM-DD
    scheduled_time = Column(String(20), nullable=False) # HH:MM
    reason = Column(String(255), nullable=False)
    priority = Column(String(20), default=PriorityLevel.MEDIUM.value)
    status = Column(String(30), default=FollowUpStatus.PENDING.value)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    # Relationships
    lead = relationship("Lead", back_populates="followups")
    user = relationship("User", back_populates="followups")

class Activity(Base):
    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=True)
    activity_type = Column(String(50), nullable=False)
    description = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="activities")
    lead = relationship("Lead", back_populates="activities")

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True) # null for all
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    notification_type = Column(String(40), default="INFO") # HIGH_SCORE, FOLLOWUP_DUE, CONVERTED, SYSTEM
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="notifications")
