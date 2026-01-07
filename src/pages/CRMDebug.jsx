// Composant temporaire pour débugger et nettoyer les doublons
import React from 'react';
import { useCrmStore } from '../store/crmStore';

export default function CRMDebug() {
  const { contacts } = useCrmStore();

  const removeDuplicates = () => {
    const { contacts, updateContact, deleteContact } = useCrmStore.getState();

    // Grouper par email
    const contactsByEmail = {};
    contacts.forEach(contact => {
      if (!contactsByEmail[contact.email]) {
        contactsByEmail[contact.email] = [];
      }
      contactsByEmail[contact.email].push(contact);
    });

    // Supprimer les doublons
    let removed = 0;
    Object.values(contactsByEmail).forEach(duplicates => {
      if (duplicates.length > 1) {
        // Garder le premier, supprimer les autres
        duplicates.slice(1).forEach(duplicate => {
          deleteContact(duplicate.id);
          removed++;
        });
      }
    });

    console.log(`${removed} doublons supprimés!`);
    window.location.reload();
  };

  // Trouver les doublons
  const duplicates = {};
  contacts.forEach(contact => {
    if (!duplicates[contact.email]) {
      duplicates[contact.email] = [];
    }
    duplicates[contact.email].push(contact);
  });

  const duplicateEmails = Object.entries(duplicates).filter(([email, contacts]) => contacts.length > 1);

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">CRM Debug</h1>

      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h2 className="font-semibold text-lg mb-4">Statistiques</h2>
        <p>Total contacts: {contacts.length}</p>
        <p>Emails en doublon: {duplicateEmails.length}</p>
      </div>

      {duplicateEmails.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
          <h2 className="font-semibold text-lg mb-4 text-yellow-900">Doublons détectés</h2>
          {duplicateEmails.map(([email, contacts]) => (
            <div key={email} className="mb-2">
              <p className="font-medium">{email}</p>
              <p className="text-sm text-gray-600">
                {contacts.length} occurrences - IDs: {contacts.map(c => c.id).join(', ')}
              </p>
            </div>
          ))}

          <button
            onClick={removeDuplicates}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700"
          >
            Supprimer les doublons
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h2 className="font-semibold text-lg mb-4">Liste complète des contacts</h2>
        <div className="space-y-2">
          {contacts.map(contact => (
            <div key={contact.id} className="p-3 bg-gray-50 rounded-lg">
              <p className="font-medium">{contact.firstName} {contact.lastName}</p>
              <p className="text-sm text-gray-600">{contact.email}</p>
              <p className="text-xs text-gray-500">ID: {contact.id}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
