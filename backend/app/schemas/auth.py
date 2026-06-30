from pydantic import BaseModel


class Token(BaseModel):
    access_token: str
    token_type:   str = "bearer"


class UserCreate(BaseModel):
    email:     str
    password:  str
    full_name: str | None = None


class UserOut(BaseModel):
    email:     str
    full_name: str | None
    role:      str
