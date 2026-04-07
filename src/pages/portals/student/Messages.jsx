/**
 * Student Portal Messages - Chat interface for students
 * Students can contact pedagogy, career, and campus teams
 *
 * UX-compliant:
 * - No Modal for new thread (navigates to /student/messages/new)
 * - Thread selection synced to URL via ?thread= param
 * - No raw HTML inputs
 * - Graceful fallback to demo data when API is unavailable
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Send, Plus, Search, Clock } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { useURLState } from '../../../hooks/useURLState';
import {
  Page,
  PageHeader,
  Card,
  CardContent,
  Stack,
  Flex,
  Input,
  Button,
  Badge,
  Text,
  Muted,
  EmptyState,
  Textarea,
} from '../../../components/ui';

// Demo threads and messages when API is unavailable
const DEMO_THREADS = [
  {
    _id: 'demo-thread-1',
    subject: 'Question sur le module C',
    category: 'pedagogy',
    status: 'open',
    lastMessageAt: '2026-04-04T14:30:00Z',
    lastMessagePreview: 'Bonjour, je rencontre des difficultes avec les pointeurs en C. Pourriez-vous m\'expliquer le concept de double pointeur ?',
    participants: [{ type: 'student', name: 'Moi' }, { type: 'staff', name: 'M. Kouassi' }],
  },
  {
    _id: 'demo-thread-2',
    subject: 'Recherche de stage - Aide CV',
    category: 'career',
    status: 'open',
    lastMessageAt: '2026-04-03T10:15:00Z',
    lastMessagePreview: 'Merci pour vos retours. J\'ai mis a jour mon CV avec vos suggestions. Pouvez-vous le relire ?',
    participants: [{ type: 'student', name: 'Moi' }, { type: 'staff', name: 'Mme Diallo' }],
  },
  {
    _id: 'demo-thread-3',
    subject: 'Badge d\'acces campus',
    category: 'campus',
    status: 'resolved',
    lastMessageAt: '2026-03-28T16:45:00Z',
    lastMessagePreview: 'Votre nouveau badge est pret. Vous pouvez le recuperer a l\'accueil.',
    participants: [{ type: 'student', name: 'Moi' }, { type: 'staff', name: 'Equipe Campus' }],
  },
];

const DEMO_MESSAGES = {
  'demo-thread-1': [
    { _id: 'msg-1-1', threadId: 'demo-thread-1', content: 'Bonjour, je rencontre des difficultes avec les pointeurs en C. Pourriez-vous m\'expliquer le concept de double pointeur ?', senderId: 'student-1', senderName: 'Moi', senderType: 'student', timestamp: '2026-04-04T10:00:00Z' },
    { _id: 'msg-1-2', threadId: 'demo-thread-1', content: 'Bonjour ! Bien sur. Un double pointeur (int **ptr) est un pointeur qui pointe vers un autre pointeur. C\'est utilise quand vous voulez modifier l\'adresse vers laquelle un pointeur pointe, par exemple pour allouer de la memoire dans une fonction.', senderId: 'staff-1', senderName: 'M. Kouassi', senderType: 'staff', timestamp: '2026-04-04T14:30:00Z' },
  ],
  'demo-thread-2': [
    { _id: 'msg-2-1', threadId: 'demo-thread-2', content: 'Bonjour, je cherche un stage en developpement web pour cet ete. Pourriez-vous m\'aider a ameliorer mon CV ?', senderId: 'student-1', senderName: 'Moi', senderType: 'student', timestamp: '2026-04-02T09:00:00Z' },
    { _id: 'msg-2-2', threadId: 'demo-thread-2', content: 'Bien sur ! Envoyez-moi votre CV actuel et je vous ferai des retours. Pensez a mettre en avant vos projets techniques Epitech.', senderId: 'staff-2', senderName: 'Mme Diallo', senderType: 'staff', timestamp: '2026-04-02T11:00:00Z' },
    { _id: 'msg-2-3', threadId: 'demo-thread-2', content: 'Merci pour vos retours. J\'ai mis a jour mon CV avec vos suggestions. Pouvez-vous le relire ?', senderId: 'student-1', senderName: 'Moi', senderType: 'student', timestamp: '2026-04-03T10:15:00Z' },
  ],
  'demo-thread-3': [
    { _id: 'msg-3-1', threadId: 'demo-thread-3', content: 'Bonjour, j\'ai perdu mon badge d\'acces au campus. Comment faire pour en obtenir un nouveau ?', senderId: 'student-1', senderName: 'Moi', senderType: 'student', timestamp: '2026-03-27T08:30:00Z' },
    { _id: 'msg-3-2', threadId: 'demo-thread-3', content: 'Pas de souci. Nous allons vous en generer un nouveau. Cela prendra 24h.', senderId: 'staff-3', senderName: 'Equipe Campus', senderType: 'staff', timestamp: '2026-03-27T10:00:00Z' },
    { _id: 'msg-3-3', threadId: 'demo-thread-3', content: 'Votre nouveau badge est pret. Vous pouvez le recuperer a l\'accueil.', senderId: 'staff-3', senderName: 'Equipe Campus', senderType: 'staff', timestamp: '2026-03-28T16:45:00Z' },
  ],
};

const getCategoryLabel = (category) => {
  const labels = {
    pedagogy: 'Pedagogie',
    career: 'Carriere',
    campus: 'Campus',
  };
  return labels[category] || category;
};

const getCategoryVariant = (category) => {
  const variants = {
    pedagogy: 'info',
    career: 'purple',
    campus: 'success',
  };
  return variants[category] || 'default';
};

export default function StudentMessages() {
  const navigate = useNavigate();
  const { token, user } = useAuthStore();

  const [threads, setThreads] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [usingDemo, setUsingDemo] = useState(false);

  // URL-synced state
  const [selectedThreadId, setSelectedThreadId] = useURLState('thread', '');
  const [searchQuery, setSearchQuery] = useURLState('q', '');

  const selectedThread = threads.find(t => t._id === selectedThreadId) || null;

  // Fetch threads on mount — fallback to demo on failure
  useEffect(() => {
    fetchThreads();
  }, [token]);

  // Load messages when thread selection changes
  useEffect(() => {
    if (selectedThreadId) {
      fetchMessages(selectedThreadId);
    } else {
      setMessages([]);
    }
  }, [selectedThreadId, usingDemo]);

  const fetchThreads = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:9000'}/api/chat/threads`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data && data.length > 0) {
          setThreads(data);
          setUsingDemo(false);
        } else {
          // API returned empty — use demo
          setThreads(DEMO_THREADS);
          setUsingDemo(true);
        }
      } else {
        throw new Error('API error');
      }
    } catch {
      // API unavailable — use demo data
      setThreads(DEMO_THREADS);
      setUsingDemo(true);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const fetchMessages = async (threadId) => {
    if (usingDemo) {
      setMessages(DEMO_MESSAGES[threadId] || []);
      return;
    }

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
      }
    } catch {
      // Fallback to demo messages if API fails
      setMessages(DEMO_MESSAGES[threadId] || []);
    }
  };

  const handleSelectThread = (thread) => {
    setSelectedThreadId(thread._id);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedThreadId) return;

    if (usingDemo) {
      // In demo mode, just add the message locally
      const demoMsg = {
        _id: `demo-msg-${Date.now()}`,
        threadId: selectedThreadId,
        content: newMessage,
        senderId: user?.id || 'student-1',
        senderName: user?.firstName ? `${user.firstName} ${user.lastName}` : 'Moi',
        senderType: 'student',
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, demoMsg]);
      setNewMessage('');
      return;
    }

    try {
      setSending(true);
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:9000'}/api/chat/threads/${selectedThreadId}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            content: newMessage,
            senderId: user.id,
            senderName: `${user.firstName} ${user.lastName}`,
            senderType: 'student',
          }),
        }
      );

      if (response.ok) {
        const message = await response.json();
        setMessages(prev => [...prev, message]);
        setNewMessage('');
      }
    } catch {
      console.error('[StudentMessages] Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const filteredThreads = threads.filter(thread =>
    thread.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    thread.lastMessagePreview?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <Page>
        <PageHeader
          title="Messages"
          subtitle="Contactez les equipes de l'ecole"
        />
        <EmptyState
          icon={MessageSquare}
          title="Chargement..."
          description="Chargement des conversations"
        />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title="Messages"
        subtitle="Contactez les equipes de l'ecole"
        actions={
          <Button onClick={() => navigate('/student/messages/new')}>
            <Plus size={16} />
            Nouvelle conversation
          </Button>
        }
      />

      <Flex gap={4} className="h-[calc(100vh-200px)]">
        {/* Thread list */}
        <Stack gap={3} className="w-1/3 min-w-0 overflow-hidden">
          <Input
            placeholder="Rechercher une conversation..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={Search}
          />

          <Stack gap={2} className="flex-1 overflow-y-auto">
            {filteredThreads.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title="Aucune conversation"
                description="Commencez une nouvelle conversation avec une equipe"
              />
            ) : (
              filteredThreads.map(thread => (
                <Card
                  key={thread._id}
                  bordered
                  hover
                  className={`cursor-pointer ${selectedThreadId === thread._id ? 'ring-2 ring-[var(--accent-primary)]' : ''}`}
                  onClick={() => handleSelectThread(thread)}
                >
                  <CardContent>
                    <Stack gap={2}>
                      <Flex justify="between" align="start">
                        <Stack gap={1}>
                          <Flex gap={2} align="center">
                            <Badge variant={getCategoryVariant(thread.category)} size="sm">
                              {getCategoryLabel(thread.category)}
                            </Badge>
                            {thread.status === 'resolved' && (
                              <Badge variant="success" size="sm">Resolu</Badge>
                            )}
                          </Flex>
                          <Text className="font-medium text-sm">{thread.subject}</Text>
                        </Stack>
                        <Muted className="text-xs whitespace-nowrap">
                          {new Date(thread.lastMessageAt).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </Muted>
                      </Flex>

                      {thread.lastMessagePreview && (
                        <Muted className="text-xs line-clamp-2">
                          {thread.lastMessagePreview}
                        </Muted>
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              ))
            )}
          </Stack>
        </Stack>

        {/* Messages panel */}
        <Stack gap={3} className="flex-1 min-w-0 overflow-hidden">
          {selectedThread ? (
            <>
              {/* Thread header */}
              <Card bordered>
                <CardContent>
                  <Flex justify="between" align="center">
                    <Stack gap={1}>
                      <Flex gap={2} align="center">
                        <Badge variant={getCategoryVariant(selectedThread.category)}>
                          {getCategoryLabel(selectedThread.category)}
                        </Badge>
                        <Text className="font-medium">{selectedThread.subject}</Text>
                      </Flex>
                      <Muted className="text-xs">
                        {selectedThread.participants?.filter(p => p.type !== 'student').length || 0} membre(s) de l'equipe
                      </Muted>
                    </Stack>
                  </Flex>
                </CardContent>
              </Card>

              {/* Messages */}
              <Card bordered className="flex-1 overflow-y-auto">
                <CardContent>
                  <Stack gap={3}>
                    {messages.length === 0 ? (
                      <EmptyState
                        icon={MessageSquare}
                        title="Aucun message"
                        description="Soyez le premier a envoyer un message"
                      />
                    ) : (
                      messages.map((msg, index) => {
                        const isMe = msg.senderType === 'student';
                        return (
                          <Flex
                            key={msg._id || index}
                            justify={isMe ? 'end' : 'start'}
                          >
                            <Stack gap={1} className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                              <Flex gap={2} align="center">
                                {!isMe && <Muted className="text-xs font-medium">{msg.senderName}</Muted>}
                                <Muted className="text-xs">
                                  <Flex gap={1} align="center">
                                    <Clock size={10} />
                                    {new Date(msg.timestamp).toLocaleTimeString('fr-FR', {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </Flex>
                                </Muted>
                              </Flex>
                              <Text
                                className={`px-3 py-2 rounded-lg text-sm whitespace-pre-wrap ${
                                  isMe
                                    ? 'bg-[var(--accent-primary)] text-white'
                                    : 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                                }`}
                              >
                                {msg.content}
                              </Text>
                            </Stack>
                          </Flex>
                        );
                      })
                    )}
                  </Stack>
                </CardContent>
              </Card>

              {/* Message input */}
              <Card bordered>
                <CardContent>
                  <Flex gap={2}>
                    <Textarea
                      placeholder="Ecrire un message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      rows={2}
                      className="flex-1"
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || sending}
                    >
                      <Send size={16} />
                    </Button>
                  </Flex>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card bordered className="flex-1">
              <CardContent className="h-full flex items-center justify-center">
                <EmptyState
                  icon={MessageSquare}
                  title="Selectionnez une conversation"
                  description="Choisissez une conversation a gauche ou creez-en une nouvelle"
                />
              </CardContent>
            </Card>
          )}
        </Stack>
      </Flex>
    </Page>
  );
}
