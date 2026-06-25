from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.connection import engine, Base
from models import models
from api.auth import router as auth_router

app = FastAPI(
    title="AssistFlow AI API",
    description="API server for AssistFlow AI customer support assistant",
    version="1.0.0"
)

# Set up CORS middleware to allow requests from the frontend Next.js app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
from api.documents import router as documents_router
from api.chat import router as chat_router
from api.analytics import router as analytics_router
from api.tickets import router as tickets_router
from api.notifications import router as notifications_router

from fastapi import APIRouter, Depends
from api.auth import require_role

kb_router = APIRouter(prefix="/api/knowledge-base", tags=["knowledge-base"], dependencies=[Depends(require_role(["admin"]))])
@kb_router.api_route("/{path_name:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
def kb_catchall(path_name: str):
    return {"detail": "Knowledge Base API endpoint", "path": path_name}

rag_router = APIRouter(prefix="/api/rag", tags=["rag"], dependencies=[Depends(require_role(["admin"]))])
@rag_router.api_route("/{path_name:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
def rag_catchall(path_name: str):
    return {"detail": "RAG API endpoint", "path": path_name}

app.include_router(auth_router)
app.include_router(documents_router)
app.include_router(chat_router)
app.include_router(analytics_router)
app.include_router(tickets_router)
app.include_router(notifications_router)
app.include_router(kb_router)
app.include_router(rag_router)


@app.on_event("startup")
def on_startup():
    # Create all tables on startup
    Base.metadata.create_all(bind=engine)
    
    # Run simple database migrations to add new columns if they do not exist
    from sqlalchemy import text
    with engine.begin() as conn:
        is_sqlite = conn.dialect.name == "sqlite"
        
        def add_column(table: str, column: str, type_def: str):
            if is_sqlite:
                try:
                    info = conn.execute(text(f"PRAGMA table_info({table})")).fetchall()
                    existing_columns = [row[1] for row in info]
                    if column not in existing_columns:
                        conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {column} {type_def}"))
                        print(f"Database migration (SQLite): Added column '{column}' to '{table}' successfully.")
                except Exception as ex:
                    print(f"Database migration warning (SQLite {table}.{column}): {ex}")
            else:
                try:
                    conn.execute(text(f"ALTER TABLE {table} ADD COLUMN IF NOT EXISTS {column} {type_def}"))
                except Exception as ex:
                    print(f"Database migration warning (Postgres {table}.{column}): {ex}")

        # Documents columns
        add_column("documents", "category", "VARCHAR(100) DEFAULT 'Product Guides'")
        add_column("documents", "last_used_at", "TIMESTAMP WITH TIME ZONE NULL")
        add_column("documents", "admin_tag", "VARCHAR(100) DEFAULT 'Official'")
        add_column("documents", "usage_count", "INTEGER DEFAULT 0")
        add_column("documents", "authority_weight", "FLOAT DEFAULT 1.0")

        # Support ticket columns
        add_column("support_tickets", "category", "VARCHAR(100) DEFAULT 'general'")
        add_column("support_tickets", "resolution_notes", "TEXT NULL")
        add_column("support_tickets", "internal_notes", "TEXT NULL")
        add_column("support_tickets", "expected_resolution_time", "VARCHAR(100) NULL")
        add_column("support_tickets", "assigned_at", "TIMESTAMP WITH TIME ZONE NULL")
        add_column("support_tickets", "in_progress_at", "TIMESTAMP WITH TIME ZONE NULL")
        add_column("support_tickets", "waiting_for_customer_at", "TIMESTAMP WITH TIME ZONE NULL")
        add_column("support_tickets", "escalated_at", "TIMESTAMP WITH TIME ZONE NULL")
        add_column("support_tickets", "resolved_at", "TIMESTAMP WITH TIME ZONE NULL")
        add_column("support_tickets", "closed_at", "TIMESTAMP WITH TIME ZONE NULL")

    # Seed default admin user
    from database.connection import SessionLocal
    from models.models import User
    from utils.security import get_password_hash

    db = SessionLocal()
    try:
        super_admin_email = "indhu.priya@assistflow.ai"
        super_admin_user = db.query(User).filter(User.email == super_admin_email).first()
        hashed_pwd = get_password_hash("Indhu@AssistFlow2026!")
        if not super_admin_user:
            print("Seeding default super admin user...")
            new_super_admin = User(
                email=super_admin_email,
                hashed_password=hashed_pwd,
                full_name="Super Admin",
                role="super_admin"
            )
            db.add(new_super_admin)
            db.commit()
            print("Super admin user seeded successfully.")
        else:
            print("Resetting super admin user password and role...")
            super_admin_user.hashed_password = hashed_pwd
            super_admin_user.role = "super_admin"
            db.commit()
            print("Super admin user updated successfully.")
    except Exception as e:
        print(f"Error seeding default super admin user: {e}")
    finally:
        db.close()


@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "AssistFlow AI Backend",
        "version": "1.0.0"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
