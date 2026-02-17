import React, { useState, useEffect } from 'react';
import { MessageCircle, User, Clock, Mail } from 'lucide-react';
import { useAuthStore } from '../../../../store/authStore';
import { getApiUrl } from '../../../../config/api';
import {
  Card,
  CardContent,
  Stack,
  Flex,
  Badge,
  Muted,
  Text,
  LoadingState,
  EmptyState,
} from '../../../../components/ui';

/**
 * StudentChatHistory - Display all chat threads related to a student
 * Visible to pedagogos assigned to the student's promotion/cursus
 */
export default function StudentChatHistory({ studentId }) {
  const { token } = useAuthStore();
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchThreads = async () => {
      if (!token || !studentId) return;

      try {
        setLoading(true);
        const response = await fetch(
          `${getApiUrl()}/chat/threads?studentId=${studentId}`,
          {
            headers: { 'Authorization': `Bearer ${token}` },
          }
        );

        if (response.ok) {
          const data = await response.json();
          setThreads(data);
        }
      } catch (error) {
        console.error('[StudentChatHistory] Failed to fetch threads:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchThreads();
  }, [token, studentId]);

  if (loading) {
    return <LoadingState message="Chargement de l'historique..." />;
  }

  if (threads.length === 0) {
    return (
      <EmptyState
        icon={MessageCircle}
        title="Aucun historique de communication"
        description="Les conversations de l'étudiant apparaîtront ici"
      />
    );
  }

  const getCategoryLabel = (category) => {
    const labels = {
      pedagogy: 'Pédagogie',
      career: 'Carrière',
      campus: 'Campus',
      'parent-central': 'Parent',
      admission: 'Admission',
    };
    return labels[category] || category;
  };

  const getCategoryVariant = (category) => {
    const variants = {
      pedagogy: 'info',
      career: 'purple',
      campus: 'success',
      'parent-central': 'warning',
      admission: 'default',
    };
    return variants[category] || 'default';
  };

  return (
    <Stack gap={3}>
      {threads.map((thread) => {
        const participant = thread.participants.find(p => p.type !== 'staff' && p.type !== 'admin');
        const messageCount = thread.messageCount || 0;

        return (
          <Card key={thread._id} bordered hover>
            <CardContent>
              <Stack gap={3}>
                {/* Header */}
                <Flex justify="between" align="start">
                  <Stack gap={1}>
                    <Flex gap={2} align="center">
                      <User size={16} className="text-[var(--text-tertiary)]" />
                      <Text className="font-medium">
                        {participant?.name || 'Participant'}
                      </Text>
                      <Badge variant={getCategoryVariant(thread.category)} size="sm">
                        {getCategoryLabel(thread.category)}
                      </Badge>
                    </Flex>
                    <Muted className="text-xs">{thread.subject}</Muted>
                  </Stack>

                  <Flex gap={1} align="center">
                    <Clock size={12} className="text-[var(--text-tertiary)]" />
                    <Muted className="text-xs">
                      {new Date(thread.lastMessageAt).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </Muted>
                  </Flex>
                </Flex>

                {/* Last message preview */}
                {thread.lastMessagePreview && (
                  <div className="p-3 bg-[var(--bg-elevated)] rounded-lg border border-[var(--border-subtle)]">
                    <Flex gap={2} align="start">
                      <MessageCircle size={14} className="text-[var(--text-tertiary)] mt-0.5 flex-shrink-0" />
                      <Text className="text-sm text-[var(--text-secondary)] line-clamp-2">
                        {thread.lastMessagePreview}
                      </Text>
                    </Flex>
                  </div>
                )}

                {/* Footer metadata */}
                <Flex justify="between" align="center" className="pt-2 border-t border-[var(--border-subtle)]">
                  <Muted className="text-xs">
                    {messageCount} message{messageCount > 1 ? 's' : ''}
                  </Muted>

                  {thread.metadata?.urgency === 'high' && (
                    <Badge variant="error" size="sm">
                      Urgent
                    </Badge>
                  )}

                  {thread.status === 'resolved' && (
                    <Badge variant="success" size="sm">
                      Résolu
                    </Badge>
                  )}
                </Flex>
              </Stack>
            </CardContent>
          </Card>
        );
      })}
    </Stack>
  );
}
