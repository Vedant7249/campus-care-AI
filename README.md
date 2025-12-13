# CampusCare AI Platform

## Overview

CampusCare AI is a comprehensive web platform for reporting and resolving campus issues using AI-powered prioritization and geolocation technology. The platform enables students and staff to report campus problems and allows administrative staff to efficiently manage and resolve these issues.

## Features

### Core Functionality
- **User Authentication**: Role-based access control (students, staff, administrators)
- **Issue Reporting**: Submit issues with categories, descriptions, photos, and precise geolocation
- **AI-Powered Prioritization**: Automatic issue prioritization based on severity, location, and category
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
- **Staff**: View and manage all campus issues
- **Administrators**: Full access to analytics, user management, and system configuration

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **UI Framework**: shadcn/ui + Tailwind CSS
- **State Management**: React Context API
- **Data Storage**: Browser localStorage (Supabase unavailable)
- **Form Handling**: React Hook Form + Zod validation
- **Routing**: React Router v7
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Notifications**: Sonner

## Project Structure

```
├── src/
│   ├── components/
│   │   ├── common/          # Shared components (Header, ProtectedRoute)
│   │   ├── ui/              # shadcn/ui components
│   │   └── theme-provider.tsx
│   ├── contexts/
│   │   └── AuthContext.tsx  # Authentication context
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
│   │   ├── IssueDetailPage.tsx
│   │   ├── AdminDashboard.tsx
│   │   └── ProfilePage.tsx
│   ├── services/
│   │   └── storage.ts       # localStorage service
│   ├── types/
│   │   └── types.ts         # TypeScript type definitions
│   ├── App.tsx
│   ├── routes.tsx
│   └── main.tsx
```

## Getting Started

### Prerequisites

- Node.js ≥ 20
- npm ≥ 10

### Installation

1. Clone or download the project
2. Navigate to the project directory
3. Install dependencies:
   ```bash
   npm install
   ```

### Development

Start the development server:
```bash
npm run dev -- --host 127.0.0.1
```

Or alternatively:
```bash
npx vite --host 127.0.0.1
```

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

## Default Credentials

For testing purposes, a default admin account is created:
- **Username**: admin
- **Password**: admin123

## Key Features Implementation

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

### Geolocation
- HTML5 Geolocation API integration
- Captures precise latitude and longitude
- Optional building and room information
- Location data stored with each issue

### Data Persistence
Due to Supabase unavailability, the application uses browser localStorage:
- All user data, issues, and comments stored locally
- Passwords securely hashed (in production, use proper backend)
- Data persists across browser sessions
- Easy migration path to Supabase when available

## Important Notes

⚠️ **Supabase Backend**: This application currently uses localStorage for data persistence because Supabase is unavailable. For production use, please contact Miaoda official support to enable Supabase backend services.

### Limitations of localStorage Implementation
- Data is stored locally in the browser
- No synchronization across devices
- Limited storage capacity (~5-10MB)
- Data can be cleared by the user
- No real-time collaboration features

### Migration to Supabase
When Supabase becomes available, the application is designed for easy migration:
- Type definitions match database schema
- Storage service can be replaced with Supabase client
- Authentication context ready for Supabase Auth
- Image storage can use Supabase Storage buckets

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

## License

2025 CampusCare AI

## Support

For technical support or questions about Supabase integration, please contact Miaoda official support.
