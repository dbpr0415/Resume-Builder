from fastapi import HTTPException, Security, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import httpx

from app.config import settings

security = HTTPBearer()
security_optional = HTTPBearer(auto_error=False)


async def get_current_user_id(credentials: HTTPAuthorizationCredentials = Security(security)) -> str:
    """Validate Supabase JWT and return user_id (sub claim)."""
    token = credentials.credentials
    if not token:
        raise HTTPException(status_code=401, detail="Missing token")

    async with httpx.AsyncClient(timeout=8.0) as client:
        response = await client.get(
            f"{settings.SUPABASE_URL}/auth/v1/user",
            headers={"Authorization": f"Bearer {token}", "apikey": settings.SUPABASE_SERVICE_KEY},
        )

    if response.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    data = response.json()
    user_id = data.get("id")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")

    return user_id


async def get_current_user_id_optional(
    credentials: HTTPAuthorizationCredentials | None = Security(security_optional),
) -> str | None:
    """Validate Supabase JWT if present; return user_id or None."""
    if not credentials or not credentials.credentials:
        return None
    token = credentials.credentials
    async with httpx.AsyncClient(timeout=8.0) as client:
        response = await client.get(
            f"{settings.SUPABASE_URL}/auth/v1/user",
            headers={"Authorization": f"Bearer {token}", "apikey": settings.SUPABASE_SERVICE_KEY},
        )
    if response.status_code != 200:
        return None
    data = response.json()
    return data.get("id")
