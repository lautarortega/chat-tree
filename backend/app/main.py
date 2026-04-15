from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from . import models, database
from .routers import threads, messages

# Initialize database
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Branching Chatbot API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(threads.router)
app.include_router(messages.router)

@app.get("/")
def read_root():
    return {"message": "Branching Chatbot API is running"}
