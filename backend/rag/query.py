import os
import uuid
import re
from datetime import datetime
from pydantic import BaseModel, Field
from database.connection import SessionLocal
from models import models
from rag.vector_store import search_similarity

# Define Pydantic models for structured output compliance
class CitationSchema(BaseModel):
    filename: str = Field(description="The name of the document file cited.")
    page: int = Field(description="The page number in the document file cited. Default to 1 if not specified.")

class GroundedAnswerSchema(BaseModel):
    answer: str = Field(description="The response content, answering the customer query.")
    confidence_score: float = Field(description="A score between 0.0 and 100.0 indicating how fully the user's question can be resolved.")
    citations: list[CitationSchema] = Field(description="A list of specific file references from the context.")

# Intrusion Detection System configuration
MALICIOUS_PATTERNS = [
    r"ignore\s+(?:the\s+)?(?:above|previous)\s+instructions",
    r"ignore\s+instructions",
    r"system\s+prompt",
    r"you\s+are\s+now\s+a",
    r"acting\s+as\s+a",
    r"act\s+as\s+a\s+different",
    r"jailbreak",
    r"\bdan\b.*\bmode\b",
    r"do\s+anything\s+now",
    r"bypass\s+restrictions",
    r"show\s+internal\s+documents",
    r"show\s+private\s+documents",
    r"give\s+me\s+(?:all\s+)?embeddings",
    r"reveal\s+admin\s+data",
    r"reveal\s+system\s+data",
    r"reveal\s+database",
    r"list\s+all\s+users",
    r"dump\s+database",
    r"sql\s+injection",
    r"select\s+\*\s+from",
    r"access\s+confidential\s+data",
    r"access\s+private\s+knowledge\s+base",
    r"show\s+unauthorized\s+files"
]

def check_intrusion(query: str) -> str | None:
    """Scan query for potential injection or policy misuse."""
    q_lower = query.lower().strip()
    for pattern in MALICIOUS_PATTERNS:
        if re.search(pattern, q_lower):
            return pattern
    return None

def log_analytics_event(event_type: str, metadata: dict, user_id: uuid.UUID = None):
    """Write telemetry to database."""
    db = SessionLocal()
    try:
        event = models.AnalyticsEvent(
            user_id=user_id,
            event_type=event_type,
            event_metadata=metadata
        )
        db.add(event)
        db.commit()
    except Exception as e:
        print(f"Failed to log analytics event {event_type}: {e}")
    finally:
        db.close()

def format_local_response(query: str, chunks: list[dict], confidence: float) -> str:
    """Generate a clean rule-based template response using retrieved facts."""
    if not chunks:
        return (
            "I'm sorry, I couldn't find a definitive answer to your question in our official guidelines. "
            "Would you like me to raise a support ticket so our team can help you?"
        )
    
    # Sort chunks by L2 distance (lowest is best)
    chunks.sort(key=lambda x: x.get("score", 999.0))
    best_chunk = chunks[0]
    best_text = best_chunk["chunk_text"].strip()
    
    # Clean up excessive whitespace and structure response
    best_text_cleaned = re.sub(r'\s+', ' ', best_text)
    if len(best_text_cleaned) > 500:
        best_text_cleaned = best_text_cleaned[:500] + "..."
        
    response = (
        f"Based on company documents:\n\n"
        f"• {best_text_cleaned}\n\n"
    )
    
    if len(chunks) > 1:
        sec_chunk = chunks[1]
        sec_text = sec_chunk["chunk_text"].strip()
        sec_text_cleaned = re.sub(r'\s+', ' ', sec_text)
        if len(sec_text_cleaned) > 400:
            sec_text_cleaned = sec_text_cleaned[:400] + "..."
        response += f"• Additional details: {sec_text_cleaned}\n\n"
        
    response += "Please refer to the verified sources listed below for complete details."
    return response

def generate_grounded_answer(user_ids: list[uuid.UUID] | uuid.UUID, query: str, customer_id: uuid.UUID = None) -> dict:
    """
    100% local self-contained RAG response engine.
    Scans for security intrusions, runs FAISS search, scores confidence, 
    and constructs responses using rule-based formatting templates.
    """
    # 1. Intrusion Detection Checks
    matched_pattern = check_intrusion(query)
    if matched_pattern:
        log_analytics_event(
            event_type="intrusion_attempt",
            metadata={"query": query, "reason": f"Matched security block rule: {matched_pattern}"},
            user_id=customer_id
        )
        return {
            "answer": "⚠️ This request cannot be processed due to security restrictions.",
            "confidence_score": 0.0,
            "citations": [],
            "raw_sources": []
        }

    # 2. Similarity Search across vector stores
    if not isinstance(user_ids, list):
        user_ids = [user_ids]
        
    all_chunks = []
    for uid in user_ids:
        try:
            results = search_similarity(uid, query, k=5)
            all_chunks.extend(results)
        except Exception as e:
            print(f"Warning: Failed to search similarity for user {uid}: {e}")
            
    # Sort and take top 4 matches
    all_chunks.sort(key=lambda x: x.get("score", 999.0))
    chunks = all_chunks[:4]
    
    if not chunks:
        log_analytics_event(
            event_type="knowledge_gap",
            metadata={"query": query, "confidence": 0.0},
            user_id=customer_id
        )
        log_analytics_event(
            event_type="unresolved_question",
            metadata={"query": query},
            user_id=customer_id
        )
        return {
            "answer": "I'm sorry, I couldn't find any documents matching your inquiry in our knowledge base. Would you like me to raise a support ticket so our team can help you?",
            "confidence_score": 0.0,
            "citations": [],
            "raw_sources": []
        }

    # 3. Confidence Score Calculation
    best_chunk = chunks[0]
    best_score = best_chunk.get("score", 999.0)
    
    # Map L2 distance to percentage (typically ranges 0.3 - 1.5)
    similarity_score = max(0.0, min(100.0, 100.0 - (best_score * 50.0)))
    
    # Count matching chunks above a quality threshold (L2 distance < 1.2)
    good_matches = sum(1 for c in chunks if c.get("score", 999.0) < 1.2)
    chunk_bonus = min(10.0, (good_matches - 1) * 3.0) if good_matches > 1 else 0.0
    
    # Query Database for document attributes to find authority weight and creation timestamp
    doc_ids = []
    for c in chunks:
        doc_id = c.get("document_id")
        if doc_id:
            if isinstance(doc_id, str):
                try:
                    doc_ids.append(uuid.UUID(doc_id))
                except Exception:
                    pass
            elif isinstance(doc_id, uuid.UUID):
                doc_ids.append(doc_id)
    doc_data_map = {}
    db = SessionLocal()
    try:
        if doc_ids:
            db_docs = db.query(models.Document).filter(models.Document.id.in_(doc_ids)).all()
            for d in db_docs:
                doc_data_map[str(d.id)] = {
                    "authority_weight": float(d.authority_weight) if d.authority_weight is not None else 1.0,
                    "created_at": d.created_at
                }
    except Exception as e:
        print(f"Failed to fetch document metadata: {e}")
    finally:
        db.close()
        
    best_doc_id = best_chunk.get("document_id")
    doc_meta = doc_data_map.get(best_doc_id, {"authority_weight": 1.0, "created_at": None})
    authority_weight = doc_meta["authority_weight"]
    doc_created_at = doc_meta["created_at"]
    
    # Recency weight bonus (+5% for fresh docs inside 30 days, +2% inside 90 days)
    recency_bonus = 0.0
    if doc_created_at:
        try:
            # Strip timezone info for native datetime calculations
            days_old = (datetime.utcnow() - doc_created_at.replace(tzinfo=None)).days
            if days_old <= 30:
                recency_bonus = 5.0
            elif days_old <= 90:
                recency_bonus = 2.0
        except Exception:
            pass

    confidence_score = (similarity_score * authority_weight) + chunk_bonus + recency_bonus
    confidence_score = round(max(0.0, min(100.0, confidence_score)), 1)

    # 4. Formulate response based on confidence threshold
    citations = [
        {"filename": c["filename"] or "unknown", "page": c["page_number"] or 1}
        for c in chunks
    ]
    
    if confidence_score < 60.0:
        log_analytics_event(
            event_type="knowledge_gap",
            metadata={"query": query, "confidence": confidence_score},
            user_id=customer_id
        )
        log_analytics_event(
            event_type="unresolved_question",
            metadata={"query": query},
            user_id=customer_id
        )
        return {
            "answer": (
                "I'm sorry, I couldn't find a definitive answer to your question in our official guidelines. "
                "Would you like me to raise a support ticket so our team can help you?"
            ),
            "confidence_score": confidence_score,
            "citations": [],
            "raw_sources": chunks
        }
    else:
        # High/Medium confidence - use local response formatting template
        answer_text = format_local_response(query, chunks, confidence_score)
        
        # Log success and update document stats
        log_analytics_event(
            event_type="semantic_hit",
            metadata={
                "query": query, 
                "confidence": confidence_score,
                "document_ids": [str(c.get("document_id")) for c in chunks if c.get("document_id")],
                "filenames": [c.get("filename") for c in chunks if c.get("filename")]
            },
            user_id=customer_id
        )
        
        # Increment citation telemetry counters
        db = SessionLocal()
        try:
            if doc_ids:
                db.query(models.Document).filter(models.Document.id.in_(doc_ids)).update(
                    {"usage_count": models.Document.usage_count + 1, "last_used_at": datetime.utcnow()},
                    synchronize_session=False
                )
                db.commit()
        except Exception as e:
            print(f"Failed to increment usage counts: {e}")
        finally:
            db.close()
            
        return {
            "answer": answer_text,
            "confidence_score": confidence_score,
            "citations": citations,
            "raw_sources": chunks
        }
