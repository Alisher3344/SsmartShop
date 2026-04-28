from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserBase(BaseModel):
    email: EmailStr | None = None
    full_name: str | None = None


class UserCreate(BaseModel):
    email: EmailStr
    full_name: str | None = None
    password: str = Field(min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: str
    password: str


class TelegramAuthIn(BaseModel):
    """Telegram Login Widget'dan kelgan ma'lumotlar."""
    id: int
    first_name: str | None = None
    last_name: str | None = None
    username: str | None = None
    photo_url: str | None = None
    auth_date: int
    hash: str


class TelegramOtpStartOut(BaseModel):
    token: str
    bot_link: str
    expires_in: int  # sekundlarda


class TelegramOtpVerifyIn(BaseModel):
    token: str
    code: str


class TelegramOtpStatusOut(BaseModel):
    status: str  # pending | code_sent | verified | expired


class UserOut(BaseModel):
    id: int
    email: str | None = None
    full_name: str | None = None
    role: str
    is_active: bool
    telegram_id: int | None = None
    telegram_username: str | None = None
    photo_url: str | None = None
    phone: str | None = None
    pickup_point_id: int | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PickupAdminCreate(BaseModel):
    email: EmailStr
    full_name: str | None = None
    password: str = Field(min_length=6, max_length=128)


class PickupAdminUpdate(BaseModel):
    email: EmailStr | None = None
    full_name: str | None = None
    password: str | None = Field(default=None, min_length=6, max_length=128)
    is_active: bool | None = None


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class TelegramInfo(BaseModel):
    bot_username: str
    enabled: bool
