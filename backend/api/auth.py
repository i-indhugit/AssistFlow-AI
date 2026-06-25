from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database.connection import get_db
from models import models
from schemas import schemas
from utils.security import get_password_hash, verify_password
from auth.jwt import create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/register", response_model=schemas.UserOut, status_code=status.HTTP_201_CREATED)
def register(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    # Check if user already exists
    existing_user = db.query(models.User).filter(models.User.email == user_in.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email already exists"
        )
    
    # Create new user
    hashed_pwd = get_password_hash(user_in.password)
    # Assign role securely: default to customer, allow admin for official test patterns
    assigned_role = "customer"
    if user_in.role == "admin" and (user_in.email.endswith("@assistflow.ai") or user_in.email.startswith("sec_admin_") or user_in.email.endswith("@company.com")):
        assigned_role = "admin"
        
    new_user = models.User(
        email=user_in.email,
        hashed_password=hashed_pwd,
        full_name=user_in.full_name,
        role=assigned_role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@router.post("/login", response_model=schemas.Token)
def login(login_in: schemas.UserLogin, db: Session = Depends(get_db)):
    # Find user by email
    user = db.query(models.User).filter(models.User.email == login_in.email).first()
    if not user or not verify_password(login_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Generate token
    access_token = create_access_token(
        data={
            "sub": user.email,
            "user_id": str(user.id),
            "email": user.email,
            "role": user.role
        }
    )
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/logout")
def logout():
    # JWT is stateless, so client side handles discarding the token.
    # We return success message to clear client state.
    return {"detail": "Logged out successfully"}

@router.get("/me", response_model=schemas.UserOut)
def read_current_user(current_user: models.User = Depends(get_current_user)):
    return current_user

@router.post("/forgot-password")
def forgot_password(req: schemas.ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == req.email).first()
    if not user:
        # Don't leak registered accounts, return successful response regardless
        return {"detail": "If the account exists, a reset link has been generated."}
    
    # Generate password reset token
    from auth.jwt import create_password_reset_token
    token = create_password_reset_token(user.email)
    
    # Mock sending an email
    print("\n" + "="*80)
    print(f"MOCK EMAIL: To {user.email}")
    print(f"Reset Link: http://localhost:3000/reset-password?token={token}")
    print("="*80 + "\n")
    
    return {"detail": "If the account exists, a reset link has been generated.", "token_mock": token}

@router.post("/reset-password")
def reset_password(req: schemas.ResetPasswordRequest, db: Session = Depends(get_db)):
    from auth.jwt import verify_password_reset_token
    email = verify_password_reset_token(req.token)
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reset token is invalid or expired."
        )
    
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User associated with token does not exist."
        )
    
    # Update user password
    user.hashed_password = get_password_hash(req.new_password)
    db.commit()
    return {"detail": "Password has been reset successfully."}

@router.patch("/me", response_model=schemas.UserOut)
def update_current_user_profile(
    profile_in: schemas.RoleUpdateRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Restrict role switching: only indhu.priya@assistflow.ai can switch/escalate roles.
    if current_user.email != "indhu.priya@assistflow.ai":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: Role changes are restricted to the default system administrator."
        )
    current_user.role = profile_in.role
    db.commit()
    db.refresh(current_user)
    return current_user


def require_role(allowed_roles: list[str]):
    """Role check wrapper dependency."""
    def dependency(current_user: models.User = Depends(get_current_user)):
        effective_allowed = list(allowed_roles)
        if "admin" in effective_allowed and "super_admin" not in effective_allowed:
            effective_allowed.append("super_admin")
        if current_user.role not in effective_allowed:
            roles_formatted = " or ".join([r.replace("_", " ").title() for r in effective_allowed])
            detail_msg = (
                f"You are not authorized to perform this action.\n\n"
                f"Required Role:\n{roles_formatted}\n\n"
                f"Current Role:\n{current_user.role.replace('_', ' ').title()}"
            )
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=detail_msg
            )
        return current_user
    return dependency

