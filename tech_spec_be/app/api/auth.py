import jwt
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional, Dict, Any
import os

from dotenv import load_dotenv

load_dotenv()

# JWT Configuration
JWT_SECRET = os.getenv('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'

# Bearer token scheme
security = HTTPBearer()


def decode_token(token: str) -> Dict[str, Any]:
    """Decode and validate JWT token."""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired"
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )


async def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> Dict[str, Any]:
    """
    Dependency to get current user from JWT token.

    Extracts and validates JWT token from Authorization header.
    Returns user information including uid, cn, mail, groups, etc.
    """
    token = credentials.credentials
    payload = decode_token(token)

    # Validate required fields
    if not all(key in payload for key in ['sub', 'uid', 'cn']):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token: missing required fields"
        )

    return {
        'username': payload['sub'],
        'uid': payload['uid'],
        'dn': payload.get('dn', ''),
        'cn': payload['cn'],
        'mail': payload.get('mail', ''),
        'groups': payload.get('groups', [])
    }


async def get_optional_user(
    request: Request
) -> Optional[Dict[str, Any]]:
    """
    Optional dependency to get current user from JWT token.
    Returns None if no valid token is provided.
    """
    auth_header = request.headers.get('Authorization')
    if not auth_header:
        return None

    try:
        if auth_header.startswith('Bearer '):
            token = auth_header[7:]
            payload = decode_token(token)
            return {
                'username': payload['sub'],
                'uid': payload['uid'],
                'cn': payload['cn'],
                'mail': payload.get('mail', ''),
                'groups': payload.get('groups', [])
            }
    except Exception:
        return None

    return None


def create_jwt_token(username: str, user_data: Dict[str, Any]) -> str:
    """Create a signed JWT token for the authenticated user."""
    from datetime import datetime, timedelta
    JWT_EXPIRATION_HOURS = int(os.getenv('JWT_EXPIRATION_HOURS', '24'))

    payload = {
        'sub': username,
        'uid': user_data['uid'],
        'dn': user_data['dn'],
        'cn': user_data['cn'],
        'mail': user_data['mail'],
        'groups': user_data['groups'],
        'iat': datetime.utcnow(),
        'exp': datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)
