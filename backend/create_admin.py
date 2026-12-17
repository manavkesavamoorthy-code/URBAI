from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")

from getpass import getpass
from auth.users import get_connection, create_user
from auth.security import hash_password

conn = get_connection()
admin_exists = conn.execute(
    "SELECT id FROM users WHERE role = 'admin'"
).fetchone()
conn.close()

if admin_exists:
    print("An admin account already exists.")
else:
    name = input("Admin full name: ").strip()
    email = input("Admin email: ").strip().lower()
    password = getpass("Admin password: ")
    confirm = getpass("Confirm password: ")

    if not name or not email:
        print("Name and email are required.")
    elif len(password) < 8:
        print("Password must contain at least 8 characters.")
    elif password != confirm:
        print("Passwords do not match.")
    else:
        try:
            user_id = create_user(
                full_name=name,
                email=email,
                password_hash=hash_password(password),
                role="admin"
            )
            print(f"Admin created successfully. User ID: {user_id}")
        except Exception as error:
            print(f"Could not create admin: {error}")
