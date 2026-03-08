from sqlalchemy.orm import Session
from fastapi import Depends
from typing import Annotated

from ..db.database import get_db
from ..db import models

# Type alias for database session dependency
DBSession = Annotated[Session, Depends(get_db)]
