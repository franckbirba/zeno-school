import { useAdmissionsStore } from '../store/admissionsStore';
import TemplateManager from '../components/TemplateManager';

export default function Templates() {
  const {
    messageTemplates,
    addMessageTemplate,
    updateMessageTemplate,
    deleteMessageTemplate,
    duplicateMessageTemplate,
  } = useAdmissionsStore();

  const handleSave = (templateData, existingId) => {
    if (existingId) {
      // Update existing template
      updateMessageTemplate(existingId, templateData);
    } else {
      // Create new template
      addMessageTemplate(templateData);
    }
  };

  const handleDelete = (templateId) => {
    deleteMessageTemplate(templateId);
  };

  const handleDuplicate = (template) => {
    duplicateMessageTemplate(template.id);
  };

  return (
    <TemplateManager
      templates={messageTemplates}
      onSave={handleSave}
      onDelete={handleDelete}
      onDuplicate={handleDuplicate}
    />
  );
}
