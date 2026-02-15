# Dizayn.pro - 3D Architecture Studio

A modern 3D architecture and construction design platform built with React, Three.js, and Vite.

## Features

- **3D Scene Editor**: Interactive 3D viewport for architectural design
- **Properties Panel**: Edit selected object properties in real-time
- **Material System**: Configurable materials for construction elements
- **Selection System**: Click to select and transform objects
- **Clean Architecture**: Modular component structure

## Tech Stack

- **React 19** - UI framework
- **Three.js** - 3D rendering engine
- **@react-three/fiber** - React renderer for Three.js
- **@react-three/drei** - Useful helpers for react-three-fiber
- **Zustand** - State management
- **Vite** - Build tool and dev server
- **Supabase** - Backend and authentication

## Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## Code Standards

### English-Only Policy

**All code must be written in English only.** This includes:
- Variable names
- Function names
- Class names
- Comments
- String literals (except for user-facing UI text)
- Documentation

**Why?**
- Ensures code consistency across the team
- Makes code accessible to international developers
- Prevents encoding issues
- Improves code maintainability

**ESLint Enforcement:**
A custom ESLint rule (`custom-rules/no-non-english`) automatically detects and warns about non-English characters (Cyrillic, Azerbaijani special characters, etc.) in:
- String literals
- Identifiers (variable/function names)
- Template literals

If you need to use non-English text for user-facing content, use internationalization (i18n) libraries or external translation files.

## Project Structure

```
src/
├── components/        # React components
│   ├── StudioScene.jsx       # Main 3D scene
│   ├── PropertiesPanel.jsx   # Object properties editor
│   ├── SidebarNav.jsx        # Navigation sidebar
│   └── ...
├── data/             # Static data and configurations
│   └── constructionModels.json
├── lib/              # Utilities and helpers
├── store.js          # Zustand state management
└── App.jsx           # Main application component
```

## License

Proprietary - All rights reserved
