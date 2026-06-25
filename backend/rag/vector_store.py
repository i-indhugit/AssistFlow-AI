import os
import uuid
import shutil
from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document as LC_Document
from rag.embeddings import get_embeddings
from models.models import DocumentChunk

# Directory path for vector database storage
VECTOR_DIR = os.getenv("VECTOR_DIR", "storage/vectors")

def get_user_vector_path(user_id: uuid.UUID) -> str:
    """Get the path to the user's vector index files."""
    return os.path.join(VECTOR_DIR, str(user_id))

def load_user_index(user_id: uuid.UUID) -> FAISS | None:
    """Load the FAISS index for a user if it exists on disk."""
    folder_path = get_user_vector_path(user_id)
    # Check if the folder and index description files exist
    if not os.path.exists(folder_path) or not os.path.exists(os.path.join(folder_path, "index.faiss")):
        return None
    
    embeddings = get_embeddings()
    try:
        return FAISS.load_local(
            folder_path=folder_path,
            embeddings=embeddings,
            allow_dangerous_deserialization=True
        )
    except Exception as e:
        print(f"Error loading FAISS index for user {user_id}: {e}")
        return None

def save_user_index(user_id: uuid.UUID, index: FAISS) -> None:
    """Save the user's FAISS index locally to disk."""
    folder_path = get_user_vector_path(user_id)
    os.makedirs(folder_path, exist_ok=True)
    index.save_local(folder_path)

def add_chunks_to_index(user_id: uuid.UUID, chunks: list[DocumentChunk], filename: str) -> None:
    """Add new document chunks to a user's FAISS vector database."""
    if not chunks:
        return

    embeddings = get_embeddings()
    
    # Prepare text content, metadata, and unique IDs
    texts = [c.chunk_text for c in chunks]
    metadatas = []
    for c in chunks:
        meta = {
            "document_id": str(c.document_id),
            "filename": filename,
            "page_number": c.page_number,
        }
        if c.document:
            meta.update({
                "category": c.document.category or "Product Guides",
                "timestamp": c.document.created_at.isoformat() if c.document.created_at else "",
                "admin_tag": getattr(c.document, "admin_tag", "Official"),
                "usage_count": getattr(c.document, "usage_count", 0)
            })
        else:
            meta.update({
                "category": "Product Guides",
                "timestamp": "",
                "admin_tag": "Official",
                "usage_count": 0
            })
        metadatas.append(meta)
    ids = [str(c.id) for c in chunks]

    db = load_user_index(user_id)
    
    if db is None:
        # Create a new FAISS vector database
        db = FAISS.from_texts(
            texts=texts,
            embedding=embeddings,
            metadatas=metadatas,
            ids=ids
        )
    else:
        # Add to the existing vector database
        db.add_texts(
            texts=texts,
            metadatas=metadatas,
            ids=ids
        )
        
    save_user_index(user_id, db)

def delete_chunks_from_index(user_id: uuid.UUID, chunk_ids: list[uuid.UUID]) -> None:
    """Remove specific chunk embeddings from the user's FAISS database."""
    if not chunk_ids:
        return

    db = load_user_index(user_id)
    if db is None:
        return

    ids_to_delete = [str(cid) for cid in chunk_ids]
    
    try:
        # Delete from FAISS vector store
        db.delete(ids=ids_to_delete)
        
        # Check if the FAISS index is now completely empty
        # FAISS has an internal index object. If there are no elements left, clean up the files.
        # Length of docstore can show elements.
        if len(db.docstore._dict) == 0:
            folder_path = get_user_vector_path(user_id)
            if os.path.exists(folder_path):
                shutil.rmtree(folder_path)
                print(f"Cleaned up empty vector folder for user {user_id}")
        else:
            save_user_index(user_id, db)
    except Exception as e:
        print(f"Error deleting chunks from index for user {user_id}: {e}")

def search_similarity(user_id: uuid.UUID, query: str, k: int = 4) -> list[dict]:
    """Search the user's FAISS database for semantically similar chunks."""
    db = load_user_index(user_id)
    if db is None:
        return []

    try:
        # Search with L2 distance score
        results = db.similarity_search_with_score(query, k=k)
        
        search_results = []
        for doc, score in results:
            search_results.append({
                "chunk_text": doc.page_content,
                "document_id": doc.metadata.get("document_id"),
                "filename": doc.metadata.get("filename"),
                "page_number": doc.metadata.get("page_number"),
                "category": doc.metadata.get("category", "Product Guides"),
                "timestamp": doc.metadata.get("timestamp", ""),
                "admin_tag": doc.metadata.get("admin_tag", "Official"),
                "usage_count": doc.metadata.get("usage_count", 0),
                "score": float(score)  # Lower is closer
            })
        return search_results
    except Exception as e:
        print(f"Error during similarity search for user {user_id}: {e}")
        return []
