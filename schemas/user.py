
from pydantic import BaseModel, EmailStr


# Schema for user registration
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str


# Schema for user login
class UserLogin(BaseModel):
    email: EmailStr
    password: str


# Schema for user response
class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr

    model_config = {"from_attributes": True}
