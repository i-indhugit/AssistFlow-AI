import bcrypt
import os
import re

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plain password against its hashed representation using native bcrypt."""
    try:
        return bcrypt.checkpw(
            plain_password.encode("utf-8"),
            hashed_password.encode("utf-8")
        )
    except Exception:
        return False

def get_password_hash(password: str) -> str:
    """Generate native bcrypt hash for a plain password."""
    # Generate salt and hash the password
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")

def sanitize_filename(filename: str) -> str:
    """Sanitize filename to prevent directory traversal and arbitrary writing."""
    # Keep only base name and remove directory characters
    base = os.path.basename(filename)
    # Replace anything other than alphanumeric, dot, dash, underscore with underbars
    base = re.sub(r"[^a-zA-Z0-9._-]", "_", base)
    if not base or base in [".", ".."]:
        return "secure_uploaded_file"
    return base
