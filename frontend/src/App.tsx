import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import './App.css';
import { getThreads, createThread, getThreadMessages, createMessage } from './api';

export interface Thread {
  id: string;
  title: string;
  created_at: string;
}

export interface Message {
  id: string;
  thread_id: string;
  parent_id: string | null;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
}

function App() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [allMessages, setAllMessages] = useState<Message[]>([]);
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleNewChat = useCallback(async () => {
    try {
      const newThread = await createThread(`Chat ${threads.length + 1}`);
      setThreads(prev => [newThread as Thread, ...prev]);
      setActiveThreadId(newThread.id);
    } catch (_err) {
      setError("Failed to create new chat.");
    }
  }, [threads.length]);

  // Initial fetch
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const fetchedThreads = await getThreads();
        setThreads(fetchedThreads as Thread[]);
        if (fetchedThreads.length > 0) {
          setActiveThreadId(fetchedThreads[0].id);
        } else {
          await handleNewChat();
        }
      } catch (_err) {
        setError("Could not connect to backend.");
      }
    };
    fetchInitialData().catch(() => setError("Initial fetch failed."));
  }, [handleNewChat]);

  // Fetch messages for active thread
  useEffect(() => {
    if (!activeThreadId) return;
    const fetchMessages = async () => {
      try {
        const msgs = await getThreadMessages(activeThreadId);
        setAllMessages(msgs as Message[]);
        if (msgs.length > 0) {
          // Default to the last message as active
          setActiveMessageId(msgs[msgs.length - 1].id);
        } else {
          setActiveMessageId(null);
        }
        setReplyTargetId(null);
      } catch (_err) {
        setError("Failed to fetch messages.");
      }
    };
    fetchMessages().catch(() => setError("Failed to fetch messages."));
  }, [activeThreadId]);

  // Auto-scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [allMessages, activeMessageId]);

  const currentBranch = useMemo(() => {
    if (!activeMessageId || !allMessages) return [];
    const branch: Message[] = [];
    let currentId: string | null = activeMessageId;
    let safety = 0;
    while (currentId && safety < 100) {
      const msg = allMessages.find(m => m.id === currentId);
      if (!msg) break;
      branch.push(msg);
      currentId = msg.parent_id;
      safety++;
    }
    return branch.reverse();
  }, [allMessages, activeMessageId]);

  const handleSend = useCallback(async () => {
    if (!input.trim() || loading || !activeThreadId) return;
    
    const parentId = replyTargetId || activeMessageId;
    const userContent = input;
    
    // 1. Optimistic Update: Add user message locally
    const tempUserId = `temp-${Date.now()}`;
    const optimisticUserMsg: Message = {
      id: tempUserId,
      thread_id: activeThreadId,
      parent_id: parentId,
      role: "user",
      content: userContent,
      created_at: new Date().toISOString()
    };
    
    setAllMessages(prev => [...prev, optimisticUserMsg]);
    setActiveMessageId(tempUserId);
    setInput('');
    setReplyTargetId(null);
    setLoading(true);
    setError(null);

    try {
      const newMsgs = await createMessage(activeThreadId, userContent, parentId);
      
      // 2. Replace optimistic message with the real one from the server and add assistant response
      setAllMessages(prev => {
        const filtered = prev.filter(m => m.id !== tempUserId);
        return [...filtered, ...newMsgs as Message[]];
      });
      
      // Set the assistant's message as the new active leaf
      setActiveMessageId(newMsgs[newMsgs.length - 1].id);
    } catch (_err) {
      setError("Failed to send message.");
      // Rollback: remove the optimistic message on error
      setAllMessages(prev => prev.filter(m => m.id !== tempUserId));
    } finally {
      setLoading(false);
    }
  }, [input, loading, activeThreadId, replyTargetId, activeMessageId]);

  const getChildren = (msgId: string) => {
    return allMessages.filter(m => m.parent_id === msgId);
  };

  const findDeepestLeaf = (startMsgId: string): string => {
    let currentId = startMsgId;
    while (true) {
      const children = allMessages.filter(m => m.parent_id === currentId);
      if (children.length === 0) break;
      currentId = children[0].id;
    }
    return currentId;
  };

  const handleSwitchBranch = (childId: string) => {
    const deepestId = findDeepestLeaf(childId);
    setActiveMessageId(deepestId);
    setReplyTargetId(null);
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <button className="new-chat-btn" onClick={() => { handleNewChat().catch(() => {}); }}>
          + New Chat
        </button>
        <div className="thread-list">
          {threads.map(t => (
            <div 
              key={t.id} 
              className={`thread-item ${t.id === activeThreadId ? 'active' : ''}`}
              onClick={() => setActiveThreadId(t.id)}
            >
              {t.title}
            </div>
          ))}
        </div>
      </aside>

      <main className="app-container">
        <header className="app-header">
          <h1>{threads.find(t => t.id === activeThreadId)?.title || 'Branching Chatbot'}</h1>
        </header>
        
        {error && <div className="error-banner">{error}</div>}

        <div className="chat-window">
          {currentBranch.length === 0 && !loading && !error && (
            <div className="welcome">
              <h3>New Conversation</h3>
              <p>Type a message below to start.</p>
            </div>
          )}

          {currentBranch.map((msg) => {
            const children = getChildren(msg.id);
            const activeChildInPath = children.find(c => currentBranch.some(m => m.id === c.id));
            const childIndex = activeChildInPath ? children.indexOf(activeChildInPath) : -1;
            const isReplyTarget = replyTargetId === msg.id;

            return (
              <div key={msg.id} className={`message-wrapper ${isReplyTarget ? 'is-reply-target' : ''}`}>
                <div className={`message-item ${msg.role} ${msg.id === activeMessageId ? 'is-active-leaf' : ''}`}>
                  <div className="message-bubble">
                    <div className="message-role">{msg.role === 'user' ? 'You' : 'Assistant'}</div>
                    <div className="message-text">{msg.content}</div>
                  </div>
                  
                  <div className="message-footer">
                    <button 
                      className={`branch-btn ${isReplyTarget ? 'active' : ''}`} 
                      onClick={() => setReplyTargetId(isReplyTarget ? null : msg.id)}
                    >
                      {isReplyTarget ? '✓ Target Set' : 'Reply from here'}
                    </button>
                    
                    {children.length > 0 && (
                      <div className="branch-nav">
                        <button 
                          disabled={childIndex <= 0}
                          onClick={() => handleSwitchBranch(children[Math.max(0, childIndex - 1)].id)}
                          className="nav-btn"
                        >
                          &larr;
                        </button>
                        <span className="branch-count">
                          {childIndex === -1 ? 'End' : `${childIndex + 1} / ${children.length}`}
                        </span>
                        <button 
                          disabled={childIndex >= children.length - 1}
                          onClick={() => handleSwitchBranch(children[childIndex + 1].id)}
                          className="nav-btn"
                        >
                          &rarr;
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={chatEndRef} />
          {loading && <div className="loading">Assistant is thinking...</div>}
        </div>

        <footer className={`input-area ${replyTargetId ? 'has-target' : ''}`}>
          {replyTargetId && (
            <div className="reply-indicator">
              Replying from a previous point... <button onClick={() => setReplyTargetId(null)}>Cancel</button>
            </div>
          )}
          <div className="input-row">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              disabled={loading}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend().catch(() => {});
                }
              }}
            />
            <button onClick={() => { handleSend().catch(() => {}); }} disabled={loading || !input.trim()}>
              Send
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;
