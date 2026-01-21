/**
 * Utility to migrate data from localStorage to MongoDB
 * Run this once to transfer all existing data to the database
 */

import { getApiUrl } from '../config/api';

const API_BASE_URL = `${getApiUrl()}/api`;

export const migrateLocalStorageToMongo = async () => {
  const results = {
    students: { success: 0, failed: 0, errors: [] },
    promotions: { success: 0, failed: 0, errors: [] },
    modules: { success: 0, failed: 0, errors: [] },
    candidates: { success: 0, failed: 0, errors: [] },
    contacts: { success: 0, failed: 0, errors: [] },
    attendance: { success: 0, failed: 0, errors: [] },
    grades: { success: 0, failed: 0, errors: [] },
    payments: { success: 0, failed: 0, errors: [] },
    events: { success: 0, failed: 0, errors: [] },
  };

  console.log('🚀 Starting migration from localStorage to MongoDB...\n');

  try {
    // Helper function to migrate an entity
    const migrateEntity = async (entityName, storageKey, endpoint) => {
      const dataStr = localStorage.getItem(storageKey);
      if (!dataStr) {
        console.log(`⚠️  No ${entityName} found in localStorage`);
        return;
      }

      try {
        const data = JSON.parse(dataStr);
        const items = Array.isArray(data) ? data : data[entityName] || [];

        if (items.length === 0) {
          console.log(`⚠️  No ${entityName} to migrate`);
          return;
        }

        console.log(`📦 Migrating ${items.length} ${entityName}...`);

        // For bulk import endpoints
        if (endpoint.includes('bulk-import')) {
          const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ [entityName]: items }),
          });

          if (response.ok) {
            const result = await response.json();
            results[entityName].success = result.count || items.length;
            console.log(`✅ ${entityName}: ${results[entityName].success} migrated`);
          } else {
            const error = await response.text();
            results[entityName].failed = items.length;
            results[entityName].errors.push(error);
            console.error(`❌ ${entityName}: Failed -`, error);
          }
        } else {
          // Migrate one by one
          for (const item of items) {
            try {
              // Remove local ID if it exists
              const cleanItem = { ...item };
              delete cleanItem.id;

              const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(cleanItem),
              });

              if (response.ok) {
                results[entityName].success++;
              } else {
                results[entityName].failed++;
                const error = await response.text();
                results[entityName].errors.push(`Item ${item.id || item.name}: ${error}`);
              }
            } catch (error) {
              results[entityName].failed++;
              results[entityName].errors.push(`Item ${item.id || item.name}: ${error.message}`);
            }
          }
          console.log(`✅ ${entityName}: ${results[entityName].success}/${items.length} migrated`);
        }
      } catch (error) {
        console.error(`❌ Error parsing ${entityName}:`, error);
        results[entityName].errors.push(error.message);
      }
    };

    // Migrate all entities
    await migrateEntity('students', 'students', '/students');
    await migrateEntity('promotions', 'promotions', '/promotions');
    await migrateEntity('modules', 'modules', '/modules');
    await migrateEntity('candidates', 'candidates', '/candidates/bulk-import');
    await migrateEntity('contacts', 'crm_contacts', '/contacts/bulk-import');
    await migrateEntity('attendance', 'attendance', '/attendance');
    await migrateEntity('grades', 'grades', '/grades');
    await migrateEntity('payments', 'payments', '/payments');
    await migrateEntity('events', 'events', '/events');

    console.log('\n📊 Migration Summary:');
    console.log('====================');
    Object.entries(results).forEach(([entity, stats]) => {
      if (stats.success > 0 || stats.failed > 0) {
        console.log(`${entity}:`);
        console.log(`  ✅ Success: ${stats.success}`);
        if (stats.failed > 0) {
          console.log(`  ❌ Failed: ${stats.failed}`);
          stats.errors.forEach(err => console.log(`     - ${err}`));
        }
      }
    });

    console.log('\n✨ Migration complete!\n');

    // Ask if user wants to clear localStorage
    const clearLS = window.confirm(
      'Migration complete! Do you want to clear localStorage now?\n\n' +
      'Click OK to clear (recommended after successful migration)\n' +
      'Click Cancel to keep localStorage data as backup'
    );

    if (clearLS) {
      const keysToKeep = ['auth']; // Keep authentication
      const allKeys = Object.keys(localStorage);
      allKeys.forEach(key => {
        if (!keysToKeep.includes(key)) {
          localStorage.removeItem(key);
        }
      });
      console.log('🗑️  localStorage cleared (except auth)');
      window.location.reload();
    }

    return results;
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
};

// Export a function to check if migration is needed
export const needsMigration = () => {
  const hasLocalStorageData =
    localStorage.getItem('students') ||
    localStorage.getItem('promotions') ||
    localStorage.getItem('candidates') ||
    localStorage.getItem('crm_contacts');

  return !!hasLocalStorageData;
};

// Export function to run migration from console
if (typeof window !== 'undefined') {
  window.migrateToMongoDB = migrateLocalStorageToMongo;
  window.checkMigrationNeeded = needsMigration;
}
