import React, { useState, useEffect, useRef } from 'react';
import { Send, Loader } from 'lucide-react';
import { useChat } from '../../contexts/ChatContext';
import { useAuthStore } from '../../store/authStore';

/**
 * ChatWindow - Main chat interface
 *
 * Clean, terminal-inspired design following Zeno guidelines
 */
export default function ChatWindow({ category, contactType, onClose }) {
  const { socket, threads, getOrCreateThread, fetchThreads } = useChat();
  const { token, user } = useAuthStore();
  const [currentThread, setCurrentThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  // Initialize or find thread - only run once on mount
  useEffect(() => {
    const initThread = async () => {
      setLoading(true);

      const userId = user?._id || user?.id;

      if (!userId || !token) {
        setLoading(false);
        return;
      }

      // Try to find existing thread
      const existingThread = threads.find(t =>
        t.category === category &&
        t.participants.some(p => p.type === contactType && p.id === userId)
      );

      if (existingThread) {
        setCurrentThread(existingThread);
        await loadMessages(existingThread._id);
      } else {
        // Create new thread with admission team
        const newThread = await getOrCreateThread({
          participants: [{
            type: contactType,
            id: userId,
            name: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || user?.email,
            email: user?.email,
          }],
          subject: `Contact depuis ${category}`,
          category,
        });

        if (newThread) {
          setCurrentThread(newThread);
        }
      }

      setLoading(false);
    };

    // Only initialize once when component mounts
    if (!currentThread && user && token) {
      initThread();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  // Load messages for thread
  const loadMessages = async (threadId) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:9000'}/api/chat/threads/${threadId}/messages`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setMessages(data);

        // Mark as read
        await fetch(
          `${import.meta.env.VITE_API_URL || 'http://localhost:9000'}/api/chat/threads/${threadId}/read`,
          {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
          }
        );

        fetchThreads();
      }
    } catch (error) {
      console.error('[Chat] Failed to load messages:', error);
    }
  };

  // Listen for new messages
  useEffect(() => {
    if (!socket || !currentThread) return;

    socket.emit('join:thread', currentThread._id);

    socket.on('message:new', (message) => {
      if (message.threadId === currentThread._id) {
        setMessages(prev => {
          // Avoid duplicates - check if message already exists
          if (prev.some(m => m._id === message._id)) {
            return prev;
          }
          return [...prev, message];
        });
      }
    });

    return () => {
      socket.emit('leave:thread', currentThread._id);
      socket.off('message:new');
    };
  }, [socket, currentThread]);

  // Send message
  const handleSend = async () => {
    if (!inputValue.trim() || !currentThread || sending) return;

    setSending(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:9000'}/api/chat/threads/${currentThread._id}/messages`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ content: inputValue }),
        }
      );

      if (response.ok) {
        // Don't add message locally - Socket.io will broadcast it
        setInputValue('');
      }
    } catch (error) {
      console.error('[Chat] Failed to send message:', error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="
      w-[380px] h-[500px]
      bg-[var(--bg-base)]
      rounded-xl shadow-2xl
      border border-[var(--border-default)]
      flex flex-col
      overflow-hidden
    ">
      {/* Header */}
      <div className="
        px-4 py-3
        bg-[var(--bg-surface)]
        border-b border-[var(--border-subtle)]
      ">
        <h3 className="text-sm font-medium text-[var(--text-primary)]">
          {category === 'admission' ? 'Équipe Admission' : 'Support'}
        </h3>
        <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
          En ligne • Réponse rapide
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader className="animate-spin text-[var(--text-tertiary)]" size={24} />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center">
            <p className="text-sm text-[var(--text-tertiary)]">
              Aucun message.<br />Commencez la conversation!
            </p>
          </div>
        ) : (
          messages.map((message) => {
            const userId = user?._id || user?.id;
            const isMe = message.sender.id === userId;

            return (
              <div
                key={message._id}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`
                    max-w-[75%] px-3 py-2 rounded-lg
                    ${isMe
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    }
                  `}
                >
                  {!isMe && message.sender.name && (
                    <p className="text-xs font-medium mb-1 opacity-75">
                      {message.sender.name}
                    </p>
                  )}
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  <p className={`text-[10px] mt-1 ${isMe ? 'text-white/60' : 'text-[var(--text-tertiary)]'}`}>
                    {new Date(message.createdAt).toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="
        p-3
        bg-[var(--bg-surface)]
        border-t border-[var(--border-subtle)]
      ">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Votre message..."
            disabled={!currentThread || sending}
            className="
              flex-1 px-3 py-2
              bg-[var(--bg-base)]
              border border-[var(--border-default)]
              rounded-lg
              text-sm text-[var(--text-primary)]
              placeholder:text-[var(--text-tertiary)]
              focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || !currentThread || sending}
            className="
              px-3 py-2
              bg-[var(--accent-primary)] hover:bg-[#7C3AED]
              text-white rounded-lg
              transition-colors
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            {sending ? (
              <Loader className="animate-spin" size={18} />
            ) : (
              <Send size={18} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
