import React from 'react';
import { CardHeader, CardTitle, CardDescription, Inline, Text } from '../../../../components/ui';

export default function IntegrationSectionHeader({ icon: Icon, iconColor, title, description }) {
  return (
    <CardHeader className="mb-0">
      <CardTitle>
        <Inline gap={2}>
          <Icon className={iconColor} size={24} strokeWidth={1.75} />
          <Text>{title}</Text>
        </Inline>
      </CardTitle>
      <CardDescription>{description}</CardDescription>
    </CardHeader>
  );
}
