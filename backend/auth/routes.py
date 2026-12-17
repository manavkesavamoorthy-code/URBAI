
import re
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, Field

from auth.security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token
)

from auth.users import (
    initialize_users_table,
    create_user,
    get_user_by_email,
    get_user_by_id,
    list_staff,
    set_staff_active
)


router = APIRouter(prefix="/auth", tags=["Authentication"])
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

initialize_users_table()

ALLOWED_DEPARTMENTS = [
    "Water", "Roads", "Electricity",
    "Sanitation", "Health", "Police"
]


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: str
    password: str = Field(min_length=8, max_length=128)


class StaffCreateRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: str
    password: str = Field(min_length=8, max_length=128)
    role: str
    department: str | None = None


class StaffActiveUpdate(BaseModel):
    is_active: bool


def validate_email(email):
    email = email.strip().lower()

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise HTTPException(400, "Invalid email address")

    return email


@router.post("/register")
def register_user(data: RegisterRequest):
    email = validate_email(data.email)

    if get_user_by_email(email):
        raise HTTPException(409, "Email already registered")

    try:
        user_id = create_user(
            full_name=data.full_name,
            email=email,
            password_hash=hash_password(data.password),
            role="citizen"
        )
    except ValueError as error:
        raise HTTPException(400, str(error))

    return {
        "message": "Citizen registered successfully",
        "user_id": user_id,
        "role": "citizen"
    }


@router.post("/login")
def login_user(form_data: OAuth2PasswordRequestForm = Depends()):
    user = get_user_by_email(form_data.username)

    if not user or not verify_password(
        form_data.password,
        user["password_hash"]
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )

    if not user["is_active"]:
        raise HTTPException(403, "Account is inactive")

    access_token = create_access_token(
        data={
            "sub": str(user["id"]),
            "role": user["role"]
        },
        expires_delta=timedelta(hours=8)
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user["role"],
        "full_name": user["full_name"]
    }


def get_current_user(token: str = Depends(oauth2_scheme)):
    payload = decode_access_token(token)

    if not payload:
        raise HTTPException(
            401,
            "Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"}
        )

    user_id = payload.get("sub")

    if not user_id:
        raise HTTPException(401, "Invalid token")

    try:
        user = get_user_by_id(int(user_id))
    except (ValueError, TypeError):
        user = None

    if not user or not user["is_active"]:
        raise HTTPException(401, "User not found or inactive")

    return user


def require_roles(*allowed_roles):
    def role_checker(
        current_user: dict = Depends(get_current_user)
    ):
        if current_user["role"] not in allowed_roles:
            raise HTTPException(
                403,
                "You do not have permission to access this resource"
            )

        return current_user

    return role_checker


@router.get("/me")
def get_my_profile(
    current_user: dict = Depends(get_current_user)
):
    return {
        "id": current_user["id"],
        "full_name": current_user["full_name"],
        "email": current_user["email"],
        "role": current_user["role"],
        "department": current_user["department"]
    }


@router.post("/staff")
def create_staff(
    data: StaffCreateRequest,
    current_user: dict = Depends(require_roles("admin"))
):
    email = validate_email(data.email)
    role = data.role.strip().lower()

    if role not in ["clerk", "department"]:
        raise HTTPException(
            400,
            "Staff role must be clerk or department"
        )

    if role == "department":
        if data.department not in ALLOWED_DEPARTMENTS:
            raise HTTPException(400, "Invalid or missing department")
    elif data.department is not None:
        raise HTTPException(
            400,
            "Clerks should not be assigned to a department"
        )

    if get_user_by_email(email):
        raise HTTPException(409, "Email already registered")

    try:
        user_id = create_user(
            full_name=data.full_name,
            email=email,
            password_hash=hash_password(data.password),
            role=role,
            department=data.department
        )
    except ValueError as error:
        raise HTTPException(400, str(error))

    return {
        "message": "Staff account created successfully",
        "user_id": user_id,
        "full_name": data.full_name,
        "email": email,
        "role": role,
        "department": data.department
    }


@router.get("/staff")
def get_staff(
    current_user: dict = Depends(require_roles("admin"))
):
    staff = list_staff()

    return {
        "total": len(staff),
        "staff": staff
    }


@router.patch("/staff/{user_id}/active")
def update_staff_active(
    user_id: int,
    data: StaffActiveUpdate,
    current_user: dict = Depends(require_roles("admin"))
):
    updated = set_staff_active(user_id, data.is_active)

    if not updated:
        raise HTTPException(
            404,
            "Staff account not found"
        )

    return {
        "message": (
            "Staff account activated"
            if data.is_active
            else "Staff account deactivated"
        ),
        "user_id": user_id,
        "is_active": data.is_active
    }
