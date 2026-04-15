from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import database, schemas, crud, models, llm

router = APIRouter(prefix="/messages", tags=["messages"])

@router.post("/", response_model=List[schemas.MessageResponse])
async def create_message(msg_in: schemas.MessageCreate, db: Session = Depends(database.get_db)):
    # 1. Verify thread exists
    thread = db.query(models.Thread).filter(models.Thread.id == msg_in.thread_id).first()
    if not thread:
        raise HTTPException(status_code=404, detail="Thread not found")

    # 2. Save User Message
    user_msg = crud.create_db_message(
        db, 
        thread_id=msg_in.thread_id,
        role="user",
        content=msg_in.content,
        parent_id=msg_in.parent_id
    )

    # 3. Reconstruct Context
    history = crud.get_ancestry(db, user_msg.id)
    llm_context = [{"role": m.role, "content": m.content} for m in history]

    # 4. Call Ollama
    assistant_content = await llm.call_llm(llm_context)
    
    # 5. Save Assistant Message
    assistant_msg = crud.create_db_message(
        db,
        thread_id=msg_in.thread_id,
        role="assistant",
        content=assistant_content,
        parent_id=user_msg.id
    )

    return [user_msg.to_dict(), assistant_msg.to_dict()]

@router.delete("/")
def clear_messages(db: Session = Depends(database.get_db)):
    db.query(models.Message).delete()
    db.query(models.Thread).delete()
    db.commit()
    return {"status": "success"}
