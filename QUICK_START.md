# CampusCare AI - Database Quick Start Guide

## 🚀 Quick Start (5 Minutes)

### Step 1: Enable Supabase (1 min)
Contact Miaoda support to enable Supabase for your application.

### Step 2: Configure Environment (1 min)
Add to `.env`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Step 3: Run Migrations (2 mins)
1. Open Supabase Dashboard → SQL Editor
2. Copy & run `supabase/migrations/001_initial_schema.sql`
3. Copy & run `supabase/migrations/002_storage_setup.sql`

### Step 4: Create Admin User (1 min)
See `ADMIN_SETUP.md` for detailed instructions.

**Quick Setup**:
1. Go to Supabase Dashboard → Authentication → Users
2. Click "Add User"
3. Email: `vishwakarmavedant79@gmail.com`
4. Password: `Vedant@123`
5. Auto Confirm: ✅
6. User Metadata:
   ```json
   {
     "username": "Vedant11",
     "full_name": "Vedant Vishwakarma",
     "role": "admin"
   }
   ```
7. After creation, update profile role to `admin` in Table Editor

### Step 5: Test AI Integration (1 min)
1. Login with admin credentials
2. Navigate to any issue detail page
3. Click "Generate Solution"
4. Watch AI response stream in real-time

## 📊 Database Schema at a Glance

```
┌─────────────┐
│  profiles   │  User accounts (student, staff, admin)
└─────────────┘
       │
       ▼
┌─────────────┐
│   issues    │  Campus issue reports with geolocation
└─────────────┘
       │
       ├──► comments        (discussions)
       ├──► notifications   (alerts)
       └──► ai_suggestions  (AI solutions)
```

## 🔑 Key Features

### ✅ Implemented
- **5 Tables**: profiles, issues, comments, notifications, ai_suggestions
- **Row Level Security**: Fine-grained access control
- **Gemini AI**: Intelligent solution suggestions
- **Real-time**: Live updates via subscriptions
- **Storage**: Image uploads (1MB limit)
- **Triggers**: Auto-profile creation, notifications

### ⏳ Pending (After Supabase Enablement)
- Replace localStorage with database
- Implement Supabase client
- Create database API layer
- Update authentication context

## 📝 Common Operations

### Create Issue
```typescript
const { data } = await supabase
  .from('issues')
  .insert({
    title: 'Broken Projector',
    description: 'Not turning on',
    category: 'equipment',
    priority: 'high',
    latitude: 40.7128,
    longitude: -74.0060,
    reported_by: userId,
  })
  .select()
  .maybeSingle();
```

### Generate AI Solution
```typescript
import { generateIssueSolution } from '@/services/gemini-ai';

const solution = await generateIssueSolution(issue, (progressText) => {
  console.log('Streaming:', progressText);
});
```

### Upload Image
```typescript
const { data } = await supabase.storage
  .from('issue-images')
  .upload(`${userId}/${issueId}/${filename}`, file);

const { data: { publicUrl } } = supabase.storage
  .from('issue-images')
  .getPublicUrl(data.path);
```

## 🔒 Security

### RLS Policies
- **Public Read**: Issues, comments, profiles (transparency)
- **Authenticated Write**: Create issues, comments
- **Staff Only**: Update issue status
- **Admin Only**: Manage users, full access

### Data Protection
- 🔒 Passwords: bcrypt hashing
- 🔒 At Rest: PostgreSQL encryption
- 🔒 In Transit: TLS/SSL
- 🔒 Sessions: JWT tokens

## 📚 Documentation

- **Full Schema**: `DATABASE_SCHEMA.md` (24KB)
- **Implementation Guide**: `IMPLEMENTATION_GUIDE.md` (15KB)
- **Summary**: `DATABASE_SUMMARY.md` (11KB)
- **This Guide**: `QUICK_START.md` (you are here)

## 🆘 Troubleshooting

### "Supabase is currently unavailable"
→ Contact Miaoda support to enable Supabase

### RLS policies blocking queries
→ Check user authentication: `supabase.auth.getUser()`

### Image upload fails
→ Check file size (<1MB) and format (JPEG, PNG, WEBP, GIF)

### AI solution not generating
→ Verify `VITE_APP_ID` in `.env`

## 🎯 Next Steps

1. ✅ Read this guide (you're here!)
2. ⏳ Enable Supabase (contact support)
3. ⏳ Run migrations (SQL Editor)
4. ⏳ Test AI features (issue detail page)
5. ⏳ Implement database API layer

## 📞 Support

- **Supabase Enablement**: Contact Miaoda support
- **Technical Issues**: See `IMPLEMENTATION_GUIDE.md`
- **Schema Details**: See `DATABASE_SCHEMA.md`

---

**Ready to start?** Contact Miaoda support to enable Supabase! 🚀
