import { useState, useCallback } from 'react';
import { useEntityDetail } from '../../../hooks';
import { useCrmStore } from '../../../store/crmStore';
import { useApiStore } from '../../../store/apiStore';
import { useURLTab } from '../../../hooks/useURLState';

/**
 * Custom hook for ContactDetail page.
 * Handles entity resolution, editing state, and contact-specific data.
 */
export default function useContactDetail() {
  const { entity: contact, loading, id, navigate, storeData } = useEntityDetail({
    store: useCrmStore,
    dataKey: 'contacts',
    fetchAction: 'loadUnifiedContacts',
  });

  const { getContactHistory, getDocumentsByContact, updateContact } = storeData;
  const { students } = useApiStore();

  const [activeTab, setActiveTab] = useURLTab('info');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(null);

  // Sync formData when contact changes or editing starts
  const startEditing = useCallback(() => {
    setFormData({ ...contact });
    setIsEditing(true);
  }, [contact]);

  const cancelEditing = useCallback(() => {
    setFormData(null);
    setIsEditing(false);
  }, []);

  const handleSave = useCallback(() => {
    if (formData && contact) {
      updateContact(contact.id || contact._id, formData);
      setIsEditing(false);
      setFormData(null);
    }
  }, [formData, contact, updateContact]);

  const updateField = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const updateNestedField = useCallback((parent, field, value) => {
    setFormData(prev => ({
      ...prev,
      [parent]: { ...(prev[parent] || {}), [field]: value },
    }));
  }, []);

  // Derived data
  const history = contact ? getContactHistory(contact.id || contact._id) : [];
  const documents = contact ? getDocumentsByContact(contact.id || contact._id) : [];
  const isStudent = contact?.type === 'student' || contact?.type === 'candidate';
  const linkedStudent = contact?.linkedStudentId
    ? students.find(s => (s.id || s._id) === contact.linkedStudentId)
    : null;

  return {
    contact,
    loading,
    id,
    navigate,
    activeTab,
    setActiveTab,
    isEditing,
    formData,
    startEditing,
    cancelEditing,
    handleSave,
    updateField,
    updateNestedField,
    history,
    documents,
    isStudent,
    linkedStudent,
    students,
  };
}
