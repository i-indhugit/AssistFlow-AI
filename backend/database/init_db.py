import sys
import os

# Add parent directory to path so imports work correctly when running directly
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database.connection import engine, Base
from models.models import User, Document, DocumentChunk, Conversation, Message, SupportTicket, AnalyticsEvent

def init_db():
    print("Initializing database...")
    try:
        # This will create all tables in PostgreSQL
        Base.metadata.create_all(bind=engine)
        print("Database initialized successfully!")
    except Exception as e:
        print(f"Error initializing database: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    init_db()
