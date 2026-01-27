# Contributing to Epitech School Management Platform

Thank you for your interest in contributing to the Epitech School Management Platform!

## Getting Started

1. **Fork and Clone**
   ```bash
   git clone https://github.com/your-username/epitech-school-app.git
   cd epitech-school-app
   ```

2. **Install Dependencies**
   ```bash
   # Frontend dependencies
   npm install

   # Backend dependencies
   cd server
   npm install
   cd ..
   ```

3. **Set Up Environment**
   ```bash
   # Copy example environment files
   cp .env.example .env
   cp server/.env.example server/.env

   # Configure your local environment variables
   ```

4. **Start Development Server**
   ```bash
   # Terminal 1: Frontend
   npm run dev

   # Terminal 2: Backend
   cd server
   npm run dev
   ```

## Development Workflow

### Branch Naming Convention

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring
- `test/description` - Test additions/updates

### Commit Message Format

Follow the Conventional Commits specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(admissions): add candidate filtering by status

fix(grades): resolve calculation error for weighted averages

docs(api): update authentication endpoint documentation
```

### Code Style

#### JavaScript/React
- Follow ESLint configuration (run `npm run lint`)
- Use functional components with hooks
- Use Zustand for state management
- Follow existing component structure

#### File Organization
```
src/
├── components/     # Reusable UI components
├── pages/         # Route-based page components
├── store/         # Zustand stores
├── services/      # API calls and external services
├── utils/         # Utility functions
└── hooks/         # Custom React hooks
```

#### Naming Conventions
- Components: PascalCase (e.g., `StudentList.jsx`)
- Utilities: camelCase (e.g., `formatDate.js`)
- Constants: UPPER_SNAKE_CASE (e.g., `API_BASE_URL`)
- Stores: camelCase with 'Store' suffix (e.g., `authStore.js`)

### Testing

Before submitting a PR:

```bash
# Run linting
npm run lint

# Run tests (when available)
npm test

# Build to ensure no errors
npm run build
```

### Pull Request Process

1. **Create a Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make Your Changes**
   - Write clean, readable code
   - Add comments for complex logic
   - Update documentation if needed

3. **Commit Your Changes**
   ```bash
   git add .
   git commit -m "feat(module): description of changes"
   ```

4. **Push to Your Fork**
   ```bash
   git push origin feature/your-feature-name
   ```

5. **Open a Pull Request**
   - Use a clear, descriptive title
   - Describe what changes were made and why
   - Reference any related issues
   - Include screenshots for UI changes

### PR Review Checklist

Before requesting review, ensure:

- [ ] Code follows project style guidelines
- [ ] No console.log statements in production code
- [ ] All new functions have JSDoc comments
- [ ] Complex logic is commented
- [ ] No hardcoded values (use environment variables)
- [ ] Error handling is implemented
- [ ] UI is responsive and accessible
- [ ] No breaking changes (or clearly documented)

## Project-Specific Guidelines

### State Management

Always use Zustand store actions for state mutations:

```javascript
// Good
const updateStudent = useAppStore(state => state.updateStudent);
updateStudent(studentId, { name: 'New Name' });

// Bad - Never mutate state directly
const students = useAppStore(state => state.students);
students[0].name = 'New Name'; // Don't do this!
```

### API Calls

Use the centralized API configuration:

```javascript
import { getApiUrl } from '@/config/api';

const response = await fetch(`${getApiUrl()}/students`, {
  // ... options
});
```

### Tailwind CSS

Follow the existing design system:

```javascript
// Use consistent spacing, colors, and utilities
<div className="rounded-2xl bg-white p-6 shadow-sm">
  <h2 className="text-xl font-semibold text-gray-900">Title</h2>
</div>
```

### Icons

Use lucide-react for all icons:

```javascript
import { UserPlus, Calendar, CheckCircle } from 'lucide-react';
```

## Documentation

When adding new features:

1. **Code Documentation**
   - Add JSDoc comments to functions
   - Explain complex logic with inline comments
   - Document component props

2. **User Documentation**
   - Update relevant guide in `docs/guides/`
   - Add to `docs/README.md` index
   - Include screenshots if UI-related

3. **API Documentation**
   - Document new endpoints in `docs/api/`
   - Include request/response examples
   - Note authentication requirements

## Getting Help

- Check existing [documentation](docs/)
- Review [open issues](https://github.com/your-org/epitech-school-app/issues)
- Ask in project discussions
- Contact the maintainers

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on what is best for the project
- Show empathy towards other contributors

## License

By contributing, you agree that your contributions will be licensed under the same license as the project.
