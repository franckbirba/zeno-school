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
  Title,
} from '../../../components/ui';
import { Sun, Moon, Save } from 'lucide-react';

export default function AppearanceTab() {
  const [theme, setTheme] = useState('light');
  const [primaryColor, setPrimaryColor] = useState('indigo');

  const colors = [
    { id: 'indigo', color: 'bg-indigo-500' },
    { id: 'blue', color: 'bg-blue-500' },
    { id: 'purple', color: 'bg-purple-500' },
    { id: 'green', color: 'bg-green-500' },
    { id: 'orange', color: 'bg-orange-500' },
    { id: 'red', color: 'bg-red-500' },
  ];

  return (
    <Stack gap={6}>
      <Card>
        <CardHeader>
          <CardTitle>Theme</CardTitle>
        </CardHeader>
        <CardContent>
          <Flex gap={3}>
            <Card
              bordered
              hover
              onClick={() => setTheme('light')}
              className={`flex-1 p-3 text-center ${theme === 'light' ? 'ring-2 ring-primary-500' : ''}`}
            >
              <Sun className="mx-auto mb-1.5 text-yellow-500" size={18} />
              <Title>Clair</Title>
            </Card>
            <Card
              bordered
              hover
              onClick={() => setTheme('dark')}
              className={`flex-1 p-3 text-center ${theme === 'dark' ? 'ring-2 ring-primary-500' : ''}`}
            >
              <Moon className="mx-auto mb-1.5 text-gray-600" size={18} />
              <Title>Sombre</Title>
            </Card>
          </Flex>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Couleur principale</CardTitle>
        </CardHeader>
        <CardContent>
          <Flex gap={2}>
            {colors.map(c => (
              <Button
                key={c.id}
                variant="ghost"
                onClick={() => setPrimaryColor(c.id)}
                className={`!p-0 w-8 h-8 rounded-full ${c.color} transition-transform ${
                  primaryColor === c.id ? 'ring-2 ring-offset-2 ring-primary-500 scale-110' : 'hover:scale-105'
                }`}
              />
            ))}
          </Flex>
        </CardContent>
      </Card>

      <ActionBar align="left">
        <Button variant="primary" icon={Save}>
          Appliquer les changements
        </Button>
      </ActionBar>
    </Stack>
  );
}
