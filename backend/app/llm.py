from abc import ABC, abstractmethod
import httpx
from typing import List, Dict
import os
from dotenv import load_dotenv

load_dotenv()

class LLMProvider(ABC):
    @abstractmethod
    async def call(self, messages: List[Dict[str, str]]) -> str:
        pass

class OllamaProvider(LLMProvider):
    def __init__(self, model: str, url: str):
        self.model = model
        self.url = url

    async def call(self, messages: List[Dict[str, str]]) -> str:
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    self.url,
                    json={
                        "model": self.model,
                        "messages": messages,
                        "stream": False
                    },
                    timeout=60.0
                )
                response.raise_for_status()
                data = response.json()
                return data["message"]["content"]
            except Exception as e:
                return f"Ollama Error: {str(e)}"

class GroqProvider(LLMProvider):
    def __init__(self, api_key: str, model: str):
        self.api_key = api_key
        self.model = model
        self.url = "https://api.groq.com/openai/v1/chat/completions"

    async def call(self, messages: List[Dict[str, str]]) -> str:
        async with httpx.AsyncClient() as client:
            try:
                headers = {
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                }
                response = await client.post(
                    self.url,
                    headers=headers,
                    json={
                        "model": self.model,
                        "messages": messages
                    },
                    timeout=30.0
                )
                response.raise_for_status()
                data = response.json()
                return data["choices"][0]["message"]["content"]
            except Exception as e:
                return f"Groq Error: {str(e)}"

def get_llm_provider() -> LLMProvider:
    provider_type = os.getenv("LLM_PROVIDER", "ollama").lower()
    
    if provider_type == "groq":
        api_key = os.getenv("GROQ_API_KEY")
        model = os.getenv("GROQ_MODEL", "mixtral-8x7b-32768")
        if not api_key:
            print("Warning: GROQ_API_KEY not found, falling back to Ollama")
            return OllamaProvider(
                model=os.getenv("OLLAMA_MODEL", "mistral:latest"),
                url=os.getenv("OLLAMA_URL", "http://localhost:11434/api/chat")
            )
        return GroqProvider(api_key=api_key, model=model)
    
    # Default: Ollama
    return OllamaProvider(
        model=os.getenv("OLLAMA_MODEL", "mistral:latest"),
        url=os.getenv("OLLAMA_URL", "http://localhost:11434/api/chat")
    )

async def call_llm(messages: List[Dict[str, str]]) -> str:
    provider = get_llm_provider()
    return await provider.call(messages)
