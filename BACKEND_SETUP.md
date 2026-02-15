# Backend Setup Guide

## Supabase Dashboard Setup

### 1. Database Schema
`sql/schema.sql` faylındakı SQL kodu Supabase Dashboard-da çalışdırın:
1. Supabase Dashboard → SQL Editor
2. Yeni query açınzxv
3. `schema.sql` məzmununu yapışdırın
4. RUN

### 2. Storage Buckets
Supabase Dashboard → Storage → Create Buckets:
- `avatars` (Public)
- `project-assets` (Public)
- `scene-thumbnails` (Public)

### 3. Authentication Settings
Supabase Dashboard → Authentication → Providers:
- Email/Password: aktivləşdirin
- (Əlavə) Google OAuth: aktivləşdir

## Backend Structure

```
src/lib/
├── supabase/
│   ├── client.js      ✅ Supabase client
│   ├── auth.js        ✅ Auth functions
│   ├── database.js    ✅ CRUD operations
│   └── storage.js     ✅ File management
├── hooks/
│   ├── useProjects.js  ✅ Projects hook
│   └── useBuildings.js ✅ Buildings hook
└── context/
    └── AuthContext.jsx ✅ Auth provider
```

## İstifadə

### 1. App.jsx-də AuthProvider əlavə edin:
```jsx
import { AuthProvider } from './lib/context/AuthContext';

function App() {
  return (
    <AuthProvider>
      {/* components */}
    </AuthProvider>
  );
}
```

### 2. Komponentilərdə istifadə:
```jsx
import { useAuth } from './lib/context/AuthContext';
import { useProjects } from './lib/hooks/useProjects';

function MyComponent() {
  const { user, signIn, signOut } = useAuth();
  const { projects, addProject } = useProjects();
  // ...
}
```

## Növbəti Addımlar
- [ ] Login/Signup UI komponentləri yarat
- [ ] Projects dashboard yarat
- [ ] ThreeScene ilə database inteqrasiya et
