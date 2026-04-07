import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useURLSearch, useURLFilter } from '../../../hooks/useURLState';
import {
  Stack,
  Flex,
  Grid,
  SearchInput,
  SearchableSelect,
  Button,
  LoadingState,
  EmptyState,
  Toast,
  useToast,
  ConfirmDialog,
  useConfirmDialog,
} from '../../../components/ui';
import { Plus, Users } from 'lucide-react';
import apiService from '../../../services/apiService';
import { useApiStore } from '../../../store/apiStore';
import UserCard from './UserCard';

export default function UsersTab() {
  const navigate = useNavigate();
  const roles = useApiStore(s => s.roles);
  const [searchQuery, setSearchQuery] = useURLSearch();
  const [filterRole, setFilterRole] = useURLFilter('role', 'all');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toastProps, showToast } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await apiService.getUsers();
      setUsers(data);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = (userId) => {
    showConfirm({
      title: 'Supprimer l\'utilisateur',
      message: 'Etes-vous sur de vouloir supprimer cet utilisateur ?',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await apiService.deleteUser(userId);
          await loadUsers();
        } catch (error) {
          showToast(`Erreur: ${error.message}`, 'error');
        }
      },
    });
  };

  const filteredUsers = users.filter(u => {
    const name = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase();
    const matchesSearch = searchQuery === '' ||
      name.includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === 'all' || u.role === filterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <Stack gap={6}>
      <Flex justify="between" wrap className="gap-4">
        <Flex gap={3} className="flex-1 md:flex-none">
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un utilisateur..."
            className="w-full md:w-72"
          />
          <SearchableSelect
            value={filterRole}
            onChange={(val) => setFilterRole(val)}
            options={[
              { value: 'all', label: 'Tous les roles' },
              ...roles.map(r => ({
                value: r._id || r.id,
                label: r.label || r.name,
              })),
            ]}
            placeholder="Tous les roles"
            searchPlaceholder="Rechercher un role..."
          />
        </Flex>
        <Button
          variant="primary"
          icon={Plus}
          onClick={() => navigate('/settings/users/new')}
        >
          Nouvel utilisateur
        </Button>
      </Flex>

      {loading ? (
        <LoadingState message="Chargement des utilisateurs..." />
      ) : (
        <>
          <Grid columns={3} gap={3}>
            {filteredUsers.map(user => (
              <UserCard
                key={user._id}
                user={user}
                onEdit={(u) => navigate(`/settings/users/${u._id}/edit`)}
                onDelete={handleDeleteUser}
              />
            ))}
          </Grid>

          {filteredUsers.length === 0 && (
            <EmptyState
              icon={Users}
              title="Aucun utilisateur trouve"
              description="Ajoutez votre premier utilisateur pour commencer."
            />
          )}
        </>
      )}

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Stack>
  );
}
