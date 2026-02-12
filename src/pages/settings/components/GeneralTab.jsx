import React, { useState } from 'react';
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
  FilterSelect,
  ActionBar,
  Button,
} from '../../../components/ui';
import { Building, Globe, Database, RefreshCw, Save } from 'lucide-react';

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
            <Building size={14} className="text-gray-500" />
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
            <Globe size={14} className="text-gray-500" />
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
              <FilterSelect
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
            <Database size={14} className="text-gray-500" />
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

      <ActionBar align="left">
        <Button variant="primary" icon={Save}>
          Enregistrer les parametres
        </Button>
      </ActionBar>
    </Stack>
  );
}
