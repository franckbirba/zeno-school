/**
 * Student Portal - New Thread Page
 * Replaces the modal for creating new conversations (UX compliance: no modals for primary workflows)
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, ArrowLeft } from 'lucide-react';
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
  Textarea,
  Text,
  Muted,
  Radio,
} from '../../../components/ui';

const TEAM_OPTIONS = [
  { value: 'pedagogy', label: 'Equipe Pedagogique', description: 'Questions sur vos cours, notes, ou parcours academique' },
  { value: 'career', label: 'Career Center', description: 'Stages, emplois, et orientation professionnelle' },
  { value: 'campus', label: 'Vie de Campus', description: 'Evenements, salles, et services du campus' },
];

export default function NewThread() {
  const navigate = useNavigate();
  const { token, user } = useAuthStore();
  const { socket } = useChat();

  const [team, setTeam] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleCreate = async () => {
    if (!team || !subject.trim() || !message.trim()) return;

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
            subject,
            category: team,
            participants: [
              {
                type: 'student',
                id: user.id,
                name: `${user.firstName} ${user.lastName}`,
              }
            ],
            initialMessage: message,
            studentId: user.id,
          }),
        }
      );

      if (response.ok) {
        const thread = await response.json();
        // Navigate to messages with the new thread selected
        navigate(`/student/messages?thread=${thread._id}`);
      }
    } catch (error) {
      console.error('[NewThread] Failed to create thread:', error);
    } finally {
      setSending(false);
    }
  };

  return (
    <Page>
      <PageHeader
        title="Nouvelle conversation"
        description="Contactez une equipe de l'ecole"
        icon={MessageSquare}
        actions={
          <Button variant="ghost" onClick={() => navigate('/student/messages')}>
            <ArrowLeft size={16} />
            Retour aux messages
          </Button>
        }
      />

      <Card>
        <CardContent>
          <Stack gap={4}>
            <Stack gap={2}>
              <Text className="text-sm font-medium">Equipe a contacter</Text>
              {TEAM_OPTIONS.map(option => (
                <Card
                  key={option.value}
                  bordered
                  hover
                  className={`cursor-pointer ${team === option.value ? 'ring-2 ring-[var(--accent-primary)]' : ''}`}
                  onClick={() => setTeam(option.value)}
                >
                  <CardContent>
                    <Flex gap={2} align="start">
                      <Radio
                        checked={team === option.value}
                        onChange={() => setTeam(option.value)}
                        value={option.value}
                        name="team"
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

            <Input
              label="Sujet"
              placeholder="De quoi voulez-vous parler ?"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />

            <Textarea
              label="Premier message"
              placeholder="Decrivez votre demande..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              required
            />

            <Flex justify="end" gap={2}>
              <Button variant="ghost" onClick={() => navigate('/student/messages')}>
                Annuler
              </Button>
              <Button
                onClick={handleCreate}
                disabled={!team || !subject.trim() || !message.trim() || sending}
              >
                Creer la conversation
              </Button>
            </Flex>
          </Stack>
        </CardContent>
      </Card>
    </Page>
  );
}
