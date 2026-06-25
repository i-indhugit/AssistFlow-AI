import uuid
import logging
import os
from datetime import datetime, timezone
import pytz
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from sqlalchemy.sql import func
from database.connection import get_db
from models import models
from schemas import schemas
from auth.jwt import get_current_user
from utils.security import sanitize_filename
from api.auth import require_role

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/tickets", tags=["tickets"])

def prepare_ticket_out(ticket: models.SupportTicket, role: str) -> schemas.TicketOut:
    """Prepare a TicketOut schema instance, stripping internal notes if the user is not an admin."""
    t_out = schemas.TicketOut.model_validate(ticket)
    if role not in ["admin", "super_admin"]:
        t_out.internal_notes = None
    return t_out

def create_notification_helper(db: Session, user_id: uuid.UUID, ticket_id: uuid.UUID, title: str, message: str):
    """Helper to write notification logs to the database."""
    try:
        noti = models.Notification(
            user_id=user_id,
            ticket_id=ticket_id,
            title=title,
            message=message
        )
        db.add(noti)
        db.commit()
        logger.info(f"[NOTIFY] Notification created for user={user_id}, title='{title}'")
    except Exception as e:
        logger.error(f"[NOTIFY] Error creating notification: {e}")


@router.post("", response_model=schemas.TicketOut, status_code=status.HTTP_201_CREATED)
def create_ticket(
    ticket_in: schemas.TicketCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Create a new support ticket. Creates a notification for the customer."""
    logger.info(f"[TICKET] Creating ticket for user={current_user.id}, title='{ticket_in.title}'")

    # Verify optional conversation ownership
    if ticket_in.conversation_id:
        conv = db.query(models.Conversation).filter(
            models.Conversation.id == ticket_in.conversation_id,
            models.Conversation.user_id == current_user.id
        ).first()
        if not conv:
            logger.warning(f"[TICKET] Conversation {ticket_in.conversation_id} not found for user {current_user.id}")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation context for this ticket does not exist or does not belong to you."
            )

    new_ticket = models.SupportTicket(
        user_id=current_user.id,
        conversation_id=ticket_in.conversation_id,
        title=ticket_in.title,
        customer_question=ticket_in.customer_question,
        priority=ticket_in.priority,
        category=ticket_in.category or "general",
        status="open"
    )
    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    # Automatically log initial timeline message
    init_msg = models.TicketMessage(
        ticket_id=new_ticket.id,
        sender_role="customer",
        sender_name=current_user.full_name or "Customer",
        content=ticket_in.customer_question
    )
    db.add(init_msg)
    db.commit()

    # Create customer notification
    create_notification_helper(
        db=db,
        user_id=current_user.id,
        ticket_id=new_ticket.id,
        title="Ticket Created 🟢",
        message=f"Your support ticket '{new_ticket.title}' (#{(str(new_ticket.id)[:8])}) has been successfully logged. Our support staff will assign and review it shortly."
    )

    logger.info(f"[TICKET] Created ticket id={new_ticket.id} successfully")
    return prepare_ticket_out(new_ticket, current_user.role)


@router.get("", response_model=list[schemas.TicketOut])
def list_tickets(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """List support tickets. Admins see all tickets, Customers see their own."""
    logger.info(f"[TICKET] Listing tickets for user={current_user.id}, role={current_user.role}")
    
    if current_user.role in ["admin", "super_admin"]:
        tickets = db.query(models.SupportTicket).order_by(models.SupportTicket.created_at.desc()).all()
    else:
        tickets = db.query(models.SupportTicket).filter(
            models.SupportTicket.user_id == current_user.id
        ).order_by(models.SupportTicket.created_at.desc()).all()
        
    return [prepare_ticket_out(t, current_user.role) for t in tickets]


@router.get("/{ticket_id}", response_model=schemas.TicketOut)
def get_ticket(
    ticket_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Get a single support ticket by ID. Enforces role security."""
    logger.info(f"[TICKET] Fetching ticket id={ticket_id} for user={current_user.id}")
    
    query = db.query(models.SupportTicket).filter(models.SupportTicket.id == ticket_id)
    if current_user.role not in ["admin", "super_admin"]:
        query = query.filter(models.SupportTicket.user_id == current_user.id)
        
    ticket = query.first()
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Support ticket {ticket_id} not found."
        )
    return prepare_ticket_out(ticket, current_user.role)


@router.patch("/{ticket_id}", response_model=schemas.TicketOut)
def update_ticket(
    ticket_id: uuid.UUID,
    ticket_update: schemas.TicketUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Update support ticket. Track stage timestamps and verify reopen time limits."""
    logger.info(f"[TICKET] Updating ticket id={ticket_id}, changes={ticket_update.model_dump(exclude_none=True)}")
    
    query = db.query(models.SupportTicket).filter(models.SupportTicket.id == ticket_id)
    if current_user.role not in ["admin", "super_admin"]:
        query = query.filter(models.SupportTicket.user_id == current_user.id)
        
    ticket = query.first()
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Support ticket {ticket_id} not found or access denied."
        )

    # 1. Enforce Reopening timeframe check (limit to within 7 days of closed_at)
    if ticket.status == "closed" and ticket_update.status and ticket_update.status != "closed":
        if ticket.closed_at:
            now = datetime.now(timezone.utc)
            closed_at_utc = ticket.closed_at
            if closed_at_utc.tzinfo is None:
                closed_at_utc = pytz.utc.localize(closed_at_utc)
            diff = now - closed_at_utc
            if diff.days > 7:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Reopen Period Expired: Support tickets cannot be reopened after 7 days of closure."
                )

    update_data = ticket_update.model_dump(exclude_none=True)
    if current_user.role not in ["admin", "super_admin"]:
        # Strip out fields only admins are allowed to modify
        for admin_only_field in ["internal_notes", "assigned_to", "priority", "expected_resolution_time", "resolution_notes"]:
            update_data.pop(admin_only_field, None)
        
        # Enforce that customer can only close or reopen a ticket (set to closed, open, or in_progress)
        if "status" in update_data:
            requested_status = update_data["status"]
            if requested_status not in ["closed", "open", "in_progress"]:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Forbidden: Customers are only allowed to close their own tickets or reopen them."
                )

    old_status = ticket.status
    old_assigned = ticket.assigned_to

    for field, value in update_data.items():
        setattr(ticket, field, value)

    # 2. Update status timelines dynamically
    if ticket.status != old_status:
        now_func = func.now()
        if ticket.status == "in_progress":
            ticket.in_progress_at = now_func
        elif ticket.status == "waiting_for_customer":
            ticket.waiting_for_customer_at = now_func
        elif ticket.status == "escalated":
            ticket.escalated_at = now_func
        elif ticket.status == "resolved":
            ticket.resolved_at = now_func
        elif ticket.status == "closed":
            ticket.closed_at = now_func

        # Notify customer about status transition
        status_icons = {
            "open": "🟢",
            "in_progress": "🟡",
            "waiting_for_customer": "🔵",
            "escalated": "🟣",
            "resolved": "✅",
            "closed": "⚫"
        }
        icon = status_icons.get(ticket.status, "ℹ️")
        create_notification_helper(
            db=db,
            user_id=ticket.user_id,
            ticket_id=ticket.id,
            title=f"Ticket Status Updated {icon}",
            message=f"Your ticket '{ticket.title}' is now '{ticket.status.replace('_', ' ').title()}'."
        )

    # 3. Track when a ticket is assigned
    if ticket.assigned_to and ticket.assigned_to != old_assigned:
        ticket.assigned_at = func.now()
        create_notification_helper(
            db=db,
            user_id=ticket.user_id,
            ticket_id=ticket.id,
            title="Agent Assigned 🧑‍💻",
            message=f"Your ticket '{ticket.title}' has been assigned to support agent: {ticket.assigned_to}."
        )

    db.commit()
    db.refresh(ticket)
    logger.info(f"[TICKET] Updated ticket id={ticket_id} status={old_status} → {ticket.status}")
    return prepare_ticket_out(ticket, current_user.role)


@router.delete("/{ticket_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ticket(
    ticket_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role(["admin", "super_admin"]))
):
    """Delete ticket. Restricted to admins only."""
    logger.info(f"[TICKET] Deleting ticket id={ticket_id} by admin={current_user.id}")
    
    ticket = db.query(models.SupportTicket).filter(models.SupportTicket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Support ticket {ticket_id} not found."
        )

    db.delete(ticket)
    db.commit()
    logger.info(f"[TICKET] Deleted ticket id={ticket_id}")


# ─── Ticket Thread Messages ───────────────────────────────────────────────────

@router.get("/{ticket_id}/messages", response_model=list[schemas.TicketMessageOut])
def get_ticket_messages(
    ticket_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Fetch all messages inside a support ticket chat thread."""
    query = db.query(models.SupportTicket).filter(models.SupportTicket.id == ticket_id)
    if current_user.role not in ["admin", "super_admin"]:
        query = query.filter(models.SupportTicket.user_id == current_user.id)
        
    ticket = query.first()
    if not ticket:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ticket not found")

    messages = db.query(models.TicketMessage).filter(
        models.TicketMessage.ticket_id == ticket_id
    ).order_by(models.TicketMessage.created_at.asc()).all()
    return messages


@router.post("/{ticket_id}/messages", response_model=schemas.TicketMessageOut, status_code=status.HTTP_201_CREATED)
def create_ticket_message(
    ticket_id: uuid.UUID,
    msg_in: schemas.TicketMessageCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Add a message to the support ticket thread. Generates status triggers & notification alerts."""
    query = db.query(models.SupportTicket).filter(models.SupportTicket.id == ticket_id)
    if current_user.role not in ["admin", "super_admin"]:
        query = query.filter(models.SupportTicket.user_id == current_user.id)
        
    ticket = query.first()
    if not ticket:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ticket not found")

    role = "agent" if current_user.role in ["admin", "super_admin"] else "customer"
    name = current_user.full_name or ("Admin Agent" if role == "agent" else "Customer")

    # Save message
    new_msg = models.TicketMessage(
        ticket_id=ticket_id,
        sender_role=role,
        sender_name=name,
        content=msg_in.content,
        attachments=msg_in.attachments
    )
    db.add(new_msg)

    # Logical Trigger: Customer reply updates status back to in_progress if waiting
    if role == "customer" and ticket.status == "waiting_for_customer":
        ticket.status = "in_progress"
        ticket.in_progress_at = func.now()
        db.add(ticket)

    db.commit()
    db.refresh(new_msg)

    # Notifications trigger
    if role == "agent":
        # Notify customer that an agent replied
        create_notification_helper(
            db=db,
            user_id=ticket.user_id,
            ticket_id=ticket.id,
            title="Support Response 💬",
            message=f"Agent '{name}' posted a reply to your ticket '{ticket.title}'."
        )
    else:
        # If admin is assigned, we could notify the admin (but mainly notify customers)
        pass

    return new_msg


# ─── Ticket File Attachments ───────────────────────────────────────────────────

@router.post("/{ticket_id}/attachments")
async def upload_ticket_attachment(
    ticket_id: uuid.UUID,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Upload a file attachment for a ticket."""
    query = db.query(models.SupportTicket).filter(models.SupportTicket.id == ticket_id)
    if current_user.role not in ["admin", "super_admin"]:
        query = query.filter(models.SupportTicket.user_id == current_user.id)
        
    ticket = query.first()
    if not ticket:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ticket not found")

    # Sanitize and save
    filename = sanitize_filename(file.filename or "attachment")
    file_id = uuid.uuid4()
    unique_filename = f"{file_id}_{filename}"
    
    upload_dir = "storage/tickets"
    ticket_dir = os.path.join(upload_dir, str(ticket_id))
    os.makedirs(ticket_dir, exist_ok=True)
    
    file_path = os.path.join(ticket_dir, unique_filename)
    
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    return {
        "filename": filename,
        "storage_path": file_path.replace("\\", "/"),
        "url": f"/api/tickets/{ticket_id}/attachments/{unique_filename}"
    }


@router.get("/{ticket_id}/attachments/{filename}")
def download_ticket_attachment(
    ticket_id: uuid.UUID,
    filename: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Download/view uploaded file attachment securely."""
    query = db.query(models.SupportTicket).filter(models.SupportTicket.id == ticket_id)
    if current_user.role not in ["admin", "super_admin"]:
        query = query.filter(models.SupportTicket.user_id == current_user.id)
        
    ticket = query.first()
    if not ticket:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ticket not found")

    file_path = os.path.join("storage/tickets", str(ticket_id), filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attachment file not found")

    return FileResponse(file_path)


# ─── Legacy Compatibility ─────────────────────────────────────────────────────

@router.put("/{ticket_id}/resolve", response_model=schemas.TicketOut)
def resolve_ticket_legacy(
    ticket_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Legacy resolve support for ChatPlayground."""
    ticket = db.query(models.SupportTicket).filter(
        models.SupportTicket.id == ticket_id,
        models.SupportTicket.user_id == current_user.id
    ).first()
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Support ticket not found."
        )
    ticket.status = "resolved"
    ticket.resolved_at = func.now()
    db.commit()
    db.refresh(ticket)
    
    create_notification_helper(
        db=db,
        user_id=ticket.user_id,
        ticket_id=ticket.id,
        title="Ticket Resolved ✅",
        message=f"Your ticket '{ticket.title}' has been marked as resolved."
    )
    
    return prepare_ticket_out(ticket, current_user.role)

