import os
from pypdf import PdfReader
from docx import Document as DocxDocument

def parse_pdf(file_path: str) -> list[dict]:
    """Parse text from PDF and return list of page texts and page numbers."""
    pages_data = []
    try:
        reader = PdfReader(file_path)
        for idx, page in enumerate(reader.pages):
            text = page.extract_text()
            if text:
                pages_data.append({
                    "text": text,
                    "page": idx + 1
                })
    except Exception as e:
        print(f"Error parsing PDF {file_path}: {e}")
    return pages_data

def parse_docx(file_path: str) -> list[dict]:
    """Parse text from DOCX document."""
    paragraphs_text = []
    try:
        doc = DocxDocument(file_path)
        for para in doc.paragraphs:
            if para.text.strip():
                paragraphs_text.append(para.text)
    except Exception as e:
        print(f"Error parsing DOCX {file_path}: {e}")
    # Return as single logical page since DOCX has no explicit native page numbering
    return [{"text": "\n".join(paragraphs_text), "page": 1}]

def parse_txt(file_path: str) -> list[dict]:
    """Parse plain text from TXT file."""
    try:
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()
            return [{"text": content, "page": 1}]
    except Exception as e:
        print(f"Error parsing TXT {file_path}: {e}")
    return []

def extract_chunks(pages_data: list[dict], chunk_size: int = 800, chunk_overlap: int = 150) -> list[dict]:
    """Split extracted text into overlapping chunks."""
    chunks = []
    chunk_index = 0

    for item in pages_data:
        text = item["text"]
        page_num = item["page"]
        
        # Simple character-based sliding window splitter
        start = 0
        while start < len(text):
            end = start + chunk_size
            chunk_text = text[start:end]
            
            chunks.append({
                "chunk_index": chunk_index,
                "chunk_text": chunk_text,
                "page_number": page_num
            })
            chunk_index += 1
            start += chunk_size - chunk_overlap
            
            # Prevent infinite loop if chunk_overlap is larger than chunk_size
            if chunk_size - chunk_overlap <= 0:
                break

    return chunks

def parse_and_chunk(file_path: str, filename: str) -> list[dict]:
    """Entrypoint that routes file to parser based on extension and chunks the text."""
    _, ext = os.path.splitext(filename.lower())
    
    pages_data = []
    if ext == ".pdf":
        pages_data = parse_pdf(file_path)
    elif ext == ".docx":
        pages_data = parse_docx(file_path)
    elif ext in [".txt", ".log", ".md"]:
        pages_data = parse_txt(file_path)
    else:
        raise ValueError(f"Unsupported file extension: {ext}")
        
    return extract_chunks(pages_data)
