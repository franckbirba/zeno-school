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
import { Trash2 } from 'lucide-react';
import { ROLES } from './constants';

export default function UserCard({ user, onDelete }) {
  const role = ROLES.find(r => r.id === user.role);
  const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
  const initials = fullName
    ? fullName.split(' ').map(n => n[0]).join('').toUpperCase()
    : user.email[0].toUpperCase();

  return (
    <Card bordered hover>
      <Flex justify="between" align="start">
        <Flex gap={3}>
          <Avatar firstName={user.firstName} lastName={user.lastName} initials={initials} size="md" />
          <Stack gap={0}>
            <Title>{fullName || 'Sans nom'}</Title>
            <Muted>{user.email}</Muted>
          </Stack>
        </Flex>
        <IconButton
          icon={Trash2}
          variant="danger-ghost"
          size="sm"
          onClick={() => onDelete(user._id)}
        />
      </Flex>
      <Divider className="my-3" />
      <Flex justify="between">
        <Badge className={role?.color}>{role?.label || user.role}</Badge>
        <Badge variant={user.active !== false ? 'success' : 'default'} dot>
          {user.active !== false ? 'Actif' : 'Inactif'}
        </Badge>
      </Flex>
    </Card>
  );
}
