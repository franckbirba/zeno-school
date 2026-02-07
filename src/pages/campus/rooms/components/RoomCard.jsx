import React from 'react';
import {
  Users,
  Building2,
  Edit2,
  Trash2,
} from 'lucide-react';
import {
  Stack,
  Flex,
  Inline,
  Card,
  CardContent,
  CardFooter,
  Button,
  IconButton,
  Badge,
  InfoRow,
  Title,
  Muted,
  Center,
} from '../../../../components/ui';
import {
  ROOM_TYPE_LABELS,
  EQUIPMENT_LABELS,
  INVENTORY_CATEGORY_CONFIG,
} from './constants';

export default function RoomCard({ room, onEdit, onDelete }) {
  const statusVariant = room.status === 'available' ? 'success' :
    room.status === 'maintenance' ? 'warning' : 'default';
  const statusLabel = room.status === 'available' ? 'Disponible' :
    room.status === 'maintenance' ? 'Maintenance' : 'Indisponible';

  return (
    <Card bordered className="bg-white">
      <CardContent>
        <Stack gap={3}>
          <Flex justify="between" align="start">
            <Inline gap={3}>
              <Center
                className="w-10 h-10 rounded-xl text-white font-bold"
                style={{ backgroundColor: room.color || '#013AFB' }}
              >
                {room.name?.charAt(0) || 'S'}
              </Center>
              <Stack gap={0}>
                <Title>{room.name}</Title>
                <Muted>{room.code}</Muted>
              </Stack>
            </Inline>
            <Badge variant={statusVariant} dot>{statusLabel}</Badge>
          </Flex>

          <Stack gap={2}>
            <InfoRow icon={Users}>{room.capacity} places</InfoRow>
            <InfoRow icon={Building2}>{ROOM_TYPE_LABELS[room.type] || room.type}</InfoRow>
          </Stack>

          {room.inventoryEquipment && room.inventoryEquipment.length > 0 && (
            <Inline gap={1} wrap>
              {room.inventoryEquipment.slice(0, 3).map(eq => {
                const categoryConfig = INVENTORY_CATEGORY_CONFIG[eq.category] || INVENTORY_CATEGORY_CONFIG.other;
                const CategoryIcon = categoryConfig.icon;
                return (
                  <Badge key={eq.inventoryId} variant="default">
                    <CategoryIcon size={12} strokeWidth={1.5} />
                    {eq.name}
                  </Badge>
                );
              })}
              {room.inventoryEquipment.length > 3 && (
                <Badge variant="default">+{room.inventoryEquipment.length - 3} equip.</Badge>
              )}
            </Inline>
          )}

          {room.equipment && room.equipment.length > 0 && (!room.inventoryEquipment || room.inventoryEquipment.length === 0) && (
            <Inline gap={1} wrap>
              {room.equipment.slice(0, 3).map(eq => (
                <Badge key={eq} variant="default">{EQUIPMENT_LABELS[eq] || eq}</Badge>
              ))}
              {room.equipment.length > 3 && (
                <Badge variant="default">+{room.equipment.length - 3}</Badge>
              )}
            </Inline>
          )}
        </Stack>
      </CardContent>

      <CardFooter>
        <Button variant="primary" icon={Edit2} onClick={onEdit} className="flex-1">
          Modifier
        </Button>
        <IconButton icon={Trash2} variant="danger" onClick={onDelete} />
      </CardFooter>
    </Card>
  );
}
