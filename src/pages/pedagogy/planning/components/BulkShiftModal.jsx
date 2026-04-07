import React, { useState } from 'react';
import { ArrowRight, ChevronLeft } from 'lucide-react';
import {
  Modal, ModalFooter, Stack, Grid, Card,
  FormField, Input, Button, Alert, Title,
} from '../../../../components/ui';

export default function BulkShiftModal({ onClose, onShift }) {
  const [shiftDays, setShiftDays] = useState(1);
  const [shiftType, setShiftType] = useState('forward');

  const handleShift = () => {
    const days = shiftType === 'forward' ? shiftDays : -shiftDays;
    onShift(days);
    onClose();
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Decaler le planning"
      subtitle="Tous les evenements seront deplaces"
      size="sm"
      footer={
        <ModalFooter>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary-solid" onClick={handleShift}>Decaler le planning</Button>
        </ModalFooter>
      }
    >
      <Stack gap={4}>
        <FormField label="Direction">
          <Grid columns={2} gap={3}>
            <Card
              bordered
              hover
              onClick={() => setShiftType('forward')}
              className={`p-3 text-center ${shiftType === 'forward' ? 'border-primary-200' : ''}`}
            >
              <ArrowRight className="mx-auto mb-1" size={18} strokeWidth={1.5} />
              <Title>Avancer</Title>
            </Card>
            <Card
              bordered
              hover
              onClick={() => setShiftType('backward')}
              className={`p-3 text-center ${shiftType === 'backward' ? 'border-primary-200' : ''}`}
            >
              <ChevronLeft className="mx-auto mb-1" size={18} strokeWidth={1.5} />
              <Title>Reculer</Title>
            </Card>
          </Grid>
        </FormField>

        <FormField label="Nombre de jours">
          <Input
            type="number"
            min="1"
            max="365"
            value={shiftDays}
            onChange={(e) => setShiftDays(parseInt(e.target.value))}
          />
        </FormField>

        <Alert variant="warning">
          Cette action deplacera tous les evenements de {shiftDays} jour(s) {shiftType === 'forward' ? 'en avant' : 'en arriere'}.
        </Alert>
      </Stack>
    </Modal>
  );
}
