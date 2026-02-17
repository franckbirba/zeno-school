/**
 * Student Portal Messages - Chat interface for students
 * Students can contact pedagogy, career, and campus teams
 */

import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, Plus, X, Search, Clock, Users } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { useChat } from '../../../contexts/ChatContext';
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
  LoadingState,
  EmptyState,
  Select,
  Textarea,
  Modal,
} from '../../../components/ui';

const TEAM_OPTIONS = [
  { value: 'pedagogy', label: 'Équipe Pédagogique', description: 'Questions sur vos cours, notes, ou parcours académique' },
  { value: 'career', label: 'Career Center', description: 'Stages, emplois, et orientation professionnelle' },
  { value: 'campus', label: 'Vie de Campus', description: 'Événements, salles, et services du campus' },
];

export default function StudentMessages() {
  const { token, user } = useAuthStore();
  const { socket } = useChat();
  const [threads, setThreads] = useState([]);
  const [selectedThread, setSelectedThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showNewThreadModal, setShowNewThreadModal] = useState(false);

  // New thread form
  const [newThreadTeam, setNewThreadTeam] = useState('');
  const [newThreadSubject, setNewThreadSubject] = useState('');
  const [newThreadMessage, setNewThreadMessage] = useState('');

  // Fetch threads on mount
  useEffect(() => {
    fetchThreads();
  }, [token]);

  // Listen for new messages via socket
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message) => {
      // If message is for selected thread, add it to messages
      if (selectedThread && message.threadId === selectedThread._id) {
        setMessages(prev => [...prev, message]);
      }
      // Update thread's lastMessageAt
      setThreads(prev => prev.map(t =>
        t._id === message.threadId
          ? { ...t, lastMessageAt: new Date().toISOString(), lastMessagePreview: message.content }
          : t
      ));
    };

    socket.on('new_message', handleNewMessage);
    return () => socket.off('new_message', handleNewMessage);
  }, [socket, selectedThread]);

  const fetchThreads = async () => {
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
        setThreads(data);
      }
    } catch (error) {
      console.error('[StudentMessages] Failed to fetch threads:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (threadId) => {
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
    } catch (error) {
      console.error('[StudentMessages] Failed to fetch messages:', error);
    }
  };

  const handleSelectThread = (thread) => {
    setSelectedThread(thread);
    fetchMessages(thread._id);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedThread) return;

    try {
      setSending(true);
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:9000'}/api/chat/threads/${selectedThread._id}/messages`,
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

        // Emit via socket
        if (socket) {
          socket.emit('send_message', message);
        }
      }
    } catch (error) {
      console.error('[StudentMessages] Failed to send message:', error);
    } finally {
      setSending(false);
    }
  };

  const handleCreateThread = async () => {
    if (!newThreadTeam || !newThreadSubject.trim() || !newThreadMessage.trim()) return;

    try {
      setSending(true);
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:9000'}/api/chat/threads`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            subject: newThreadSubject,
            category: newThreadTeam,
            participants: [
              {
                type: 'student',
                id: user.id,
                name: `${user.firstName} ${user.lastName}`,
              }
            ],
            initialMessage: newThreadMessage,
            studentId: user.id,
          }),
        }
      );

      if (response.ok) {
        const thread = await response.json();
        setThreads(prev => [thread, ...prev]);
        setShowNewThreadModal(false);
        setNewThreadTeam('');
        setNewThreadSubject('');
        setNewThreadMessage('');
        handleSelectThread(thread);
      }
    } catch (error) {
      console.error('[StudentMessages] Failed to create thread:', error);
    } finally {
      setSending(false);
    }
  };

  const getCategoryLabel = (category) => {
    const labels = {
      pedagogy: 'Pédagogie',
      career: 'Carrière',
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

  const filteredThreads = threads.filter(thread =>
    thread.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    thread.lastMessagePreview?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <Page>
        <PageHeader
          title="Messages"
          description="Contactez les équipes de l'école"
          icon={MessageSquare}
        />
        <LoadingState message="Chargement des conversations..." />
      </Page>
    );
  }

  return (
    <>
      <Page>
        <PageHeader
          title="Messages"
          description="Contactez les équipes de l'école"
          icon={MessageSquare}
          actions={
            <Button onClick={() => setShowNewThreadModal(true)}>
              <Plus size={16} />
              Nouvelle conversation
            </Button>
          }
        />

        <div className="grid grid-cols-12 gap-4 h-[calc(100vh-200px)]">
          {/* Thread list */}
          <div className="col-span-4 flex flex-col gap-3 overflow-hidden">
            <Input
              placeholder="Rechercher une conversation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={Search}
            />

            <div className="flex-1 overflow-y-auto space-y-2">
              {filteredThreads.length === 0 ? (
                <EmptyState
                  icon={MessageSquare}
                  title="Aucune conversation"
                  description="Commencez une nouvelle conversation avec une équipe"
                />
              ) : (
                filteredThreads.map(thread => (
                  <Card
                    key={thread._id}
                    bordered
                    hover
                    className={`cursor-pointer ${selectedThread?._id === thread._id ? 'ring-2 ring-[var(--accent-primary)]' : ''}`}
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
                                <Badge variant="success" size="sm">Résolu</Badge>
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
            </div>
          </div>

          {/* Messages panel */}
          <div className="col-span-8 flex flex-col overflow-hidden">
            {selectedThread ? (
              <>
                {/* Thread header */}
                <Card bordered className="mb-3">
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
                          {selectedThread.participants?.filter(p => p.type !== 'student').length || 0} membre(s) de l'équipe
                        </Muted>
                      </Stack>
                    </Flex>
                  </CardContent>
                </Card>

                {/* Messages */}
                <Card bordered className="flex-1 overflow-y-auto mb-3">
                  <CardContent>
                    <Stack gap={3}>
                      {messages.length === 0 ? (
                        <EmptyState
                          icon={MessageSquare}
                          title="Aucun message"
                          description="Soyez le premier à envoyer un message"
                        />
                      ) : (
                        messages.map((msg, index) => {
                          const isMe = msg.senderId === user.id;
                          return (
                            <div
                              key={msg._id || index}
                              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                            >
                              <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                                <Flex gap={2} align="center">
                                  {!isMe && <Muted className="text-xs font-medium">{msg.senderName}</Muted>}
                                  <Muted className="text-xs flex items-center gap-1">
                                    <Clock size={10} />
                                    {new Date(msg.timestamp).toLocaleTimeString('fr-FR', {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </Muted>
                                </Flex>
                                <div
                                  className={`px-3 py-2 rounded-lg ${
                                    isMe
                                      ? 'bg-[var(--accent-primary)] text-white'
                                      : 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                                  }`}
                                >
                                  <Text className="text-sm whitespace-pre-wrap">{msg.content}</Text>
                                </div>
                              </div>
                            </div>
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
                        placeholder="Écrire un message..."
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
                    title="Sélectionnez une conversation"
                    description="Choisissez une conversation à gauche ou créez-en une nouvelle"
                  />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </Page>

      {/* New Thread Modal */}
      <Modal
        isOpen={showNewThreadModal}
        onClose={() => setShowNewThreadModal(false)}
        size="md"
        title="Nouvelle conversation"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowNewThreadModal(false)}>
              Annuler
            </Button>
            <Button
              onClick={handleCreateThread}
              disabled={!newThreadTeam || !newThreadSubject.trim() || !newThreadMessage.trim() || sending}
            >
              Créer la conversation
            </Button>
          </>
        }
      >
        <Stack gap={4}>
          <div>
            <Text className="text-sm font-medium mb-2">Équipe à contacter</Text>
            <Stack gap={2}>
              {TEAM_OPTIONS.map(option => (
                <Card
                  key={option.value}
                  bordered
                  hover
                  className={`cursor-pointer ${newThreadTeam === option.value ? 'ring-2 ring-[var(--accent-primary)]' : ''}`}
                  onClick={() => setNewThreadTeam(option.value)}
                >
                  <CardContent>
                    <Flex gap={2} align="start">
                      <input
                        type="radio"
                        checked={newThreadTeam === option.value}
                        onChange={() => setNewThreadTeam(option.value)}
                        className="mt-1"
                      />
                      <Stack gap={1}>
                        <Text className="font-medium">{option.label}</Text>
                        <Muted className="text-xs">{option.description}</Muted>
                      </Stack>
                    </Flex>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          </div>

          <Input
            label="Sujet"
            placeholder="De quoi voulez-vous parler ?"
            value={newThreadSubject}
            onChange={(e) => setNewThreadSubject(e.target.value)}
            required
          />

          <Textarea
            label="Premier message"
            placeholder="Décrivez votre demande..."
            value={newThreadMessage}
            onChange={(e) => setNewThreadMessage(e.target.value)}
            rows={4}
            required
          />
        </Stack>
      </Modal>
    </>
  );
}
