
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database.connection import get_db
from models.user import User
from schemas.medicine import (
    MedicineCreate,
    MedicineUpdate,
    MedicineResponse
)
from services.medicine import (
    create_medicine,
    get_all_medicines,
    get_medicine_by_id,
    update_medicine,
    delete_medicine
)
from security.authentication import get_current_user


router = APIRouter(
    prefix="/medicines",
    tags=["Medicine Management"]
)


# Add medicine
@router.post("/", response_model=MedicineResponse)
def add_medicine(
    medicine_data: MedicineCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    medicine = create_medicine(db, medicine_data, current_user)

    if medicine is None:
        raise HTTPException(
            status_code=400,
            detail="You can add a maximum of 5 medicines."
        )

    return medicine


# Get all medicines with optional search
@router.get("/", response_model=list[MedicineResponse])
def get_medicines(
    search: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return get_all_medicines(db, current_user, search)


# Get medicine by ID
@router.get("/{medicine_id}", response_model=MedicineResponse)
def get_medicine(
    medicine_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    medicine = get_medicine_by_id(db, medicine_id, current_user)

    if medicine is None:
        raise HTTPException(
            status_code=404,
            detail="Medicine not found"
        )

    return medicine


# Update medicine
@router.put("/{medicine_id}", response_model=MedicineResponse)
def edit_medicine(
    medicine_id: int,
    medicine_data: MedicineUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    medicine = update_medicine(
        db, medicine_id, medicine_data, current_user
    )

    if medicine is None:
        raise HTTPException(
            status_code=404,
            detail="Medicine not found"
        )

    return medicine


# Delete medicine
@router.delete("/{medicine_id}")
def remove_medicine(
    medicine_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    medicine = delete_medicine(db, medicine_id, current_user)

    if medicine is None:
        raise HTTPException(
            status_code=404,
            detail="Medicine not found"
        )

    return {"message": "Medicine deleted successfully"}
