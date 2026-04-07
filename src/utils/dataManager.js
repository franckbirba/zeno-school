/**
 * Utilitaires pour exporter/importer les données localStorage
 * Utile pour migrer les configs entre navigateurs
 */

export const exportAllData = () => {
  const data = {
    timestamp: new Date().toISOString(),
    stores: {
      'auth-storage': localStorage.getItem('auth-storage'),
      'app-storage': localStorage.getItem('app-storage'),
      'integrations-storage': localStorage.getItem('integrations-storage'),
      'forms-storage': localStorage.getItem('forms-storage'),
      'security_program_initialized': localStorage.getItem('security_program_initialized'),
      'integrations_config': localStorage.getItem('integrations_config'),
    }
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `epitech-backup-${Date.now()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const importAllData = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);

        // Restore all stores
        Object.entries(data.stores).forEach(([key, value]) => {
          if (value) {
            localStorage.setItem(key, value);
          }
        });

        resolve(data);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
};

export const clearAllData = () => {
  if (confirm('⚠️ Êtes-vous sûr de vouloir effacer toutes les données ? Cette action est irréversible.')) {
    localStorage.clear();
    window.location.reload();
  }
};
