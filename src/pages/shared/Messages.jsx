import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  MessageCircle, Send, Loader, User, Clock, CheckCheck, Search,
  Phone, Video, MoreVertical, Paperclip, Smile, Bold, Italic, Link,
  List, FileText, Download, Shield
} from 'lucide-react';
import { useChat } from '../../contexts/ChatContext';
import { useAuthStore } from '../../store/authStore';
import { getApiUrl } from '../../config/api';
import {
  Page, PageHeader, Card, EmptyState, Button, IconButton, Input, Textarea,
  Text, Muted, Flex, Stack, Tabs, TabList, Tab, Heading, Avatar
} from '../../components/ui';
import { useURLTab } from '../../hooks/useURLState';

// ── Helpers ───────────────────────────────────────────────────────────────

const FRENCH_DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const FRENCH_MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'
];

function formatTimeAgo(date) {
  const now = new Date();
  const d = new Date(date);
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return 'À l\'instant';
  if (diffMin < 60) return `Il y a ${diffMin}min`;
  if (diffHours < 24) return `Il y a ${diffHours}h`;

  // Check if yesterday
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Hier';

  if (diffDays < 7) return FRENCH_DAYS[d.getDay()];

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}

function formatDateSeparator(date) {
  const d = new Date(date);
  return `${d.getDate()} ${FRENCH_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function isSameDay(d1, d2) {
  const a = new Date(d1);
  const b = new Date(d2);
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

/** Check if two messages should be grouped (same sender, within 5 minutes) */
function shouldGroup(prev, curr) {
  if (!prev) return false;
  if (prev.sender.id !== curr.sender.id) return false;
  const diff = new Date(curr.createdAt) - new Date(prev.createdAt);
  return diff < 5 * 60 * 1000; // 5 minutes
}

function getParticipantInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return parts[0][0]?.toUpperCase() || '?';
}

// ── Component ─────────────────────────────────────────────────────────────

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
  const textareaRef = useRef(null);
  const [tab, setTab] = useURLTab('inbox');

  const userTeams = getUserTeams();

  // Fetch threads with team filtering
  const fetchThreads = useCallback(async () => {
    if (!token) return;

    try {
      let url = `${getApiUrl()}/chat/threads`;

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
        `${getApiUrl()}/chat/threads/${threadId}/messages`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setMessages(data);

        // Mark as read
        await fetch(
          `${getApiUrl()}/chat/threads/${threadId}/read`,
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
          `${getApiUrl()}/chat/threads/${selectedThread._id}/read`,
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
        `${getApiUrl()}/chat/threads/${selectedThread._id}/messages`,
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
        // Reset textarea height
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
        }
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

  // Auto-grow textarea
  const handleTextareaChange = (e) => {
    setInputValue(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 150) + 'px';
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

  // Get the selected thread participant
  const selectedParticipant = selectedThread
    ? selectedThread.participants.find(p => p.id !== userId)
    : null;

  return (
    <Page>
      <PageHeader
        title="Messages"
        subtitle={`${userTeams.length} équipe${userTeams.length > 1 ? 's' : ''} · ${displayThreads.length} conversation${displayThreads.length !== 1 ? 's' : ''}`}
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
      <div className="flex gap-0 h-[calc(100vh-20rem)]">
        {/* Thread List */}
        <div className="w-80 bg-white rounded-l-xl border border-[var(--border-default)] flex flex-col overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <Heading level={3} className="text-sm font-medium text-[var(--text-secondary)] mb-3">
              Conversations
            </Heading>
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
                const isOnline = participant?.online;
                const nameParts = (participant?.name || '').trim().split(/\s+/);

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
                    <div className="flex items-start gap-3">
                      {/* Avatar with online indicator */}
                      <div className="relative flex-shrink-0">
                        <Avatar
                          firstName={nameParts[0] || '?'}
                          lastName={nameParts[1] || ''}
                          src={participant?.avatar}
                          size="sm"
                        />
                        {isOnline && (
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className={`font-medium text-sm text-[var(--text-primary)] truncate ${unread > 0 ? 'font-semibold' : ''}`}>
                            {participant?.name || 'Utilisateur'}
                          </span>
                          <span className="text-xs text-[var(--text-tertiary)] flex-shrink-0 ml-2">
                            {formatTimeAgo(thread.lastMessageAt)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className={`text-xs truncate ${unread > 0 ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)]'}`}>
                            {thread.lastMessagePreview || 'Aucun message'}
                          </p>
                          {unread > 0 && (
                            <span className="ml-2 flex-shrink-0 w-5 h-5 rounded-full text-xs font-medium bg-[var(--accent-primary)] text-white flex items-center justify-center">
                              {unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 bg-white rounded-r-xl border border-[var(--border-default)] border-l-0 flex flex-col overflow-hidden">
          {selectedThread ? (
            <>
              {/* Header */}
              <div className="px-5 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative flex-shrink-0">
                      <Avatar
                        firstName={(selectedParticipant?.name || '?').split(/\s+/)[0]}
                        lastName={(selectedParticipant?.name || '').split(/\s+/)[1] || ''}
                        src={selectedParticipant?.avatar}
                        size="md"
                      />
                      {selectedParticipant?.online && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full ring-2 ring-white" />
                      )}
                    </div>
                    <div>
                      <Heading level={3} className="font-medium text-[var(--text-primary)] text-sm">
                        {selectedParticipant?.name || 'Utilisateur'}
                      </Heading>
                      <p className="text-xs text-[var(--text-tertiary)]">
                        {selectedParticipant?.online ? 'En ligne' : 'Hors ligne'}
                        {selectedParticipant?.studentId && ` · ${selectedParticipant.studentId}`}
                        {selectedParticipant?.role && ` · ${selectedParticipant.role}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <IconButton icon={Phone} size="sm" variant="ghost" />
                    <IconButton icon={Video} size="sm" variant="ghost" />
                    <IconButton icon={MoreVertical} size="sm" variant="ghost" />
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-1">
                {loading ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader className="animate-spin text-[var(--text-tertiary)]" size={24} />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-center">
                    <Stack gap={3} className="items-center">
                      <div className="w-16 h-16 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center">
                        <MessageCircle size={28} className="text-[var(--text-tertiary)]" />
                      </div>
                      <p className="text-sm text-[var(--text-tertiary)]">
                        Aucun message.
                      </p>
                      <p className="text-xs text-[var(--text-tertiary)]">
                        Commencez la conversation !
                      </p>
                    </Stack>
                  </div>
                ) : (
                  <>
                    {messages.map((message, index) => {
                      const isMe = message.sender.id === userId;
                      const prevMessage = index > 0 ? messages[index - 1] : null;
                      const grouped = shouldGroup(prevMessage, message);
                      const showDateSeparator = !prevMessage || !isSameDay(prevMessage.createdAt, message.createdAt);

                      return (
                        <React.Fragment key={message._id}>
                          {/* Date separator */}
                          {showDateSeparator && (
                            <div className="flex items-center gap-4 my-6">
                              <div className="flex-1 h-px bg-[var(--border-subtle)]" />
                              <span className="text-xs text-[var(--text-tertiary)] font-medium">
                                {formatDateSeparator(message.createdAt)}
                              </span>
                              <div className="flex-1 h-px bg-[var(--border-subtle)]" />
                            </div>
                          )}

                          {/* Message bubble */}
                          <div className={`flex ${isMe ? 'justify-end' : 'justify-start'} ${grouped ? 'mt-0.5' : 'mt-4'}`}>
                            {/* Other user avatar (only show if not grouped) */}
                            {!isMe && !grouped && (
                              <div className="flex-shrink-0 mr-2 mt-1">
                                <Avatar
                                  firstName={(message.sender.name || '?').split(/\s+/)[0]}
                                  lastName={(message.sender.name || '').split(/\s+/)[1] || ''}
                                  size="sm"
                                />
                              </div>
                            )}
                            {!isMe && grouped && (
                              <div className="w-8 mr-2 flex-shrink-0" />
                            )}

                            <div className={`max-w-[70%]`}>
                              {/* Sender name (only if not me and not grouped) */}
                              {!isMe && !grouped && message.sender.name && (
                                <p className="text-xs font-medium text-[var(--text-secondary)] mb-1 ml-1">
                                  {message.sender.name}
                                </p>
                              )}

                              <div
                                className={`
                                  px-4 py-2.5 rounded-2xl
                                  ${isMe
                                    ? 'bg-[var(--accent-primary)] text-white rounded-br-md'
                                    : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-bl-md'
                                  }
                                `}
                              >
                                <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>

                                {/* File attachments */}
                                {message.attachments && message.attachments.length > 0 && (
                                  <div className="mt-2 space-y-2">
                                    {message.attachments.map((attachment, i) => (
                                      <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                                        <FileText size={20} className="text-[var(--accent-primary)] flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                          <p className="text-sm font-medium truncate text-[var(--text-primary)]">{attachment.name}</p>
                                          <p className="text-xs text-[var(--text-tertiary)]">{attachment.size}</p>
                                        </div>
                                        <IconButton icon={Download} size="sm" variant="ghost" />
                                      </div>
                                    ))}
                                  </div>
                                )}

                                <div className={`flex items-center gap-1 mt-1.5 ${isMe ? 'text-white/60 justify-end' : 'text-[var(--text-tertiary)]'}`}>
                                  <span className="text-xs">
                                    {new Date(message.createdAt).toLocaleTimeString('fr-FR', {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </span>
                                  {isMe && <CheckCheck size={16} />}
                                </div>
                              </div>
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Compose Area */}
              <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                {/* Formatting toolbar */}
                <div className="flex items-center gap-0.5 px-4 pt-3 pb-1">
                  <IconButton icon={Bold} size="sm" variant="ghost" />
                  <IconButton icon={Italic} size="sm" variant="ghost" />
                  <IconButton icon={Link} size="sm" variant="ghost" />
                  <IconButton icon={List} size="sm" variant="ghost" />
                </div>

                {/* Input row */}
                <div className="flex items-end gap-2 px-4 pb-2">
                  <IconButton icon={Paperclip} size="sm" variant="ghost" className="mb-0.5" />
                  <textarea
                    ref={textareaRef}
                    value={inputValue}
                    onChange={handleTextareaChange}
                    onKeyDown={handleKeyPress}
                    placeholder="Votre réponse..."
                    disabled={sending}
                    rows={1}
                    className="flex-1 resize-none bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none py-2 leading-relaxed"
                    style={{ maxHeight: '150px' }}
                  />
                  <IconButton icon={Smile} size="sm" variant="ghost" className="mb-0.5" />
                  <Button
                    onClick={handleSend}
                    disabled={!inputValue.trim() || sending}
                    variant="primary"
                    icon={sending ? Loader : Send}
                    size="sm"
                    className="mb-0.5"
                  >
                    Envoyer
                  </Button>
                </div>

                {/* Security note */}
                <div className="flex items-center justify-center gap-1.5 px-4 pb-3">
                  <Shield size={10} className="text-[var(--text-tertiary)]" />
                  <span className="text-xs text-[var(--text-tertiary)]">
                    Chiffré de bout en bout · Canal officiel campus
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <Stack gap={3} className="items-center">
                <div className="w-20 h-20 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center">
                  <MessageCircle size={36} className="text-[var(--text-tertiary)]" />
                </div>
                <Text className="text-[var(--text-secondary)] font-medium">
                  Sélectionnez une conversation
                </Text>
                <p className="text-xs text-[var(--text-tertiary)]">
                  Choisissez un fil de discussion pour commencer
                </p>
              </Stack>
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}
