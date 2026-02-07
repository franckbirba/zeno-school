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
import { apiService } from '../../../services/apiService';
import { ROLES } from './constants';
import UserCard from './UserCard';
import AddUserModal from './AddUserModal';

export default function UsersTab() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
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

  const handleAddUser = async (userData) => {
    await apiService.request('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    await loadUsers();
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Etes-vous sur de vouloir supprimer cet utilisateur ?')) return;

    try {
      await apiService.request(`/users/${userId}`, { method: 'DELETE' });
      await loadUsers();
    } catch (error) {
      alert(`Error: ${error.message}`);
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
            {ROLES.map(r => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </Select>
        </Flex>
        <Button
          variant="primary"
          icon={Plus}
          onClick={() => setShowAddModal(true)}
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

      {showAddModal && (
        <AddUserModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddUser}
        />
      )}
    </Stack>
  );
}
