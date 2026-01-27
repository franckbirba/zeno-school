# PDF Template Builder Guide

## Overview

The PDF Template Builder is a comprehensive tool for creating DocuSeal templates directly within the Epitech School App CRM. It allows users to:

1. Upload PDF files (contracts, enrollment forms, etc.)
2. Visually map CRM fields to specific positions on the PDF
3. Create reusable templates that can be sent to contacts for e-signature

## Location

**Navigation Path:** CRM & Documents → PDF Template Builder

## Features

### 1. PDF Upload & Display
- Drag-and-drop or click to upload PDF files
- Multi-page PDF support
- Zoom controls (50% - 200%)
- Real-time PDF rendering on HTML5 Canvas

### 2. Visual Field Mapping
- Click and drag to draw rectangles on the PDF
- Fields are highlighted with blue borders
- Hover to see delete options
- Automatic coordinate calculation (relative positioning)

### 3. CRM Field Library
**Available Field Categories:**

#### Base Contact Fields
- First Name (required)
- Last Name (required)
- Email (required)
- Phone

#### Personal Information
- Date of Birth
- Place of Birth
- Nationality
- Gender

#### Address Fields
- Address
- City
- Postal Code
- Country

#### Guardian Information
- Guardian Name
- Guardian Email
- Guardian Phone

#### Academic Fields
- Program
- Promotion
- Student ID
- Enrollment Date

#### Signature Fields
- Signature
- Signature Date

### 4. Workflow Steps

#### Step 1: Upload PDF
1. Click "Choose PDF File" or drag and drop
2. Supported format: PDF (max 10MB recommended)
3. PDF is automatically rendered on canvas

#### Step 2: Add Fields
1. Select a field from the left sidebar
2. Click and drag on the PDF to define the field area
3. The field is automatically placed and linked
4. Repeat for all required fields

#### Step 3: Review Placed Fields
- View all placed fields in the right sidebar
- See field position (page, coordinates)
- Delete fields if needed
- Hover over fields to highlight them on PDF

#### Step 4: Save Template
1. Enter a descriptive template name
2. Click "Create Template"
3. Template is sent to DocuSeal API
4. Success confirmation displayed

## Technical Details

### Coordinate System
- All field positions are stored as relative coordinates (0-1 range)
- X, Y represent top-left corner of the field
- W, H represent width and height
- Coordinates are calculated based on PDF dimensions

### Field Data Structure
```javascript
{
  id: 'field-123456789',        // Unique field ID
  crmFieldId: 'firstName',      // CRM field reference
  name: 'First Name',           // Display name
  type: 'text',                 // Field type (text, date, signature)
  page: 1,                      // PDF page number (1-indexed)
  x: 0.15,                      // Relative X position (0-1)
  y: 0.25,                      // Relative Y position (0-1)
  w: 0.30,                      // Relative width (0-1)
  h: 0.05                       // Relative height (0-1)
}
```

### API Integration

**Endpoint:** `POST /api/docuseal/templates`

**Request Body:**
```json
{
  "name": "Student Enrollment Contract",
  "pdfBase64": "JVBERi0xLjQKJeLjz9MKMy...",
  "fields": [
    {
      "name": "firstName",
      "type": "text",
      "page": 0,
      "x": 0.15,
      "y": 0.25,
      "w": 0.30,
      "h": 0.05
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "templateId": 12345,
  "message": "Template created successfully"
}
```

## Best Practices

### 1. Field Sizing
- **Minimum size:** 30px width × 20px height
- **Recommended:** Make fields slightly larger than expected text
- **Signature fields:** Should be at least 200px × 100px

### 2. Field Placement
- Leave adequate margins around fields
- Align fields with existing text/boxes on the PDF
- Test with zoom at 100% for accurate positioning

### 3. Required Fields
- Always include: First Name, Last Name, Email
- Add signature fields for contracts
- Include date fields for time-sensitive documents

### 4. Template Naming
- Use descriptive names: "2024 Student Enrollment Contract"
- Include version numbers if applicable
- Keep names under 100 characters

### 5. Testing
- Test templates with real data before production use
- Verify all fields are properly mapped
- Check field sizes on different devices

## Troubleshooting

### Issue: Field area too small
**Solution:** Draw a larger rectangle. Minimum size is 30×20 pixels.

### Issue: Cannot draw on PDF
**Solution:** Make sure you've selected a field from the left sidebar first.

### Issue: PDF not displaying
**Solution:**
- Check file is valid PDF format
- Try re-uploading the file
- Ensure file size is under 10MB

### Issue: Template creation fails
**Solution:**
- Verify template name is provided
- Ensure at least one field is placed
- Check API connection and credentials

### Issue: Fields not aligning properly
**Solution:**
- Use zoom controls to get precise positioning
- Remember coordinates are relative (will scale with PDF)
- Test at 100% zoom for best accuracy

## Keyboard Shortcuts

- **Escape:** Cancel current field selection
- **Delete:** Remove hovered field
- **+/-:** Zoom in/out (when implemented)

## Future Enhancements

Planned features for future releases:
- Multi-page navigation with thumbnails
- Field duplication across pages
- Field validation rules
- Pre-built field templates
- Batch template creation
- PDF editing (merge, split, rotate)
- Template versioning
- Template preview before creation

## Support

For issues or questions about the Template Builder:
1. Check this guide first
2. Review the troubleshooting section
3. Contact technical support with:
   - Screenshot of the issue
   - Template name (if applicable)
   - Browser and version information
   - Console error messages (if any)

## Related Documentation

- [DocuSeal API Documentation](https://www.docuseal.com/docs)
- [CRM Contacts Guide](./CRM_GUIDE.md)
- [Document Management Guide](./DOCUMENTS_GUIDE.md)
