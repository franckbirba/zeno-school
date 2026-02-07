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
  Select,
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
      <Card bordered>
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

      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Globe size={14} className="text-gray-500" />
            <CardTitle>Localisation</CardTitle>
          </Flex>
        </CardHeader>
        <CardContent>
          <ContentGrid columns={3}>
            <FormField label="Devise">
              <Select
                fullWidth
                value={settings.currency}
                onChange={(e) => setSettings({...settings, currency: e.target.value})}
              >
                <option value="FCFA">FCFA (XOF)</option>
                <option value="EUR">Euro (EUR)</option>
                <option value="USD">Dollar US (USD)</option>
              </Select>
            </FormField>
            <FormField label="Langue">
              <Select
                fullWidth
                value={settings.language}
                onChange={(e) => setSettings({...settings, language: e.target.value})}
              >
                <option value="fr">Francais</option>
                <option value="en">English</option>
              </Select>
            </FormField>
            <FormField label="Fuseau horaire">
              <Select
                fullWidth
                value={settings.timezone}
                onChange={(e) => setSettings({...settings, timezone: e.target.value})}
              >
                <option value="Africa/Abidjan">Africa/Abidjan (GMT+0)</option>
                <option value="Europe/Paris">Europe/Paris (GMT+1)</option>
              </Select>
            </FormField>
          </ContentGrid>
        </CardContent>
      </Card>

      <Card bordered>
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
