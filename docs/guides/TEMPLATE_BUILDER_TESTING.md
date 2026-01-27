# Template Builder Testing Guide

## Quick Start Testing

### 1. Access the Template Builder
```
Navigate to: CRM & Documents → PDF Template Builder
```

### 2. Prepare Test PDF
You can use any PDF file for testing. Recommended test cases:
- Simple 1-page contract
- Multi-page enrollment form
- Document with existing form fields
- Document with signature areas

### 3. Test Workflow

#### Basic Workflow Test
1. Upload a test PDF
2. Select "First Name" from CRM fields
3. Draw a rectangle on the PDF (click and drag)
4. Verify the field appears in "Placed Fields" panel
5. Hover over the field to see delete button
6. Add 2-3 more fields (Email, Phone, Signature)
7. Enter template name: "Test Template 001"
8. Click "Create Template"
9. Verify success message

#### Edge Cases to Test

**Test Case 1: Minimum Field Size**
- Try drawing very small fields (should show error)
- Expected: "Field area too small" error message

**Test Case 2: No Field Selected**
- Try drawing on PDF without selecting a field first
- Expected: "Please select a field from the list first" error message

**Test Case 3: Empty Template Name**
- Place fields but leave template name empty
- Click "Create Template"
- Expected: "Please enter a template name" error message

**Test Case 4: No Fields Placed**
- Enter template name but don't place any fields
- Click "Create Template"
- Expected: "Please add at least one field to the template" error message

**Test Case 5: Field Overlap**
- Place two fields in overlapping positions
- Expected: Both fields should be visible and manageable

**Test Case 6: Field Deletion**
- Place a field
- Hover over it on the canvas
- Click the red X button
- Expected: Field should be removed from both canvas and sidebar

**Test Case 7: Zoom Functionality**
- Place fields at 100% zoom
- Zoom in to 150%
- Verify fields still align correctly
- Zoom out to 75%
- Verify fields still align correctly

**Test Case 8: All Field Categories**
- Place at least one field from each category:
  - Base Contact (firstName)
  - Personal Information (dateOfBirth)
  - Address (address)
  - Guardian (guardianName)
  - Academic (program)
  - Signature (signature)
- Verify all fields are correctly placed and listed

## Manual Testing Checklist

### Upload Functionality
- [ ] PDF file upload works
- [ ] Non-PDF files are rejected with error message
- [ ] Large files (>10MB) are handled gracefully
- [ ] PDF renders correctly on canvas
- [ ] "Remove" button clears the PDF and resets form

### Field Selection
- [ ] Clicking a field selects it (blue highlight)
- [ ] Selected field shows in info box
- [ ] Can cancel selection
- [ ] Already-placed fields show checkmark
- [ ] Disabled fields are not clickable when no PDF

### Drawing Interaction
- [ ] Can draw rectangle with click-and-drag
- [ ] Drawing shows dashed border preview
- [ ] Field appears after mouse release
- [ ] Field has correct name label
- [ ] Field is added to "Placed Fields" list

### Field Management
- [ ] Hovering over field highlights it
- [ ] Delete button appears on hover
- [ ] Clicking delete removes field
- [ ] Field coordinates are correct in sidebar
- [ ] Multiple fields can be placed without issues

### UI/UX Elements
- [ ] Step indicator updates correctly
- [ ] Error messages display properly
- [ ] Success messages display properly
- [ ] Search field filters CRM fields
- [ ] Category headings organize fields well
- [ ] Zoom controls work smoothly
- [ ] Scrolling works in all panels

### Responsive Design
- [ ] Layout works on 1920×1080 screen
- [ ] Layout works on 1366×768 screen
- [ ] Sidebars are properly sized
- [ ] Canvas container scrolls when needed
- [ ] Text is readable at all sizes

### API Integration
- [ ] Template creation sends correct data structure
- [ ] Loading state shows during API call
- [ ] Success message appears on successful creation
- [ ] Error message appears on API failure
- [ ] Form resets after successful creation

## API Mock Testing

For testing without backend connection, add this to `apiService.js`:

```javascript
// Mock template creation for testing
async createDocuSealTemplate(data) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Simulate success
      if (Math.random() > 0.1) {
        resolve({
          success: true,
          templateId: Math.floor(Math.random() * 10000),
          message: 'Template created successfully'
        });
      } else {
        // Simulate occasional failure for testing
        reject(new Error('API connection failed'));
      }
    }, 1500); // Simulate network delay
  });
}
```

## Browser Testing

Test in these browsers:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

## Performance Testing

Monitor performance with:
```javascript
// Add to component for debugging
useEffect(() => {
  console.time('PDF Render');
  renderPdfPage();
  console.timeEnd('PDF Render');
}, [pdfDataUrl]);
```

Expected render times:
- Small PDF (1 page, <1MB): <100ms
- Medium PDF (5 pages, 1-3MB): <500ms
- Large PDF (10+ pages, >3MB): <1000ms

## Known Limitations

1. **Multi-page Support:** Currently simplified to assume single page. Full multi-page support requires:
   - Page navigation controls
   - Per-page field filtering
   - Page thumbnails

2. **PDF Rendering:** Uses Image element with data URL instead of dedicated PDF library. Limitations:
   - No true PDF parsing
   - Resolution depends on browser rendering
   - Cannot extract existing form fields

3. **Field Types:** Limited to text, date, and signature. DocuSeal supports more types:
   - Checkbox
   - Radio buttons
   - Dropdown
   - File upload

## Future Test Cases

When enhanced features are added:

### Multi-page Navigation
- [ ] Navigate between pages
- [ ] Fields appear only on correct pages
- [ ] Page thumbnails display correctly
- [ ] Can place fields on different pages

### Advanced Field Types
- [ ] Checkbox fields render correctly
- [ ] Radio button groups work
- [ ] Dropdown fields have options
- [ ] File upload fields are properly configured

### Template Management
- [ ] Can list existing templates
- [ ] Can edit existing templates
- [ ] Can duplicate templates
- [ ] Can delete templates
- [ ] Template versioning works

## Debugging Tips

### Enable Verbose Logging
```javascript
// Add to component
const DEBUG = true;

if (DEBUG) {
  console.log('Placed Fields:', placedFields);
  console.log('PDF Dimensions:', pdfDimensions);
  console.log('Current Zoom:', zoom);
}
```

### Canvas Debugging
```javascript
// Draw grid for alignment
const drawDebugGrid = () => {
  const ctx = canvasRef.current.getContext('2d');
  ctx.strokeStyle = 'rgba(255, 0, 0, 0.2)';
  ctx.lineWidth = 1;

  // Vertical lines
  for (let x = 0; x < canvas.width; x += 50) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  // Horizontal lines
  for (let y = 0; y < canvas.height; y += 50) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
};
```

### Monitor Field Coordinates
```javascript
// Add to handleMouseUp
console.table({
  'Canvas X': x,
  'Canvas Y': y,
  'Canvas Width': w,
  'Canvas Height': h,
  'Relative X': relativeX.toFixed(4),
  'Relative Y': relativeY.toFixed(4),
  'Relative W': relativeW.toFixed(4),
  'Relative H': relativeH.toFixed(4)
});
```

## Reporting Issues

When reporting bugs, include:

1. **Steps to reproduce**
2. **Expected behavior**
3. **Actual behavior**
4. **Browser and version**
5. **Screenshot or video**
6. **Console errors (if any)**
7. **PDF file characteristics** (size, pages, etc.)

Example bug report:
```
Title: Field disappears when zooming

Steps:
1. Upload test.pdf
2. Place "First Name" field at x=0.2, y=0.3
3. Zoom to 150%
4. Field is no longer visible

Expected: Field should remain visible and correctly positioned

Actual: Field disappears from canvas

Browser: Chrome 120.0.6099.129
PDF: 1 page, 245KB
Console: No errors
```

## Success Criteria

Template Builder is ready for production when:
- [ ] All basic workflow tests pass
- [ ] All edge cases are handled gracefully
- [ ] API integration works correctly
- [ ] Performance is acceptable (<1s for typical PDFs)
- [ ] No console errors in normal operation
- [ ] Documentation is complete and accurate
- [ ] User feedback is positive
