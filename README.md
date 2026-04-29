# ChatTree

ChatTree is a modern, branching chatbot interface that allows you to explore multiple conversation paths simultaneously. Unlike traditional linear chats, ChatTree organizes messages in a tree structure, enabling you to "branch off" from any previous message and see where different lines of inquiry lead.

## 🚀 Features

-   **Branching Conversations**: Reply to any message in a thread to create a new branch.
-   **Multi-Provider LLM Support**:
    -   **Ollama**: Run models locally (Mistral, Llama 3, etc.).
    -   **Groq**: Ultra-fast cloud inference.
-   **Dynamic Threading**: Organize your thoughts into separate threads.
-   **Clean UI**: A responsive React-based frontend designed for navigating complex conversation trees.
-   **Docker Ready**: Easy deployment using Docker Compose.

## 🛠 Tech Stack

### Backend
-   **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python 3.10+)
-   **Database**: [SQLAlchemy](https://www.sqlalchemy.org/) with SQLite (default)
-   **LLM Integration**: [httpx](https://www.python-httpx.org/) for asynchronous requests to Ollama/Groq.

### Frontend
-   **Framework**: [React 19](https://react.dev/)
-   **Build Tool**: [Vite](https://vitejs.dev/)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **Styling**: Vanilla CSS

## 📂 Project Structure

```text
.
├── backend/            # FastAPI application
│   ├── app/            # Core logic (models, routers, LLM providers)
│   └── main.py         # Entry point
├── frontend/           # React + Vite application
│   ├── src/            # Components and API logic
│   └── main.tsx        # Entry point
└── docker-compose.yml  # Container orchestration
```

## 🚦 Getting Started

### Prerequisites
-   [Docker](https://www.docker.com/) and [Docker Compose](https://docs.docker.com/compose/)
-   (Optional) [Ollama](https://ollama.com/) installed locally for local LLM usage.

### Quick Start with Docker

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/yourusername/chat-tree.git
    cd chat-tree
    ```

2.  **Configure Environment Variables**:
    Create a `.env` file in the `backend/` directory (see [Configuration](#configuration)).

3.  **Run with Docker Compose**:
    ```bash
    docker-compose up --build
    ```

4.  **Access the application**:
    -   Frontend: [http://localhost:5173](http://localhost:5173)
    -   Backend API: [http://localhost:8000](http://localhost:8000)
    -   API Documentation: [http://localhost:8000/docs](http://localhost:8000/docs)

### Manual Setup (Development)

#### Backend
1.  Navigate to `backend/`.
2.  Create a virtual environment: `python -m venv venv`.
3.  Activate it: `source venv/bin/activate` (or `venv\Scripts\activate` on Windows).
4.  Install dependencies: `pip install -r requirements.txt`.
5.  Run the server: `uvicorn app.main:app --reload`.

#### Frontend
1.  Navigate to `frontend/`.
2.  Install dependencies: `npm install`.
3.  Start the development server: `npm run dev`.

## ⚙️ Configuration

The backend is configured via environment variables. You can set these in `backend/.env`.

| Variable | Description | Default |
| :--- | :--- | :--- |
| `LLM_PROVIDER` | `ollama` or `groq` | `ollama` |
| `OLLAMA_URL` | URL for the Ollama API | `http://localhost:11434/api/chat` |
| `OLLAMA_MODEL` | Local model to use | `mistral:latest` |
| `GROQ_API_KEY` | Your Groq API Key | (empty) |
| `GROQ_MODEL` | Groq model to use | `mixtral-8x7b-32768` |

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

[MIT](LICENSE)
