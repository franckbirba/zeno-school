import React, { useState, useEffect } from 'react';
import {
  Stack,
  Flex,
  Grid,
  SearchInput,
  Select,
  Button,
  LoadingState,
  EmptyState,
} from '../../../components/ui';
import { Plus, Users } from 'lucide-react';
import apiService from '../../../services/apiService';
import { useApiStore } from '../../../store/apiStore';
import UserCard from './UserCard';
import UserModal from './UserModal';

export default function UsersTab() {
  const roles = useApiStore(s => s.roles);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  // null = closed, 'new' = create, {user} = edit
  const [modalUser, setModalUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const handleSaveUser = async (formData) => {
    if (modalUser && modalUser !== 'new') {
      // Edit mode — update existing user
      await apiService.updateUser(modalUser._id, formData);
    } else {
      // Create mode
      await apiService.createUser(formData);
    }
    await loadUsers();
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Etes-vous sur de vouloir supprimer cet utilisateur ?')) return;

    try {
      await apiService.deleteUser(userId);
      await loadUsers();
    } catch (error) {
      alert(`Erreur: ${error.message}`);
    }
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
          <Select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
          >
            <option value="all">Tous les roles</option>
            {roles.map(r => (
              <option key={r._id || r.id} value={r._id || r.id}>{r.label || r.name}</option>
            ))}
          </Select>
        </Flex>
        <Button
          variant="primary"
          icon={Plus}
          onClick={() => setModalUser('new')}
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
                onEdit={(u) => setModalUser(u)}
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

      {modalUser && (
        <UserModal
          user={modalUser !== 'new' ? modalUser : null}
          onClose={() => setModalUser(null)}
          onSave={handleSaveUser}
        />
      )}
    </Stack>
  );
}
