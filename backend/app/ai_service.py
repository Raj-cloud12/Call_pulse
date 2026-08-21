import os
import json
import re
import httpx
from typing import Dict, Any, List

async def analyze_call(
    transcript: str = "",
    outcome: str = "",
    duration_seconds: int = 0,
    notes: str = "",
    customer_name: str = "",
    company: str = ""
) -> Dict[str, Any]:
    """
    AI Conversation Intelligence Service.
    Analyzes sales call transcripts and notes to produce:
    - Summary
    - Sentiment
    - Buying Intent
    - Interest Level
    - Lead Score (0-100)
    - Key Topics
    - Objections
    - Recommended Next Action
    - Recommended Follow-up Time
    """
    groq_key = os.getenv("GROQ_API_KEY")
    gemini_key = os.getenv("GEMINI_API_KEY")
    openai_key = os.getenv("OPENAI_API_KEY")

    # 1. If Groq API Key is available (Ultra-fast 500 tokens/sec LLaMA 3.3 70B)
    if groq_key:
        try:
            return await _call_groq_api(groq_key, transcript, outcome, duration_seconds, notes, customer_name, company)
        except Exception as e:
            print(f"Groq API error, attempting fallback: {e}")

    # 2. If Gemini API Key is available
    if gemini_key:
        try:
            return await _call_gemini_api(gemini_key, transcript, outcome, duration_seconds, notes, customer_name, company)
        except Exception as e:
            print(f"Gemini API error, attempting fallback: {e}")

    # 3. If OpenAI API Key is available
    if openai_key:
        try:
            return await _call_openai_api(openai_key, transcript, outcome, duration_seconds, notes, customer_name, company)
        except Exception as e:
            print(f"OpenAI API error, attempting fallback: {e}")

    # 4. Built-in High-Precision Contextual NLP engine
    return _smart_nlp_analyze(transcript, outcome, duration_seconds, notes, customer_name, company)

def _smart_nlp_analyze(
    transcript: str,
    outcome: str,
    duration_seconds: int,
    notes: str,
    customer_name: str,
    company: str
) -> Dict[str, Any]:
    combined_text = f"{transcript} {notes} {outcome}".lower()
    
    # Sentiment calculation
    positive_words = ["interested", "great", "love", "demo", "pricing", "send quote", "budget", "impressive", "ready", "decision", "manager approval", "next week", "yes", "definitely", "sounds good", "let's do it", "buy"]
    negative_words = ["not interested", "no budget", "stop calling", "too expensive", "busy", "wrong number", "already using", "competitor", "no need", "unhappy", "don't call", "hate", "no"]
    neutral_words = ["maybe", "send email", "think about it", "review", "discuss", "callback", "later", "reach out", "send info"]

    pos_count = sum(1 for w in positive_words if w in combined_text)
    neg_count = sum(1 for w in negative_words if w in combined_text)
    
    # Determine sentiment
    if outcome in ["Converted", "Demo Requested", "Interested"] or pos_count > neg_count + 1:
        sentiment = "Positive"
    elif outcome in ["Not Interested", "Wrong Number"] or neg_count > pos_count:
        sentiment = "Negative"
    else:
        sentiment = "Neutral"

    # Intent detection
    if "demo" in combined_text or outcome == "Demo Requested":
        intent = "Demo Scheduled / Product Evaluation"
        interest_level = "High"
    elif "convert" in combined_text or "purchase" in combined_text or "sign" in combined_text or outcome == "Converted":
        intent = "Immediate Purchasing Decision"
        interest_level = "High"
    elif "pricing" in combined_text or "quote" in combined_text or "budget" in combined_text:
        intent = "Commercial Pricing Review"
        interest_level = "High"
    elif "manager" in combined_text or "team" in combined_text or "boss" in combined_text:
        intent = "Internal Stakeholder Review"
        interest_level = "High" if sentiment == "Positive" else "Medium"
    elif "email" in combined_text or "send info" in combined_text or "brochure" in combined_text:
        intent = "Information Gathering"
        interest_level = "Medium"
    elif outcome in ["Not Interested", "Wrong Number", "No Answer"]:
        intent = "Unqualified / Disinterested"
        interest_level = "None"
    else:
        intent = "Exploratory Discussion"
        interest_level = "Medium" if duration_seconds > 60 else "Low"

    # Lead Score Computation (0-100)
    base_score = 50
    if outcome == "Converted":
        base_score = 95
    elif outcome == "Demo Requested":
        base_score = 90
    elif outcome == "Interested":
        base_score = 82
    elif outcome == "Follow-up Required":
        base_score = 68
    elif outcome == "Busy":
        base_score = 45
    elif outcome == "No Answer":
        base_score = 35
    elif outcome == "Not Interested":
        base_score = 15
    elif outcome == "Wrong Number":
        base_score = 5

    # Duration bonus
    if duration_seconds > 240:
        base_score += 10
    elif duration_seconds > 120:
        base_score += 6
    elif duration_seconds < 20 and outcome not in ["Converted", "Demo Requested"]:
        base_score -= 8

    # Keyword adjustments
    if pos_count > 0:
        base_score += min(15, pos_count * 3)
    if neg_count > 0:
        base_score -= min(25, neg_count * 5)

    lead_score = max(5, min(99, base_score))

    # Key topics identification
    key_topics = []
    if any(w in combined_text for w in ["price", "pricing", "cost", "quote", "discount"]):
        key_topics.append("Pricing & ROI")
    if any(w in combined_text for w in ["demo", "walkthrough", "trial", "test"]):
        key_topics.append("Product Demo")
    if any(w in combined_text for w in ["manager", "boss", "board", "approval", "team"]):
        key_topics.append("Stakeholder Approval")
    if any(w in combined_text for w in ["integration", "api", "crm", "salesforce", "hubspot"]):
        key_topics.append("Technical Integration")
    if any(w in combined_text for w in ["timeline", "q3", "q4", "next month", "urgent"]):
        key_topics.append("Deployment Timeline")
    if any(w in combined_text for w in ["feature", "dialer", "analytics", "recording", "automation"]):
        key_topics.append("Feature Capability")

    if not key_topics:
        key_topics = ["Product Introduction", "Sales Follow-up", "Business Needs Discovery"]

    # Objections detection
    objections = []
    if any(w in combined_text for w in ["expensive", "budget", "costly", "funds"]):
        objections.append("Budget & Pricing Constraints")
    if any(w in combined_text for w in ["approval", "manager", "discuss with team"]):
        objections.append("Needs internal management sign-off")
    if any(w in combined_text for w in ["already using", "competitor", "existing solution"]):
        objections.append("Currently evaluating incumbent vendor")
    if any(w in combined_text for w in ["busy", "no time", "call next quarter"]):
        objections.append("Timing & Bandwidth constraints")
    if any(w in combined_text for w in ["not interested", "don't need"]):
        objections.append("No immediate perceived requirement")

    if not objections and outcome in ["Interested", "Demo Requested", "Converted"]:
        objections = ["None identified - buyer showed clear alignment"]

    # Recommended Next Action & Timing
    if outcome == "Converted":
        rec_action = "Trigger contract onboarding sequence, prepare SLA, and notify customer success team."
        rec_time = "Within 24 Hours"
    elif outcome == "Demo Requested" or "demo" in combined_text:
        rec_action = "Send calendar invite with product demo link and attach executive one-pager."
        rec_time = "Tomorrow 2:00 PM"
    elif "tomorrow" in combined_text:
        rec_action = "Call back with custom quote and team licensing breakdown as requested."
        rec_time = "Tomorrow Morning (10:30 AM)"
    elif "next week" in combined_text or "monday" in combined_text:
        rec_action = "Follow up following internal manager briefing with ROI deck."
        rec_time = "Next Monday 2:00 PM"
    elif outcome == "Interested":
        rec_action = "Send personalized follow-up email with pricing matrix and schedule discovery call."
        rec_time = "Within 2 Days"
    elif outcome == "Busy" or outcome == "No Answer":
        rec_action = "Retry call during high-pickup window and send warm SMS reminder."
        rec_time = "Tomorrow 11:00 AM"
    elif outcome == "Not Interested":
        rec_action = "Move lead to nurture sequence and check back in 90 days."
        rec_time = "In 90 Days"
    else:
        rec_action = "Follow up with relevant case study and verify decision-maker availability."
        rec_time = "In 3 Days"

    # Summary generation
    target_name = customer_name if customer_name else "Customer"
    company_str = f" at {company}" if company else ""
    
    if outcome == "Converted":
        summary = f"{target_name}{company_str} agreed to finalize the subscription. Key terms discussed and payment/contracting sequence initiated."
    elif outcome == "Demo Requested":
        summary = f"{target_name}{company_str} expressed strong interest in CallPulse AI dialer features and requested an in-depth product demonstration."
    elif outcome == "Interested":
        summary = f"{target_name}{company_str} showed positive interest regarding call automation and requested detailed pricing to review with decision makers."
    elif outcome == "Follow-up Required":
        summary = f"Spoke with {target_name}{company_str}. Lead is open to exploring options but requested a callback at a more convenient time."
    elif outcome in ["Busy", "No Answer"]:
        summary = f"Attempted call with {target_name}{company_str}. Call was not connected or customer was occupied. Re-engagement scheduled."
    elif outcome == "Not Interested":
        summary = f"{target_name}{company_str} stated they currently have no requirement or budget for a new sales dialer platform."
    else:
        summary = f"Call completed with {target_name}{company_str}. Discussed operational requirements and logged engagement notes for sales pipeline."

    if notes:
        summary += f" Rep Notes: {notes}"

    return {
        "summary": summary,
        "sentiment": sentiment,
        "intent": intent,
        "interest_level": interest_level,
        "lead_score": lead_score,
        "key_topics": key_topics,
        "objections": objections,
        "recommended_next_action": rec_action,
        "recommended_followup_time": rec_time
    }

async def _call_gemini_api(api_key: str, transcript: str, outcome: str, duration_seconds: int, notes: str, customer_name: str, company: str) -> Dict[str, Any]:
    prompt = f"""
    You are an expert sales conversation intelligence AI. Analyze this sales call:
    Customer: {customer_name} ({company})
    Call Outcome: {outcome}
    Duration: {duration_seconds} seconds
    Notes: {notes}
    Transcript:
    {transcript}

    Respond ONLY with a valid JSON object matching this schema:
    {{
        "summary": "Concise 2-3 sentence executive summary",
        "sentiment": "Positive" | "Neutral" | "Negative",
        "intent": "e.g. Strong Buying Intent, Evaluation, Information Gathering, Unqualified",
        "interest_level": "High" | "Medium" | "Low" | "None",
        "lead_score": integer between 0 and 100,
        "key_topics": ["topic1", "topic2", ...],
        "objections": ["objection1", "objection2", ...],
        "recommended_next_action": "Specific tactical action for salesperson",
        "recommended_followup_time": "e.g. Tomorrow 2:00 PM, Next Monday"
    }}
    """
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"
    async with httpx.AsyncClient(verify=False, timeout=15.0) as client:
        resp = await client.post(
            url,
            json={
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"response_mime_type": "application/json"}
            }
        )
        if resp.status_code == 200:
            data = resp.json()
            text = data["candidates"][0]["content"]["parts"][0]["text"]
            return json.loads(text)
    raise ValueError("Failed to obtain valid response from Gemini API")

async def _call_openai_api(api_key: str, transcript: str, outcome: str, duration_seconds: int, notes: str, customer_name: str, company: str) -> Dict[str, Any]:
    prompt = f"""
    Analyze this sales call:
    Customer: {customer_name} ({company})
    Call Outcome: {outcome}
    Duration: {duration_seconds} seconds
    Notes: {notes}
    Transcript: {transcript}
    """
    url = "https://api.openai.com/v1/chat/completions"
    headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
    payload = {
        "model": "gpt-4o-mini",
        "messages": [
            {"role": "system", "content": "You are a sales conversation intelligence system. Return JSON only with keys: summary, sentiment, intent, interest_level, lead_score (0-100), key_topics (array), objections (array), recommended_next_action, recommended_followup_time."},
            {"role": "user", "content": prompt}
        ],
        "response_format": {"type": "json_object"}
    }
    async with httpx.AsyncClient(verify=False, timeout=15.0) as client:
        resp = await client.post(url, headers=headers, json=payload)
        if resp.status_code == 200:
            content = resp.json()["choices"][0]["message"]["content"]
            return json.loads(content)
    raise ValueError("Failed to obtain valid response from OpenAI API")

async def _call_groq_api(api_key: str, transcript: str, outcome: str, duration_seconds: int, notes: str, customer_name: str, company: str) -> Dict[str, Any]:
    prompt = f"""
    You are an expert sales conversation intelligence AI. Analyze this enterprise sales call:
    Customer Name: {customer_name}
    Company: {company}
    Call Outcome: {outcome}
    Duration: {duration_seconds} seconds
    Sales Rep Notes: {notes}
    Conversation Transcript:
    {transcript}

    Respond ONLY with a valid JSON object matching this schema:
    {{
        "summary": "Concise 2-3 sentence executive digest summary",
        "sentiment": "Positive" or "Neutral" or "Negative",
        "intent": "e.g. Demo Scheduled / Product Evaluation, Commercial Pricing Review, Information Gathering",
        "interest_level": "High" or "Medium" or "Low" or "None",
        "lead_score": integer between 5 and 99,
        "key_topics": ["string", "string", ...],
        "objections": ["string", "string", ...],
        "recommended_next_action": "Tactical immediate next step for the sales representative",
        "recommended_followup_time": "e.g. Tomorrow 2:00 PM, Next Tuesday 11:00 AM"
    }}
    """
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    payload = {
        "model": "openai/gpt-oss-120b",
        "messages": [
            {"role": "system", "content": "You are a professional B2B sales intelligence engine. You only reply with structured JSON."},
            {"role": "user", "content": prompt}
        ],
        "response_format": {"type": "json_object"},
        "temperature": 0.2
    }
    async with httpx.AsyncClient(verify=False, timeout=15.0) as client:
        resp = await client.post(url, headers=headers, json=payload)
        if resp.status_code == 200:
            data = resp.json()
            content = data["choices"][0]["message"]["content"]
            return json.loads(content)
    raise ValueError(f"Groq API returned status {resp.status_code}: {resp.text}")

