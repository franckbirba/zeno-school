import React, { useState, useEffect, useRef } from 'react';
import {
  Upload, Plus, Trash2, Check, FileText, Save, ZoomIn, ZoomOut,
  ChevronLeft, ChevronRight, X, Search, AlertCircle, CheckCircle,
  Layers, Move, MousePointer, Grid, Eye, Download, RefreshCw
} from 'lucide-react';
import { apiService } from '../services/apiService';

/**
 * TemplateBuilder - PDF Template Editor for DocuSeal Integration
 *
 * This component allows users to:
 * 1. Upload PDF files
 * 2. Draw rectangles on PDF pages to define field positions
 * 3. Map rectangles to CRM fields (firstName, email, etc.)
 * 4. Send complete templates to DocuSeal API
 *
 * Technical approach:
 * - Uses native HTML5 Canvas for PDF rendering (no external PDF library needed)
 * - Calculates relative coordinates (0-1 range) for field positions
 * - Supports multi-page PDFs with page-specific field placement
 */
export default function TemplateBuilder() {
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

  // Signataires State
  const [signers, setSigners] = useState([
    { id: 1, name: 'Étudiant', color: '#3b82f6', emailField: 'email' },
    { id: 2, name: 'Représentant Légal', color: '#10b981', emailField: 'legalGuardian.email' },
    { id: 3, name: 'Représentant Financier', color: '#f59e0b', emailField: 'financialGuardian.email' },
  ]);
  const [selectedSigner, setSelectedSigner] = useState(1);
  const [showSignerModal, setShowSignerModal] = useState(false);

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
  const [currentStep, setCurrentStep] = useState(1); // 1: Upload, 2: Add Fields, 3: Review, 4: Save

  // Refs
  const pdfCanvasRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const containerRef = useRef(null);
  const renderTaskRef = useRef(null);

  // Load CRM fields on mount
  useEffect(() => {
    loadCrmFields();
  }, []);

  // Render PDF when file changes
  useEffect(() => {
    if (pdfDoc && pdfCanvasRef.current) {
      renderPdfPage();
    }
  }, [pdfDoc, currentPage, zoom]);

  // Re-draw field overlays when placedFields or page changes
  useEffect(() => {
    if (overlayCanvasRef.current && pdfDimensions.width > 0) {
      drawFieldOverlays();
    }
  }, [placedFields, currentPage, zoom, hoveredField, selectedPlacedField, isDrawing, drawStart, drawEnd, isDragging, draggedField, isResizing, resizeField]);

  // Sync overlay canvas dimensions with PDF canvas
  useEffect(() => {
    if (pdfCanvasRef.current && overlayCanvasRef.current) {
      const pdfCanvas = pdfCanvasRef.current;
      const overlayCanvas = overlayCanvasRef.current;
      overlayCanvas.width = pdfCanvas.width;
      overlayCanvas.height = pdfCanvas.height;
      // Redraw overlays after resizing
      drawFieldOverlays();
    }
  }, [pdfDimensions, zoom, currentPage]);

  /**
   * Load available CRM fields from API
   */
  const loadCrmFields = async () => {
    try {
      setLoading(true);

      // Fetch real CRM fields from API
      const response = await apiService.getContactFields();

      if (response && response.fields) {
        // Transform API fields to match component format
        const transformedFields = response.fields.map(field => ({
          id: field.name,
          name: field.label,
          category: field.category,
          type: field.type === 'signature' ? 'signature' :
                field.type === 'date' ? 'date' :
                field.type === 'boolean' ? 'checkbox' : 'text',
          required: false,
        }));

        // Add template-specific signature fields (managed by PDF builder, not CRM)
        const signatureFields = [
          { id: 'signature_student', name: 'Signature Étudiant', category: 'signatures', type: 'signature', required: false },
          { id: 'signature_legal_guardian', name: 'Signature Représentant Légal', category: 'signatures', type: 'signature', required: false },
          { id: 'signature_financial_guardian', name: 'Signature Représentant Financier', category: 'signatures', type: 'signature', required: false },
          { id: 'signature_director', name: 'Signature Directeur', category: 'signatures', type: 'signature', required: false },
          { id: 'signature_partner', name: 'Signature Partenaire', category: 'signatures', type: 'signature', required: false },
          { id: 'date_signature', name: 'Date de Signature', category: 'signatures', type: 'date', required: false },
        ];

        const allFields = [...transformedFields, ...signatureFields];
        setCrmFields(allFields);
        console.log(`✅ Loaded ${transformedFields.length} CRM fields + ${signatureFields.length} signature fields`);
      } else {
        throw new Error('Invalid response format from API');
      }
    } catch (err) {
      console.error('Error loading CRM fields:', err);
      setError('Failed to load CRM fields from API');

      // Fallback to minimal fields if API fails
      const fallbackFields = [
        { id: 'firstName', name: 'Prénom', category: 'base', type: 'text', required: true },
        { id: 'lastName', name: 'Nom', category: 'base', type: 'text', required: true },
        { id: 'email', name: 'Email', category: 'base', type: 'text', required: true },
        { id: 'phone', name: 'Téléphone', category: 'base', type: 'text', required: false },
      ];
      setCrmFields(fallbackFields);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle PDF file upload
   */
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file');
      return;
    }

    setPdfFile(file);
    setError(null);
    setLoading(true);

    try {
      // Read file as ArrayBuffer for PDF.js
      const arrayBuffer = await file.arrayBuffer();

      // Read file as base64 for DocuSeal submission
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target.result.split(',')[1];
        setPdfBase64(base64);
        setPdfDataUrl(e.target.result);
      };
      reader.readAsDataURL(file);

      // Load PDF with PDF.js
      const pdfjsLib = window.pdfjsLib;
      if (!pdfjsLib) {
        throw new Error('PDF.js library not loaded');
      }

      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;

      setPdfDoc(pdf);
      setNumPages(pdf.numPages);
      setCurrentPage(1);
      setCurrentStep(2);
      setLoading(false);
    } catch (err) {
      console.error('Error loading PDF:', err);
      setError('Failed to load PDF file: ' + err.message);
      setLoading(false);
    }
  };

  /**
   * Render PDF page on canvas using PDF.js
   */
  const renderPdfPage = async () => {
    const canvas = pdfCanvasRef.current;
    if (!canvas || !pdfDoc) return;

    try {
      // Cancel any ongoing render task
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }

      // Get the page
      const page = await pdfDoc.getPage(currentPage);

      // Get viewport at default scale
      const viewport = page.getViewport({ scale: 1.0 });

      // Store original dimensions for coordinate calculation
      setPdfDimensions({ width: viewport.width, height: viewport.height });

      // Calculate scaled viewport
      const scaledViewport = page.getViewport({ scale: zoom });

      // Set canvas dimensions
      canvas.width = scaledViewport.width;
      canvas.height = scaledViewport.height;

      // Render PDF page
      const renderContext = {
        canvasContext: canvas.getContext('2d'),
        viewport: scaledViewport
      };

      renderTaskRef.current = page.render(renderContext);
      await renderTaskRef.current.promise;
      renderTaskRef.current = null;
    } catch (err) {
      // Ignore errors from cancelled renders
      if (err.name === 'RenderingCancelledException') {
        return;
      }
      console.error('Error rendering PDF page:', err);
      setError('Failed to render PDF page: ' + err.message);
    }
  };

  /**
   * Get resize handle at position (if any)
   */
  const getResizeHandle = (field, x, y, canvas) => {
    const handleSize = 8;
    const fx = field.x * canvas.width;
    const fy = field.y * canvas.height;
    const fw = field.w * canvas.width;
    const fh = field.h * canvas.height;

    // Check corners
    if (Math.abs(x - fx) < handleSize && Math.abs(y - fy) < handleSize) return 'nw';
    if (Math.abs(x - (fx + fw)) < handleSize && Math.abs(y - fy) < handleSize) return 'ne';
    if (Math.abs(x - fx) < handleSize && Math.abs(y - (fy + fh)) < handleSize) return 'sw';
    if (Math.abs(x - (fx + fw)) < handleSize && Math.abs(y - (fy + fh)) < handleSize) return 'se';

    // Check edges
    if (Math.abs(x - fx) < handleSize && y > fy && y < fy + fh) return 'w';
    if (Math.abs(x - (fx + fw)) < handleSize && y > fy && y < fy + fh) return 'e';
    if (Math.abs(y - fy) < handleSize && x > fx && x < fx + fw) return 'n';
    if (Math.abs(y - (fy + fh)) < handleSize && x > fx && x < fx + fw) return 's';

    return null;
  };

  /**
   * Draw field rectangles on overlay canvas
   */
  const drawFieldOverlays = () => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw placed fields for current page
    placedFields
      .filter(field => field.page === currentPage)
      .forEach(field => {
        const isSelected = selectedPlacedField === field.id;
        const isHovered = hoveredField === field.id;
        const isDraggingThis = isDragging && draggedField?.id === field.id;

        // Convert relative coordinates back to absolute canvas coordinates
        const x = field.x * canvas.width;
        const y = field.y * canvas.height;
        const w = field.w * canvas.width;
        const h = field.h * canvas.height;

        // Draw rectangle with different styles for selected/hovered/dragging
        if (isDraggingThis) {
          ctx.strokeStyle = '#10b981'; // Green for dragging
          ctx.lineWidth = 3;
          ctx.setLineDash([5, 5]);
        } else if (isSelected) {
          ctx.strokeStyle = '#f59e0b'; // Orange for selected
          ctx.lineWidth = 3;
          ctx.setLineDash([]);
        } else if (isHovered) {
          ctx.strokeStyle = '#3b82f6'; // Blue for hovered
          ctx.lineWidth = 2;
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = '#60a5fa'; // Light blue for normal
          ctx.lineWidth = 2;
          ctx.setLineDash([]);
        }
        ctx.strokeRect(x, y, w, h);

        // Fill with semi-transparent color
        if (isDraggingThis) {
          ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
        } else if (isSelected) {
          ctx.fillStyle = 'rgba(245, 158, 11, 0.2)';
        } else if (isHovered) {
          ctx.fillStyle = 'rgba(59, 130, 246, 0.15)';
        } else {
          ctx.fillStyle = 'rgba(96, 165, 250, 0.1)';
        }
        ctx.fillRect(x, y, w, h);

        // Draw field label
        ctx.fillStyle = isDraggingThis ? '#047857' : isSelected ? '#92400e' : '#1e40af';
        ctx.font = `${Math.max(10, 12 * zoom)}px Inter, sans-serif`;
        ctx.fillText(field.name, x + 5, y + 15);

        // Draw resize handles for selected field
        if (isSelected && !isDragging) {
          const handleSize = 8;
          ctx.fillStyle = '#f59e0b';
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;

          // Corner handles
          [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([hx, hy]) => {
            ctx.fillRect(hx - handleSize/2, hy - handleSize/2, handleSize, handleSize);
            ctx.strokeRect(hx - handleSize/2, hy - handleSize/2, handleSize, handleSize);
          });

          // Edge handles
          [[x + w/2, y], [x + w/2, y + h], [x, y + h/2], [x + w, y + h/2]].forEach(([hx, hy]) => {
            ctx.fillRect(hx - handleSize/2, hy - handleSize/2, handleSize, handleSize);
            ctx.strokeRect(hx - handleSize/2, hy - handleSize/2, handleSize, handleSize);
          });
        }
      });

    // Draw current drawing rectangle
    if (isDrawing && drawStart && drawEnd) {
      const x = Math.min(drawStart.x, drawEnd.x);
      const y = Math.min(drawStart.y, drawEnd.y);
      const w = Math.abs(drawEnd.x - drawStart.x);
      const h = Math.abs(drawEnd.y - drawStart.y);

      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = 'rgba(59, 130, 246, 0.1)';
      ctx.fillRect(x, y, w, h);

      // Show dimensions
      ctx.fillStyle = '#1e40af';
      ctx.font = `${Math.max(10, 11 * zoom)}px Inter, sans-serif`;
      ctx.fillText(`${Math.round(w)}x${Math.round(h)}`, x + 5, y - 5);
    }
  };

  /**
   * Handle mouse down on canvas - resize, drag, select, or draw
   */
  const handleMouseDown = (e) => {
    const canvas = overlayCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicking on selected field's resize handle
    if (selectedPlacedField) {
      const field = placedFields.find(f => f.id === selectedPlacedField && f.page === currentPage);
      if (field) {
        const handle = getResizeHandle(field, x, y, canvas);
        if (handle) {
          setIsResizing(true);
          setResizeField(field);
          setResizeHandle(handle);
          setResizeStart({
            x,
            y,
            fieldX: field.x,
            fieldY: field.y,
            fieldW: field.w,
            fieldH: field.h
          });
          return;
        }
      }
    }

    // Check if clicking on an existing field
    const clickedField = placedFields.find(field => {
      if (field.page !== currentPage) return false;

      const fx = field.x * canvas.width;
      const fy = field.y * canvas.height;
      const fw = field.w * canvas.width;
      const fh = field.h * canvas.height;

      return x >= fx && x <= fx + fw && y >= fy && y <= fy + fh;
    });

    if (clickedField) {
      // Clicked on existing field - start drag or just select
      setSelectedPlacedField(clickedField.id);
      setSelectedCrmField(null);

      // Start drag
      const fx = clickedField.x * canvas.width;
      const fy = clickedField.y * canvas.height;
      setIsDragging(true);
      setDraggedField(clickedField);
      setDragOffset({ x: x - fx, y: y - fy });
      return;
    }

    // No field clicked - start drawing if a CRM field is selected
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

  /**
   * Handle mouse move on canvas - update resize, drag, or drawing
   */
  const handleMouseMove = (e) => {
    const canvas = overlayCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Handle resizing
    if (isResizing && resizeField && resizeStart) {
      const minSize = 0.02; // Minimum 2% of canvas size
      const dx = (x - resizeStart.x) / canvas.width;
      const dy = (y - resizeStart.y) / canvas.height;

      let newX = resizeStart.fieldX;
      let newY = resizeStart.fieldY;
      let newW = resizeStart.fieldW;
      let newH = resizeStart.fieldH;

      // Update dimensions based on handle
      switch (resizeHandle) {
        case 'nw':
          newX = resizeStart.fieldX + dx;
          newY = resizeStart.fieldY + dy;
          newW = resizeStart.fieldW - dx;
          newH = resizeStart.fieldH - dy;
          break;
        case 'ne':
          newY = resizeStart.fieldY + dy;
          newW = resizeStart.fieldW + dx;
          newH = resizeStart.fieldH - dy;
          break;
        case 'sw':
          newX = resizeStart.fieldX + dx;
          newW = resizeStart.fieldW - dx;
          newH = resizeStart.fieldH + dy;
          break;
        case 'se':
          newW = resizeStart.fieldW + dx;
          newH = resizeStart.fieldH + dy;
          break;
        case 'n':
          newY = resizeStart.fieldY + dy;
          newH = resizeStart.fieldH - dy;
          break;
        case 's':
          newH = resizeStart.fieldH + dy;
          break;
        case 'w':
          newX = resizeStart.fieldX + dx;
          newW = resizeStart.fieldW - dx;
          break;
        case 'e':
          newW = resizeStart.fieldW + dx;
          break;
      }

      // Enforce minimum size
      if (newW >= minSize && newH >= minSize) {
        setPlacedFields(placedFields.map(f =>
          f.id === resizeField.id
            ? { ...f, x: newX, y: newY, w: newW, h: newH }
            : f
        ));
      }
      return;
    }

    // Handle dragging
    if (isDragging && draggedField) {
      const newX = (x - dragOffset.x) / canvas.width;
      const newY = (y - dragOffset.y) / canvas.height;

      // Keep field within bounds
      const clampedX = Math.max(0, Math.min(1 - draggedField.w, newX));
      const clampedY = Math.max(0, Math.min(1 - draggedField.h, newY));

      setPlacedFields(placedFields.map(f =>
        f.id === draggedField.id
          ? { ...f, x: clampedX, y: clampedY }
          : f
      ));
      return;
    }

    // Handle drawing
    if (isDrawing) {
      setDrawEnd({ x, y });
      return;
    }

    // Check if hovering over a field
    const hoveredFieldId = placedFields.find(field => {
      if (field.page !== currentPage) return false;

      const fx = field.x * canvas.width;
      const fy = field.y * canvas.height;
      const fw = field.w * canvas.width;
      const fh = field.h * canvas.height;

      return x >= fx && x <= fx + fw && y >= fy && y <= fy + fh;
    })?.id;

    setHoveredField(hoveredFieldId || null);
  };

  /**
   * Handle mouse up on canvas - finish resize, drag, or drawing
   */
  const handleMouseUp = (e) => {
    // Handle resize end
    if (isResizing) {
      setIsResizing(false);
      setResizeField(null);
      setResizeHandle(null);
      setResizeStart(null);
      return;
    }

    // Handle drag end
    if (isDragging) {
      setIsDragging(false);
      setDraggedField(null);
      setDragOffset({ x: 0, y: 0 });
      return;
    }

    // Handle drawing end
    if (!isDrawing || !drawStart || !drawEnd) return;

    const canvas = overlayCanvasRef.current;
    const minWidth = 30;
    const minHeight = 20;

    const x = Math.min(drawStart.x, drawEnd.x);
    const y = Math.min(drawStart.y, drawEnd.y);
    const w = Math.abs(drawEnd.x - drawStart.x);
    const h = Math.abs(drawEnd.y - drawStart.y);

    // Validate minimum size
    if (w < minWidth || h < minHeight) {
      setError('Field area too small. Please draw a larger rectangle.');
      setIsDrawing(false);
      setDrawStart(null);
      setDrawEnd(null);
      return;
    }

    // Convert to relative coordinates (0-1 range)
    const relativeX = x / canvas.width;
    const relativeY = y / canvas.height;
    const relativeW = w / canvas.width;
    const relativeH = h / canvas.height;

    // Add field to placed fields
    const newField = {
      id: `field-${Date.now()}`,
      crmFieldId: selectedCrmField.id,
      name: selectedCrmField.name,
      type: selectedCrmField.type,
      signerId: selectedSigner, // Assign to current selected signer
      page: currentPage,
      x: relativeX,
      y: relativeY,
      w: relativeW,
      h: relativeH,
    };

    setPlacedFields([...placedFields, newField]);
    setSelectedCrmField(null);
    setIsDrawing(false);
    setDrawStart(null);
    setDrawEnd(null);
    setError(null);
  };


  /**
   * Delete a placed field
   */
  const deleteField = (fieldId) => {
    setPlacedFields(placedFields.filter(f => f.id !== fieldId));
    setHoveredField(null);
    setSelectedPlacedField(null);
  };

  /**
   * Submit template to DocuSeal API
   */
  const handleSubmitTemplate = async () => {
    if (!templateName.trim()) {
      setError('Please enter a template name');
      return;
    }

    if (placedFields.length === 0) {
      setError('Please add at least one field to the template');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Déterminer quels signataires ont effectivement des champs assignés
      const usedSignerIds = new Set(placedFields.map(f => f.signerId).filter(Boolean));

      // Ne garder que les signataires utilisés
      const activeSigners = signers
        .filter(signer => usedSignerIds.has(signer.id))
        .map(signer => ({
          id: signer.id,
          name: signer.name,
          emailField: signer.emailField,
        }));

      // Si aucun signataire n'est assigné, utiliser le premier par défaut
      const finalSigners = activeSigners.length > 0 ? activeSigners : [{
        id: signers[0].id,
        name: signers[0].name,
        emailField: signers[0].emailField,
      }];

      // Prepare template data for DocuSeal with signers
      const templateData = {
        name: templateName,
        pdfBase64: pdfBase64,
        signers: finalSigners,
        fields: placedFields.map(field => ({
          name: field.crmFieldId,
          type: field.type === 'signature' ? 'signature' : 'text',
          signerId: field.signerId || finalSigners[0].id, // Assigner au premier signataire si non défini
          page: field.page - 1, // DocuSeal uses 0-indexed pages
          x: field.x,
          y: field.y,
          w: field.w,
          h: field.h,
        })),
      };

      // Call API to create template
      const response = await apiService.request('/docuseal/templates', {
        method: 'POST',
        body: JSON.stringify(templateData),
      });

      setSuccess('Template created successfully!');
      setCurrentStep(4);

      // Reset form after 2 seconds
      setTimeout(() => {
        resetForm();
      }, 2000);
    } catch (err) {
      console.error('Error creating template:', err);
      setError(err.message || 'Failed to create template');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Reset form to initial state
   */
  const resetForm = () => {
    setPdfFile(null);
    setPdfBase64(null);
    setPdfDataUrl(null);
    setPlacedFields([]);
    setTemplateName('');
    setCurrentStep(1);
    setCurrentPage(1);
    setSuccess(null);
    setError(null);
  };

  // Filter CRM fields by search query
  const filteredCrmFields = crmFields.filter(field =>
    field.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    field.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group fields by category
  const groupedFields = filteredCrmFields.reduce((acc, field) => {
    if (!acc[field.category]) {
      acc[field.category] = [];
    }
    acc[field.category].push(field);
    return acc;
  }, {});

  const categoryLabels = {
    base: 'Base Contact',
    personal: 'Personal Information',
    address: 'Address',
    guardian: 'Guardian Information',
    academic: 'Academic',
    signature: 'Signature',
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">PDF Template Builder</h1>
            <p className="text-sm text-gray-500 mt-1">
              Create DocuSeal templates by mapping CRM fields to PDF positions
            </p>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep >= step
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {step}
                </div>
                {step < 3 && (
                  <div
                    className={`w-12 h-1 mx-1 ${
                      currentStep > step ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Progress Labels */}
        <div className="flex items-center justify-end gap-12 mt-2 text-xs text-gray-600">
          <span className={currentStep >= 1 ? 'font-medium text-blue-600' : ''}>
            Upload PDF
          </span>
          <span className={currentStep >= 2 ? 'font-medium text-blue-600' : ''}>
            Add Fields
          </span>
          <span className={currentStep >= 3 ? 'font-medium text-blue-600' : ''}>
            Save Template
          </span>
        </div>
      </div>

      {/* Alert Messages */}
      {error && (
        <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
          <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-900">Error</p>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-red-600 hover:text-red-800"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {success && (
        <div className="mx-6 mt-4 p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3">
          <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-green-900">Success</p>
            <p className="text-sm text-green-700 mt-1">{success}</p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - CRM Fields */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">CRM Fields</h2>

            {/* Search */}
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search fields..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {selectedCrmField && (
              <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs font-medium text-blue-900 mb-1">Selected Field:</p>
                <p className="text-sm font-semibold text-blue-700">{selectedCrmField.name}</p>
                <p className="text-xs text-blue-600 mt-1">
                  Click and drag on the PDF to place this field
                </p>
                <button
                  onClick={() => setSelectedCrmField(null)}
                  className="mt-2 text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* Fields List */}
          <div className="flex-1 overflow-y-auto p-4">
            {Object.entries(groupedFields).map(([category, fields]) => (
              <div key={category} className="mb-6">
                <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">
                  {categoryLabels[category] || category}
                </h3>
                <div className="space-y-1">
                  {fields.map((field) => {
                    const isPlaced = placedFields.some(f => f.crmFieldId === field.id);
                    const isSelected = selectedCrmField?.id === field.id;

                    return (
                      <button
                        key={field.id}
                        onClick={() => setSelectedCrmField(field)}
                        disabled={!pdfFile}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                          isSelected
                            ? 'bg-blue-100 border-2 border-blue-500 text-blue-900'
                            : isPlaced
                            ? 'bg-green-50 border border-green-300 text-green-900'
                            : 'bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100'
                        } ${!pdfFile ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{field.name}</span>
                          {isPlaced && <Check size={16} className="text-green-600" />}
                        </div>
                        <span className="text-xs text-gray-500">
                          {field.type} {field.required && '(required)'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Center - PDF Viewer */}
        <div className="flex-1 flex flex-col bg-gray-100">
          {!pdfFile ? (
            // Upload Area
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center max-w-md">
                <div className="w-20 h-20 mx-auto mb-6 bg-blue-100 rounded-2xl flex items-center justify-center">
                  <Upload size={40} className="text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Upload PDF Template
                </h2>
                <p className="text-gray-600 mb-6">
                  Upload a PDF file to start creating your template
                </p>
                <label className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors cursor-pointer">
                  <Upload size={20} />
                  Choose PDF File
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-gray-500 mt-4">
                  Supported format: PDF (max 10MB)
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* PDF Toolbar */}
              <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-gray-700">
                    {pdfFile.name}
                  </span>
                  <button
                    onClick={resetForm}
                    className="text-sm text-red-600 hover:text-red-800 font-medium"
                  >
                    Remove
                  </button>
                </div>

                <div className="flex items-center gap-6">
                  {/* Page Navigation */}
                  {numPages > 1 && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Previous Page"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <span className="text-sm font-medium text-gray-700 min-w-[80px] text-center">
                        Page {currentPage} / {numPages}
                      </span>
                      <button
                        onClick={() => setCurrentPage(Math.min(numPages, currentPage + 1))}
                        disabled={currentPage === numPages}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Next Page"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  )}

                  {/* Zoom Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Zoom Out"
                    >
                      <ZoomOut size={18} />
                    </button>
                    <span className="text-sm font-medium text-gray-700 w-16 text-center">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      onClick={() => setZoom(Math.min(2, zoom + 0.1))}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Zoom In"
                    >
                      <ZoomIn size={18} />
                    </button>
                  </div>
                </div>
              </div>

              {/* PDF Canvas */}
              <div
                ref={containerRef}
                className="flex-1 overflow-auto p-8 flex items-start justify-center"
              >
                <div className="bg-white shadow-lg relative" style={{ display: 'inline-block' }}>
                  {/* PDF Layer (Static) */}
                  <canvas
                    ref={pdfCanvasRef}
                    style={{ display: 'block', position: 'absolute', top: 0, left: 0 }}
                  />
                  {/* Overlay Layer (Interactive) */}
                  <canvas
                    ref={overlayCanvasRef}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    className={
                      isResizing ? "cursor-nwse-resize" :
                      isDragging ? "cursor-move" :
                      selectedCrmField ? "cursor-crosshair" :
                      "cursor-pointer"
                    }
                    style={{ display: 'block', position: 'relative' }}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right Sidebar - Placed Fields */}
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Placed Fields ({placedFields.length})
            </h2>
          </div>

          {/* Placed Fields List */}
          <div className="flex-1 overflow-y-auto p-4">
            {placedFields.length === 0 ? (
              <div className="text-center py-8">
                <Layers size={40} className="mx-auto text-gray-300 mb-3" />
                <p className="text-sm text-gray-500">No fields placed yet</p>
                <p className="text-xs text-gray-400 mt-1">
                  Select a field and draw on the PDF
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Group fields by page */}
                {Array.from({ length: numPages }, (_, i) => i + 1).map(pageNum => {
                  const pageFields = placedFields.filter(f => f.page === pageNum);
                  if (pageFields.length === 0) return null;

                  return (
                    <div key={pageNum} className="space-y-2">
                      <div className="flex items-center justify-between px-2">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase">
                          Page {pageNum}
                        </h3>
                        <span className="text-xs text-gray-400">
                          {pageFields.length} field{pageFields.length !== 1 ? 's' : ''}
                        </span>
                      </div>

                      {pageFields.map((field) => {
                        const isSelected = selectedPlacedField === field.id;
                        const isHovered = hoveredField === field.id;
                        const isOnCurrentPage = field.page === currentPage;

                        return (
                          <div
                            key={field.id}
                            onClick={() => {
                              setSelectedPlacedField(field.id);
                              if (!isOnCurrentPage) {
                                setCurrentPage(field.page);
                              }
                            }}
                            onMouseEnter={() => setHoveredField(field.id)}
                            onMouseLeave={() => setHoveredField(null)}
                            className={`p-3 rounded-lg border transition-all cursor-pointer ${
                              isSelected
                                ? 'border-orange-500 bg-orange-50 shadow-sm'
                                : isHovered
                                ? 'border-blue-500 bg-blue-50'
                                : isOnCurrentPage
                                ? 'border-gray-200 bg-gray-50 hover:border-gray-300'
                                : 'border-gray-200 bg-white hover:border-gray-300 opacity-60'
                            }`}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <p className={`text-sm font-medium ${isSelected ? 'text-orange-900' : 'text-gray-900'}`}>
                                  {field.name}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                  {field.type}
                                  {!isOnCurrentPage && ' • Click to view'}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                  Position: ({Math.round(field.x * 100)}%, {Math.round(field.y * 100)}%)
                                </p>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteField(field.id);
                                }}
                                className="p-1.5 text-red-600 hover:bg-red-100 rounded transition-colors flex-shrink-0"
                                title="Delete field"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                            {isSelected && (
                              <div className="mt-2 pt-2 border-t border-orange-200">
                                <p className="text-xs text-orange-700 font-medium">
                                  ✓ Selected - Drag to move, resize with handles
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Save Template */}
          {pdfFile && (
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Template Name
              </label>
              <input
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="e.g., Student Enrollment Contract"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
              />

              <button
                onClick={handleSubmitTemplate}
                disabled={loading || !templateName.trim() || placedFields.length === 0}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {loading ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    Creating Template...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Create Template
                  </>
                )}
              </button>

              <p className="text-xs text-gray-500 text-center mt-2">
                This will create a new template in DocuSeal
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
