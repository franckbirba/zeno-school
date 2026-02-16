import React, { useState, useMemo, useEffect } from 'react';
import { Search, X, Edit2, CheckCircle } from 'lucide-react';
import {
  Card, CardContent, Stack, Flex, Inline,
  Button, Badge, Input, Label,
  Modal, Muted, Text, Strong, Toast, useToast,
} from '../../components/ui';
import { INSTALLMENT_STATUS_CONFIG } from '../../config/finance.constants';
import { formatCurrency } from './useInstallmentSchedule.jsx';

// ===== CREATE INSTALLMENT MODAL =====

export function CreateInstallmentModal({ isOpen, onClose, students, promotions, onSave, academicYear }) {
  const [formData, setFormData] = useState({
    studentId: '', dueDate: new Date().toISOString().split('T')[0],
    amount: 0, installmentNumber: 1, academicYear, notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { toastProps, showToast } = useToast();

  const filteredStudents = useMemo(() => {
    if (!searchQuery || searchQuery.length < 2) return [];
    const query = searchQuery.toLowerCase();
    return students
      .filter(s => {
        const name = `${s.firstName} ${s.lastName}`.toLowerCase();
        const matricule = (s.matricule || '').toLowerCase();
        return name.includes(query) || matricule.includes(query);
      })
      .slice(0, 10);
  }, [students, searchQuery]);

  const selectedStudent = students.find(s => String(s._id || s.id) === formData.studentId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.studentId || !formData.dueDate || formData.amount <= 0) {
      showToast('Veuillez remplir tous les champs obligatoires', 'warning');
      return;
    }
    setLoading(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      console.error('Failed to create installment:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Nouvelle echeance" subtitle="Creer une echeance de paiement" size="md">
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <Stack gap={2}>
            <Label>Etudiant *</Label>
            {selectedStudent ? (
              <Card className="border-emerald-200 bg-emerald-50">
                <CardContent className="py-3">
                  <Flex justify="between" align="center">
                    <Stack gap={0}>
                      <Text className="font-medium">{selectedStudent.firstName} {selectedStudent.lastName}</Text>
                      <Muted className="text-xs">{selectedStudent.matricule}</Muted>
                    </Stack>
                    <Button type="button" variant="ghost" size="sm" onClick={() => { setFormData(prev => ({ ...prev, studentId: '' })); setSearchQuery(''); }}>
                      <X size={14} />
                    </Button>
                  </Flex>
                </CardContent>
              </Card>
            ) : (
              <div className="relative">
                <Input placeholder="Rechercher un etudiant..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} icon={Search} />
                {filteredStudents.length > 0 && (
                  <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-white border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {filteredStudents.map(student => (
                      <Button
                        key={student._id || student.id}
                        type="button" variant="ghost"
                        className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-3 rounded-none justify-start"
                        onClick={() => { setFormData(prev => ({ ...prev, studentId: String(student._id || student.id) })); setSearchQuery(''); }}
                      >
                        <div className="w-8 h-8 rounded-full bg-[var(--accent-primary)]/10 flex items-center justify-center">
                          <Strong className="text-xs text-[var(--accent-primary)]">{student.firstName?.[0]}{student.lastName?.[0]}</Strong>
                        </div>
                        <div>
                          <Text className="font-medium">{student.firstName} {student.lastName}</Text>
                          <Muted className="text-xs">{student.matricule}</Muted>
                        </div>
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Stack>

          <Flex gap={4}>
            <Stack gap={2} className="flex-1">
              <Label>Date d'echeance *</Label>
              <Input type="date" value={formData.dueDate} onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))} required />
            </Stack>
            <Stack gap={2} className="flex-1">
              <Label>Montant (FCFA) *</Label>
              <Input type="number" value={formData.amount} onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))} min={0} required />
            </Stack>
          </Flex>

          <Flex gap={4}>
            <Stack gap={2} className="flex-1">
              <Label>N° echeance</Label>
              <Input type="number" value={formData.installmentNumber} onChange={(e) => setFormData(prev => ({ ...prev, installmentNumber: parseInt(e.target.value) || 1 }))} min={1} />
            </Stack>
            <Stack gap={2} className="flex-1">
              <Label>Annee academique</Label>
              <Input value={formData.academicYear} onChange={(e) => setFormData(prev => ({ ...prev, academicYear: e.target.value }))} />
            </Stack>
          </Flex>

          <Stack gap={2}>
            <Label>Notes</Label>
            <Input as="textarea" rows={2} value={formData.notes} onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))} placeholder="Notes optionnelles..." />
          </Stack>

          <Flex justify="end" gap={3} className="pt-4 border-t">
            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>Annuler</Button>
            <Button type="submit" variant="primary-solid" disabled={loading || !formData.studentId}>
              {loading ? 'Creation...' : 'Creer echeance'}
            </Button>
          </Flex>
        </Stack>
      </form>
      <Toast {...toastProps} />
    </Modal>
  );
}

// ===== EDIT INSTALLMENT MODAL =====

export function EditInstallmentModal({ isOpen, onClose, installment, onSave, onMarkPaid, onCancel }) {
  const [formData, setFormData] = useState({ dueDate: '', amount: 0, notes: '' });
  const [action, setAction] = useState('edit');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (installment) {
      setFormData({
        dueDate: installment.dueDate ? new Date(installment.dueDate).toISOString().split('T')[0] : '',
        amount: installment.amount || 0,
        notes: installment.notes || '',
      });
      setAction('edit');
    }
  }, [installment]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (action === 'markPaid') {
        await onMarkPaid(installment._id || installment.id, { paidAmount: formData.amount, createPayment: true });
      } else if (action === 'cancel') {
        await onCancel(installment._id || installment.id, formData.notes);
      } else {
        const originalDate = new Date(installment.dueDate).toISOString().split('T')[0];
        if (formData.dueDate !== originalDate) {
          await onSave(installment._id || installment.id, 'reschedule', { newDueDate: formData.dueDate, notes: formData.notes });
        } else {
          await onSave(installment._id || installment.id, 'update', { amount: formData.amount, notes: formData.notes });
        }
      }
      onClose();
    } catch (error) {
      console.error('Failed to update installment:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!installment) return null;

  const statusConfig = INSTALLMENT_STATUS_CONFIG[installment.status] || INSTALLMENT_STATUS_CONFIG.pending;
  const canEdit = installment.status !== 'paid' && installment.status !== 'cancelled';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Echeance #${installment.installmentNumber}`} subtitle={installment.academicYear} size="md">
      <form onSubmit={handleSubmit}>
        <Stack gap={6}>
          <Flex justify="between" align="center" className="pb-4 border-b">
            <Stack gap={1}>
              <Muted>Statut actuel</Muted>
              <Badge variant={statusConfig.variant} size="lg">{statusConfig.label}</Badge>
            </Stack>
            <Stack gap={1} className="text-right">
              <Muted>Montant</Muted>
              <Strong className="text-xl">{formatCurrency(installment.amount)}</Strong>
            </Stack>
          </Flex>

          {canEdit && (
            <Stack gap={2}>
              <Label>Action</Label>
              <Flex gap={2}>
                <Button type="button" variant={action === 'edit' ? 'primary-solid' : 'secondary'} size="sm" onClick={() => setAction('edit')}>
                  <Edit2 size={14} className="mr-1" /> Modifier
                </Button>
                <Button type="button" variant={action === 'markPaid' ? 'primary-solid' : 'secondary'} size="sm" onClick={() => setAction('markPaid')}>
                  <CheckCircle size={14} className="mr-1" /> Marquer paye
                </Button>
                <Button type="button" variant={action === 'cancel' ? 'error' : 'ghost'} size="sm" onClick={() => setAction('cancel')}>
                  <X size={14} className="mr-1" /> Annuler
                </Button>
              </Flex>
            </Stack>
          )}

          {action === 'edit' && canEdit && (
            <>
              <Stack gap={2}>
                <Label>Date d'echeance</Label>
                <Input type="date" value={formData.dueDate} onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))} />
                {formData.dueDate !== new Date(installment.dueDate).toISOString().split('T')[0] && (
                  <Muted className="text-xs text-amber-600">
                    La date sera modifiee (originale: {new Date(installment.originalDueDate || installment.dueDate).toLocaleDateString('fr-FR')})
                  </Muted>
                )}
              </Stack>
              <Stack gap={2}>
                <Label>Montant (FCFA)</Label>
                <Input type="number" value={formData.amount} onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))} />
              </Stack>
            </>
          )}

          {action === 'markPaid' && (
            <Stack gap={2}>
              <Label>Montant paye (FCFA)</Label>
              <Input type="number" value={formData.amount} onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))} />
              <Muted className="text-xs">Un paiement valide sera cree automatiquement pour ce montant.</Muted>
            </Stack>
          )}

          {action === 'cancel' && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="py-3">
                <Text className="text-red-700">Cette echeance sera annulee. Cette action est irreversible.</Text>
              </CardContent>
            </Card>
          )}

          <Stack gap={2}>
            <Label>Notes</Label>
            <Input as="textarea" rows={2} value={formData.notes} onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))} placeholder="Raison de la modification..." />
          </Stack>

          <Flex justify="end" gap={3} className="pt-4 border-t">
            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>Annuler</Button>
            {canEdit && (
              <Button type="submit" variant={action === 'cancel' ? 'error' : 'primary-solid'} disabled={loading}>
                {loading ? 'Enregistrement...' : action === 'cancel' ? 'Confirmer annulation' : 'Enregistrer'}
              </Button>
            )}
          </Flex>
        </Stack>
      </form>
    </Modal>
  );
}
