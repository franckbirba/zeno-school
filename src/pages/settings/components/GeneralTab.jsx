import React, { useState, useEffect, useCallback } from 'react';
import {
  Stack,
  Flex,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  ContentGrid,
  FormField,
  Input,
  ChipInput,
  Select,
  ActionBar,
  Button,
  Badge,
  Muted,
  Text,
  ConfirmInline,
  Toast,
  useToast,
} from '../../../components/ui';
import { Building, Globe, Database, RefreshCw, Save, Trash2, AlertTriangle } from 'lucide-react';
import { apiUrl } from '../../../config/api';
import { useAuthStore } from '../../../store/authStore';

export default function GeneralTab() {
  const [settings, setSettings] = useState({
    schoolName: 'Epitech Abidjan',
    email: 'contact@epitech-abidjan.com',
    phone: '+225 27 22 XX XX XX',
    address: 'Cocody, Abidjan, Cote d\'Ivoire',
    currency: 'FCFA',
    language: 'fr',
    timezone: 'Africa/Abidjan',
  });

  return (
    <Stack gap={6}>
      <Card>
        <CardHeader>
          <Flex gap={2}>
            <Building size={18} className="text-gray-500" />
            <CardTitle>Informations de l'etablissement</CardTitle>
          </Flex>
        </CardHeader>
        <CardContent>
          <ContentGrid columns={2}>
            <FormField label="Nom de l'ecole">
              <Input
                type="text"
                value={settings.schoolName}
                onChange={(e) => setSettings({...settings, schoolName: e.target.value})}
              />
            </FormField>
            <FormField label="Email de contact">
              <Input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({...settings, email: e.target.value})}
              />
            </FormField>
            <FormField label="Telephone">
              <Input
                type="tel"
                value={settings.phone}
                onChange={(e) => setSettings({...settings, phone: e.target.value})}
              />
            </FormField>
            <FormField label="Adresse">
              <Input
                type="text"
                value={settings.address}
                onChange={(e) => setSettings({...settings, address: e.target.value})}
              />
            </FormField>
          </ContentGrid>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Flex gap={2}>
            <Globe size={18} className="text-gray-500" />
            <CardTitle>Localisation</CardTitle>
          </Flex>
        </CardHeader>
        <CardContent>
          <ContentGrid columns={3}>
            <FormField label="Devise">
              <ChipInput
                singleValue
                dataType="currency"
                allowCreate={false}
                value={settings.currency ? [settings.currency] : []}
                onChange={(val) => setSettings({...settings, currency: val})}
                placeholder="Selectionner une devise..."
              />
            </FormField>
            <FormField label="Langue">
              <ChipInput
                singleValue
                dataType="language"
                allowCreate={false}
                value={settings.language ? [settings.language] : []}
                onChange={(val) => setSettings({...settings, language: val})}
                placeholder="Selectionner une langue..."
              />
            </FormField>
            <FormField label="Fuseau horaire">
              <Select
                value={settings.timezone}
                onChange={(val) => setSettings({...settings, timezone: val})}
                options={[
                  { value: 'Africa/Abidjan', label: 'Abidjan (GMT+0)' },
                  { value: 'Africa/Lagos', label: 'Lagos (GMT+1)' },
                  { value: 'Europe/Paris', label: 'Paris (GMT+1)' },
                  { value: 'America/New_York', label: 'New York (GMT-5)' },
                  { value: 'America/Montreal', label: 'Montreal (GMT-5)' },
                ]}
                placeholder="Selectionner un fuseau..."
              />
            </FormField>
          </ContentGrid>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Flex gap={2}>
            <Database size={18} className="text-gray-500" />
            <CardTitle>Donnees</CardTitle>
          </Flex>
        </CardHeader>
        <CardContent>
          <Flex gap={4} wrap>
            <Button variant="secondary" icon={RefreshCw}>
              Exporter les donnees
            </Button>
            <Button variant="secondary" icon={Database}>
              Sauvegarder
            </Button>
          </Flex>
        </CardContent>
      </Card>

      {/* Demo Data Management */}
      <DemoDataCard />

      <ActionBar align="left">
        <Button variant="primary" icon={Save}>
          Enregistrer les parametres
        </Button>
      </ActionBar>
    </Stack>
  );
}

function DemoDataCard() {
  const [stubCount, setStubCount] = useState(null);
  const [stubDetails, setStubDetails] = useState({});
  const [deleting, setDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { toast, showToast } = useToast();

  const fetchStubCount = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('settings/stubs/count'), {
        headers: useAuthStore.getState().getAuthHeader(),
      });
      const data = await res.json();
      setStubCount(data.total);
      setStubDetails(data.collections || {});
    } catch {
      setStubCount(0);
    }
  }, []);

  useEffect(() => { fetchStubCount(); }, [fetchStubCount]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(apiUrl('settings/stubs'), {
        method: 'DELETE',
        headers: useAuthStore.getState().getAuthHeader(),
      });
      const data = await res.json();
      showToast(data.message, 'success');
      setShowConfirm(false);
      fetchStubCount();
    } catch (err) {
      showToast('Erreur: ' + err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle icon={AlertTriangle}>Données de démonstration</CardTitle>
        </CardHeader>
        <CardContent>
          <Stack gap={4}>
            <Flex justify="between" align="center">
              <Stack gap={1}>
                <Text className="text-base font-medium">
                  {stubCount === null ? 'Chargement...' : `${stubCount} enregistrements de démo`}
                </Text>
                <Muted>
                  Données générées pour les démonstrations et captures d'écran. Marquées _isStub: true.
                </Muted>
              </Stack>
              {stubCount > 0 && (
                <Button
                  variant="danger"
                  icon={Trash2}
                  onClick={() => setShowConfirm(true)}
                  disabled={deleting}
                >
                  {deleting ? 'Suppression...' : 'Supprimer les données de démo'}
                </Button>
              )}
              {stubCount === 0 && (
                <Badge variant="success">Aucune donnée de démo</Badge>
              )}
            </Flex>

            {stubCount > 0 && Object.keys(stubDetails).length > 0 && (
              <Flex gap={2} wrap>
                {Object.entries(stubDetails).map(([coll, count]) => (
                  <Badge key={coll} variant="secondary" className="text-xs">
                    {coll}: {count}
                  </Badge>
                ))}
              </Flex>
            )}

            {showConfirm && (
              <div className="p-4 bg-red-50 rounded-xl border border-red-200">
                <Stack gap={3}>
                  <Text className="text-red-800 font-medium">
                    Confirmer la suppression de {stubCount} enregistrements de démo ?
                  </Text>
                  <Muted className="text-red-600">
                    Cette action est irréversible. Les données réelles (importées depuis Excel, créées par les utilisateurs) ne seront PAS supprimées.
                  </Muted>
                  <Flex gap={2}>
                    <Button variant="danger" onClick={handleDelete} disabled={deleting}>
                      {deleting ? 'Suppression...' : 'Confirmer la suppression'}
                    </Button>
                    <Button variant="secondary" onClick={() => setShowConfirm(false)}>
                      Annuler
                    </Button>
                  </Flex>
                </Stack>
              </div>
            )}
          </Stack>
        </CardContent>
      </Card>
      <Toast {...toast} />
    </>
  );
}
