import React, { useState } from 'react';
import {
  Stack,
  Flex,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  ActionBar,
  Button,
} from '../../../components/ui';
import { Mail, Bell, Save } from 'lucide-react';

export default function NotificationsTab() {
  const [settings, setSettings] = useState({
    emailNewStudent: true,
    emailPaymentReceived: true,
    emailPaymentLate: true,
    emailNewCandidate: true,
    pushAttendance: true,
    pushGrades: true,
    pushEvents: true,
    pushDeadlines: false,
  });

  const toggleSetting = (key) => {
    setSettings({ ...settings, [key]: !settings[key] });
  };

  const Toggle = ({ checked, onChange }) => (
    <button
      onClick={onChange}
      className={`relative w-10 h-5 rounded-full transition-colors ${
        checked ? 'bg-primary-600' : 'bg-gray-200'
      }`}
    >
      <span
        className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );

  return (
    <Stack gap={6}>
      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Mail size={14} className="text-gray-500" />
            <CardTitle>Notifications par email</CardTitle>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={3}>
            {[
              { key: 'emailNewStudent', label: 'Nouvel etudiant inscrit' },
              { key: 'emailPaymentReceived', label: 'Paiement recu' },
              { key: 'emailPaymentLate', label: 'Paiement en retard' },
              { key: 'emailNewCandidate', label: 'Nouvelle candidature' },
            ].map(item => (
              <Flex key={item.key} justify="between">
                <span className="text-sm text-gray-700">{item.label}</span>
                <Toggle
                  checked={settings[item.key]}
                  onChange={() => toggleSetting(item.key)}
                />
              </Flex>
            ))}
          </Stack>
        </CardContent>
      </Card>

      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Bell size={14} className="text-gray-500" />
            <CardTitle>Notifications push</CardTitle>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={3}>
            {[
              { key: 'pushAttendance', label: 'Alertes d\'assiduite' },
              { key: 'pushGrades', label: 'Nouvelles notes publiees' },
              { key: 'pushEvents', label: 'Rappels d\'evenements' },
              { key: 'pushDeadlines', label: 'Echeances a venir' },
            ].map(item => (
              <Flex key={item.key} justify="between">
                <span className="text-sm text-gray-700">{item.label}</span>
                <Toggle
                  checked={settings[item.key]}
                  onChange={() => toggleSetting(item.key)}
                />
              </Flex>
            ))}
          </Stack>
        </CardContent>
      </Card>

      <ActionBar align="left">
        <Button variant="primary" icon={Save}>
          Enregistrer les preferences
        </Button>
      </ActionBar>
    </Stack>
  );
}
