# File System - Quick Start Guide

## What's Working Now

✅ **Backend API** - All folder and document endpoints functional
✅ **Frontend Store** - Folder management actions in apiStore
✅ **Dataset Config** - FileExplorer configured as Dataset page
✅ **Basic UI** - Create folder modal, document viewer

## Testing the Implementation

### 1. Start the Server

```bash
cd epitech-school-app/server
npm run dev
```

Server will run on http://localhost:3001

### 2. Start the Frontend

```bash
cd epitech-school-app
npm run dev
```

Frontend will run on http://localhost:5173

### 3. Navigate to File Explorer

Visit: `http://localhost:5173/file-explorer`

## API Testing with Postman/Thunder Client

### Create Root Folder

```http
POST http://localhost:3001/api/folders
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "name": "Contracts",
  "description": "Student contracts",
  "color": "#8B5CF6",
  "icon": "FileSignature"
}
```

### Get Folder Tree

```http
GET http://localhost:3001/api/folders/tree
Authorization: Bearer YOUR_TOKEN
```

### Create Nested Folder

```http
POST http://localhost:3001/api/folders
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "name": "2025",
  "parentId": "PARENT_FOLDER_ID_HERE",
  "description": "Contracts for 2025"
}
```

### Move Documents to Folder

```http
POST http://localhost:3001/api/documents/move
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "documentIds": ["DOC_ID_1", "DOC_ID_2"],
  "folderId": "FOLDER_ID_HERE"
}
```

### Get Documents in Folder

```http
GET http://localhost:3001/api/documents/explorer?folderId=FOLDER_ID
Authorization: Bearer YOUR_TOKEN
```

### Get Root Documents

```http
GET http://localhost:3001/api/documents/explorer?folderId=root
Authorization: Bearer YOUR_TOKEN
```

## Frontend Testing

### Test Create Folder

1. Navigate to `/file-explorer`
2. Click "Nouveau dossier" button (will be in header once Dataset renders)
3. Enter folder name: "Test Folder"
4. Click "Créer"
5. Check browser console for success
6. Refresh page → folder should appear

### Test URL State

1. Open `/file-explorer`
2. URL should be: `/file-explorer?folder=root`
3. Create a folder and note its ID
4. Manually change URL to: `/file-explorer?folder=FOLDER_ID`
5. Documents should filter by folder

### Test Sync Documents

1. Click "Synchroniser" button
2. Wait for sync to complete
3. Check toast notification
4. Documents should appear in list

## Database Inspection

### Check Folders Collection

```javascript
// MongoDB shell
use epitech-db

// List all folders
db.folders.find().pretty()

// Get folder tree
db.folders.find({ deletedAt: null }).sort({ path: 1 }).pretty()

// Count documents per folder
db.documentmetadatas.aggregate([
  { $match: { deletedAt: null } },
  { $group: { _id: "$folderId", count: { $sum: 1 } } }
])
```

### Check Documents with Folders

```javascript
// Documents in a specific folder
db.documentmetadatas.find({ folderId: ObjectId("FOLDER_ID"), deletedAt: null })

// Documents without folder (root)
db.documentmetadatas.find({ folderId: null, deletedAt: null })

// Count by folder
db.documentmetadatas.aggregate([
  { $match: { deletedAt: null } },
  { $group: {
      _id: "$folderPath",
      count: { $sum: 1 },
      totalSize: { $sum: "$fileSize" }
  }}
])
```

## Troubleshooting

### Folder not appearing

- Check browser console for errors
- Verify API call succeeded (Network tab)
- Check MongoDB that folder was created
- Verify folder has no `deletedAt` field
- Refresh the folder tree: `await fetchFolders()`

### Documents not showing in folder

- Check folderId is correctly set on documents
- Verify `?folder=` URL parameter matches folder._id
- Check that currentFolder state is synced
- Look at apiStore.explorerDocuments in React DevTools

### Permission errors

- Check user role in authStore
- Verify folder.allowedRoles includes user's role
- Check folder.isPublic if not in allowedRoles
- Review backend auth middleware

### Dataset not rendering

- Verify configId="fileExplorer" matches config registry
- Check browser console for Dataset errors
- Ensure Dataset component is imported correctly
- Verify datasetUIStore is receiving config

## Next Steps Implementation

### Create Folder Views

**FolderListView.jsx** - Priority 1
```jsx
// Shows folders with folder icon + name
// Shows documents with type icon + name
// Clicking folder calls onAction('openFolder', { folderId })
```

**FolderGridView.jsx** - Priority 2
```jsx
// Grid cards for folders and documents
// Larger icons, hover effects
```

**FolderBreadcrumb.jsx** - Priority 3
```jsx
// Breadcrumb navigation in header
// Root > Contracts > 2025
// Click segment to navigate
```

### Integration Points

1. **SendDocumentModal** - Add folder destination picker
2. **DocumentValidation** - Add "Approve & Move to Folder"
3. **Upload Modals** - Pre-select destination folder

## Useful Commands

### Reset Folder Structure

```javascript
// MongoDB - Delete all folders (CAUTION!)
db.folders.deleteMany({})

// MongoDB - Remove folderId from all documents
db.documentmetadatas.updateMany(
  {},
  { $set: { folderId: null, folderPath: '/' } }
)
```

### Create Sample Folder Structure

```javascript
// Create folders
const contracts = await db.folders.insertOne({
  name: 'Contracts',
  parentId: null,
  path: '/Contracts',
  color: '#8B5CF6',
  createdAt: new Date(),
});

const y2025 = await db.folders.insertOne({
  name: '2025',
  parentId: contracts.insertedId,
  path: '/Contracts/2025',
  color: '#8B5CF6',
  createdAt: new Date(),
});

// Move documents to folder
db.documentmetadatas.updateMany(
  { documentType: 'contract', signedAt: { $gte: new Date('2025-01-01') } },
  { $set: { folderId: y2025.insertedId, folderPath: '/Contracts/2025' } }
);
```

## Performance Monitoring

### Check Query Performance

```javascript
// Enable profiling
db.setProfilingLevel(2)

// Make some queries
// ...

// View slow queries
db.system.profile.find({ millis: { $gt: 100 } }).sort({ ts: -1 }).limit(10).pretty()
```

### Verify Indexes

```javascript
// Check indexes on DocumentMetadata
db.documentmetadatas.getIndexes()

// Should include:
// - { folderId: 1, documentType: 1 }
// - { folderId: 1, createdAt: -1 }

// Check indexes on Folder
db.folders.getIndexes()

// Should include:
// - { path: 1 }
// - { parentId: 1, name: 1 }
```

---

**Ready to test!** Start with API testing, then move to frontend once views are implemented.
