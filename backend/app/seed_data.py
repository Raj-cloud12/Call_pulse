import json
import random
from datetime import datetime, timedelta, date
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from .models import User, Lead, Call, CallAnalysis, FollowUp, Activity, Notification, UserRole, LeadStatus, PriorityLevel, CallStatus, CallOutcome, FollowUpStatus
from .auth import hash_password

async def seed_database(db: AsyncSession):
    # Check if database already has users
    res = await db.execute(select(User))
    if res.scalars().first():
        print("Database already seeded. Skipping initial seed.")
        return

    print("Seeding database with realistic CallPulse AI demo data...")

    # 1. Create Users
    manager = User(
        name="Vikram Sethi",
        email="manager@callpulse.ai",
        password_hash=hash_password("demo123"),
        role=UserRole.MANAGER.value,
        phone="+1 415-890-1200",
        avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
    )

    sales_reps = [
        User(
            name="Priya Sharma",
            email="sales@callpulse.ai",
            password_hash=hash_password("demo123"),
            role=UserRole.SALESPERSON.value,
            phone="+1 415-890-1201",
            avatar_url="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"
        ),
        User(
            name="Ravi Kumar",
            email="ravi@callpulse.ai",
            password_hash=hash_password("demo123"),
            role=UserRole.SALESPERSON.value,
            phone="+1 415-890-1202",
            avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
        ),
        User(
            name="Arun Patel",
            email="arun@callpulse.ai",
            password_hash=hash_password("demo123"),
            role=UserRole.SALESPERSON.value,
            phone="+1 415-890-1203",
            avatar_url="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80"
        ),
        User(
            name="Sneha Reddy",
            email="sneha@callpulse.ai",
            password_hash=hash_password("demo123"),
            role=UserRole.SALESPERSON.value,
            phone="+1 415-890-1204",
            avatar_url="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80"
        ),
        User(
            name="Ananya Verma",
            email="ananya@callpulse.ai",
            password_hash=hash_password("demo123"),
            role=UserRole.SALESPERSON.value,
            phone="+1 415-890-1205",
            avatar_url="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"
        )
    ]

    db.add(manager)
    for rep in sales_reps:
        db.add(rep)
    await db.commit()

    all_users = [manager] + sales_reps
    reps_only = sales_reps

    # 2. Create 60+ Realistic Leads
    companies_data = [
        ("Apex Cloud Logistics", "Kavita Nair", "+1 415-555-0142", "kavita@apexcloud.io", "Website", "HIGH", 88),
        ("OmniHealth Dynamics", "Dr. Rajesh Gupta", "+1 415-555-0189", "rajesh@omnihealth.org", "LinkedIn", "HIGH", 92),
        ("Starlight FinTech", "Meera Sen", "+1 415-555-0131", "meera.s@starlightpay.com", "Inbound", "HIGH", 95),
        ("BlueHorizon Retail", "David Miller", "+1 415-555-0114", "dmiller@bluehorizon.com", "Referral", "MEDIUM", 74),
        ("NextGen Robotics", "Sarah Jenkins", "+1 415-555-0198", "sarah@nextgenrobotics.ai", "Cold Call", "MEDIUM", 65),
        ("Quantum Biotech", "Dr. Alok Verma", "+1 415-555-0177", "alok@quantumbiotech.net", "Website", "HIGH", 89),
        ("Vanguard Security", "Marcus Vance", "+1 415-555-0165", "marcus@vanguardsec.com", "Ads", "LOW", 42),
        ("HyperScale Data", "Elena Rostova", "+1 415-555-0155", "elena@hyperscale.io", "LinkedIn", "HIGH", 91),
        ("Zenith Logistics", "Amitabh Roy", "+1 415-555-0122", "amitabh@zenithlog.com", "Website", "HIGH", 85),
        ("Aura Healthcare Tech", "Dr. Sunita Paul", "+1 415-555-0111", "sunita@auralab.com", "Referral", "HIGH", 94),
        ("TrueNorth Analytics", "Christopher Lee", "+1 415-555-0133", "chris@truenorth.ai", "Inbound", "MEDIUM", 78),
        ("PulsePoint Systems", "Rohit Malhotra", "+1 415-555-0144", "rohit@pulsepoint.co", "Cold Call", "MEDIUM", 60),
        ("Summit Real Estate", "Pooja Hegde", "+1 415-555-0188", "pooja@summithomes.in", "Website", "HIGH", 83),
        ("Falcon BioLabs", "Dr. Daniel Craig", "+1 415-555-0199", "dcraig@falconbiolabs.com", "Ads", "LOW", 35),
        ("UrbanMart E-Commerce", "Siddharth Joshi", "+1 415-555-0166", "sid@urbanmart.com", "Inbound", "HIGH", 87),
        ("CyberShield Defense", "Nathan Drake", "+1 415-555-0150", "ndrake@cybershield.org", "LinkedIn", "HIGH", 90),
        ("BrightPath Education", "Anil Deshmukh", "+1 415-555-0125", "anil@brightpathed.com", "Referral", "MEDIUM", 72),
        ("Nexus Supply Chain", "Tanya Menon", "+1 415-555-0172", "tanya@nexussupply.com", "Website", "HIGH", 86),
        ("Solaris Renewable", "Devendra Singhania", "+1 415-555-0181", "dev@solarisgreen.com", "Cold Call", "MEDIUM", 68),
        ("MetroFleet Transport", "Gaurav Chawla", "+1 415-555-0192", "gaurav@metrofleet.in", "Website", "LOW", 48),
        ("AlphaOne MedTech", "Dr. Neha Kapoor", "+1 415-555-0118", "neha@alphaonemed.com", "LinkedIn", "HIGH", 96),
        ("Paramount Legal AI", "Adv. Harish Salve", "+1 415-555-0129", "harish@paramountlaw.in", "Inbound", "HIGH", 91),
        ("Orbit Telecom", "Suresh Nambiar", "+1 415-555-0138", "suresh@orbitcomms.com", "Ads", "LOW", 30),
        ("Everest Capital", "Nitin Gadgil", "+1 415-555-0149", "nitin@everestcap.com", "Referral", "HIGH", 88),
        ("TerraForm Green Energy", "Deepika Iyer", "+1 415-555-0160", "deepika@terraenergy.com", "Website", "MEDIUM", 75),
        ("SwiftPay Global", "Rohan Mehta", "+1 415-555-0171", "rohan@swiftpay.io", "Inbound", "HIGH", 93),
        ("Novus Manufacturing", "Brijesh Patel", "+1 415-555-0182", "brijesh@novusmfg.com", "Cold Call", "MEDIUM", 58),
        ("Crestline Media", "Rhea Pillai", "+1 415-555-0193", "rhea@crestlinemedia.com", "LinkedIn", "LOW", 45),
        ("Synthetix Cloud", "Karan Johar", "+1 415-555-0104", "karan@synthetix.cloud", "Website", "HIGH", 84),
        ("Optima Pharma Solutions", "Dr. Arvind Swamy", "+1 415-555-0115", "arvind@optimapharma.com", "Referral", "HIGH", 90),
        ("Veloce AutoTech", "Karthik Raja", "+1 415-555-0126", "karthik@veloceauto.in", "Cold Call", "LOW", 25),
        ("Pinnacle Wealth Mgt", "Sanjay Singhal", "+1 415-555-0137", "sanjay@pinnaclewealth.com", "Inbound", "HIGH", 89),
        ("Astra Aerospace", "Vikrant Massey", "+1 415-555-0148", "vikrant@astraaero.space", "LinkedIn", "HIGH", 92),
        ("Beacon Hospitality", "Tarun Tahiliani", "+1 415-555-0159", "tarun@beaconhotels.in", "Website", "MEDIUM", 67),
        ("Cognitive AI Labs", "Dr. Shalini Mukerji", "+1 415-555-0170", "shalini@cognitiveai.tech", "Referral", "HIGH", 97),
        ("Global Logistics Matrix", "Manish Malhotra", "+1 415-555-0183", "manish@glmatrix.com", "Ads", "MEDIUM", 62),
        ("PrimeCare Diagnostic", "Dr. Rita Bakshi", "+1 415-555-0194", "rita@primecarediag.org", "Website", "HIGH", 85),
        ("Zenith Insurance Group", "Ashwin Sheth", "+1 415-555-0105", "ashwin@zenithinsurance.co", "Inbound", "HIGH", 91),
        ("Kavach Cyber Security", "Hemant Karkare", "+1 415-555-0116", "hemant@kavachsec.in", "LinkedIn", "HIGH", 88),
        ("Frontier Agritech", "Balwinder Singh", "+1 415-555-0127", "balwinder@frontieragri.com", "Cold Call", "MEDIUM", 55),
        ("Skyline Tower Developers", "Rajiv Oberoi", "+1 415-555-0139", "rajiv@skylinedev.com", "Website", "HIGH", 80),
        ("ProFit Gym Equipment", "Gaurav Taneja", "+1 415-555-0151", "gaurav@profitgear.in", "Ads", "LOW", 38),
        ("Electra EV Solutions", "Chetan Bhagat", "+1 415-555-0162", "chetan@electraev.com", "Referral", "HIGH", 87),
        ("MedPlus Global", "Dr. Anupam Kher", "+1 415-555-0173", "anupam@medplusglobal.com", "Website", "HIGH", 89),
        ("Vortex Gaming Studios", "Samir Soni", "+1 415-555-0184", "samir@vortexgames.io", "Cold Call", "LOW", 44),
        ("CloudNine HR Solutions", "Shobhaa De", "+1 415-555-0195", "shobhaa@cloudninehr.com", "LinkedIn", "MEDIUM", 71),
        ("Titan Heavy Machinery", "Ratan Tata", "+1 415-555-0106", "rtata@titanmachinery.in", "Referral", "HIGH", 98),
        ("Breeze Air Cargo", "Farhan Akhtar", "+1 415-555-0117", "farhan@breezecargo.com", "Inbound", "MEDIUM", 73),
        ("QuantumEdge AI", "Aditi Rao", "+1 415-555-0128", "aditi@quantumedge.ai", "Website", "HIGH", 93),
        ("BlueSky Edutech", "Raghav Chadha", "+1 415-555-0140", "raghav@blueskyedu.in", "Cold Call", "MEDIUM", 64),
        ("Zesty Foods Cloud Kitchen", "Sanjeev Kapoor", "+1 415-555-0152", "sanjeev@zestykitchens.com", "Website", "HIGH", 86),
        ("InnoHealth Devices", "Dr. Naresh Trehan", "+1 415-555-0163", "ntrehan@innohealth.org", "Referral", "HIGH", 95),
        ("Stellar SaaS Tools", "Vir Das", "+1 415-555-0174", "vir@stellarsaas.co", "LinkedIn", "LOW", 32),
        ("AlphaBeta Capital", "Jhunjhunwala Estate", "+1 415-555-0185", "invest@alphabetacap.in", "Inbound", "HIGH", 94),
        ("SmartLiving Home IoT", "Ayushmann Khurrana", "+1 415-555-0196", "ayush@smartliving.io", "Ads", "MEDIUM", 69)
    ]

    stages_distribution = [
        (LeadStatus.CONVERTED.value, 10),
        (LeadStatus.NEGOTIATION.value, 6),
        (LeadStatus.DEMO.value, 8),
        (LeadStatus.INTERESTED.value, 11),
        (LeadStatus.FOLLOW_UP.value, 7),
        (LeadStatus.CONNECTED.value, 5),
        (LeadStatus.CALLED.value, 4),
        (LeadStatus.ASSIGNED.value, 3),
        (LeadStatus.NEW.value, 3),
        (LeadStatus.NOT_INTERESTED.value, 2)
    ]

    status_pool = []
    for st, count in stages_distribution:
        status_pool.extend([st] * count)

    created_leads = []
    now = datetime.utcnow()

    for idx, data in enumerate(companies_data):
        company, name, phone, email, source, priority, score = data
        assigned_rep = reps_only[idx % len(reps_only)]
        lead_status = status_pool[idx % len(status_pool)]

        # Adjust score if converted or not interested
        if lead_status == LeadStatus.CONVERTED.value:
            score = max(score, 92)
        elif lead_status == LeadStatus.NOT_INTERESTED.value:
            score = min(score, 25)

        lead = Lead(
            name=name,
            phone=phone,
            email=email,
            company=company,
            source=source,
            status=lead_status,
            priority=priority,
            lead_score=score,
            assigned_to_id=assigned_rep.id,
            last_call_at=now - timedelta(hours=random.randint(2, 72)),
            next_followup_at=now + timedelta(days=random.randint(1, 4)) if lead_status in [LeadStatus.INTERESTED.value, LeadStatus.FOLLOW_UP.value, LeadStatus.DEMO.value] else None,
            notes=f"Key contact for enterprise procurement at {company}. Highly receptive to call automation ROI.",
            created_at=now - timedelta(days=random.randint(5, 30))
        )
        db.add(lead)
        created_leads.append(lead)

    await db.commit()
    for l in created_leads:
        await db.refresh(l)

    # 3. Create 100+ Realistic Calls with Transcripts and AI Analyses
    sample_transcripts = [
        (
            "Salesperson: Hello Mr. Gupta, I'm calling from CallPulse AI regarding your sales dialer optimization.\nCustomer: Yes, we are currently experiencing bottlenecks with manual logging in Excel.\nSalesperson: CallPulse automates call logging, live transcription, and sentiment scoring.\nCustomer: That sounds very useful. Can you send over a customized pricing proposal for our 20-person sales team?\nSalesperson: Absolutely, I'll email the enterprise tier quote right away.",
            CallOutcome.INTERESTED.value,
            245,
            "Customer wants a pricing quote for 20 reps",
            "Customer is experiencing sales tracking friction in Excel and requested a pricing proposal for a 20-seat team.",
            "Positive",
            "Commercial Evaluation",
            "High",
            91,
            ["Pricing & ROI", "20-Seat Deployment", "CRM Automation"],
            ["Needs formal quotation for leadership review"],
            "Send 20-seat enterprise proposal and schedule review call.",
            "Tomorrow 2:00 PM"
        ),
        (
            "Salesperson: Hi Kavita, following up on our software demonstration from earlier.\nCustomer: Hi! The team reviewed the AI conversation intelligence demo and we are ready to move forward.\nSalesperson: Fantastic! We can have your team onboarded by Thursday.\nCustomer: Perfect, please send the master service agreement and payment link.\nSalesperson: Sending contract right now!",
            CallOutcome.CONVERTED.value,
            310,
            "Agreement finalized. Sending contract.",
            "Lead confirmed executive approval after reviewing AI dialer capabilities and approved contract execution.",
            "Positive",
            "Immediate Purchasing Decision",
            "High",
            97,
            ["Contract Execution", "Onboarding Schedule", "SLA Agreement"],
            ["None identified - buyer showed clear alignment"],
            "Send onboarding packet, countersign contract, and notify Customer Success.",
            "Within 24 Hours"
        ),
        (
            "Salesperson: Hi Meera, calling from CallPulse AI.\nCustomer: Hi, I've got only 3 minutes before a meeting, but I saw your automated follow-up feature.\nSalesperson: Our AI detects follow-up timing and auto-schedules reminders.\nCustomer: Can we do a live screen-share demo next Tuesday at 3 PM?\nSalesperson: Tuesday 3 PM is booked on my calendar.",
            CallOutcome.DEMO_REQUESTED.value,
            185,
            "Demo scheduled for next Tuesday 3 PM",
            "Customer had limited time but specifically requested a dedicated live product demo for next Tuesday afternoon.",
            "Positive",
            "Product Demo Scheduled",
            "High",
            93,
            ["Product Demo", "Follow-up Automation", "Screen Share"],
            ["Time constrained during initial call"],
            "Send calendar invite with Google Meet link and attach product overview one-pager.",
            "Next Tuesday 3:00 PM"
        ),
        (
            "Salesperson: Good afternoon, this is Priya calling regarding your sales workflow.\nCustomer: We just renewed our existing vendor contract 2 months ago, so we don't have budget right now.\nSalesperson: Understandable. When does your current term end?\nCustomer: In about 10 months. You can check back next quarter.\nSalesperson: I'll make a note and send an occasional market update.",
            CallOutcome.NOT_INTERESTED.value,
            90,
            "Renewed existing vendor contract. Call in 6 months.",
            "Customer recently renewed an incumbent contract and has no immediate budget allocation for migration.",
            "Negative",
            "Unqualified / Timing Constraint",
            "Low",
            28,
            ["Competitor Lock-in", "Budget Timing", "Vendor Contract"],
            ["Existing annual contract in place", "No immediate budget"],
            "Add to nurture drip campaign and schedule re-engagement in Q4.",
            "In 90 Days"
        ),
        (
            "Salesperson: Hello David, reaching out from CallPulse.\nCustomer: Hi, I'm currently driving. Could you please call me back tomorrow morning around 10:30 AM?\nSalesperson: No problem at all, I will ring you at 10:30 AM tomorrow.",
            CallOutcome.FOLLOW_UP_REQUIRED.value,
            42,
            "Customer was driving. Callback requested tomorrow 10:30 AM.",
            "Brief connection with customer who requested a scheduled callback tomorrow morning.",
            "Neutral",
            "Callback Requested",
            "Medium",
            65,
            ["Callback Timing", "Direct Contact"],
            ["Busy at time of call"],
            "Call customer at 10:30 AM sharp with introductory pitch.",
            "Tomorrow 10:30 AM"
        )
    ]

    created_calls = []
    # Seed ~110 calls across the past 14 days
    for i in range(110):
        lead = created_leads[i % len(created_leads)]
        rep = lead.assigned_salesperson or random.choice(reps_only)
        sample = sample_transcripts[i % len(sample_transcripts)]

        days_ago = (i % 14)
        call_time = now - timedelta(days=days_ago, hours=random.randint(1, 8), minutes=random.randint(1, 55))
        duration = sample[2] + random.randint(-20, 45)
        outcome = sample[1]

        # Occasionally add busy / no answer
        if i % 7 == 0:
            outcome = CallOutcome.NO_ANSWER.value
            duration = 15
        elif i % 11 == 0:
            outcome = CallOutcome.BUSY.value
            duration = 10

        call = Call(
            lead_id=lead.id,
            user_id=rep.id,
            start_time=call_time,
            end_time=call_time + timedelta(seconds=duration),
            duration_seconds=duration,
            status=CallStatus.CONNECTED.value if duration > 20 else CallStatus.MISSED.value,
            outcome=outcome,
            notes=sample[3] if duration > 20 else "Call attempt unanswered.",
            transcript=sample[0] if duration > 20 else "Ringing tone... No answer.",
            created_at=call_time
        )
        db.add(call)
        created_calls.append((call, sample, duration > 20))

    await db.commit()

    # Add AI analysis for connected calls
    for call, sample, is_connected in created_calls:
        await db.refresh(call)
        if is_connected:
            analysis = CallAnalysis(
                call_id=call.id,
                summary=sample[4],
                sentiment=sample[5],
                intent=sample[6],
                interest_level=sample[7],
                lead_score=sample[8] + random.randint(-3, 3),
                key_topics=json.dumps(sample[9]),
                objections=json.dumps(sample[10]),
                recommended_next_action=sample[11],
                recommended_followup_time=sample[12],
                created_at=call.created_at
            )
            db.add(analysis)

    await db.commit()

    # 4. Create Follow-ups (Due Today, Overdue, Upcoming)
    today_str = date.today().isoformat()
    yesterday_str = (date.today() - timedelta(days=1)).isoformat()
    tomorrow_str = (date.today() + timedelta(days=1)).isoformat()
    next_week_str = (date.today() + timedelta(days=4)).isoformat()

    sample_followups = [
        (created_leads[0], reps_only[0], today_str, "11:00", "Send enterprise quotation & discuss API integration", "HIGH", FollowUpStatus.PENDING.value),
        (created_leads[1], reps_only[1], today_str, "14:30", "Live product demonstration with medical board", "HIGH", FollowUpStatus.PENDING.value),
        (created_leads[2], reps_only[2], today_str, "16:00", "Review compliance checklist and contract draft", "HIGH", FollowUpStatus.PENDING.value),
        (created_leads[3], reps_only[3], yesterday_str, "10:00", "Follow up on software trial feedback", "MEDIUM", FollowUpStatus.PENDING.value), # Overdue
        (created_leads[4], reps_only[4], yesterday_str, "15:00", "Re-engage following manager review", "HIGH", FollowUpStatus.PENDING.value), # Overdue
        (created_leads[5], reps_only[0], tomorrow_str, "10:30", "Discovery session with VP of Engineering", "HIGH", FollowUpStatus.PENDING.value),
        (created_leads[6], reps_only[1], tomorrow_str, "14:00", "Review security architecture and SSO options", "MEDIUM", FollowUpStatus.PENDING.value),
        (created_leads[7], reps_only[2], next_week_str, "11:30", "Quarterly sales pipeline review call", "LOW", FollowUpStatus.PENDING.value),
        (created_leads[8], reps_only[3], today_str, "09:30", "Introductory demo walkthrough", "HIGH", FollowUpStatus.COMPLETED.value),
        (created_leads[9], reps_only[4], yesterday_str, "11:00", "Finalize pricing discount structure", "HIGH", FollowUpStatus.COMPLETED.value)
    ]

    for lead, rep, fdate, ftime, reason, priority, status in sample_followups:
        fup = FollowUp(
            lead_id=lead.id,
            user_id=rep.id,
            scheduled_date=fdate,
            scheduled_time=ftime,
            reason=reason,
            priority=priority,
            status=status,
            notes="Follow-up generated from AI call analysis recommendation."
        )
        db.add(fup)

    await db.commit()

    # 5. Create Recent Activities & Notifications
    activities = [
        (reps_only[0].id, created_leads[1].id, "LEAD_CONVERTED", f"🎉 Priya Sharma converted lead '{created_leads[1].name}' ({created_leads[1].company})!"),
        (reps_only[1].id, created_leads[0].id, "CALL_COMPLETED", f"Ravi Kumar completed call with '{created_leads[0].name}' (04:32, Outcome: Interested)"),
        (reps_only[2].id, created_leads[2].id, "FOLLOWUP_SCHEDULED", f"Arun Patel scheduled follow-up with '{created_leads[2].name}' for today at 4:00 PM"),
        (manager.id, None, "LEADS_ASSIGNED", "Vikram Sethi assigned 20 new inbound leads across the sales team"),
        (manager.id, None, "LEADS_IMPORTED", "Vikram Sethi imported 35 leads from 'Q3_Healthcare_Prospects.csv'"),
        (reps_only[3].id, created_leads[4].id, "CALL_COMPLETED", f"Sneha Reddy completed call with '{created_leads[4].name}' (03:15, Outcome: Demo Requested)")
    ]

    for uid, lid, atype, desc in activities:
        act = Activity(user_id=uid, lead_id=lid, activity_type=atype, description=desc, created_at=now - timedelta(minutes=random.randint(5, 120)))
        db.add(act)

    notifications = [
        (None, "🔥 High Priority Lead Alert", "Lead 'OmniHealth Dynamics' scored 92/100 with high buying intent.", "HIGH_SCORE"),
        (None, "⚠️ Overdue Follow-ups Notice", "2 follow-ups are currently overdue. Please review immediately.", "FOLLOWUP_OVERDUE"),
        (None, "🎉 Major Deal Converted", "Priya Sharma converted Starlight FinTech for enterprise deployment!", "LEAD_CONVERTED"),
        (None, "📅 3 Follow-ups Due Today", "You have 3 scheduled follow-up calls due today.", "FOLLOWUP_DUE")
    ]

    for uid, title, msg, ntype in notifications:
        notif = Notification(user_id=uid, title=title, message=msg, notification_type=ntype, is_read=False)
        db.add(notif)

    await db.commit()
    print("Database successfully populated with CallPulse AI demo dataset!")
