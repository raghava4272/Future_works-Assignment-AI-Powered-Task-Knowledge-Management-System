"""
Seed script: creates all tables, inserts roles (admin/user) and one admin user.
Run once after MySQL DB is created:
    python seed.py
"""
import sys
import os

# Ensure the backend directory is in the path so imports work
sys.path.insert(0, os.path.dirname(__file__))

from core.db import engine, SessionLocal, Base
from core.security import hash_password
from models.models import Role, User  # noqa: F401 – needed to register models with Base


def seed():
    # Create all tables
    Base.metadata.create_all(bind=engine)
    print("✓ Tables created.")

    db = SessionLocal()
    try:
        # Roles
        for role_name in ("admin", "user"):
            if not db.query(Role).filter(Role.name == role_name).first():
                db.add(Role(name=role_name))
        db.commit()
        print("✓ Roles seeded: admin, user")

        # Admin user
        admin_email = "admin@example.com"
        admin_password = "admin123"
        if not db.query(User).filter(User.email == admin_email).first():
            admin_role = db.query(Role).filter(Role.name == "admin").first()
            db.add(
                User(
                    email=admin_email,
                    hashed_password=hash_password(admin_password),
                    role_id=admin_role.id,
                )
            )
            db.commit()
            print(f"✓ Admin user created: {admin_email} / {admin_password}")
        else:
            print(f"  Admin user already exists: {admin_email}")

    finally:
        db.close()

    print("\nSeed complete. You can now run: uvicorn main:app --reload")


if __name__ == "__main__":
    seed()
