# 🌸 BeautyNest - Beauty & Makeup Social Network MVP



A production-ready social network focused exclusively on beauty products, makeup, and self-care reviews. Share your favorite cosmetics, discover trending beauty products, and connect with other beauty enthusiasts.

## ✨ Features

- **User Authentication**: Secure sign up and login with email/password
- **Image Uploads**: Upload and share beauty product photos
- **Social Feed**: Discover posts from the community
- **Beautiful UI**: Modern, responsive design with Tailwind CSS
- **Real-time Database**: Supabase for data persistence
- **Cloud Storage**: Images stored in Supabase Storage with public URLs
- **TypeScript**: Full type safety throughout the codebase
- **Production Ready**: Deployed easily to Vercel

## 🚀 Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS styling
- **Supabase** - Open-source Firebase alternative
- **Vercel** - Deploy Next.js apps

## 🛠️ Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Environment Variables
Create `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

### 3. Run Dev Server
```bash
npm run dev
```

## 📚 Documentation

- [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) - Configure Supabase
- [STORAGE_SETUP.md](./STORAGE_SETUP.md) - Set up image storage
- [BEST_PRACTICES.md](./BEST_PRACTICES.md) - Architecture & standards

## 🚢 Deploy

```bash
npm install -g vercel
vercel
```

## 📱 Scripts

```bash
npm run dev              # Development
npm run build            # Production build
npm run start            # Production server
npm run lint             # ESLint
```

## 🔒 Security

✅ RLS policies, authorization, environment protection, production ready

## 📝 Roadmap

- ✅ Authentication
- ✅ Image uploads
- ✅ Social feed
- 🔜 User profiles
- 🔜 Follow users
- 🔜 Comments & likes

## 📄 License

MIT

---

Built with ❤️ using **Next.js**, **Supabase**, and **Tailwind CSS**

**Start here:** [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) 🚀
