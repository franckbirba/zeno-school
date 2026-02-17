import React from 'react';
import {
  Card,
  Flex,
  Stack,
  Title,
  Muted,
  Divider,
  Badge,
  Avatar,
  IconButton,
} from '../../../components/ui';
import { Edit2, Trash2 } from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';

export default function UserCard({ user, onEdit, onDelete }) {
  const getRoleInfo = useApiStore(s => s.getRoleInfo);
  const teams = useApiStore(s => s.teams);
  const role = getRoleInfo(user.role);
  const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
  const initials = fullName
    ? fullName.split(' ').map(n => n[0]).join('').toUpperCase()
    : user.email[0].toUpperCase();

  const userTeams = user.teams || [];
  const isSystemRole = user.role === 'admin' || user.role === 'director';

  return (
    <Card hover className="cursor-pointer" onClick={() => onEdit(user)}>
      <Flex justify="between" align="start">
        <Flex gap={3}>
          <Avatar firstName={user.firstName} lastName={user.lastName} initials={initials} size="md" />
          <Stack gap={0}>
            <Title>{fullName || 'Sans nom'}</Title>
            <Muted>{user.email}</Muted>
          </Stack>
        </Flex>
        <Flex gap={1}>
          <IconButton
            icon={Edit2}
            size="sm"
            onClick={(e) => { e.stopPropagation(); onEdit(user); }}
            title="Modifier"
          />
          <IconButton
            icon={Trash2}
            variant="danger-ghost"
            size="sm"
            onClick={(e) => { e.stopPropagation(); onDelete(user._id); }}
            title="Supprimer"
          />
        </Flex>
      </Flex>

      <Divider className="my-3" />

      <Flex justify="between" align="center">
        <Badge className={role.color}>{role.label}</Badge>
        <Badge variant={user.active !== false ? 'success' : 'default'} dot>
          {user.active !== false ? 'Actif' : 'Inactif'}
        </Badge>
      </Flex>

      {/* Team badges */}
      {(userTeams.length > 0 || isSystemRole) && (
        <Flex wrap gap={1} className="mt-2">
          {isSystemRole ? (
            teams.map(t => (
              <Badge key={t._id || t.slug} variant="default" size="sm">{t.label}</Badge>
            ))
          ) : (
            userTeams.map(slug => {
              const team = teams.find(t => t.slug === slug);
              return team ? (
                <Badge key={slug} variant="default" size="sm">{team.label}</Badge>
              ) : (
                <Badge key={slug} variant="default" size="sm">{slug}</Badge>
              );
            })
          )}
        </Flex>
      )}
    </Card>
  );
}
