<<<<<<< HEAD
# Welcome to Your Miaoda Project
Miaoda Application Link URL
    URL:https://medo.dev/projects/app-87kybxnduewx

# CampusCare AI Platform

## Overview

CampusCare AI is a comprehensive web platform for reporting and resolving campus issues using AI-powered prioritization and geolocation technology. The platform enables students and staff to report campus problems and allows administrative staff to efficiently manage and resolve these issues.

## Features

### Core Functionality
- **User Authentication**: Role-based access control (students, staff, administrators)
- **Issue Reporting**: Submit issues with categories, descriptions, photos, and precise geolocation
- **AI-Powered Solutions**: Gemini AI generates intelligent resolution suggestions
- **AI Prioritization**: Automatic issue prioritization based on severity, location, and category
- **Real-time Tracking**: Monitor issue status with updates and comments
- **Administrative Dashboard**: Comprehensive analytics and issue management interface
- **Responsive Design**: Optimized for both desktop and mobile devices

### Issue Categories
- Equipment Issues
- Safety Concerns
- Infrastructure Problems
- Cleanliness Issues

### User Roles
- **Students**: Report and track their own issues
- **Staff**: View and manage all campus issues, assign to departments
- **Administrators**: Full access to analytics, user management, and system configuration

## Tech Stack

### Frontend
- **Framework**: React 18 + TypeScript + Vite
- **UI Library**: shadcn/ui + Tailwind CSS
- **State Management**: React Context API
- **Form Handling**: React Hook Form + Zod validation
- **Routing**: React Router v7
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Notifications**: Sonner
- **Markdown**: react-markdown + remark-gfm

### Backend & Database
- **Database**: PostgreSQL via Supabase
- **Authentication**: Supabase Auth with JWT
- **Storage**: Supabase Storage (1MB image limit)
- **Real-time**: Supabase Real-time subscriptions
- **Security**: Row Level Security (RLS) policies

### AI Integration
- **Model**: Google Gemini 2.5 Flash
- **API**: Large Language Model API
- **Streaming**: Server-Sent Events (SSE)
- **Features**: Root cause analysis, solution suggestions, safety considerations

## Project Structure

```
├── src/
│   ├── components/
│   │   ├── common/          # Shared components (Header, ProtectedRoute)
│   │   ├── ui/              # shadcn/ui components
│   │   └── theme-provider.tsx
│   ├── contexts/
│   │   └── AuthContext.tsx  # Authentication context
│   ├── db/
│   │   ├── supabase.ts      # Supabase client (pending)
│   │   └── api.ts           # Database API layer (pending)
│   ├── lib/
│   │   ├── ai-utils.ts      # AI prioritization logic
│   │   ├── image-utils.ts   # Image compression utilities
│   │   └── utils.ts         # General utilities
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── ReportIssuePage.tsx
│   │   ├── IssuesPage.tsx
│   │   ├── IssueDetailPage.tsx  # Includes AI solution generation
│   │   ├── AdminDashboard.tsx
│   │   └── ProfilePage.tsx
│   ├── services/
│   │   ├── storage.ts       # localStorage service (temporary)
│   │   └── gemini-ai.ts     # Gemini AI integration
│   ├── types/
│   │   └── types.ts         # TypeScript type definitions
│   ├── App.tsx
│   ├── routes.tsx
│   └── main.tsx
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql    # Database schema
│       └── 002_storage_setup.sql     # Storage configuration
├── DATABASE_SCHEMA.md        # Complete schema documentation
├── DATABASE_SUMMARY.md       # Implementation summary
├── DATABASE_DIAGRAM.md       # Visual schema diagrams
├── IMPLEMENTATION_GUIDE.md   # Step-by-step setup guide
├── QUICK_START.md           # Quick reference guide
└── ADMIN_SETUP.md           # Admin user setup (confidential)
```

## Getting Started

### Prerequisites

- Node.js ≥ 20
- npm/pnpm ≥ 10
- Supabase account (contact Miaoda support)

### Installation

1. Clone or download the project
2. Navigate to the project directory
3. Install dependencies:
   ```bash
   npm install
   # or
   pnpm install
   ```

### Environment Configuration

Create a `.env` file in the project root:

```env
# Application ID
VITE_APP_ID=app-87kybxnduewx

# Supabase Configuration (contact Miaoda support)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# API Environment
VITE_API_ENV=production
```

### Database Setup

1. **Enable Supabase**: Contact Miaoda support
2. **Run Migrations**: See `QUICK_START.md` for detailed instructions
3. **Create Admin User**: See `ADMIN_SETUP.md` for credentials

### Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build

Build for production:
```bash
npm run build
```

### Linting

Check code quality:
```bash
npm run lint
```

## Admin Credentials

**Default Admin Account**:
- Email: `vishwakarmavedant79@gmail.com`
- Password: `Vedant@123`
- Username: `Vedant11`
- Role: Administrator

⚠️ **Security**: Change the password after first login. See `ADMIN_SETUP.md` for details.

## Database Schema

### Core Tables

| Table | Purpose | Records |
|-------|---------|---------|
| **profiles** | User accounts | Students, staff, admins |
| **issues** | Issue reports | Campus problems with geolocation |
| **comments** | Discussions | Issue comments and updates |
| **notifications** | Alerts | User notifications |
| **ai_suggestions** | AI solutions | Gemini-generated suggestions |

### Custom Types

```sql
user_role: 'student' | 'staff' | 'admin'
issue_category: 'equipment' | 'safety' | 'infrastructure' | 'cleanliness'
issue_status: 'pending' | 'in-progress' | 'resolved' | 'closed'
issue_priority: 'low' | 'medium' | 'high' | 'critical'
```

For complete schema documentation, see `DATABASE_SCHEMA.md`.

## Key Features Implementation

### Gemini AI Integration

The platform uses Google's Gemini 2.5 Flash model to generate intelligent solution suggestions:

**Features**:
1. **Root Cause Analysis**: Identifies likely causes
2. **Immediate Actions**: Quick resolution steps
3. **Long-term Solutions**: Permanent fixes
4. **Safety Considerations**: Precautions to take
5. **Resource Requirements**: Tools and personnel needed
6. **Time Estimates**: Expected resolution time

**Usage**:
- Navigate to any issue detail page
- Click "Generate Solution" button
- Watch AI response stream in real-time
- Solution is formatted in markdown with clear sections

### AI Prioritization

The platform uses an intelligent scoring algorithm that considers:
- Issue category weights (Safety: 10, Infrastructure: 8, Equipment: 7, Cleanliness: 5)
- Severity keywords in title and description
- Automatic department routing based on category

### Image Upload

- Supports JPEG, PNG, WEBP, and GIF formats
- Automatic compression to keep files under 1MB
- Converts images to WebP format for optimal storage
- Maintains aspect ratio while resizing to max 1920px
- Stored in Supabase Storage bucket

### Geolocation

- HTML5 Geolocation API integration
- Captures precise latitude and longitude
- Optional building and room information
- Location data stored with each issue

### Security

**Row Level Security (RLS)**:
- Public read for transparency
- Authenticated write for issue creation
- Staff can update any issue
- Users can update own pending issues
- Admins have full access

**Data Protection**:
- Passwords: bcrypt hashing via Supabase Auth
- At Rest: PostgreSQL encryption
- In Transit: TLS/SSL for all connections
- Sessions: Secure JWT tokens

## Documentation

### Quick Reference
- **Quick Start**: `QUICK_START.md` - Get started in 5 minutes
- **Admin Setup**: `ADMIN_SETUP.md` - Admin user configuration

### Detailed Documentation
- **Database Schema**: `DATABASE_SCHEMA.md` - Complete schema documentation (24KB)
- **Implementation Guide**: `IMPLEMENTATION_GUIDE.md` - Step-by-step setup (15KB)
- **Database Summary**: `DATABASE_SUMMARY.md` - Executive summary (11KB)
- **Schema Diagrams**: `DATABASE_DIAGRAM.md` - Visual representations

## Current Status

### ✅ Completed
- [x] Frontend application with all pages
- [x] User authentication and authorization
- [x] Issue reporting with image upload
- [x] AI solution generation (Gemini AI)
- [x] Database schema design
- [x] Migration files created
- [x] RLS policies implemented
- [x] Storage bucket configured
- [x] Complete documentation

### ⏳ Pending (Requires Supabase Enablement)
- [ ] Enable Supabase backend
- [ ] Run database migrations
- [ ] Create Supabase client
- [ ] Implement database API layer
- [ ] Replace localStorage with database
- [ ] Test all CRUD operations
- [ ] Verify RLS policies
- [ ] Test real-time subscriptions

## Important Notes

### Supabase Backend

⚠️ **Current State**: This application currently uses localStorage for data persistence because Supabase is not yet enabled.

**To Enable Supabase**:
1. Contact Miaoda official support
2. Request Supabase enablement for app ID: `app-87kybxnduewx`
3. Receive Supabase URL and API keys
4. Follow setup instructions in `QUICK_START.md`

### Limitations of localStorage Implementation

- Data is stored locally in the browser
- No synchronization across devices
- Limited storage capacity (~5-10MB)
- Data can be cleared by the user
- No real-time collaboration features

### Migration to Supabase

The application is designed for easy migration:
- ✅ Type definitions match database schema
- ✅ Migration files ready to execute
- ✅ Storage service can be replaced with Supabase client
- ✅ Authentication context ready for Supabase Auth
- ✅ Image storage ready for Supabase Storage buckets

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Color Scheme

- **Primary**: Professional Blue (#2196F3) - Trust and technology
- **Secondary**: Fresh Green (#4CAF50) - Success and positive actions
- **Accent**: Alert Orange (#FF9800) - Warnings and priority issues
- **Neutral**: Clean whites and light grays for backgrounds

## Performance

### Expected Performance (with Supabase)
- Issue list query: <50ms
- Issue detail query: <30ms
- Comment insertion: <20ms
- Full-text search: <100ms
- AI solution generation: <10s (streaming)
- Image upload: <2s (1MB limit)

## Troubleshooting

### Common Issues

**"Supabase is currently unavailable"**
→ Contact Miaoda support to enable Supabase

**RLS policies blocking queries**
→ Check user authentication and verify RLS policies

**Image upload fails**
→ Check file size (<1MB) and format (JPEG, PNG, WEBP, GIF)

**AI solution not generating**
→ Verify `VITE_APP_ID` in `.env` file

For detailed troubleshooting, see `IMPLEMENTATION_GUIDE.md`.

## License

2025 CampusCare AI

## Support

- **Supabase Enablement**: Contact Miaoda official support
- **Technical Issues**: See `IMPLEMENTATION_GUIDE.md`
- **Schema Questions**: See `DATABASE_SCHEMA.md`
- **Quick Help**: See `QUICK_START.md`

---

**Ready to deploy?** Follow the setup guide in `QUICK_START.md` to get started! 🚀
=======
# campus-care-AI
>>>>>>> be6be7cd4f32908116c1eef07145c0798832ddb0
