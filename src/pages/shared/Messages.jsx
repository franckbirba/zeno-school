import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MessageCircle, Send, Loader, User, Clock, CheckCheck, Search } from 'lucide-react';
import { useChat } from '../../contexts/ChatContext';
import { useAuthStore } from '../../store/authStore';
import { Page, PageHeader, Card, EmptyState, Button, Input, Text, Muted, Flex, Stack, Tabs, TabList, Tab } from '../../components/ui';
import { useURLTab } from '../../hooks/useURLState';

/**
 * Messages - Unified chat interface for all teams
 *
 * Filters threads based on user's team assignments:
 * - Pedagogy: Only manually assigned threads
 * - Career/Campus/Admission: All threads for their team
 * - Directors: All threads
 */
export default function Messages() {
  const { socket } = useChat();
  const { token, user, getUserTeams } = useAuthStore();
  const [threads, setThreads] = useState([]);
  const [selectedThread, setSelectedThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const [tab, setTab] = useURLTab('inbox');

  const userTeams = getUserTeams();

  // Fetch threads with team filtering
  const fetchThreads = useCallback(async () => {
    if (!token) return;

    try {
      let url = `${import.meta.env.VITE_API_URL || 'http://localhost:9000'}/api/chat/threads`;

      // Add status filter based on tab
      if (tab === 'archived') {
        url += '?status=archived';
      } else if (tab === 'inbox') {
        url += '?status=open';
      }

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        // Filter out threads with no messages
        const threadsWithMessages = data.filter(t => t.lastMessagePreview && t.lastMessagePreview.trim() !== '');
        setThreads(threadsWithMessages);
      }
    } catch (error) {
      console.error('[Messages] Failed to fetch threads:', error);
    }
  }, [token, tab]);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  // Initial fetch
  useEffect(() => {
    if (token) {
      fetchThreads();
    }
  }, [token, fetchThreads]);

  // Load messages for selected thread
  const loadMessages = async (threadId) => {
    setLoading(true);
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
      console.error('[Messages] Failed to load messages:', error);
    } finally {
      setLoading(false);
    }
  };

  // Select thread
  const handleSelectThread = (thread) => {
    setSelectedThread(thread);
    loadMessages(thread._id);
  };

  // Listen for new messages in all threads to update thread list
  useEffect(() => {
    if (!socket) return;

    socket.on('message:new', () => {
      // Refresh thread list when any new message arrives
      fetchThreads();
    });

    return () => {
      socket.off('message:new');
    };
  }, [socket, fetchThreads]);

  // Listen for new messages in selected thread
  useEffect(() => {
    if (!socket || !selectedThread) return;

    socket.emit('join:thread', selectedThread._id);

    socket.on('message:new', (message) => {
      if (message.threadId === selectedThread._id) {
        setMessages(prev => {
          if (prev.some(m => m._id === message._id)) {
            return prev;
          }
          return [...prev, message];
        });

        // Auto-mark as read since staff is viewing
        fetch(
          `${import.meta.env.VITE_API_URL || 'http://localhost:9000'}/api/chat/threads/${selectedThread._id}/read`,
          {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
          }
        );
      }
    });

    return () => {
      socket.emit('leave:thread', selectedThread._id);
      socket.off('message:new');
    };
  }, [socket, selectedThread, token]);

  // Send message
  const handleSend = async () => {
    if (!inputValue.trim() || !selectedThread || sending) return;

    setSending(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:9000'}/api/chat/threads/${selectedThread._id}/messages`,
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
        setInputValue('');
      }
    } catch (error) {
      console.error('[Messages] Failed to send message:', error);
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

  const userId = user?._id || user?.id;

  // Filter threads by search query
  const filteredThreads = threads.filter(thread => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();

    // Get participant info
    const participant = thread.participants.find(p => p.id !== userId);
    const participantName = participant?.name?.toLowerCase() || '';
    const participantEmail = participant?.email?.toLowerCase() || '';
    const messagePreview = thread.lastMessagePreview?.toLowerCase() || '';

    return participantName.includes(query) || participantEmail.includes(query) || messagePreview.includes(query);
  });

  // Filter threads for "assigned to me" tab (pedagogy team members)
  const assignedThreads = tab === 'assigned'
    ? filteredThreads.filter(t => t.routingConfig?.assignedMembers?.includes(userId))
    : filteredThreads;

  const displayThreads = tab === 'assigned' ? assignedThreads : filteredThreads;

  return (
    <Page>
      <PageHeader
        title="Messages"
        subtitle={`${userTeams.length} équipe${userTeams.length > 1 ? 's' : ''} • ${displayThreads.length} conversation${displayThreads.length !== 1 ? 's' : ''}`}
        icon={MessageCircle}
      />

      {/* Tabs for filtering */}
      <div className="mb-4">
        <Tabs value={tab} onChange={setTab}>
          <TabList>
            <Tab value="inbox">Boîte de réception</Tab>
            {userTeams.includes('pedagogy') && (
              <Tab value="assigned">Assignés à moi</Tab>
            )}
            <Tab value="archived">Archivés</Tab>
          </TabList>
        </Tabs>
      </div>

      {/* Chat Container */}
      <div className="flex gap-6 h-[calc(100vh-20rem)]">
        {/* Thread List */}
        <div className="w-80 bg-white rounded-xl border border-[var(--border-default)] flex flex-col overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-3">
              Conversations
            </h3>
            {/* Search Input */}
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] pointer-events-none z-10" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher..."
                className="pl-9"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {displayThreads.length === 0 ? (
              <EmptyState
                icon={Search}
                title={searchQuery ? 'Aucun résultat trouvé' : 'Aucun message pour le moment'}
                description={searchQuery ? 'Essayez de modifier votre recherche' : 'Les conversations apparaîtront ici'}
              />
            ) : (
              displayThreads.map((thread) => {
                const participant = thread.participants.find(p => p.id !== userId);
                const unread = thread.unreadCount?.get?.(userId) || 0;

                return (
                  <button
                    key={thread._id}
                    onClick={() => handleSelectThread(thread)}
                    className={`
                      w-full p-4 text-left border-b border-[var(--border-subtle)]
                      hover:bg-[var(--bg-surface)] transition-colors
                      ${selectedThread?._id === thread._id ? 'bg-[var(--bg-surface)]' : ''}
                    `}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <User size={16} className="text-[var(--text-tertiary)]" />
                        <span className="font-medium text-sm text-[var(--text-primary)]">
                          {participant?.name || 'Utilisateur'}
                        </span>
                      </div>
                      {unread > 0 && (
                        <span className="
                          px-2 py-0.5 rounded-full text-[10px] font-medium
                          bg-[var(--accent-primary)] text-white
                        ">
                          {unread}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] truncate">
                      {thread.lastMessagePreview || 'Aucun message'}
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      <Clock size={12} className="text-[var(--text-tertiary)]" />
                      <span className="text-[10px] text-[var(--text-tertiary)]">
                        {new Date(thread.lastMessageAt).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 bg-white rounded-xl border border-[var(--border-default)] flex flex-col overflow-hidden">
          {selectedThread ? (
            <>
              {/* Header */}
              <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--accent-primary)] flex items-center justify-center">
                    <User size={20} className="text-white" />
                  </div>
                  <div>
                    <h3 className="font-medium text-[var(--text-primary)]">
                      {selectedThread.participants.find(p => p.id !== userId)?.name || 'Utilisateur'}
                    </h3>
                    <p className="text-xs text-[var(--text-tertiary)]">
                      {selectedThread.subject}
                    </p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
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
                    const isMe = message.sender.id === userId;

                    return (
                      <div
                        key={message._id}
                        className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`
                            max-w-[70%] px-4 py-3 rounded-lg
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
                          <div className={`flex items-center gap-1 mt-2 ${isMe ? 'text-white/60' : 'text-[var(--text-tertiary)]'}`}>
                            <span className="text-[10px]">
                              {new Date(message.createdAt).toLocaleTimeString('fr-FR', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            {isMe && <CheckCheck size={12} />}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <Flex gap={3}>
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Votre réponse..."
                    disabled={sending}
                    className="flex-1"
                  />
                  <Button
                    onClick={handleSend}
                    disabled={!inputValue.trim() || sending}
                    variant="primary"
                    icon={sending ? Loader : Send}
                  >
                    Envoyer
                  </Button>
                </Flex>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <Stack gap={3} className="items-center">
                <MessageCircle size={64} className="text-[var(--text-tertiary)]" />
                <Text className="text-[var(--text-secondary)]">
                  Sélectionnez une conversation
                </Text>
              </Stack>
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}
