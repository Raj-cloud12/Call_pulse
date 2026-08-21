import asyncio
from app.database import engine, Base, AsyncSessionLocal
from app.seed_data import seed_database
from app.models import User, Lead, Call, CallAnalysis, FollowUp
from app.ai_service import analyze_call
from sqlalchemy.future import select

async def main():
    print("Testing backend startup and database creation...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with AsyncSessionLocal() as session:
        await seed_database(session)

        # Verify users
        users = (await session.execute(select(User))).scalars().all()
        print(f"[OK] Users count: {len(users)}")
        for u in users:
            print(f"   - {u.name} ({u.email}, {u.role})")

        # Verify leads
        leads = (await session.execute(select(Lead))).scalars().all()
        print(f"[OK] Leads count: {len(leads)}")

        # Verify calls
        calls = (await session.execute(select(Call))).scalars().all()
        print(f"[OK] Calls count: {len(calls)}")

        # Verify followups
        followups = (await session.execute(select(FollowUp))).scalars().all()
        print(f"[OK] Follow-ups count: {len(followups)}")

    # Test AI conversation intelligence
    print("\nTesting AI conversation intelligence engine...")
    test_transcript = """
    Salesperson: Hello Mr. Sharma, I am calling from CallPulse AI regarding your sales workflow.
    Customer: Yes, we are actively looking for an AI call dialer for our 15 SDRs. Can you send pricing and do a demo on Friday?
    Salesperson: Absolutely, I'll send our enterprise plan and book Friday 2 PM.
    """
    analysis = await analyze_call(
        transcript=test_transcript,
        outcome="Demo Requested",
        duration_seconds=180,
        notes="Customer wants a 15-seat demo on Friday",
        customer_name="Mr. Sharma",
        company="Sharma Enterprises"
    )
    print("[OK] AI Analysis Output:")
    print(f"   Summary: {analysis['summary']}")
    print(f"   Sentiment: {analysis['sentiment']}")
    print(f"   Intent: {analysis['intent']}")
    print(f"   Lead Score: {analysis['lead_score']}/100")
    print(f"   Next Action: {analysis['recommended_next_action']}")
    print(f"   Follow-up: {analysis['recommended_followup_time']}")

if __name__ == "__main__":
    asyncio.run(main())
