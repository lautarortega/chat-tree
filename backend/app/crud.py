from sqlalchemy.orm import Session
from typing import List
from . import models

def get_ancestry(db: Session, message_id: str) -> List[models.Message]:
    ancestry = []
    current_id = message_id
    while current_id:
        msg = db.query(models.Message).filter(models.Message.id == current_id).first()
        if not msg:
            break
        ancestry.append(msg)
        current_id = msg.parent_id
    return ancestry[::-1]

def get_threads(db: Session):
    return db.query(models.Thread).order_by(models.Thread.created_at.desc()).all()

def create_thread(db: Session, title: str):
    thread = models.Thread(title=title)
    db.add(thread)
    db.commit()
    db.refresh(thread)
    return thread

def get_thread_messages(db: Session, thread_id: str):
    return db.query(models.Message).filter(models.Message.thread_id == thread_id).order_by(models.Message.created_at.asc()).all()

def create_db_message(db: Session, thread_id: str, role: str, content: str, parent_id: str = None):
    message = models.Message(
        thread_id=thread_id,
        role=role,
        content=content,
        parent_id=parent_id
    )
    db.add(message)
    db.commit()
    db.refresh(message)
    return message
