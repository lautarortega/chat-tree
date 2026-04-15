from pydantic import BaseModel
from typing import Optional, List

class ThreadCreate(BaseModel):
    title: Optional[str] = "New Chat"

class ThreadResponse(BaseModel):
    id: str
    title: str
    created_at: Optional[str]

class MessageCreate(BaseModel):
    thread_id: str
    content: str
    parent_id: Optional[str] = None

class MessageResponse(BaseModel):
    id: str
    thread_id: str
    parent_id: Optional[str]
    role: str
    content: str
    created_at: Optional[str]
