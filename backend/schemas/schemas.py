import uuid
from datetime import datetime
from typing import Optional, Literal
from pydantic import BaseModel, EmailStr, Field

class UserBase(BaseModel):
    email: EmailStr = Field(..., max_length=255, description="Email address cannot exceed 255 characters.")
    full_name: Optional[str] = Field(None, max_length=100, description="Full name cannot exceed 100 characters.")
    role: Optional[str] = Field("member", max_length=20)

class UserCreate(UserBase):
    password: str = Field(..., min_length=6, max_length=128, description="Password must be between 6 and 128 characters long")

class UserOut(UserBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut

class TokenData(BaseModel):
    email: Optional[str] = None

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(..., min_length=6, description="Password must be at least 6 characters long")

class DocumentOut(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    filename: str
    file_type: str
    file_size: int
    storage_path: str
    is_indexed: bool
    category: str
    last_used_at: Optional[datetime] = None
    num_chunks: int = 0
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class DocumentStats(BaseModel):
    total_documents: int
    total_chunks: int
    indexed_count: int


class DocumentUpdate(BaseModel):
    category: Optional[str] = None
    is_indexed: Optional[bool] = None


class DocumentChunkOut(BaseModel):
    id: uuid.UUID
    document_id: uuid.UUID
    chunk_index: int
    chunk_text: str
    page_number: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


class RoleUpdateRequest(BaseModel):
    role: str


class MessageOut(BaseModel):
    id: uuid.UUID
    conversation_id: uuid.UUID
    role: str
    content: str
    confidence_score: Optional[float] = None
    sources: Optional[list] = None
    created_at: datetime

    class Config:
        from_attributes = True

class MessageCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=5000, description="Message content cannot be empty or exceed 5000 characters.")

class ConversationOut(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    title: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ConversationCreate(BaseModel):
    title: Optional[str] = Field("New Conversation", max_length=100, description="Conversation title cannot exceed 100 characters.")


# ─── Support Ticket Schemas ───────────────────────────────────────────────────

TicketPriority = Literal["low", "medium", "high", "critical"]
TicketStatus = Literal["open", "in_progress", "resolved", "closed", "escalated", "waiting_for_customer"]

class TicketCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255, description="Ticket title is required.")
    customer_question: str = Field(..., min_length=1, max_length=5000, description="Ticket description cannot be empty or exceed 5000 characters.")
    priority: TicketPriority = Field("medium", description="Ticket priority level.")
    category: str = Field("general", description="Ticket category (e.g. billing, shipping, warranty).")
    conversation_id: Optional[uuid.UUID] = Field(None, description="Optional conversation context for the ticket.")

class TicketUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=255)
    status: Optional[TicketStatus] = None
    priority: Optional[TicketPriority] = None
    assigned_to: Optional[str] = Field(None, max_length=255)
    category: Optional[str] = Field(None, max_length=100)
    resolution_notes: Optional[str] = None
    internal_notes: Optional[str] = None
    expected_resolution_time: Optional[str] = None

class TicketOut(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    conversation_id: Optional[uuid.UUID] = None
    title: str
    customer_question: str
    category: str
    priority: str
    status: str
    assigned_to: Optional[str] = None
    resolution_notes: Optional[str] = None
    internal_notes: Optional[str] = None
    expected_resolution_time: Optional[str] = None
    assigned_at: Optional[datetime] = None
    in_progress_at: Optional[datetime] = None
    waiting_for_customer_at: Optional[datetime] = None
    escalated_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    closed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class TicketMessageCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=5000)
    attachments: Optional[list] = None


class TicketMessageOut(BaseModel):
    id: uuid.UUID
    ticket_id: uuid.UUID
    sender_role: str
    sender_name: str
    content: str
    attachments: Optional[list] = None
    created_at: datetime

    class Config:
        from_attributes = True


class NotificationOut(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    ticket_id: Optional[uuid.UUID] = None
    title: str
    message: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

