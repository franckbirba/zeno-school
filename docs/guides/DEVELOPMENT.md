# Development Guide

This guide covers everything you need to know to develop for the Epitech School Management Platform.

## Table of Contents

1. [Quick Start](#quick-start)
2. [Development Environment](#development-environment)
3. [Architecture Overview](#architecture-overview)
4. [Working with the Codebase](#working-with-the-codebase)
5. [Common Tasks](#common-tasks)
6. [Best Practices](#best-practices)
7. [Troubleshooting](#troubleshooting)

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- MongoDB 6.0+ (or Docker)
- Git

### Initial Setup

```bash
# Clone the repository
git clone <repository-url>
cd epitech-school-app

# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..

# Set up environment variables
cp .env.example .env
cp server/.env.example server/.env

# Edit .env files with your configuration
```

### Run Development Servers

```bash
# Terminal 1: Start backend (from root)
cd server
npm run dev

# Terminal 2: Start frontend (from root)
npm run dev
```

Access the application at http://localhost:5173

## Development Environment

### Recommended Tools

- **Code Editor**: VS Code with extensions:
  - ESLint
  - Prettier
  - Tailwind CSS IntelliSense
  - ES7+ React/Redux/React-Native snippets
- **API Testing**: Postman or Insomnia
- **Database GUI**: MongoDB Compass
- **Git GUI**: GitKraken, SourceTree, or built-in VS Code

### VS Code Configuration

Create `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "tailwindCSS.experimental.classRegex": [
    ["class[nN]ame\\s*=\\s*['\"`]([^'\"`]*)['\"`]"]
  ]
}
```

## Architecture Overview

### Frontend Stack

```
React 19 (UI Components)
    ↓
React Router (Navigation)
    ↓
Zustand (State Management)
    ↓
API Services (Backend Communication)
```

### Backend Stack

```
Express.js (HTTP Server)
    ↓
Middleware (Auth, Validation, Error Handling)
    ↓
Controllers (Business Logic)
    ↓
Models (Database Schema)
    ↓
MongoDB (Data Storage)
```

### State Management Pattern

The app uses Zustand for centralized state:

**authStore.js** - Authentication state
```javascript
{
  user: {...},
  token: "...",
  isAuthenticated: true,
  login: (credentials) => {...},
  logout: () => {...}
}
```

**appStore.js** - Application data
```javascript
{
  students: [...],
  promotions: [...],
  modules: [...],
  // ... other entities

  // Actions
  addStudent: (student) => {...},
  updateStudent: (id, updates) => {...},
  deleteStudent: (id) => {...}
}
```

## Working with the Codebase

### Adding a New Page

1. **Create Page Component** (`src/pages/NewFeature.jsx`)

```javascript
import React from 'react';
import { useAppStore } from '@/store/appStore';

export default function NewFeature() {
  const data = useAppStore(state => state.someData);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">New Feature</h1>
      {/* Your content */}
    </div>
  );
}
```

2. **Add Route** (in `src/App.jsx`)

```javascript
// Import
import NewFeature from './pages/NewFeature';

// In MODULE_LABELS
const MODULE_LABELS = {
  // ...
  'new-feature': 'New Feature'
};

// In renderContent()
case 'new-feature':
  return <NewFeature />;
```

3. **Add to Sidebar** (in `src/components/Layout/Sidebar.jsx`)

```javascript
{
  id: 'new-feature',
  label: 'New Feature',
  icon: YourIcon,
  roles: ['admin', 'staff']
}
```

### Adding a Backend API Endpoint

1. **Create Model** (`server/src/models/Thing.js`)

```javascript
const mongoose = require('mongoose');

const thingSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Thing', thingSchema);
```

2. **Create Controller** (`server/src/controllers/thingController.js`)

```javascript
const Thing = require('../models/Thing');

exports.getAll = async (req, res) => {
  try {
    const things = await Thing.find();
    res.json(things);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const thing = new Thing(req.body);
    await thing.save();
    res.status(201).json(thing);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
```

3. **Create Routes** (`server/src/routes/things.js`)

```javascript
const express = require('express');
const router = express.Router();
const thingController = require('../controllers/thingController');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, thingController.getAll);
router.post('/', authenticate, thingController.create);

module.exports = router;
```

4. **Register Routes** (`server/src/app.js`)

```javascript
const thingRoutes = require('./routes/things');
app.use('/api/things', thingRoutes);
```

5. **Create Frontend Service** (`src/services/thingService.js`)

```javascript
import { getApiUrl } from '@/config/api';

export const thingService = {
  async getAll() {
    const response = await fetch(`${getApiUrl()}/things`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    if (!response.ok) throw new Error('Failed to fetch things');
    return response.json();
  },

  async create(data) {
    const response = await fetch(`${getApiUrl()}/things`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to create thing');
    return response.json();
  }
};
```

### Adding Zustand Store Actions

Edit `src/store/appStore.js`:

```javascript
export const useAppStore = create((set, get) => ({
  things: [],

  // Fetch things
  fetchThings: async () => {
    try {
      const things = await thingService.getAll();
      set({ things });
    } catch (error) {
      console.error('Error fetching things:', error);
    }
  },

  // Add thing
  addThing: async (thing) => {
    try {
      const newThing = await thingService.create(thing);
      set(state => ({
        things: [...state.things, newThing]
      }));
    } catch (error) {
      console.error('Error adding thing:', error);
      throw error;
    }
  },

  // Update thing
  updateThing: (id, updates) => {
    set(state => ({
      things: state.things.map(t =>
        t.id === id ? { ...t, ...updates } : t
      )
    }));
  },

  // Delete thing
  deleteThing: (id) => {
    set(state => ({
      things: state.things.filter(t => t.id !== id)
    }));
  }
}));
```

## Common Tasks

### Running Linting

```bash
# Check for issues
npm run lint

# Auto-fix issues
npm run lint -- --fix
```

### Building for Production

```bash
# Build frontend
npm run build

# Output in: dist/

# Preview production build
npm run preview
```

### Database Operations

```bash
# Access MongoDB shell (if running locally)
mongosh

# Or with Docker
docker exec -it epitech-mongodb mongosh
```

### Environment Variables

Always use environment variables for:
- API URLs
- Secrets (JWT secret, API keys)
- Database connection strings
- Integration credentials

**Frontend (.env)**
```env
VITE_API_URL=http://localhost:3001
```

**Backend (server/.env)**
```env
MONGODB_URI=mongodb://localhost:27017/epitech
JWT_SECRET=your-secret-key
PORT=3001
```

## Best Practices

### Code Style

1. **Use Functional Components**
```javascript
// Good
function MyComponent() {
  return <div>...</div>;
}

// Avoid
class MyComponent extends React.Component {
  render() { return <div>...</div>; }
}
```

2. **Use Hooks Properly**
```javascript
// Good
const [data, setData] = useState([]);
useEffect(() => {
  fetchData();
}, []);

// Bad - no dependency array
useEffect(() => {
  fetchData();
});
```

3. **Destructure Props**
```javascript
// Good
function Student({ name, email, promotion }) {
  return <div>{name}</div>;
}

// Less readable
function Student(props) {
  return <div>{props.name}</div>;
}
```

### State Management

1. **Always use store actions for mutations**
```javascript
// Good
const addStudent = useAppStore(state => state.addStudent);
addStudent(newStudent);

// Bad - never mutate directly
const students = useAppStore(state => state.students);
students.push(newStudent); // Don't do this!
```

2. **Select specific state slices**
```javascript
// Good - only re-renders when students change
const students = useAppStore(state => state.students);

// Less efficient - re-renders on any store change
const store = useAppStore();
const students = store.students;
```

### Error Handling

1. **Backend: Always use try-catch**
```javascript
exports.getSomething = async (req, res) => {
  try {
    const data = await Model.find();
    res.json(data);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
```

2. **Frontend: Handle API errors gracefully**
```javascript
try {
  await someApiCall();
} catch (error) {
  // Show user-friendly message
  alert('Failed to save. Please try again.');
  console.error(error);
}
```

### Styling with Tailwind

1. **Use consistent spacing**
```javascript
<div className="p-6 mb-4">       {/* Padding: 1.5rem, Margin-bottom: 1rem */}
<div className="space-y-4">      {/* Vertical spacing between children */}
```

2. **Follow design system colors**
```javascript
// Primary actions
className="bg-indigo-600 text-white"

// Success states
className="text-emerald-600"

// Danger/errors
className="text-red-600"
```

3. **Responsive design**
```javascript
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
```

## Troubleshooting

### Common Issues

**Issue: "Cannot connect to backend"**
```bash
# Check if backend is running
curl http://localhost:3001/api/health

# Check environment variable
echo $VITE_API_URL

# Restart backend
cd server && npm run dev
```

**Issue: "MongoDB connection error"**
```bash
# Check MongoDB is running
mongosh

# Or start with Docker
docker-compose up -d mongodb
```

**Issue: "Module not found"**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Issue: "Vite build fails"**
```bash
# Clear Vite cache
rm -rf node_modules/.vite
npm run dev
```

### Debug Mode

Enable debug logging:

**Frontend:**
```javascript
// In .env
VITE_DEBUG=true
```

**Backend:**
```javascript
// In server/.env
DEBUG=epitech:*
LOG_LEVEL=debug
```

## Related Documentation

- [Project Structure](PROJECT_STRUCTURE.md)
- [Contributing Guidelines](CONTRIBUTING.md)
- [API Documentation](api/README_API.md)
- [Deployment Guide](deployment/DEPLOYMENT.md)
