import React, { useState, useEffect } from 'react';
import {
  Stack,
  Flex,
  Grid,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  ContentGrid,
  SectionHeader,
  Badge,
  Button,
  IconButton,
  Divider,
  Muted,
  Title,
  Description,
  Alert,
  EmptyState,
  LoadingState,
  Checkbox,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
} from '../../../components/ui';
import {
  Save,
  RefreshCw,
  X,
  Check,
  Lock,
} from 'lucide-react';
import { apiService } from '../../../services/apiService';
import { ROLES, PERMISSION_MODULES, DEFAULT_ROLE_PERMISSIONS } from './constants';

export default function RolesTab() {
  const [selectedRole, setSelectedRole] = useState(null);
  const [rolePermissions, setRolePermissions] = useState(DEFAULT_ROLE_PERMISSIONS);
  const [viewMode, setViewMode] = useState('cards');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saveMessage, setSaveMessage] = useState(null);

  useEffect(() => {
    loadPermissions();
  }, []);

  const loadPermissions = async () => {
    setLoading(true);
    try {
      const response = await apiService.get('/permissions');
      if (response.data) {
        const permsMap = {};
        response.data.forEach(rp => {
          permsMap[rp.role] = rp.permissions || [];
        });
        setRolePermissions({ ...DEFAULT_ROLE_PERMISSIONS, ...permsMap });
      }
    } catch (error) {
      console.error('Error loading permissions:', error);
      setRolePermissions(DEFAULT_ROLE_PERMISSIONS);
    } finally {
      setLoading(false);
    }
  };

  const hasPermission = (roleId, permissionId) => {
    const perms = rolePermissions[roleId] || [];
    return perms.includes('all') || perms.includes(permissionId);
  };

  const hasModuleAccess = (roleId, moduleId) => {
    const perms = rolePermissions[roleId] || [];
    if (perms.includes('all')) return true;
    return perms.some(p => p.startsWith(`${moduleId}.`));
  };

  const countModulePermissions = (roleId, moduleId) => {
    const perms = rolePermissions[roleId] || [];
    if (perms.includes('all')) {
      const module = PERMISSION_MODULES.find(m => m.id === moduleId);
      return module ? module.permissions.length : 0;
    }
    return perms.filter(p => p.startsWith(`${moduleId}.`)).length;
  };

  const togglePermission = (roleId, permissionId) => {
    if (roleId === 'admin' || roleId === 'director') return;

    setRolePermissions(prev => {
      const current = prev[roleId] || [];
      const newPerms = current.includes(permissionId)
        ? current.filter(p => p !== permissionId)
        : [...current, permissionId];
      return { ...prev, [roleId]: newPerms };
    });
  };

  const toggleModulePermissions = (roleId, moduleId) => {
    if (roleId === 'admin' || roleId === 'director') return;

    const module = PERMISSION_MODULES.find(m => m.id === moduleId);
    if (!module) return;

    const allModulePerms = module.permissions.map(p => p.id);
    const currentPerms = rolePermissions[roleId] || [];
    const hasAll = allModulePerms.every(p => currentPerms.includes(p));

    setRolePermissions(prev => {
      const current = prev[roleId] || [];
      let newPerms;
      if (hasAll) {
        newPerms = current.filter(p => !p.startsWith(`${moduleId}.`));
      } else {
        const withoutModule = current.filter(p => !p.startsWith(`${moduleId}.`));
        newPerms = [...withoutModule, ...allModulePerms];
      }
      return { ...prev, [roleId]: newPerms };
    });
  };

  const savePermissions = async () => {
    setSaving(true);
    setSaveMessage(null);
    try {
      const rolesToSave = ['pedagogy', 'daf', 'admissions', 'staff', 'student'];
      for (const role of rolesToSave) {
        await apiService.put(`/permissions/${role}`, {
          permissions: rolePermissions[role] || []
        });
      }
      setSaveMessage({ type: 'success', text: 'Permissions sauvegardees' });
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      console.error('Error saving permissions:', error);
      setSaveMessage({ type: 'error', text: 'Erreur lors de la sauvegarde' });
    } finally {
      setSaving(false);
    }
  };

  const resetPermissions = () => {
    setRolePermissions(DEFAULT_ROLE_PERMISSIONS);
    setSelectedRole(null);
  };

  if (loading) {
    return <LoadingState message="Chargement des permissions..." />;
  }

  return (
    <Stack gap={6}>
      {saveMessage && (
        <Alert variant={saveMessage.type === 'success' ? 'success' : 'error'}>
          {saveMessage.text}
        </Alert>
      )}

      <SectionHeader
        title="Gestion des Roles et Permissions"
        subtitle="Configurez les acces pour chaque role"
        actions={
          <Flex gap={4}>
            <Flex gap={2}>
              <Button
                variant={viewMode === 'cards' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('cards')}
              >
                Cartes
              </Button>
              <Button
                variant={viewMode === 'matrix' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('matrix')}
              >
                Matrice
              </Button>
            </Flex>
            <IconButton
              icon={RefreshCw}
              variant="ghost"
              onClick={resetPermissions}
            />
            <Button
              variant="primary"
              icon={Save}
              loading={saving}
              onClick={savePermissions}
            >
              Sauvegarder
            </Button>
          </Flex>
        }
      />

      {viewMode === 'cards' ? (
        <>
          <Grid columns={3} gap={3}>
            {ROLES.map(role => {
              const isSystemRole = role.id === 'admin' || role.id === 'director';
              const permCount = rolePermissions[role.id]?.includes('all')
                ? 'Toutes'
                : rolePermissions[role.id]?.length || 0;

              return (
                <Card
                  key={role.id}
                  bordered
                  hover
                  onClick={() => setSelectedRole(selectedRole === role.id ? null : role.id)}
                  className={selectedRole === role.id ? 'ring-2 ring-primary-500' : ''}
                >
                  <Stack gap={3}>
                    <Flex justify="between" align="start">
                      <Stack gap={2}>
                        <Flex gap={2}>
                          <Badge className={role.color}>{role.label}</Badge>
                          {isSystemRole && (
                            <Badge variant="warning">Systeme</Badge>
                          )}
                        </Flex>
                        <Description>{role.description}</Description>
                      </Stack>
                    </Flex>

                    <Divider />

                    <Stack gap={2}>
                      <Flex justify="between">
                        <Muted>Permissions</Muted>
                        <Badge variant="info">{permCount}</Badge>
                      </Flex>
                      <Flex wrap gap={1}>
                        {PERMISSION_MODULES.map(module => (
                          hasModuleAccess(role.id, module.id) && (
                            <Badge key={module.id} variant="default">
                              {module.label}
                            </Badge>
                          )
                        ))}
                      </Flex>
                    </Stack>
                  </Stack>
                </Card>
              );
            })}
          </Grid>

          {selectedRole && (
            <Card bordered>
              <CardHeader className={ROLES.find(r => r.id === selectedRole)?.color}>
                <Flex justify="between">
                  <Stack gap={1}>
                    <CardTitle>{ROLES.find(r => r.id === selectedRole)?.label}</CardTitle>
                    <CardDescription>{ROLES.find(r => r.id === selectedRole)?.description}</CardDescription>
                  </Stack>
                  <IconButton
                    icon={X}
                    variant="ghost"
                    onClick={() => setSelectedRole(null)}
                  />
                </Flex>
              </CardHeader>

              <CardContent className="pt-4">
                {(selectedRole === 'admin' || selectedRole === 'director') ? (
                  <EmptyState
                    icon={Lock}
                    title="Role systeme"
                    description="Ce role systeme dispose de toutes les permissions. Les permissions ne peuvent pas etre modifiees."
                  />
                ) : (
                  <Stack gap={4}>
                    {PERMISSION_MODULES.map(module => {
                      const ModuleIcon = module.icon;
                      const modulePerms = module.permissions;
                      const grantedCount = modulePerms.filter(p => hasPermission(selectedRole, p.id)).length;
                      const allGranted = grantedCount === modulePerms.length;

                      return (
                        <Card key={module.id} bordered>
                          <Flex
                            justify="between"
                            className="p-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                            onClick={() => toggleModulePermissions(selectedRole, module.id)}
                          >
                            <Flex gap={2}>
                              <ModuleIcon size={16} className="text-gray-500" />
                              <Stack gap={0}>
                                <Title>{module.label}</Title>
                                <Muted>{grantedCount}/{modulePerms.length} permissions</Muted>
                              </Stack>
                            </Flex>
                            <Flex
                              align="center"
                              justify="center"
                              className={`w-5 h-5 rounded ${
                                allGranted ? 'bg-primary-600 text-white' : grantedCount > 0 ? 'bg-primary-200' : 'bg-gray-200'
                              }`}
                            >
                              {allGranted && <Check size={12} />}
                            </Flex>
                          </Flex>

                          <ContentGrid columns={4} className="p-3">
                            {modulePerms.map(perm => (
                              <Checkbox
                                key={perm.id}
                                label={
                                  <Stack gap={0}>
                                    <span className="text-sm text-gray-900">{perm.label}</span>
                                    <Muted>{perm.description}</Muted>
                                  </Stack>
                                }
                                checked={hasPermission(selectedRole, perm.id)}
                                onChange={() => togglePermission(selectedRole, perm.id)}
                              />
                            ))}
                          </ContentGrid>
                        </Card>
                      );
                    })}
                  </Stack>
                )}
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <Card bordered>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Module / Permission</TableHeader>
                {ROLES.filter(r => r.id !== 'student').map(role => (
                  <TableHeader key={role.id} align="center">
                    <Badge className={role.color}>{role.label}</Badge>
                  </TableHeader>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {PERMISSION_MODULES.map((module) => (
                <React.Fragment key={module.id}>
                  <TableRow className="bg-gray-50">
                    <TableCell>
                      <Flex gap={2}>
                        <module.icon size={14} className="text-gray-500" />
                        <Title>{module.label}</Title>
                      </Flex>
                    </TableCell>
                    {ROLES.filter(r => r.id !== 'student').map(role => {
                      const isSystemRole = role.id === 'admin' || role.id === 'director';
                      const grantedCount = countModulePermissions(role.id, module.id);
                      const totalCount = module.permissions.length;
                      const allGranted = grantedCount === totalCount;

                      return (
                        <TableCell key={role.id} align="center">
                          {isSystemRole ? (
                            <Check size={14} className="text-green-600 mx-auto" />
                          ) : (
                            <Button
                              variant={allGranted ? 'primary-solid' : grantedCount > 0 ? 'secondary' : 'ghost'}
                              size="sm"
                              onClick={() => toggleModulePermissions(role.id, module.id)}
                            >
                              {allGranted ? <Check size={12} /> : grantedCount > 0 ? grantedCount : ''}
                            </Button>
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                  {module.permissions.map(perm => (
                    <TableRow key={perm.id}>
                      <TableCell muted className="pl-8">{perm.label}</TableCell>
                      {ROLES.filter(r => r.id !== 'student').map(role => {
                        const isSystemRole = role.id === 'admin' || role.id === 'director';
                        const granted = hasPermission(role.id, perm.id);

                        return (
                          <TableCell key={role.id} align="center">
                            {isSystemRole ? (
                              <Check size={14} className="text-green-600 mx-auto" />
                            ) : (
                              <Checkbox
                                checked={granted}
                                onChange={() => togglePermission(role.id, perm.id)}
                              />
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>

          <Flex gap={4} className="p-3 bg-gray-50 border-t border-gray-100">
            <Muted>Legende:</Muted>
            <Flex gap={1}>
              <Badge variant="success-solid"><Check size={10} /></Badge>
              <Muted>Toutes permissions</Muted>
            </Flex>
            <Flex gap={1}>
              <Badge variant="warning-solid">2</Badge>
              <Muted>Permissions partielles</Muted>
            </Flex>
            <Flex gap={1}>
              <Badge variant="default">-</Badge>
              <Muted>Aucune permission</Muted>
            </Flex>
          </Flex>
        </Card>
      )}
    </Stack>
  );
}
