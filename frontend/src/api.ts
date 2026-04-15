const API_BASE = "http://localhost:8000";

export async function getThreads() {
  const res = await fetch(`${API_BASE}/threads`);
  if (!res.ok) throw new Error("Failed to fetch threads");
  return res.json();
}

export async function createThread(title: string = "New Chat") {
  const res = await fetch(`${API_BASE}/threads`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error("Failed to create thread");
  return res.json();
}

export async function getThreadMessages(threadId: string) {
  const res = await fetch(`${API_BASE}/threads/${threadId}/messages`);
  if (!res.ok) throw new Error("Failed to fetch thread messages");
  return res.json();
}

export async function createMessage(threadId: string, content: string, parentId: string | null) {
  const res = await fetch(`${API_BASE}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ thread_id: threadId, content, parent_id: parentId }),
  });
  if (!res.ok) throw new Error("Failed to create message");
  return res.json();
}
