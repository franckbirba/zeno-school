/**
 * Parent Portal Messages - Centralized chat thread with all teams
 * Parents communicate with pedagogy, career, and campus teams in a single thread
 */

import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, Clock, Users, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { useChat } from '../../../contexts/ChatContext';
import {
  Page,
  PageHeader,
  Card,
  CardContent,
  Stack,
  Flex,
  Button,
  Badge,
  Text,
  Muted,
  LoadingState,
  EmptyState,
  Textarea,
  Alert,
} from '../../../components/ui';

export default function ParentMessages() {
  const { token, user } = useAuthStore();
  const { socket } = useChat();
  const [thread, setThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  // Fetch or create centralized parent thread on mount
  useEffect(() => {
    fetchOrCreateThread();
  }, [token]);

  // Listen for new messages via socket
  useEffect(() => {
    if (!socket || !thread) return;

    const handleNewMessage = (message) => {
      if (message.threadId === thread._id) {
        setMessages(prev => [...prev, message]);
      }
    };

    socket.on('new_message', handleNewMessage);
    return () => socket.off('new_message', handleNewMessage);
  }, [socket, thread]);

  const fetchOrCreateThread = async () => {
    try {
      setLoading(true);

      // Try to fetch existing parent-central thread
      const threadsResponse = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:9000'}/api/chat/threads?category=parent-central`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );

      if (threadsResponse.ok) {
        const threads = await threadsResponse.json();

        if (threads.length > 0) {
          // Use existing thread
          const existingThread = threads[0];
          setThread(existingThread);
          fetchMessages(existingThread._id);
        } else {
          // Create new centralized thread
          const createResponse = await fetch(
            `${import.meta.env.VITE_API_URL || 'http://localhost:9000'}/api/chat/threads`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
              },
              body: JSON.stringify({
                subject: `Communication Parent - ${user.firstName} ${user.lastName}`,
                category: 'parent-central',
                participants: [
                  {
                    type: 'parent',
                    id: user.id,
                    name: `${user.firstName} ${user.lastName}`,
                  }
                ],
              }),
            }
          );

          if (createResponse.ok) {
            const newThread = await createResponse.json();
            setThread(newThread);
            setMessages([]);
          }
        }
      }
    } catch (error) {
      console.error('[ParentMessages] Failed to fetch/create thread:', error);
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
      console.error('[ParentMessages] Failed to fetch messages:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !thread) return;

    try {
      setSending(true);
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:9000'}/api/chat/threads/${thread._id}/messages`,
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
            senderType: 'parent',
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
      console.error('[ParentMessages] Failed to send message:', error);
    } finally {
      setSending(false);
    }
  };

  const getTeamBadge = (senderType) => {
    const badges = {
      pedagogy: { label: 'Pédagogie', variant: 'info' },
      career: { label: 'Carrière', variant: 'purple' },
      campus: { label: 'Campus', variant: 'success' },
      admin: { label: 'Administration', variant: 'default' },
      staff: { label: 'Staff', variant: 'default' },
    };
    return badges[senderType] || null;
  };

  if (loading) {
    return (
      <Page>
        <PageHeader
          title="Messages"
          description="Communiquez avec les équipes de l'école"
          icon={MessageSquare}
        />
        <LoadingState message="Chargement de la conversation..." />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title="Messages"
        description="Communiquez avec les équipes de l'école"
        icon={MessageSquare}
      />

      <Stack gap={3}>
        {/* Info banner */}
        <Alert variant="info">
          <Flex gap={2} align="start">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <Stack gap={1}>
              <Text className="font-medium text-sm">Canal de communication centralisé</Text>
              <Muted className="text-xs">
                Toutes les équipes (pédagogie, carrière, campus) peuvent voir et répondre à vos messages.
                Vous recevrez une notification lorsqu'un membre de l'équipe vous répond.
              </Muted>
            </Stack>
          </Flex>
        </Alert>

        {/* Thread info */}
        {thread && (
          <Card bordered>
            <CardContent>
              <Flex justify="between" align="center">
                <Stack gap={1}>
                  <Flex gap={2} align="center">
                    <Users size={16} className="text-[var(--text-tertiary)]" />
                    <Text className="font-medium">{thread.subject}</Text>
                  </Flex>
                  <Muted className="text-xs">
                    Visible par les équipes: Pédagogie, Carrière, Campus
                  </Muted>
                </Stack>
                <Badge variant="success">Actif</Badge>
              </Flex>
            </CardContent>
          </Card>
        )}

        {/* Messages */}
        <Card bordered className="h-[calc(100vh-400px)] overflow-y-auto">
          <CardContent>
            <Stack gap={3}>
              {messages.length === 0 ? (
                <EmptyState
                  icon={MessageSquare}
                  title="Commencez la conversation"
                  description="Posez vos questions ou partagez vos préoccupations. Les équipes de l'école vous répondront."
                />
              ) : (
                messages.map((msg, index) => {
                  const isMe = msg.senderId === user.id;
                  const teamBadge = !isMe ? getTeamBadge(msg.senderType) : null;

                  return (
                    <Flex
                      key={msg._id || index}
                      justify={isMe ? 'end' : 'start'}
                    >
                      <Stack gap={1} className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                        <Flex gap={2} align="center">
                          {!isMe && (
                            <>
                              <Muted className="text-xs font-medium">{msg.senderName}</Muted>
                              {teamBadge && (
                                <Badge variant={teamBadge.variant} size="sm">
                                  {teamBadge.label}
                                </Badge>
                              )}
                            </>
                          )}
                          <Muted className="text-xs flex items-center gap-1">
                            <Clock size={10} />
                            {new Date(msg.timestamp).toLocaleString('fr-FR', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </Muted>
                        </Flex>
                        {/* Message bubble — domain-specific styling, kept as styled container */}
                        <Card
                          className={`px-3 py-2 ${
                            isMe
                              ? '!bg-[var(--accent-primary)] text-white'
                              : '!bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                          }`}
                        >
                          <Text className="text-sm whitespace-pre-wrap">{msg.content}</Text>
                        </Card>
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
            <Stack gap={2}>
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
                rows={3}
              />
              <Flex justify="end">
                <Button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || sending}
                  icon={Send}
                >
                  Envoyer
                </Button>
              </Flex>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Page>
  );
}
