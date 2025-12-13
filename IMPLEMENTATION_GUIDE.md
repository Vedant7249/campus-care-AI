# CampusCare AI - Database Implementation Guide

## Overview

This guide provides step-by-step instructions for implementing the complete database schema for the CampusCare AI platform, including PostgreSQL/Supabase setup, Gemini AI integration, and data migration from localStorage.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Database Setup](#database-setup)
3. [Environment Configuration](#environment-configuration)
4. [Migration Execution](#migration-execution)
5. [Gemini AI Integration](#gemini-ai-integration)
6. [Testing](#testing)
7. [Data Migration](#data-migration)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software

- **Node.js**: Version 20 or higher
- **npm/pnpm**: Latest version
- **Supabase Account**: Contact Miaoda support to enable Supabase for your application

### Required Knowledge

- Basic understanding of PostgreSQL
- Familiarity with React and TypeScript
- Understanding of REST APIs

## Database Setup

### Step 1: Enable Supabase

Contact Miaoda official support to enable Supabase for your application. They will provide:

- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Anonymous/public API key

### Step 2: Access Supabase Dashboard

1. Log in to your Supabase dashboard
2. Navigate to your project
3. Familiarize yourself with:
   - **SQL Editor**: For running migrations
   - **Table Editor**: For viewing data
   - **Authentication**: For user management
   - **Storage**: For file uploads

## Environment Configuration

### Create .env File

Create a `.env` file in the project root with the following variables:

```env
# Application ID
VITE_APP_ID=app-87kybxnduewx

# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# API Environment
VITE_API_ENV=production
```

### Verify Configuration

Run the following command to verify environment variables are loaded:

```bash
npm run dev
```

Check the browser console for any missing environment variable warnings.

## Migration Execution

### Migration Files

The database schema is defined in two migration files:

1. **`supabase/migrations/001_initial_schema.sql`**
   - Creates all tables (profiles, issues, comments, notifications, ai_suggestions)
   - Defines custom types (enums)
   - Sets up indexes for performance
   - Implements Row Level Security (RLS) policies
   - Creates triggers for automation

2. **`supabase/migrations/002_storage_setup.sql`**
   - Creates storage bucket for issue images
   - Configures file size limits (1MB)
   - Sets up public read access

### Execute Migrations

#### Option 1: Via Supabase Dashboard (Recommended)

1. Open Supabase Dashboard
2. Navigate to **SQL Editor**
3. Click **New Query**
4. Copy the entire contents of `supabase/migrations/001_initial_schema.sql`
5. Paste into the query editor
6. Click **Run** or press `Ctrl+Enter`
7. Verify success message
8. Repeat steps 3-7 for `002_storage_setup.sql`

#### Option 2: Via Supabase CLI (If Available)

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref your-project-id

# Push migrations
supabase db push
```

### Verify Migration Success

After running migrations, verify the following:

1. **Tables Created**: Check Table Editor for 5 tables
   - profiles
   - issues
   - comments
   - notifications
   - ai_suggestions

2. **Storage Bucket**: Check Storage for `issue-images` bucket

3. **RLS Policies**: Navigate to Authentication > Policies to see RLS rules

## Gemini AI Integration

### Overview

The Gemini AI integration provides intelligent solution suggestions for campus issues using Google's Gemini 2.5 Flash model.

### Implementation Files

- **`src/services/gemini-ai.ts`**: Core AI service
- **`src/pages/IssueDetailPage.tsx`**: UI integration
- **`src/index.css`**: Markdown styling

### Features

1. **Root Cause Analysis**: Identifies likely causes
2. **Immediate Actions**: Quick resolution steps
3. **Long-term Solutions**: Permanent fixes
4. **Safety Considerations**: Precautions
5. **Resource Requirements**: Tools and personnel needed
6. **Time Estimates**: Expected resolution time

### API Configuration

The Gemini AI API is pre-configured with:

- **Endpoint**: `https://api-integrations.appmedo.com/app-87kybxnduewx/api-rLob8RdzAOl9/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse`
- **Model**: Gemini 2.5 Flash
- **Streaming**: Real-time response generation
- **Format**: Server-Sent Events (SSE)

### Usage Example

```typescript
import { generateIssueSolution } from '@/services/gemini-ai';

// Generate AI solution with streaming
const solution = await generateIssueSolution(issue, (progressText) => {
  // Update UI with streaming text
  console.log('Progress:', progressText);
});

console.log('Final solution:', solution);
```

### Testing AI Integration

1. Navigate to any issue detail page
2. Click **"Generate Solution"** button
3. Watch the AI response stream in real-time
4. Verify the solution includes all required sections
5. Test **"Regenerate Solution"** button

## Testing

### Database Operations

#### Test User Registration

```typescript
// Register a new user
const { data, error } = await supabase.auth.signUp({
  email: 'test@example.com',
  password: 'password123',
  options: {
    data: {
      username: 'testuser',
      full_name: 'Test User',
      role: 'student',
    },
  },
});

// Verify profile was created automatically
const { data: profile } = await supabase
  .from('profiles')
  .select('*')
  .eq('email', 'test@example.com')
  .maybeSingle();

console.log('Profile:', profile);
```

#### Test Issue Creation

```typescript
// Create a new issue
const { data: issue, error } = await supabase
  .from('issues')
  .insert({
    title: 'Test Issue',
    description: 'This is a test issue',
    category: 'equipment',
    priority: 'medium',
    latitude: 40.7128,
    longitude: -74.0060,
    reported_by: userId,
  })
  .select()
  .maybeSingle();

console.log('Created issue:', issue);
```

#### Test Image Upload

```typescript
import { uploadIssueImage } from '@/services/storage';

// Upload an image
const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
const imageUrl = await uploadIssueImage(file, userId, issueId);

console.log('Uploaded image URL:', imageUrl);
```

### AI Solution Generation

```typescript
import { generateIssueSolution } from '@/services/gemini-ai';

// Test AI solution generation
const issue = {
  id: 'test-id',
  title: 'Broken Projector',
  description: 'The projector in Room 301 is not turning on',
  category: 'equipment',
  priority: 'high',
  location: {
    building: 'Science Building',
    room: '301',
    latitude: 40.7128,
    longitude: -74.0060,
  },
  // ... other fields
};

const solution = await generateIssueSolution(issue);
console.log('AI Solution:', solution);
```

### End-to-End Testing

1. **User Registration**
   - Register a new student account
   - Verify profile creation
   - Check email confirmation (if enabled)

2. **Issue Reporting**
   - Login as student
   - Create a new issue with images
   - Verify issue appears in dashboard
   - Check geolocation is captured

3. **AI Solution**
   - Open issue detail page
   - Generate AI solution
   - Verify streaming works
   - Check solution quality

4. **Comments**
   - Add a comment to the issue
   - Verify comment appears
   - Check notification is created

5. **Status Update** (as staff)
   - Login as staff/admin
   - Update issue status
   - Verify notification sent to reporter

6. **Real-time Updates**
   - Open issue in two browser tabs
   - Update status in one tab
   - Verify update appears in other tab

## Data Migration

### Export from localStorage

If you have existing data in localStorage, export it first:

```typescript
// Run this in browser console on current site
const users = JSON.parse(localStorage.getItem('campuscare_users') || '[]');
const issues = JSON.parse(localStorage.getItem('campuscare_issues') || '[]');
const comments = JSON.parse(localStorage.getItem('campuscare_comments') || '[]');

const exportData = {
  users,
  issues,
  comments,
  exportedAt: new Date().toISOString(),
};

// Download as JSON
const blob = new Blob([JSON.stringify(exportData, null, 2)], {
  type: 'application/json',
});
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = 'campuscare-data-export.json';
a.click();
```

### Import to Supabase

Create an import script:

```typescript
// scripts/import-data.ts
import { createClient } from '@supabase/supabase-js';
import exportData from './campuscare-data-export.json';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Use service role key
);

async function importData() {
  // 1. Create users
  for (const user of exportData.users) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: user.email,
      password: 'temporary-password-' + Math.random(),
      email_confirm: true,
      user_metadata: {
        username: user.username,
        full_name: user.fullName,
        role: user.role,
        department: user.department,
      },
    });

    if (error) {
      console.error('Error creating user:', error);
    } else {
      console.log('Created user:', data.user.email);
    }
  }

  // 2. Import issues
  const { error: issuesError } = await supabase
    .from('issues')
    .insert(exportData.issues.map(issue => ({
      ...issue,
      created_at: issue.createdAt,
      updated_at: issue.updatedAt,
    })));

  if (issuesError) {
    console.error('Error importing issues:', issuesError);
  } else {
    console.log('Imported', exportData.issues.length, 'issues');
  }

  // 3. Import comments
  const { error: commentsError } = await supabase
    .from('comments')
    .insert(exportData.comments.map(comment => ({
      ...comment,
      created_at: comment.createdAt,
    })));

  if (commentsError) {
    console.error('Error importing comments:', commentsError);
  } else {
    console.log('Imported', exportData.comments.length, 'comments');
  }
}

importData().then(() => {
  console.log('Import complete!');
  process.exit(0);
}).catch(error => {
  console.error('Import failed:', error);
  process.exit(1);
});
```

Run the import:

```bash
npx tsx scripts/import-data.ts
```

## Troubleshooting

### Common Issues

#### Issue: "Supabase is currently unavailable"

**Solution**: Contact Miaoda support to enable Supabase for your application.

#### Issue: RLS policies blocking queries

**Symptoms**: Queries return empty results even though data exists

**Solution**:
1. Check user authentication: `supabase.auth.getUser()`
2. Verify RLS policies in Supabase Dashboard
3. Temporarily disable RLS for testing (not recommended for production)

```sql
-- Disable RLS (testing only)
ALTER TABLE issues DISABLE ROW LEVEL SECURITY;

-- Re-enable RLS
ALTER TABLE issues ENABLE ROW LEVEL SECURITY;
```

#### Issue: Foreign key constraint violations

**Symptoms**: Insert fails with "violates foreign key constraint"

**Solution**:
1. Ensure referenced records exist first
2. Check user ID is valid: `auth.uid()`
3. Verify issue ID exists before adding comments

#### Issue: Image upload failures

**Symptoms**: Upload returns 413 or 400 error

**Solution**:
1. Check file size (<1MB)
2. Verify MIME type (JPEG, PNG, WEBP, GIF)
3. Ensure bucket exists and is public
4. Check storage quota in Supabase Dashboard

#### Issue: AI solution not generating

**Symptoms**: "Generate Solution" button does nothing or errors

**Solution**:
1. Check browser console for errors
2. Verify `VITE_APP_ID` environment variable
3. Test API endpoint with curl:

```bash
curl -X POST \
  'https://api-integrations.appmedo.com/app-87kybxnduewx/api-rLob8RdzAOl9/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse' \
  -H 'Content-Type: application/json' \
  -H 'X-App-Id: app-87kybxnduewx' \
  -d '{
    "contents": [{
      "role": "user",
      "parts": [{"text": "Hello"}]
    }]
  }'
```

#### Issue: Real-time subscriptions not working

**Symptoms**: Changes don't appear in real-time

**Solution**:
1. Verify subscription setup in code
2. Check RLS policies allow SELECT
3. Enable real-time in Supabase Dashboard:
   - Go to Database > Replication
   - Enable real-time for tables

### Performance Issues

#### Slow Queries

**Solution**:
1. Check query execution plan in SQL Editor
2. Verify indexes exist on foreign keys
3. Use `.select()` to fetch only needed columns
4. Implement pagination for large datasets

#### High Database Load

**Solution**:
1. Monitor connection pool usage
2. Implement caching with React Query
3. Use real-time subscriptions instead of polling
4. Optimize RLS policies

### Security Issues

#### Exposed API Keys

**Solution**:
1. Never commit `.env` to version control
2. Use environment variables for all secrets
3. Rotate keys if exposed
4. Use service role key only on backend

#### Unauthorized Access

**Solution**:
1. Review RLS policies
2. Verify JWT token validation
3. Check user roles and permissions
4. Audit access logs in Supabase Dashboard

## Next Steps

After successful implementation:

1. **Create Admin User**
   ```typescript
   const { data } = await supabase.auth.signUp({
     email: 'admin@campuscare.ai',
     password: 'secure-password',
     options: {
       data: {
         username: 'admin',
         full_name: 'System Administrator',
         role: 'admin',
       },
     },
   });
   ```

2. **Configure Email Templates**
   - Go to Authentication > Email Templates
   - Customize confirmation and reset emails

3. **Set Up Monitoring**
   - Enable logging in Supabase Dashboard
   - Set up error tracking (e.g., Sentry)
   - Monitor API usage and quotas

4. **Implement Backup Strategy**
   - Enable automatic daily backups
   - Test restore procedures
   - Document backup locations

5. **Performance Optimization**
   - Analyze slow queries
   - Add additional indexes if needed
   - Implement caching strategy

6. **Security Hardening**
   - Review RLS policies
   - Enable MFA for admin accounts
   - Set up rate limiting
   - Configure CORS policies

## Support

For additional help:

- **Supabase Documentation**: https://supabase.com/docs
- **PostgreSQL Documentation**: https://www.postgresql.org/docs/
- **Gemini AI Documentation**: https://ai.google.dev/docs
- **CampusCare AI README**: See README.md in project root
- **Miaoda Support**: Contact for Supabase enablement

---

**Document Version**: 1.0  
**Last Updated**: 2025-12-13  
**Author**: CampusCare AI Development Team
