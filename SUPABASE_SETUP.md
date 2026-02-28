# Supabase Setup Guide

This guide will help you set up Supabase for the BeautyNest project.

## Prerequisites

- A Supabase account (create one free at https://supabase.com/)
- A Supabase project created in your dashboard

## Step 1: Get Your Supabase Credentials

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Click on **Settings** (gear icon) in the left sidebar
4. Go to **API** section
5. Copy the following values:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **Anon/Public Key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

> ⚠️ The `NEXT_PUBLIC_` prefix means these variables are exposed in the browser. This is intentional - they are public keys used for client-side authentication.

## Step 2: Configure Environment Variables

1. Open `.env.local` in your project root
2. Replace the placeholder values with your actual Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_long_jwt_token_here
```

3. Save the file

## Step 3: Verify the Connection

The Supabase client will be automatically initialized when you import it. If there are any missing environment variables, you'll see a clear error message.

## Step 4: Create Database Tables (Next Steps)

After setting up Supabase, you'll need to create the following tables in your Supabase dashboard:

### Users Table
```sql
-- Managed by Supabase Auth, but you can extend it with a profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### Posts Table
```sql
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);
```

## Step 5: Create Storage Bucket

1. In Supabase Dashboard, go to **Storage** section
2. Click **Create a new bucket**
3. Name it: `posts`
4. Set it to **Public** (so users can access images)
5. Click **Create bucket**

## Environment Variables Reference

| Variable | Purpose | Example |
|----------|---------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | `https://xyzabc.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public API key for client-side auth | `eyJhbGc...` |

## Troubleshooting

### "Missing Supabase environment variables" error
- Make sure `.env.local` file exists in the project root
- Verify both variables are set correctly
- Restart the development server after changing `.env.local`

### CORS Issues
- In Supabase Dashboard, go to **Authentication** → **Providers**
- Scroll down to "Site URL" and add your development URL: `http://localhost:3000`
- For production, add your Vercel deployment URL

## Next Steps

Once configured, you can:
1. Use the Supabase client in Client Components
2. Implement authentication (sign up, login, logout)
3. Create posts with image uploads
4. Fetch and display user posts

Example usage:
```typescript
import { createClient } from '@/lib/supabaseClient';

const supabase = createClient();
const { data, error } = await supabase.auth.getSession();
```
