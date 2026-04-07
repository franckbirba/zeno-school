import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { apiService } from '../../../services/apiService';
import useNavigationStore from '../../../store/navigationStore';
import { useConfirmDialog } from '../../../components/ui';

const DEFAULT_SIGNERS = [
  { id: 1, name: 'Etudiant', color: '#3b82f6', emailField: 'email' },
  { id: 2, name: 'Representant Legal', color: '#10b981', emailField: 'legalGuardian.email' },
  { id: 3, name: 'Representant Financier', color: '#f59e0b', emailField: 'financialGuardian.email' },
  { id: 4, name: 'Directeur', color: '#8b5cf6', emailField: 'director.email' },
  { id: 5, name: 'Partenaire', color: '#ec4899', emailField: 'partner.email' },
];

// Name-based signer resolution (works regardless of signer ID assignment)
const FIELD_SIGNER_MAP = {
  'signature_student': 'Etudiant',
  'signature_legal_guardian': 'Representant Legal',
  'signature_financial_guardian': 'Representant Financier',
  'signature_director': 'Directeur',
  'signature_partner': 'Partenaire',
};
const CATEGORY_SIGNER_MAP = {
  guardian: 'Representant Legal',
  financial: 'Representant Financier',
};

const CUSTOM_SIGNER_COLORS = ['#06b6d4', '#84cc16', '#f97316', '#14b8a6', '#a855f7', '#e11d48'];

export default function useTemplateBuilder() {
  // PDF State
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfBase64, setPdfBase64] = useState(null);
  const [pdfDataUrl, setPdfDataUrl] = useState(null);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pdfDimensions, setPdfDimensions] = useState({ width: 0, height: 0 });

  // Field Management State
  const [crmFields, setCrmFields] = useState([]);
  const [placedFields, setPlacedFields] = useState([]);
  const [selectedCrmField, setSelectedCrmField] = useState(null);
  const [hoveredField, setHoveredField] = useState(null);
  const [selectedPlacedField, setSelectedPlacedField] = useState(null);

  // Signers State
  const [signers, setSigners] = useState(DEFAULT_SIGNERS);
  const [selectedSigner, setSelectedSigner] = useState(1);

  // Drawing State
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState(null);
  const [drawEnd, setDrawEnd] = useState(null);

  // Drag and Resize State
  const [isDragging, setIsDragging] = useState(false);
  const [draggedField, setDraggedField] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isResizing, setIsResizing] = useState(false);
  const [resizeField, setResizeField] = useState(null);
  const [resizeHandle, setResizeHandle] = useState(null);
  const [resizeStart, setResizeStart] = useState(null);

  // UI State
  const [zoom, setZoom] = useState(1);
  const [templateName, setTemplateName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);

  // Template Management State
  const [editingTemplateId, setEditingTemplateId] = useState(null);

  // Navigation Store
  const { consumeParams } = useNavigationStore();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  // Refs
  const pdfCanvasRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const containerRef = useRef(null);
  const renderTaskRef = useRef(null);
  const hasCheckedNavParams = useRef(false);

  // --- Utility functions ---

  const getSignerById = useCallback((signerId) => {
    return signers.find(s => s.id === signerId) || signers[0];
  }, [signers]);

  const hexToRgba = (hex, alpha) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const getFieldDisplayLabel = useCallback((field) => {
    const fieldId = field.crmFieldId || field.name;
    const crmField = crmFields.find(f => f.id === fieldId);
    return crmField?.name || field.name || fieldId || 'Unknown';
  }, [crmFields]);

  // Resolve the auto-assigned signer for a CRM field by NAME (not ID)
  // Works correctly even when signers are re-indexed from a loaded template
  const getAutoSignerForField = useCallback((field) => {
    if (!field) return null;
    const targetName = FIELD_SIGNER_MAP[field.id] || CATEGORY_SIGNER_MAP[field.category];
    if (!targetName) return null;
    return signers.find(s => s.name === targetName) || null;
  }, [signers]);

  const getResizeHandle = (field, x, y, canvas) => {
    const handleSize = 8;
    const fx = field.x * canvas.width;
    const fy = field.y * canvas.height;
    const fw = field.w * canvas.width;
    const fh = field.h * canvas.height;

    if (Math.abs(x - fx) < handleSize && Math.abs(y - fy) < handleSize) return 'nw';
    if (Math.abs(x - (fx + fw)) < handleSize && Math.abs(y - fy) < handleSize) return 'ne';
    if (Math.abs(x - fx) < handleSize && Math.abs(y - (fy + fh)) < handleSize) return 'sw';
    if (Math.abs(x - (fx + fw)) < handleSize && Math.abs(y - (fy + fh)) < handleSize) return 'se';
    if (Math.abs(x - fx) < handleSize && y > fy && y < fy + fh) return 'w';
    if (Math.abs(x - (fx + fw)) < handleSize && y > fy && y < fy + fh) return 'e';
    if (Math.abs(y - fy) < handleSize && x > fx && x < fx + fw) return 'n';
    if (Math.abs(y - (fy + fh)) < handleSize && x > fx && x < fx + fw) return 's';
    return null;
  };

  // --- Effects ---

  useEffect(() => { loadCrmFields(); }, []);

  useEffect(() => {
    if (hasCheckedNavParams.current) return;
    hasCheckedNavParams.current = true;
    const params = consumeParams();
    if (params.templateId) {
      const templateToEdit = params.template || { id: params.templateId, docusealId: params.templateId };
      handleEditTemplate(templateToEdit);
    }
  }, []);

  useEffect(() => {
    if (pdfDoc && pdfCanvasRef.current) renderPdfPage();
  }, [pdfDoc, currentPage, zoom]);

  useEffect(() => {
    if (overlayCanvasRef.current && pdfDimensions.width > 0) drawFieldOverlays();
  }, [placedFields, currentPage, zoom, hoveredField, selectedPlacedField, isDrawing, drawStart, drawEnd, isDragging, draggedField, isResizing, resizeField, crmFields]);

  useEffect(() => {
    if (pdfCanvasRef.current && overlayCanvasRef.current) {
      const pdfCanvas = pdfCanvasRef.current;
      const overlayCanvas = overlayCanvasRef.current;
      overlayCanvas.width = pdfCanvas.width;
      overlayCanvas.height = pdfCanvas.height;
      drawFieldOverlays();
    }
  }, [pdfDimensions, zoom, currentPage]);

  // --- API Functions ---

  const loadCrmFields = async () => {
    try {
      setLoading(true);
      const response = await apiService.getContactFields();
      if (response && response.fields) {
        const transformedFields = response.fields.map(field => ({
          id: field.name, name: field.label, category: field.category,
          type: field.type === 'signature' ? 'signature' : field.type === 'date' ? 'date' : field.type === 'boolean' ? 'checkbox' : 'text',
          required: false,
        }));
        const signatureFields = [
          { id: 'signature_student', name: 'Signature Etudiant', category: 'signatures', type: 'signature', required: false },
          { id: 'signature_legal_guardian', name: 'Signature Representant Legal', category: 'signatures', type: 'signature', required: false },
          { id: 'signature_financial_guardian', name: 'Signature Representant Financier', category: 'signatures', type: 'signature', required: false },
          { id: 'signature_director', name: 'Signature Directeur', category: 'signatures', type: 'signature', required: false },
          { id: 'signature_partner', name: 'Signature Partenaire', category: 'signatures', type: 'signature', required: false },
          { id: 'date_signature', name: 'Date de Signature', category: 'signatures', type: 'date', required: false },
        ];
        setCrmFields([...transformedFields, ...signatureFields]);
      } else {
        throw new Error('Invalid response format from API');
      }
    } catch (err) {
      console.error('Error loading CRM fields:', err);
      setError('Failed to load CRM fields from API');
      setCrmFields([
        { id: 'firstName', name: 'Prenom', category: 'base', type: 'text', required: true },
        { id: 'lastName', name: 'Nom', category: 'base', type: 'text', required: true },
        { id: 'email', name: 'Email', category: 'base', type: 'text', required: true },
        { id: 'phone', name: 'Telephone', category: 'base', type: 'text', required: false },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleEditTemplate = async (template) => {
    setLoading(true);
    setError(null);
    try {
      const fullTemplate = await apiService.request(`/docuseal/templates/${template.id}`);
      const versionMatch = fullTemplate.name.match(/v(\d+)$/);
      const nextVersion = versionMatch ? parseInt(versionMatch[1]) + 1 : 2;
      const suggestedName = versionMatch
        ? fullTemplate.name.replace(/v\d+$/, `v${nextVersion}`)
        : `${fullTemplate.name} v${nextVersion}`;

      setTemplateName(suggestedName);
      setEditingTemplateId(fullTemplate.id);

      const submitterUuidToSignerId = {};
      if (fullTemplate.submitters && fullTemplate.submitters.length > 0) {
        const loadedSigners = fullTemplate.submitters.map((sub, idx) => {
          const signerId = idx + 1;
          submitterUuidToSignerId[sub.uuid] = signerId;
          return {
            id: signerId, name: sub.name || `Signer ${idx + 1}`,
            color: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][idx % 5],
            emailField: sub.email_field || 'email', uuid: sub.uuid,
          };
        });
        // Add back any missing default signers so they're available for new fields
        const loadedNames = new Set(loadedSigners.map(s => s.name));
        let nextId = Math.max(...loadedSigners.map(s => s.id), 0) + 1;
        const missingDefaults = DEFAULT_SIGNERS
          .filter(ds => !loadedNames.has(ds.name))
          .map(ds => ({ ...ds, id: nextId++ }));
        setSigners([...loadedSigners, ...missingDefaults]);
      }

      if (fullTemplate.fields && Array.isArray(fullTemplate.fields)) {
        const loadedFields = fullTemplate.fields.map(field => {
          const area = field.areas?.[0] || {};
          return {
            id: `field-${Date.now()}-${Math.random()}`,
            crmFieldId: field.name, name: field.name,
            type: field.type || 'text',
            signerId: submitterUuidToSignerId[field.submitter_uuid] || 1,
            page: (area.page !== undefined ? area.page : 0) + 1,
            x: area.x || 0, y: area.y || 0, w: area.w || 0.2, h: area.h || 0.03,
            required: field.required !== false, docusealUuid: field.uuid,
          };
        });
        setPlacedFields(loadedFields);
      }

      if (fullTemplate.hasStoredPdf) {
        const pdfResponse = await apiService.request(`/docuseal/templates/${fullTemplate.id}/pdf`);
        if (pdfResponse.success && pdfResponse.pdfBase64) {
          const dataUrl = `data:application/pdf;base64,${pdfResponse.pdfBase64}`;
          setPdfDataUrl(dataUrl);
          setPdfBase64(pdfResponse.pdfBase64);
          setPdfFile({ name: pdfResponse.originalFilename || `${fullTemplate.name}.pdf`, type: 'application/pdf' });

          const pdfjsLib = window.pdfjsLib;
          if (pdfjsLib) {
            const pdfData = Uint8Array.from(atob(pdfResponse.pdfBase64), c => c.charCodeAt(0));
            const doc = await pdfjsLib.getDocument({ data: pdfData }).promise;
            setPdfDoc(doc);
            setNumPages(doc.numPages);
            setCurrentStep(2);
            setSuccess(`Template "${fullTemplate.name}" charge avec son PDF et ${fullTemplate.fields?.length || 0} champs.`);
          }
        }
      } else {
        setCurrentStep(1);
        setSuccess(`Template "${fullTemplate.name}" charge. Uploadez le PDF original pour modifier les champs.`);
      }
    } catch (err) {
      console.error('Error loading template for editing:', err);
      setError(`Erreur lors du chargement: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTemplate = (template) => {
    showConfirm({
      title: 'Supprimer le template',
      message: `Etes-vous sur de vouloir supprimer le template "${template.name}" ?`,
      variant: 'danger',
      onConfirm: async () => {
        try {
          await apiService.delete(`/docuseal/templates/${template.id}`);
          setSuccess(`Template "${template.name}" supprime`);
        } catch (err) {
          console.error('Error deleting template:', err);
          setError(`Erreur lors de la suppression: ${err.message}`);
        }
      }
    });
  };

  // --- PDF Rendering ---

  const renderPdfPage = async () => {
    const canvas = pdfCanvasRef.current;
    if (!canvas || !pdfDoc) return;
    try {
      if (renderTaskRef.current) { renderTaskRef.current.cancel(); renderTaskRef.current = null; }
      const page = await pdfDoc.getPage(currentPage);
      const viewport = page.getViewport({ scale: 1.0 });
      setPdfDimensions({ width: viewport.width, height: viewport.height });
      const scaledViewport = page.getViewport({ scale: zoom });
      canvas.width = scaledViewport.width;
      canvas.height = scaledViewport.height;
      renderTaskRef.current = page.render({ canvasContext: canvas.getContext('2d'), viewport: scaledViewport });
      await renderTaskRef.current.promise;
      renderTaskRef.current = null;
    } catch (err) {
      if (err.name === 'RenderingCancelledException') return;
      console.error('Error rendering PDF page:', err);
      setError('Failed to render PDF page: ' + err.message);
    }
  };

  // --- Canvas Drawing ---

  const drawFieldOverlays = () => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    placedFields
      .filter(field => field.page === currentPage)
      .forEach(field => {
        const isSelected = selectedPlacedField === field.id;
        const isHovered = hoveredField === field.id;
        const isDraggingThis = isDragging && draggedField?.id === field.id;
        const signer = getSignerById(field.signerId);
        const signerColor = signer?.color || '#3b82f6';

        const x = field.x * canvas.width;
        const y = field.y * canvas.height;
        const w = field.w * canvas.width;
        const h = field.h * canvas.height;

        if (isDraggingThis) { ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3; ctx.setLineDash([5, 5]); }
        else if (isSelected) { ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3; ctx.setLineDash([]); }
        else if (isHovered) { ctx.strokeStyle = signerColor; ctx.lineWidth = 3; ctx.setLineDash([]); }
        else { ctx.strokeStyle = signerColor; ctx.lineWidth = 2; ctx.setLineDash([]); }
        ctx.strokeRect(x, y, w, h);

        if (isDraggingThis) ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
        else if (isSelected) ctx.fillStyle = 'rgba(245, 158, 11, 0.2)';
        else ctx.fillStyle = hexToRgba(signerColor, 0.15);
        ctx.fillRect(x, y, w, h);

        // Signer badge
        const badgeRadius = 6;
        ctx.beginPath();
        ctx.arc(x + w - badgeRadius - 3, y + badgeRadius + 3, badgeRadius, 0, 2 * Math.PI);
        ctx.fillStyle = signerColor; ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();

        // Labels
        ctx.fillStyle = isDraggingThis ? '#047857' : isSelected ? '#92400e' : signerColor;
        ctx.font = `bold ${Math.max(10, 12 * zoom)}px Inter, sans-serif`;
        ctx.fillText(getFieldDisplayLabel(field), x + 5, y + 15);
        ctx.font = `${Math.max(8, 10 * zoom)}px Inter, sans-serif`;
        ctx.fillStyle = '#666';
        ctx.fillText(`-> ${signer?.name || 'Non assigne'}`, x + 5, y + 28);

        // Resize handles
        if (isSelected && !isDragging) {
          const hs = 8;
          ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
          [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([hx, hy]) => {
            ctx.fillRect(hx - hs/2, hy - hs/2, hs, hs);
            ctx.strokeRect(hx - hs/2, hy - hs/2, hs, hs);
          });
          [[x + w/2, y], [x + w/2, y + h], [x, y + h/2], [x + w, y + h/2]].forEach(([hx, hy]) => {
            ctx.fillRect(hx - hs/2, hy - hs/2, hs, hs);
            ctx.strokeRect(hx - hs/2, hy - hs/2, hs, hs);
          });
        }
      });

    // Drawing rectangle
    if (isDrawing && drawStart && drawEnd) {
      const x = Math.min(drawStart.x, drawEnd.x);
      const y = Math.min(drawStart.y, drawEnd.y);
      const w = Math.abs(drawEnd.x - drawStart.x);
      const h = Math.abs(drawEnd.y - drawStart.y);
      ctx.strokeStyle = '#013AFB'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
      ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = 'rgba(1, 58, 251, 0.1)'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#013AFB'; ctx.font = `${Math.max(10, 11 * zoom)}px Inter, sans-serif`;
      ctx.fillText(`${Math.round(w)}x${Math.round(h)}`, x + 5, y - 5);
    }
  };

  // --- Mouse Handlers ---

  const handleMouseDown = (e) => {
    const canvas = overlayCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (selectedPlacedField) {
      const field = placedFields.find(f => f.id === selectedPlacedField && f.page === currentPage);
      if (field) {
        const handle = getResizeHandle(field, x, y, canvas);
        if (handle) {
          setIsResizing(true); setResizeField(field); setResizeHandle(handle);
          setResizeStart({ x, y, fieldX: field.x, fieldY: field.y, fieldW: field.w, fieldH: field.h });
          return;
        }
      }
    }

    const clickedField = placedFields.find(field => {
      if (field.page !== currentPage) return false;
      const fx = field.x * canvas.width, fy = field.y * canvas.height;
      const fw = field.w * canvas.width, fh = field.h * canvas.height;
      return x >= fx && x <= fx + fw && y >= fy && y <= fy + fh;
    });

    if (clickedField) {
      setSelectedPlacedField(clickedField.id);
      setSelectedCrmField(null);
      setIsDragging(true);
      setDraggedField(clickedField);
      setDragOffset({ x: x - clickedField.x * canvas.width, y: y - clickedField.y * canvas.height });
      return;
    }

    if (!selectedCrmField) {
      setError('Please select a field from the list first');
      setSelectedPlacedField(null);
      return;
    }

    setIsDrawing(true);
    setDrawStart({ x, y });
    setDrawEnd({ x, y });
    setSelectedPlacedField(null);
  };

  const handleMouseMove = (e) => {
    const canvas = overlayCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (isResizing && resizeField && resizeStart) {
      const minSize = 0.02;
      const dx = (x - resizeStart.x) / canvas.width;
      const dy = (y - resizeStart.y) / canvas.height;
      let newX = resizeStart.fieldX, newY = resizeStart.fieldY;
      let newW = resizeStart.fieldW, newH = resizeStart.fieldH;

      switch (resizeHandle) {
        case 'nw': newX += dx; newY += dy; newW -= dx; newH -= dy; break;
        case 'ne': newY += dy; newW += dx; newH -= dy; break;
        case 'sw': newX += dx; newW -= dx; newH += dy; break;
        case 'se': newW += dx; newH += dy; break;
        case 'n': newY += dy; newH -= dy; break;
        case 's': newH += dy; break;
        case 'w': newX += dx; newW -= dx; break;
        case 'e': newW += dx; break;
      }

      if (newW >= minSize && newH >= minSize) {
        setPlacedFields(placedFields.map(f => f.id === resizeField.id ? { ...f, x: newX, y: newY, w: newW, h: newH } : f));
      }
      return;
    }

    if (isDragging && draggedField) {
      const newX = (x - dragOffset.x) / canvas.width;
      const newY = (y - dragOffset.y) / canvas.height;
      const clampedX = Math.max(0, Math.min(1 - draggedField.w, newX));
      const clampedY = Math.max(0, Math.min(1 - draggedField.h, newY));
      setPlacedFields(placedFields.map(f => f.id === draggedField.id ? { ...f, x: clampedX, y: clampedY } : f));
      return;
    }

    if (isDrawing) { setDrawEnd({ x, y }); return; }

    const hoveredFieldId = placedFields.find(field => {
      if (field.page !== currentPage) return false;
      const fx = field.x * canvas.width, fy = field.y * canvas.height;
      const fw = field.w * canvas.width, fh = field.h * canvas.height;
      return x >= fx && x <= fx + fw && y >= fy && y <= fy + fh;
    })?.id;
    setHoveredField(hoveredFieldId || null);
  };

  const handleMouseUp = () => {
    if (isResizing) {
      setIsResizing(false); setResizeField(null); setResizeHandle(null); setResizeStart(null);
      return;
    }
    if (isDragging) {
      setIsDragging(false); setDraggedField(null); setDragOffset({ x: 0, y: 0 });
      return;
    }
    if (!isDrawing || !drawStart || !drawEnd) return;

    const canvas = overlayCanvasRef.current;
    const x = Math.min(drawStart.x, drawEnd.x);
    const y = Math.min(drawStart.y, drawEnd.y);
    const w = Math.abs(drawEnd.x - drawStart.x);
    const h = Math.abs(drawEnd.y - drawStart.y);

    if (w < 30 || h < 20) {
      setError('Field area too small. Please draw a larger rectangle.');
      setIsDrawing(false); setDrawStart(null); setDrawEnd(null);
      return;
    }

    // Inline signer resolution (avoids stale closure from useCallback)
    const targetSignerName = FIELD_SIGNER_MAP[selectedCrmField.id] || CATEGORY_SIGNER_MAP[selectedCrmField.category];
    const resolvedSigner = targetSignerName ? signers.find(s => s.name === targetSignerName) : null;
    const fieldSignerId = resolvedSigner ? resolvedSigner.id : selectedSigner;

    setPlacedFields([...placedFields, {
      id: `field-${Date.now()}`,
      crmFieldId: selectedCrmField.id, name: selectedCrmField.name,
      type: selectedCrmField.type, signerId: fieldSignerId,
      page: currentPage,
      x: x / canvas.width, y: y / canvas.height,
      w: w / canvas.width, h: h / canvas.height,
    }]);
    setSelectedCrmField(null);
    setIsDrawing(false); setDrawStart(null); setDrawEnd(null); setError(null);
  };

  // --- Actions ---

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') { setError('Please upload a PDF file'); return; }

    setPdfFile(file); setError(null); setLoading(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target.result.split(',')[1];
        setPdfBase64(base64); setPdfDataUrl(e.target.result);
      };
      reader.readAsDataURL(file);

      const pdfjsLib = window.pdfjsLib;
      if (!pdfjsLib) throw new Error('PDF.js library not loaded');
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      setPdfDoc(pdf); setNumPages(pdf.numPages); setCurrentPage(1); setCurrentStep(2);
    } catch (err) {
      console.error('Error loading PDF:', err);
      setError('Failed to load PDF file: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Select a CRM field and auto-assign the correct signer by name
  const selectCrmField = useCallback((field) => {
    setSelectedCrmField(field);
    if (field) {
      const targetName = FIELD_SIGNER_MAP[field.id] || CATEGORY_SIGNER_MAP[field.category];
      const match = targetName ? signers.find(s => s.name === targetName) : null;
      setSelectedSigner(match?.id || 1);
    }
  }, [signers]);

  const addCustomSigner = useCallback((name) => {
    const maxId = Math.max(...signers.map(s => s.id), 0);
    const newId = maxId + 1;
    const colorIdx = (signers.length - DEFAULT_SIGNERS.length) % CUSTOM_SIGNER_COLORS.length;
    setSigners(prev => [...prev, {
      id: newId, name,
      color: CUSTOM_SIGNER_COLORS[colorIdx],
      emailField: null, // resolved at send time from CRM contact
      custom: true,
    }]);
    return newId;
  }, [signers]);

  const removeCustomSigner = useCallback((signerId) => {
    const signer = signers.find(s => s.id === signerId);
    if (!signer?.custom) return;
    setSigners(prev => prev.filter(s => s.id !== signerId));
    setPlacedFields(prev => prev.map(f => f.signerId === signerId ? { ...f, signerId: 1 } : f));
  }, [signers]);

  const deleteField = (fieldId) => {
    setPlacedFields(placedFields.filter(f => f.id !== fieldId));
    setHoveredField(null); setSelectedPlacedField(null);
  };

  const updateFieldSigner = (fieldId, newSignerId) => {
    setPlacedFields(placedFields.map(f => f.id === fieldId ? { ...f, signerId: newSignerId } : f));
  };

  const handleSubmitTemplate = async () => {
    if (!templateName.trim()) { setError('Veuillez entrer un nom de template'); return; }
    if (placedFields.length === 0) { setError('Veuillez ajouter au moins un champ au template'); return; }

    setLoading(true); setError(null);
    try {
      if (editingTemplateId) {
        try { await apiService.delete(`/docuseal/templates/${editingTemplateId}`); } catch (deleteErr) { /* continue */ }
      }

      const usedSignerIds = new Set(placedFields.map(f => f.signerId).filter(Boolean));
      const activeSigners = signers.filter(s => usedSignerIds.has(s.id)).map(s => ({ id: s.id, name: s.name, emailField: s.emailField }));
      const finalSigners = activeSigners.length > 0 ? activeSigners : [{ id: signers[0].id, name: signers[0].name, emailField: signers[0].emailField }];

      const templateData = {
        name: templateName, pdfBase64,
        signers: finalSigners,
        fields: placedFields.map(field => ({
          name: field.crmFieldId,
          type: field.type === 'signature' ? 'signature' : 'text',
          signerId: field.signerId || finalSigners[0].id,
          page: field.page - 1, x: field.x, y: field.y, w: field.w, h: field.h,
        })),
        parentTemplateId: editingTemplateId || null,
        originalFilename: pdfFile?.name || 'template.pdf',
      };

      await apiService.request('/docuseal/templates', { method: 'POST', body: JSON.stringify(templateData) });
      setSuccess(editingTemplateId ? `Template "${templateName}" mis a jour avec succes!` : `Template "${templateName}" cree avec succes!`);
      setCurrentStep(4);
      setTimeout(() => resetForm(), 2000);
    } catch (err) {
      console.error('Error creating template:', err);
      setError(err.message || 'Echec de la creation du template');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setPdfFile(null); setPdfBase64(null); setPdfDataUrl(null);
    setPlacedFields([]); setTemplateName(''); setCurrentStep(1);
    setCurrentPage(1); setSuccess(null); setError(null);
    setEditingTemplateId(null); setSigners(DEFAULT_SIGNERS);
  };

  // --- Derived Data ---

  const filteredCrmFields = useMemo(() =>
    crmFields.filter(field =>
      field.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      field.id.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  [crmFields, searchQuery]);

  const groupedFields = useMemo(() =>
    filteredCrmFields.reduce((acc, field) => {
      if (!acc[field.category]) acc[field.category] = [];
      acc[field.category].push(field);
      return acc;
    }, {}),
  [filteredCrmFields]);

  const categoryLabels = {
    base: 'Informations de base', personal: 'Informations personnelles',
    education: 'Education', health: 'Sante',
    address: 'Adresse', professional: 'Professionnel',
    guardian: 'Representant Legal', financial: 'Representant Financier',
    fillout: 'Donnees Fillout', metadata: 'Metadonnees',
    signatures: 'Signatures',
  };

  const signerOptions = useMemo(() =>
    signers.map(s => ({ value: s.id, label: s.name })),
  [signers]);

  return {
    // PDF State
    pdfFile, numPages, currentPage, setCurrentPage,
    // Field State
    placedFields, selectedCrmField, setSelectedCrmField,
    hoveredField, setHoveredField, selectedPlacedField, setSelectedPlacedField,
    // Signers
    signers, selectedSigner, setSelectedSigner, signerOptions,
    // Interaction State
    isDrawing, isDragging, isResizing,
    // UI State
    zoom, setZoom, templateName, setTemplateName, searchQuery, setSearchQuery,
    loading, error, setError, success, currentStep, editingTemplateId,
    // Refs
    pdfCanvasRef, overlayCanvasRef, containerRef,
    // Derived
    groupedFields, categoryLabels, getSignerById, getFieldDisplayLabel, getAutoSignerForField,
    // Confirm dialog
    dialogProps,
    // Actions
    handleFileUpload, handleMouseDown, handleMouseMove, handleMouseUp,
    deleteField, updateFieldSigner, handleSubmitTemplate, handleDeleteTemplate, resetForm,
    selectCrmField, addCustomSigner, removeCustomSigner,
  };
}
