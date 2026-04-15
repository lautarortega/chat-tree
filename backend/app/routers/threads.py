from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import database, schemas, crud

router = APIRouter(prefix="/threads", tags=["threads"])

@router.post("/", response_model=schemas.ThreadResponse)
def create_thread(thread_in: schemas.ThreadCreate, db: Session = Depends(database.get_db)):
    thread = crud.create_thread(db, thread_in.title)
    return thread.to_dict()

@router.get("/", response_model=List[schemas.ThreadResponse])
def list_threads(db: Session = Depends(database.get_db)):
    threads = crud.get_threads(db)
    return [t.to_dict() for t in threads]

@router.get("/{thread_id}/messages", response_model=List[schemas.MessageResponse])
def get_thread_messages(thread_id: str, db: Session = Depends(database.get_db)):
    messages = crud.get_thread_messages(db, thread_id)
    return [m.to_dict() for m in messages]
