import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database.connection import get_db
from models import models
from schemas import schemas
from auth.jwt import get_current_user
from rag.query import generate_grounded_answer
from api.auth import require_role

router = APIRouter(prefix="/api/chat", tags=["chat"], dependencies=[Depends(require_role(["customer"]))])

@router.post("/conversations", response_model=schemas.ConversationOut, status_code=status.HTTP_201_CREATED)
def create_conversation(
    conv_in: schemas.ConversationCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    new_conv = models.Conversation(
        user_id=current_user.id,
        title=conv_in.title or "New Conversation"
    )
    db.add(new_conv)
    db.commit()
    db.refresh(new_conv)
    return new_conv

@router.get("/conversations", response_model=list[schemas.ConversationOut])
def list_conversations(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    conversations = db.query(models.Conversation).filter(
        models.Conversation.user_id == current_user.id
    ).order_by(models.Conversation.updated_at.desc()).all()
    return conversations

@router.get("/conversations/{conversation_id}/messages", response_model=list[schemas.MessageOut])
def get_conversation_messages(
    conversation_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Verify conversation exists and belongs to currently authenticated user
    conv = db.query(models.Conversation).filter(
        models.Conversation.id == conversation_id,
        models.Conversation.user_id == current_user.id
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
        
    messages = db.query(models.Message).filter(
        models.Message.conversation_id == conversation_id
    ).order_by(models.Message.created_at.asc()).all()
    return messages

@router.post("/conversations/{conversation_id}/messages", response_model=schemas.MessageOut)
def send_message(
    conversation_id: uuid.UUID,
    msg_in: schemas.MessageCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Verify conversation ownership
    conv = db.query(models.Conversation).filter(
        models.Conversation.id == conversation_id,
        models.Conversation.user_id == current_user.id
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    # Save User message
    user_msg = models.Message(
        conversation_id=conversation_id,
        role="user",
        content=msg_in.content
    )
    db.add(user_msg)
    
    # Auto-generate dynamic title if it's currently default
    if conv.title == "New Conversation":
        # Truncate first message to form a clean short title
        conv.title = msg_in.content[:40] + ("..." if len(msg_in.content) > 40 else "")
        db.add(conv)

    db.commit()

    # Generate RAG grounded AI answer
    query_user_ids = [current_user.id]
    if current_user.role not in ["admin", "super_admin"]:
        # Get all admins/super_admins who have uploaded documents
        admins_with_docs = db.query(models.User.id).filter(models.User.role.in_(["admin", "super_admin"])).join(models.Document).distinct().all()
        query_user_ids = [row[0] for row in admins_with_docs]
        if not query_user_ids:
            # Fallback to all admins/super_admins
            all_admins = db.query(models.User.id).filter(models.User.role.in_(["admin", "super_admin"])).all()
            query_user_ids = [row[0] for row in all_admins]
            if not query_user_ids:
                query_user_ids = [current_user.id]

    rag_result = generate_grounded_answer(query_user_ids, msg_in.content, customer_id=current_user.id)
    
    # Serialize citations list
    citations = [
        {"filename": c["filename"], "page": c["page"]}
        for c in rag_result.get("citations", [])
    ]

    # Save Assistant message
    assistant_msg = models.Message(
        conversation_id=conversation_id,
        role="assistant",
        content=rag_result["answer"],
        confidence_score=rag_result["confidence_score"],
        sources=citations
    )
    db.add(assistant_msg)
    
    # Update conversation updated timestamp
    from sqlalchemy.sql import func
    conv.updated_at = func.now()
    db.add(conv)
    
    db.commit()
    db.refresh(assistant_msg)
    
    return assistant_msg
