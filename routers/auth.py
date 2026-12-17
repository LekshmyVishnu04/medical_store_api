
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from database.connection import get_db
from schemas.user import UserCreate, UserResponse
from services.user import create_user, authenticate_user
from security.authentication import create_access_token


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# User Signup
@router.post("/signup", response_model=UserResponse)
def signup(user_data: UserCreate, db: Session = Depends(get_db)):

    result = create_user(db, user_data)

    if isinstance(result, str):
        raise HTTPException(
            status_code=400,
            detail=result
        )

    return result


# User Login
@router.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):

    user = authenticate_user(
        db,
        form_data.username,
        form_data.password
    )

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        data={"sub": str(user.id)}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }
