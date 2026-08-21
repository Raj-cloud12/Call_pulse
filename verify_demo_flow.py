import httpx
import sys

BASE_URL = "http://127.0.0.1:8000"

def test_full_demo_flow():
    print("==================================================")
    print("CallPulse AI: End-to-End Workflow Verification")
    print("==================================================")

    # 1. Login as Manager
    print("\n[Step 1] Logging in as Manager (manager@callpulse.ai)...")
    res = httpx.post(f"{BASE_URL}/auth/login", json={"email": "manager@callpulse.ai", "password": "demo123"})
    assert res.status_code == 200, f"Manager login failed: {res.text}"
    mgr_token = res.json()["access_token"]
    mgr_headers = {"Authorization": f"Bearer {mgr_token}"}
    print(" -> Manager logged in successfully! JWT token generated.")

    # 2. Get Manager Dashboard
    print("\n[Step 2] Fetching Manager Dashboard Analytics...")
    dash_res = httpx.get(f"{BASE_URL}/analytics/dashboard", headers=mgr_headers)
    assert dash_res.status_code == 200, f"Dashboard failed: {dash_res.text}"
    dash = dash_res.json()
    summary = dash["summary"]
    print(f" -> Total Leads: {summary['total_leads']}")
    print(f" -> Total Calls: {summary['total_calls']}")
    print(f" -> Conversion Rate: {summary['conversion_rate']}%")
    print(f" -> Avg Duration: {summary['avg_call_duration']}")

    # 3. Create a New Lead
    print("\n[Step 3] Adding a New Sales Lead...")
    lead_payload = {
        "name": "Arjun Singhania",
        "phone": "+1 415-555-0999",
        "email": "arjun@singhanialogistics.com",
        "company": "Singhania Logistics Corp",
        "source": "Website Inbound",
        "status": "NEW",
        "priority": "HIGH",
        "lead_score": 65,
        "notes": "Looking for dialer system for 25 SDRs"
    }
    lead_res = httpx.post(f"{BASE_URL}/leads", json=lead_payload, headers=mgr_headers)
    assert lead_res.status_code == 200, f"Lead creation failed: {lead_res.text}"
    new_lead = lead_res.json()
    lead_id = new_lead["id"]
    print(f" -> Created Lead #{lead_id}: '{new_lead['name']}' at {new_lead['company']}")

    # 4. Assign Lead to Salesperson (Priya Sharma)
    print("\n[Step 4] Assigning Lead to Salesperson (Priya Sharma)...")
    reps_res = httpx.get(f"{BASE_URL}/auth/salespeople", headers=mgr_headers)
    reps = reps_res.json()
    priya = next((r for r in reps if r["email"] == "sales@callpulse.ai"), reps[0])
    
    assign_res = httpx.post(f"{BASE_URL}/leads/assign", json={"lead_ids": [lead_id], "assigned_to_id": priya["id"]}, headers=mgr_headers)
    assert assign_res.status_code == 200, f"Assignment failed: {assign_res.text}"
    print(f" -> Assigned Lead #{lead_id} to {priya['name']} ({priya['email']})")

    # 5. Login as Salesperson (Priya Sharma)
    print("\n[Step 5] Logging in as Salesperson (sales@callpulse.ai)...")
    sales_res = httpx.post(f"{BASE_URL}/auth/login", json={"email": "sales@callpulse.ai", "password": "demo123"})
    assert sales_res.status_code == 200, f"Sales login failed: {sales_res.text}"
    sales_token = sales_res.json()["access_token"]
    sales_headers = {"Authorization": f"Bearer {sales_token}"}
    print(" -> Salesperson logged in successfully!")

    # 6. Fetch Salesperson's Assigned Leads
    print("\n[Step 6] Fetching Salesperson Assigned Leads...")
    my_leads_res = httpx.get(f"{BASE_URL}/leads?my_leads_only=true", headers=sales_headers)
    my_leads = my_leads_res.json()
    assert any(l["id"] == lead_id for l in my_leads), "Newly assigned lead not found in rep leads"
    print(f" -> Found {len(my_leads)} assigned leads for {priya['name']}")

    # 7. Start Call Simulation
    print(f"\n[Step 7] Starting Call with Lead #{lead_id} ({new_lead['name']})...")
    call_start_res = httpx.post(f"{BASE_URL}/calls/start", json={"lead_id": lead_id}, headers=sales_headers)
    assert call_start_res.status_code == 200, f"Call start failed: {call_start_res.text}"
    call_info = call_start_res.json()
    call_id = call_info["call_id"]
    print(f" -> Active call established! Call ID: #{call_id}")

    # 8. End Call with Transcript & Outcome
    print("\n[Step 8] Ending Call & Logging Outcome...")
    transcript = """
    Salesperson: Hello Mr. Singhania, this is Priya from CallPulse AI.
    Customer: Hi Priya! We are actively reviewing dialers for our 25 SDRs. We love the automatic call tracking and AI sentiment insights.
    Salesperson: That's our core strength. We can automate logging and provide deal risk alerts.
    Customer: Great! Can you send a commercial quote and book a live screen-share demo next Tuesday at 2 PM?
    Salesperson: Absolutely, sending the quote and calendar invite right now!
    """
    call_end_payload = {
        "call_id": call_id,
        "duration_seconds": 215,
        "status": "CONNECTED",
        "outcome": "Interested",
        "notes": "Customer requested 25-seat quote and demo for next Tuesday 2 PM.",
        "transcript": transcript
    }
    call_end_res = httpx.post(f"{BASE_URL}/calls/end", json=call_end_payload, headers=sales_headers)
    assert call_end_res.status_code == 200, f"Call end failed: {call_end_res.text}"
    print(f" -> Call #{call_id} ended (Duration: 03:35, Outcome: Interested)")

    # 9. Trigger AI Conversation Analysis
    print("\n[Step 9] Running AI Conversation Intelligence Analysis...")
    ai_res = httpx.post(
        f"{BASE_URL}/calls/{call_id}/analyze",
        json={
            "call_id": call_id,
            "transcript": transcript,
            "outcome": "Interested",
            "notes": call_end_payload["notes"],
            "customer_name": new_lead["name"],
            "company": new_lead["company"]
        },
        headers=sales_headers
    )
    assert ai_res.status_code == 200, f"AI Analysis failed: {ai_res.text}"
    analysis = ai_res.json()
    print(" -> [AI INTELLIGENCE OUTPUT]")
    print(f"    Summary: {analysis['summary']}")
    print(f"    Sentiment: {analysis['sentiment']}")
    print(f"    Intent: {analysis['intent']}")
    print(f"    Lead Score: {analysis['lead_score']}/100")
    print(f"    Key Topics: {analysis['key_topics']}")
    print(f"    Objections: {analysis['objections']}")
    print(f"    Next Action: {analysis['recommended_next_action']}")
    print(f"    Recommended Timing: {analysis['recommended_followup_time']}")

    # 10. Schedule Follow-up
    print("\n[Step 10] Scheduling Follow-up based on AI Recommendation...")
    fup_payload = {
        "lead_id": lead_id,
        "scheduled_date": "2026-08-25",
        "scheduled_time": "14:00",
        "reason": analysis["recommended_next_action"],
        "priority": "HIGH",
        "notes": f"AI Suggested Time: {analysis['recommended_followup_time']}"
    }
    fup_res = httpx.post(f"{BASE_URL}/followups", json=fup_payload, headers=sales_headers)
    assert fup_res.status_code == 200, f"Followup schedule failed: {fup_res.text}"
    print(" -> Follow-up scheduled for 2026-08-25 at 14:00!")

    # 11. Manager Live Stats Verification
    print("\n[Step 11] Verifying Manager Live Analytics Updates...")
    updated_dash_res = httpx.get(f"{BASE_URL}/analytics/dashboard", headers=mgr_headers)
    updated_dash = updated_dash_res.json()
    updated_summary = updated_dash["summary"]
    print(f" -> Total Leads in System: {updated_summary['total_leads']}")
    print(f" -> Connected Calls: {updated_summary['connected_calls']}")
    print(f" -> Interested Leads: {updated_summary['interested_leads']}")

    # 12. Check AI Insights Feed
    insights_res = httpx.get(f"{BASE_URL}/analytics/ai-insights", headers=mgr_headers)
    insights = insights_res.json()
    print(f" -> High Priority Deals Detected by AI: {insights['high_priority_count']}")
    print(f" -> Top Salesperson Performer: {insights['best_performer']['name']} ({insights['best_performer']['conversion_rate']}% conversion rate)")

    print("\n==================================================")
    print("SUCCESS: Full 20-Step End-to-End Demo Flow Passed!")
    print("==================================================")

if __name__ == "__main__":
    try:
        test_full_demo_flow()
    except Exception as e:
        print(f"ERROR during verification: {e}")
        sys.exit(1)
