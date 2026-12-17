
from pydantic import BaseModel
from datetime import datetime


# Schema for adding a medicine
class MedicineCreate(BaseModel):
    medicine_name: str
    description: str | None = None
    available_stock: int


# Schema for updating a medicine
class MedicineUpdate(BaseModel):
    medicine_name: str
    description: str | None = None
    available_stock: int


# Schema for displaying medicine details
class MedicineResponse(BaseModel):
    id: int
    user_id: int
    medicine_name: str
    description: str | None = None
    available_stock: int
    added_at: datetime

    model_config = {"from_attributes": True}
