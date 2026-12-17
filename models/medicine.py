
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func

from database.connection import Base


class Medicine(Base):

    __tablename__ = "medicines"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    medicine_name = Column(String(150), nullable=False)

    description = Column(String(500), nullable=True)

    available_stock = Column(Integer, nullable=False)

    added_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
