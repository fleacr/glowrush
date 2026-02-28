# BeautyNest: Best Practices & Architecture Guide

This document outlines the best practices and architectural patterns used in the BeautyNest project to ensure scalability, maintainability, and production readiness.

## Table of Contents

1. [Server vs Client Components](#server-vs-client-components)
2. [Project Structure & Organization](#project-structure--organization)
3. [TypeScript Best Practices](#typescript-best-practices)
4. [Error Handling](#error-handling)
5. [State Management](#state-management)
6. [API & Data Fetching](#api--data-fetching)
7. [Authentication Flow](#authentication-flow)
8. [Component Design](#component-design)
9. [Performance Optimization](#performance-optimization)
10. [Security Considerations](#security-considerations)

---

## Server vs Client Components

### Guidelines

**Use Server Components (default) when:**
- Fetching data from database/API
- Accessing protected server resources
- Keeping sensitive information private (API keys, tokens)
- Rendering static content
- Using external packages that require secrets

**Use Client Components (`'use client'`) when:**
- Using React hooks (useState, useEffect, useContext)
- Using browser APIs (localStorage, window, etc.)
- Handling user interactivity (forms, clicks)
- Real-time updates and subscriptions

### Examples in BeautyNest

**Server Component (Default):**
```typescript
// src/app/page.tsx - Server Component
export default function Home() {
  // Can directly call database functions
  // No 'use client' directive needed
  return <Feed />;
}
```

**Client Component:**
```typescript
// src/components/Feed.tsx - Client Component
'use client';

import { useEffect, useState } from 'react';

export function Feed() {
  const [posts, setPosts] = useState([]);
  // Uses hooks and client-side state
}
```

---

## Project Structure & Organization

### Directory Layout

```
src/
├── app/                          # Next.js App Router pages
│   ├── page.tsx                  # Home page
│   ├── layout.tsx                # Root layout
│   ├── globals.css               # Global styles
│   ├── login/
│   │   └── page.tsx              # Login page
│   └── signup/
│       └── page.tsx              # Signup page
│
├── components/                   # Reusable UI Components
│   ├── Navbar.tsx                # Navigation bar
│   ├── PostCard.tsx              # Individual post display
│   ├── Feed.tsx                  # Feed container
│   └── ImageUpload.tsx           # Image upload component
│
├── features/                     # Feature modules (feature-based organization)
│   ├── auth/                     # Authentication feature
│   │   ├── authService.ts        # Auth logic
│   │   └── AuthForm.tsx          # Auth form component
│   ├── posts/                    # Posts feature
│   │   └── postService.ts        # Post operations
│   └── storage/                  # Storage feature
│       └── storageService.ts     # Image upload logic
│
├── lib/                          # Utilities and clients
│   └── supabaseClient.ts         # Supabase initialization
│
└── types/                        # TypeScript type definitions
    └── database.ts               # Database schemas
```

### Why This Structure?

1. **Feature-Based Organization**: Each feature (auth, posts, storage) is self-contained
2. **Separation of Concerns**: Services, components, and types are clearly separated
3. **Scalability**: Easy to add new features without affecting existing code
4. **Reusability**: Components and services can be used across features
5. **Maintainability**: Clear naming and organization make code easy to understand

---

## TypeScript Best Practices

### 1. Use Interfaces for Data Types

```typescript
// ✅ Good: Clear interface definition
export interface UserProfile {
  id: string;
  email: string;
  created_at: string;
}

// ❌ Avoid: Using 'any' type
export interface User {
  id: any;  // Loses type safety
  data: any;
}
```

### 2. Define Clear Function Types

```typescript
// ✅ Good: Input and output types defined
export async function fetchFeedPosts(
  limit: number
): Promise<{ posts: PostWithUser[]; error: any }> {
  // ...
}

// ❌ Avoid: Unclear return types
export async function fetchPosts(limit: any) {
  return /* something */;
}
```

### 3. Use Union Types for Multiple Possibilities

```typescript
// ✅ Good: Clear success/error pattern
export interface UploadResult {
  success: boolean;
  url?: string;
  error?: { message: string };
}

// ❌ Avoid: Ambiguous return
function upload() {
  return data || error || null;
}
```

### 4. Leverage Type Inference

```typescript
// ✅ Good: Let TypeScript infer types
const posts = await fetchFeedPosts(); // Type is inferred
const [posts, setPosts] = useState<PostWithUser[]>([]);

// ❌ Avoid: Redundant type annotations
const posts: Array<PostWithUser> = 
  await fetchFeedPosts():Promise<{ posts: PostWithUser[] }>;
```

### 5. Document Complex Types

```typescript
/**
 * Post with extended user information
 * Used for displaying posts in the feed with user details
 * 
 * @param id - Unique post identifier
 * @param user_email - Email of the post creator
 */
export interface PostWithUser extends Post {
  user_email: string;
}
```

---

## Error Handling

### Pattern Used: Result Type

Every service function returns a consistent error pattern:

```typescript
// ✅ Consistent error handling pattern
{
  success: boolean;
  data?: T;
  error?: { message: string };
}
```

### Implementation

```typescript
// src/features/auth/authService.ts
export async function signUpUser(credentials: AuthCredentials) {
  try {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({...});

    if (error) {
      return {
        success: false,
        error: { message: error.message }
      };
    }

    return {
      success: true,
      data,
      message: 'Account created!'
    };
  } catch (err) {
    return {
      success: false,
      error: { message: err instanceof Error ? err.message : 'Unknown error' }
    };
  }
}
```

### In Components

```typescript
// Usage in components
const result = await signUpUser({ email, password });

if (result.success) {
  // Handle success
} else {
  setError(result.error?.message || 'Unknown error');
}
```

---

## State Management

### Local Component State Only

BeautyNest uses React's built-in state management pattern:

```typescript
// ✅ Good: Component-level state for UI
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);
const [posts, setPosts] = useState<PostWithUser[]>([]);
```

### Why Not Redux/Zustand?

- **Simplicity**: Built-in hooks are sufficient for current needs
- **Performance**: Minimal re-renders with proper component splitting
- **Maintainability**: Less boilerplate, easier to understand
- **Scalability Plan**: Can add state library later if needed

---

## API & Data Fetching

### Service Functions Pattern

All data operations are in `features/*/` services:

```typescript
// src/features/posts/postService.ts
export async function fetchFeedPosts(limit: number) {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('posts')
      .select(`...`)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) return { posts: [], error };
    return { posts: data || [], error: null };
  } catch (err) {
    return { posts: [], error: err };
  }
}
```

### Benefits

1. **Separation**: Data logic is separate from UI
2. **Reusability**: Services can be used in multiple components
3. **Testability**: Easy to unit test service functions
4. **Maintainability**: Changes to API logic don't affect components

---

## Authentication Flow

### Complete Auth Flow

```
User visits /signup
    ↓
SignupPage component renders AuthForm
    ↓
User fills form → onSubmit triggers signUpUser()
    ↓
signUpUser() calls supabase.auth.signUp()
    ↓
Success: User redirected to /login
Failure: Error displayed in form
    ↓
User logs in at /login
    ↓
signInUser() creates session
    ↓
User redirected to home page
```

### Session Management

```typescript
// Get current session
export async function getSession() {
  const supabase = createClient();
  const { data: { session }, error } = 
    await supabase.auth.getSession();
  
  return { session, error };
}
```

---

## Component Design

### Smart vs Presentational Components

**Presentational Components** (reusable UI):
```typescript
// src/components/PostCard.tsx
// Only receives props, displays data
interface PostCardProps {
  post: PostWithUser;
}
export function PostCard({ post }: PostCardProps) {
  return (/* render post */);
}
```

**Smart Components** (handle state & logic):
```typescript
// src/components/Feed.tsx
// Manages state, fetches data
export function Feed() {
  const [posts, setPosts] = useState([]);
  useEffect(() => { loadPosts(); }, []);
  return (/* render posts with PostCard */);
}
```

### Benefits

- Reusable presentational components
- Easy to test (no dependencies)
- Clear data flow
- Composition over inheritance

---

## Performance Optimization

### 1. Image Optimization

```typescript
// src/components/PostCard.tsx
<Image
  src={post.image_url}
  alt="Beauty product post"
  fill
  className="object-cover"
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
  priority={false}
/>
```

**Benefits:**
- Automatic format conversion (WebP, etc.)
- Responsive image serving
- Lazy loading by default
- Proper aspect ratio handling

### 2. Code Splitting

Next.js automatically splits code by route:
- `/` loads only home page code
- `/login` loads only auth code
- Improves initial page load

### 3. CSS Optimization

```css
/* Tailwind CSS purges unused styles */
/* Only necessary classes included in production build */
```

### 4. Lazy Loading

```typescript
// Feed loads posts without blocking initial render
const { posts } = await fetchFeedPosts();
```

---

## Security Considerations

### 1. Environment Variables

```env
# ✅ Safe to expose (public)
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...

# ❌ Never expose (add to .gitignore)
SECRET_API_KEY=...
DATABASE_PASSWORD=...
```

### 2. Authentication

```typescript
// ✅ Always verify user ownership
export async function deletePost(postId: string, userId: string) {
  const post = await getPost(postId);
  if (post.user_id !== userId) {
    return { error: 'Unauthorized' };
  }
  // Delete post
}
```

### 3. Input Validation

```typescript
// ✅ Validate on client and server
function validateImageFile(file: File) {
  if (!ALLOWED_MIMETYPES.includes(file.type)) {
    return { valid: false, error: 'Invalid file type' };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'File too large' };
  }
}
```

### 4. Error Messages

```typescript
// ✅ Generic error messages for security
setError('Authentication failed. Please try again.');

// ❌ Avoid: Exposing system details
setError('User with email not found in database');
```

### 5. CORS Configuration

```typescript
// Supabase automatically handles CORS
// Add your domain URLs in Supabase Settings
```

---

## Database Design

### Entity Relationships

```
auth.users (managed by Supabase)
    ↓
profiles (extends auth.users)
    ↓
posts (user_id → profiles.id)
    ↓
storage (image_url → storage.posts)
```

### Indexes for Performance

```sql
-- Fetch user's posts quickly
CREATE INDEX idx_posts_user_id ON posts(user_id);

-- Fetch recent posts efficiently
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);
```

---

## Testing Strategy

### Unit Tests

```typescript
// Test service functions directly
test('uploadImage validates file type', () => {
  const result = validateImageFile(textFile);
  expect(result.valid).toBe(false);
});
```

### Integration Tests

```typescript
// Test complete features
test('User can sign up and login', async () => {
  const signup = await signUpUser(credentials);
  expect(signup.success).toBe(true);
  
  const login = await signInUser(credentials);
  expect(login.success).toBe(true);
});
```

### E2E Tests

```typescript
// Test complete user flows
test('User can create and view a post', async () => {
  // 1. Login
  // 2. Upload image
  // 3. Create post
  // 4. Verify post in feed
});
```

---

## Deployment Checklist

- [ ] All environment variables configured in production
- [ ] Supabase Storage bucket set to public
- [ ] CORS URLs added (includes production domain)
- [ ] Database backups enabled
- [ ] RLS policies tested
- [ ] Error logging configured
- [ ] Performance monitoring enabled
- [ ] SSL/TLS certificates valid
- [ ] Rate limiting configured
- [ ] Database indexes created

---

## File Naming Conventions

| Type | Pattern | Example |
|------|---------|---------|
| Components | PascalCase.tsx | `PostCard.tsx` |
| Services | camelCase + Service.ts | `authService.ts` |
| Types | lowercase + .ts | `database.ts` |
| Page routes | lowercase/page.tsx | `login/page.tsx` |
| Utilities | camelCase.ts | `formatFileSize.ts` |

---

## Debugging Tips

### Enable Console Logs in Development

```typescript
// src/features/auth/authService.ts
if (error) {
  console.error('Auth error:', error);
  return { success: false, error };
}
```

### Use Browser DevTools

1. **Network Tab**: Monitor API calls to Supabase
2. **Storage**: Check localStorage for tokens
3. **Console**: View error messages
4. **Application**: Inspect storage buckets

### Supabase Dashboard

1. Check **Logs** for database errors
2. Monitor **Database** for query issues
3. Review **Storage** for upload problems
4. Check **Auth** for user issues

---

## Performance Benchmarks (Targets)

| Metric | Target | Current |
|--------|--------|---------|
| First Contentful Paint (FCP) | < 1.5s | TBD |
| Largest Contentful Paint (LCP) | < 2.5s | TBD |
| Cumulative Layout Shift (CLS) | < 0.1 | TBD |
| Time to Interactive (TTI) | < 3.5s | TBD |
| Bundle Size | < 200KB | ~150KB |

---

## Future Improvements

### Phase 1 (Current MVP)
- ✅ User authentication
- ✅ Image uploads
- ✅ Feed display
- ✅ Basic posts

### Phase 2 (Soon)
- [ ] User profiles
- [ ] Follow users
- [ ] Like/favorite posts
- [ ] Comments on posts
- [ ] Search functionality

### Phase 3 (Later)
- [ ] Real-time notifications
- [ ] Direct messaging
- [ ] Hashtags & trending
- [ ] User recommendations
- [ ] Advanced filtering

### Phase 4 (Scaling)
- [ ] Image optimization service
- [ ] Caching layer (Redis)
- [ ] Email notifications
- [ ] Mobile app (React Native)
- [ ] Analytics dashboard

---

## References

- [Next.js Documentation](https://nextjs.org/docs)
- [React Best Practices](https://react.dev/learn)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Supabase Documentation](https://supabase.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Web Vitals](https://web.dev/vitals/)
