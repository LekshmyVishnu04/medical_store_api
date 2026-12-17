
from sqlalchemy.orm import Session

from models.medicine import Medicine
from models.user import User
from schemas.medicine import MedicineCreate, MedicineUpdate


# Add a new medicine
def create_medicine(
    db: Session,
    medicine_data: MedicineCreate,
    current_user: User
):

    # Count medicines added by the logged-in user
    medicine_count = db.query(Medicine).filter(
        Medicine.user_id == current_user.id
    ).count()

    # Check the maximum limit
    if medicine_count >= 5:
        return None

    # Create medicine
    new_medicine = Medicine(
        medicine_name=medicine_data.medicine_name,
        description=medicine_data.description,
        available_stock=medicine_data.available_stock,
        user_id=current_user.id
    )

    db.add(new_medicine)
    db.commit()
    db.refresh(new_medicine)

    return new_medicine


# Get all medicines belonging to the logged-in user
def get_all_medicines(
    db: Session,
    current_user: User,
    search: str = None
):

    query = db.query(Medicine).filter(
        Medicine.user_id == current_user.id
    )

    # Search medicine by name
    if search:
        query = query.filter(
            Medicine.medicine_name.ilike(f"%{search}%")
        )

    return query.order_by(Medicine.id.desc()).all()


# Get medicine by ID
def get_medicine_by_id(
    db: Session,
    medicine_id: int,
    current_user: User
):

    return db.query(Medicine).filter(
        Medicine.id == medicine_id,
        Medicine.user_id == current_user.id
    ).first()


# Update medicine
def update_medicine(
    db: Session,
    medicine_id: int,
    medicine_data: MedicineUpdate,
    current_user: User
):

    medicine = get_medicine_by_id(
        db, medicine_id, current_user
    )

    if medicine is None:
        return None

    medicine.medicine_name = medicine_data.medicine_name
    medicine.description = medicine_data.description
    medicine.available_stock = medicine_data.available_stock

    db.commit()
    db.refresh(medicine)

    return medicine


# Delete medicine
def delete_medicine(
    db: Session,
    medicine_id: int,
    current_user: User
):

    medicine = get_medicine_by_id(
        db, medicine_id, current_user
    )

    if medicine is None:
        return None

    db.delete(medicine)
    db.commit()

    return medicine
