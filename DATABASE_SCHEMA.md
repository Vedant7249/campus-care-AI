# CampusCare AI - Database Schema Documentation

## 1. Database Technology Selection

### Selected Database: **PostgreSQL via Supabase**

#### Justification

**Relational Database Benefits:**
- **Structured Data**: Campus issues have clear relationships (users → issues → comments)
- **ACID Compliance**: Ensures data integrity for critical safety issues
- **Foreign Key Constraints**: Maintains referential integrity across tables
- **Complex Queries**: Supports joins, aggregations, and full-text search
- **Transaction Support**: Atomic operations for status updates and notifications

**PostgreSQL Advantages:**
- **JSON Support**: Flexible storage for image arrays and metadata
- **PostGIS Extension**: Geospatial queries for location-based features
- **Full-Text Search**: Built-in search capabilities for issue titles/descriptions
- **Triggers & Functions**: Automated workflows (notifications, timestamps)
- **Row Level Security (RLS)**: Fine-grained access control at database level

**Supabase Platform Benefits:**
- **Real-time Subscriptions**: Live updates for issue status changes
- **Built-in Authentication**: Secure user management with JWT tokens
- **Storage Integration**: Managed file storage for issue images
- **Auto-generated APIs**: RESTful and GraphQL endpoints
- **Dashboard**: Visual database management and monitoring
- **Scalability**: Handles growth from hundreds to millions of records

## 2. Core Data Entities & Schema Design

### Entity Relationship Diagram

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│   auth.     │         │              │         │             │
│   users     │◄────────│   profiles   │────────►│   issues    │
│  (Supabase) │  1:1    │              │  1:N    │             │
└─────────────┘         └──────────────┘         └─────────────┘
                                                         │
                                                         │ 1:N
                                                         ▼
                        ┌──────────────┐         ┌─────────────┐
                        │              │         │             │
                        │  comments    │◄────────│   issues    │
                        │              │         │             │
                        └──────────────┘         └─────────────┘
                                                         │
                                                         │ 1:N
                                                         ▼
                        ┌──────────────┐         ┌─────────────┐
                        │              │         │             │
                        │notifications │◄────────│   issues    │
                        │              │         │             │
                        └──────────────┘         └─────────────┘
                                                         │
                                                         │ 1:N
                                                         ▼
                        ┌──────────────┐         ┌─────────────┐
                        │              │         │             │
                        │ai_suggestions│◄────────│   issues    │
                        │              │         │             │
                        └──────────────┘         └─────────────┘
```

### 2.1 Profiles Table

**Purpose**: Stores user profile information with role-based access control

**Table Name**: `profiles`

**Columns**:
| Column | Data Type | Constraints | Description |
|--------|-----------|-------------|-------------|
| id | uuid | PRIMARY KEY, REFERENCES auth.users(id) ON DELETE CASCADE | User ID from Supabase Auth |
| username | text | UNIQUE, NOT NULL | Unique username for login |
| full_name | text | NOT NULL | User's full name |
| email | text | UNIQUE, NOT NULL | User's email address |
| role | user_role | NOT NULL, DEFAULT 'student' | User role (student, staff, admin) |
| department | text | NULL | Department name (for staff/admin) |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Account creation timestamp |
| updated_at | timestamptz | NOT NULL, DEFAULT now() | Last update timestamp |

**Indexes**:
- Primary key index on `id`
- Unique index on `username`
- Unique index on `email`

**Relationships**:
- **1:1** with `auth.users` (Supabase Auth)
- **1:N** with `issues` (as reporter)
- **1:N** with `issues` (as assignee)
- **1:N** with `comments`
- **1:N** with `notifications`

### 2.2 Issues Table

**Purpose**: Stores all campus issue reports with geolocation and AI prioritization

**Table Name**: `issues`

**Columns**:
| Column | Data Type | Constraints | Description |
|--------|-----------|-------------|-------------|
| id | uuid | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique issue identifier |
| title | text | NOT NULL | Brief issue title |
| description | text | NOT NULL | Detailed issue description |
| category | issue_category | NOT NULL | Issue category enum |
| status | issue_status | NOT NULL, DEFAULT 'pending' | Current status |
| priority | issue_priority | NOT NULL, DEFAULT 'medium' | AI-calculated priority |
| latitude | double precision | NOT NULL | GPS latitude coordinate |
| longitude | double precision | NOT NULL | GPS longitude coordinate |
| building | text | NULL | Building name (optional) |
| room | text | NULL | Room number (optional) |
| images | text[] | DEFAULT '{}' | Array of image URLs |
| reported_by | uuid | NOT NULL, REFERENCES profiles(id) | Reporter user ID |
| assigned_to | uuid | NULL, REFERENCES profiles(id) | Assigned staff member |
| assigned_department | text | NULL | Department handling the issue |
| resolved_at | timestamptz | NULL | Resolution timestamp |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Report creation time |
| updated_at | timestamptz | NOT NULL, DEFAULT now() | Last update time |

**Indexes**:
- Primary key index on `id`
- Index on `reported_by` (foreign key)
- Index on `assigned_to` (foreign key)
- Index on `status` (for filtering)
- Index on `category` (for filtering)
- Index on `priority` (for sorting)
- Descending index on `created_at` (for recent issues)
- Full-text search index on `title || description`

**Relationships**:
- **N:1** with `profiles` (reporter)
- **N:1** with `profiles` (assignee)
- **1:N** with `comments`
- **1:N** with `notifications`
- **1:N** with `ai_suggestions`

### 2.3 Comments Table

**Purpose**: Stores comments and updates on issues

**Table Name**: `comments`

**Columns**:
| Column | Data Type | Constraints | Description |
|--------|-----------|-------------|-------------|
| id | uuid | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique comment identifier |
| issue_id | uuid | NOT NULL, REFERENCES issues(id) ON DELETE CASCADE | Associated issue |
| user_id | uuid | NOT NULL, REFERENCES profiles(id) | Comment author |
| content | text | NOT NULL | Comment text |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Comment timestamp |

**Indexes**:
- Primary key index on `id`
- Index on `issue_id` (foreign key, for queries)
- Index on `user_id` (foreign key)

**Relationships**:
- **N:1** with `issues` (CASCADE DELETE)
- **N:1** with `profiles` (author)

### 2.4 Notifications Table

**Purpose**: Stores user notifications for issue updates

**Table Name**: `notifications`

**Columns**:
| Column | Data Type | Constraints | Description |
|--------|-----------|-------------|-------------|
| id | uuid | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique notification ID |
| user_id | uuid | NOT NULL, REFERENCES profiles(id) ON DELETE CASCADE | Recipient user |
| issue_id | uuid | NOT NULL, REFERENCES issues(id) ON DELETE CASCADE | Related issue |
| message | text | NOT NULL | Notification message |
| read | boolean | NOT NULL, DEFAULT false | Read status |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Notification timestamp |

**Indexes**:
- Primary key index on `id`
- Index on `user_id` (for user's notifications)
- Index on `read` (for unread filtering)

**Relationships**:
- **N:1** with `profiles` (CASCADE DELETE)
- **N:1** with `issues` (CASCADE DELETE)

### 2.5 AI Suggestions Table

**Purpose**: Stores AI-generated solution suggestions for issues

**Table Name**: `ai_suggestions`

**Columns**:
| Column | Data Type | Constraints | Description |
|--------|-----------|-------------|-------------|
| id | uuid | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique suggestion ID |
| issue_id | uuid | NOT NULL, REFERENCES issues(id) ON DELETE CASCADE | Associated issue |
| suggestion | text | NOT NULL | AI-generated solution text |
| confidence_score | numeric(3,2) | CHECK (0 <= value <= 1) | AI confidence (0-1) |
| generated_at | timestamptz | NOT NULL, DEFAULT now() | Generation timestamp |

**Indexes**:
- Primary key index on `id`
- Index on `issue_id` (for issue's suggestions)

**Relationships**:
- **N:1** with `issues` (CASCADE DELETE)

### 2.6 Custom Types (Enums)

```sql
CREATE TYPE user_role AS ENUM ('student', 'staff', 'admin');
CREATE TYPE issue_category AS ENUM ('equipment', 'safety', 'infrastructure', 'cleanliness');
CREATE TYPE issue_status AS ENUM ('pending', 'in-progress', 'resolved', 'closed');
CREATE TYPE issue_priority AS ENUM ('low', 'medium', 'high', 'critical');
```

## 3. Data Operations & Security

### 3.1 CRUD Operations

#### Profiles
- **Create**: Automatic via trigger on `auth.users` INSERT
- **Read**: Public (all users can view profiles)
- **Update**: Users can update own profile (except role); Admins can update any
- **Delete**: Cascade from `auth.users` deletion

#### Issues
- **Create**: Authenticated users (sets `reported_by` to current user)
- **Read**: Public (campus transparency)
- **Update**: Staff can update any; Users can update own pending issues
- **Delete**: Not allowed (data retention for analytics)

#### Comments
- **Create**: Authenticated users (sets `user_id` to current user)
- **Read**: Public
- **Update**: Not allowed (immutable)
- **Delete**: Not allowed (audit trail)

#### Notifications
- **Create**: System-generated via triggers
- **Read**: Users can read own notifications
- **Update**: Users can mark own notifications as read
- **Delete**: Cascade with user or issue deletion

#### AI Suggestions
- **Create**: System-generated via application
- **Read**: Public
- **Update**: Not allowed (immutable)
- **Delete**: Cascade with issue deletion

### 3.2 Data Validation Rules

**Database-Level Constraints**:
1. **NOT NULL**: Required fields cannot be empty
2. **UNIQUE**: Usernames and emails must be unique
3. **FOREIGN KEY**: Referential integrity enforced
4. **CHECK**: Confidence scores between 0 and 1
5. **DEFAULT**: Automatic values for timestamps and status

**Application-Level Validation**:
1. **Email Format**: Valid email address pattern
2. **Password Strength**: Minimum 6 characters
3. **Title Length**: 5-200 characters
4. **Description Length**: 20-5000 characters
5. **Image Size**: Maximum 1MB per image
6. **Image Format**: JPEG, PNG, WEBP, GIF only
7. **Geolocation**: Valid latitude (-90 to 90) and longitude (-180 to 180)

### 3.3 Security Measures

#### Row Level Security (RLS)

**Profiles**:
```sql
-- Anyone can view profiles (transparency)
CREATE POLICY "Public profiles" ON profiles FOR SELECT USING (true);

-- Users can insert their own profile
CREATE POLICY "Users insert own" ON profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- Users can update own profile (except role)
CREATE POLICY "Users update own" ON profiles FOR UPDATE 
  USING (auth.uid() = id)
  WITH CHECK (role IS NOT DISTINCT FROM old.role);

-- Admins can update any profile
CREATE POLICY "Admins update any" ON profiles FOR UPDATE 
  USING (is_admin(auth.uid()));
```

**Issues**:
```sql
-- Public read for transparency
CREATE POLICY "Public issues" ON issues FOR SELECT USING (true);

-- Authenticated users can create
CREATE POLICY "Auth create" ON issues FOR INSERT 
  WITH CHECK (auth.uid() = reported_by);

-- Staff can update any
CREATE POLICY "Staff update" ON issues FOR UPDATE 
  USING (is_admin_or_staff(auth.uid()));

-- Users can update own pending issues
CREATE POLICY "Users update pending" ON issues FOR UPDATE 
  USING (auth.uid() = reported_by AND status = 'pending');
```

**Comments, Notifications, AI Suggestions**: Similar RLS policies

#### Authentication & Authorization

1. **JWT Tokens**: Supabase Auth provides secure JWT tokens
2. **Password Hashing**: bcrypt with salt (handled by Supabase)
3. **Session Management**: Secure HTTP-only cookies
4. **Role-Based Access**: Enforced at database level via RLS
5. **API Keys**: Separate anon and service_role keys

#### Data Encryption

1. **At Rest**: PostgreSQL encryption for stored data
2. **In Transit**: TLS/SSL for all connections
3. **Passwords**: Never stored in plain text
4. **Sensitive Fields**: Email and personal info encrypted

#### Privacy Compliance

1. **Data Minimization**: Only collect necessary information
2. **User Consent**: Terms of service acceptance
3. **Right to Delete**: Cascade deletion of user data
4. **Data Portability**: Export functionality
5. **Audit Logs**: Track data access and modifications

## 4. Implementation Steps

### 4.1 Prerequisites

- Supabase account and project
- Node.js ≥ 20 installed
- npm or pnpm package manager
- Git for version control

### 4.2 Step-by-Step Implementation

#### Step 1: Initialize Supabase Project

```bash
# Contact Miaoda support to enable Supabase for your app
# They will provide:
# - VITE_SUPABASE_URL
# - VITE_SUPABASE_ANON_KEY
```

#### Step 2: Configure Environment Variables

Create `.env` file:
```env
VITE_APP_ID=app-87kybxnduewx
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_ENV=production
```

#### Step 3: Run Database Migrations

The migration files are located in `supabase/migrations/`:

1. **001_initial_schema.sql**: Creates all tables, types, indexes, RLS policies, and triggers
2. **002_storage_setup.sql**: Creates storage bucket for issue images

**To apply migrations**:
```bash
# Via Supabase Dashboard:
# 1. Go to SQL Editor
# 2. Copy contents of 001_initial_schema.sql
# 3. Execute
# 4. Repeat for 002_storage_setup.sql

# Or via Supabase CLI (if available):
supabase db push
```

#### Step 4: Create Supabase Client

File: `src/db/supabase.ts`
```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

#### Step 5: Create Database API Layer

File: `src/db/api.ts`
```typescript
import { supabase } from './supabase';
import type { Issue, Profile, Comment } from '@/types/types';

// User operations
export const getProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  
  if (error) throw error;
  return data;
};

// Issue operations
export const createIssue = async (issue: Omit<Issue, 'id' | 'created_at' | 'updated_at'>) => {
  const { data, error } = await supabase
    .from('issues')
    .insert(issue)
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data;
};

export const getIssues = async () => {
  const { data, error } = await supabase
    .from('issues')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

// ... more API functions
```

#### Step 6: Update Authentication Context

Replace localStorage auth with Supabase Auth:
```typescript
import { supabase } from '@/db/supabase';

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadUserProfile(session.user.id);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          await loadUserProfile(session.user.id);
        } else {
          setUser(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  };

  // ... more auth functions
}
```

#### Step 7: Implement Image Upload

```typescript
import { supabase } from '@/db/supabase';

export async function uploadIssueImage(
  file: File,
  userId: string,
  issueId: string
): Promise<string> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
  const filePath = `${userId}/${issueId}/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('issue-images')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage
    .from('issue-images')
    .getPublicUrl(filePath);

  return data.publicUrl;
}
```

#### Step 8: Set Up Real-time Subscriptions

```typescript
import { supabase } from '@/db/supabase';

// Subscribe to issue updates
const subscription = supabase
  .channel('issues')
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'issues',
    },
    (payload) => {
      console.log('Issue changed:', payload);
      // Update UI
    }
  )
  .subscribe();

// Cleanup
return () => {
  subscription.unsubscribe();
};
```

#### Step 9: Create Default Admin User

Via Supabase Dashboard or API:
```typescript
// Sign up admin user
const { data, error } = await supabase.auth.signUp({
  email: 'admin@campuscare.ai',
  password: 'admin123',
  options: {
    data: {
      username: 'admin',
      full_name: 'System Administrator',
      role: 'admin',
    },
  },
});

// The trigger will automatically create the profile
```

#### Step 10: Test Database Operations

```bash
# Run the application
npm run dev

# Test operations:
# 1. Register a new user
# 2. Login
# 3. Create an issue with images
# 4. Add comments
# 5. Update issue status (as staff)
# 6. Check notifications
# 7. Generate AI suggestions
```

### 4.3 Connection Configuration

**Environment Variables**:
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Connection String** (for direct PostgreSQL access):
```
postgresql://postgres:[password]@db.xxxxx.supabase.co:5432/postgres
```

**API Endpoints**:
- REST API: `https://xxxxx.supabase.co/rest/v1/`
- Auth API: `https://xxxxx.supabase.co/auth/v1/`
- Storage API: `https://xxxxx.supabase.co/storage/v1/`
- Realtime: `wss://xxxxx.supabase.co/realtime/v1/`

## 5. Gemini AI Integration

### 5.1 AI Solution Generation

The application integrates Google's Gemini 2.5 Flash model to provide intelligent solution suggestions for campus issues.

**Features**:
1. **Root Cause Analysis**: Identifies likely causes
2. **Immediate Actions**: Quick steps to address the issue
3. **Long-term Solutions**: Permanent fixes
4. **Safety Considerations**: Precautions to take
5. **Resource Requirements**: Personnel, tools, materials needed
6. **Time Estimates**: Expected resolution time

**Implementation**:
- Service: `src/services/gemini-ai.ts`
- API: Large Language Model API (Gemini 2.5 Flash)
- Streaming: Real-time response generation
- Markdown: Formatted output with sections

**Usage**:
```typescript
import { generateIssueSolution } from '@/services/gemini-ai';

const solution = await generateIssueSolution(issue, (progressText) => {
  // Update UI with streaming text
  console.log(progressText);
});
```

### 5.2 AI Suggestion Storage

AI suggestions are stored in the `ai_suggestions` table for:
- Historical reference
- Performance tracking
- Confidence scoring
- Solution effectiveness analysis

## 6. Performance Optimization

### 6.1 Database Indexes

All foreign keys and frequently queried columns have indexes:
- `issues.reported_by`, `issues.assigned_to`
- `issues.status`, `issues.category`, `issues.priority`
- `issues.created_at` (descending for recent issues)
- Full-text search on `issues.title` and `issues.description`

### 6.2 Query Optimization

- Use `.maybeSingle()` instead of `.single()` to avoid errors
- Always include `.order()` with `.limit()` for deterministic results
- Implement pagination for large datasets
- Use `.select()` to fetch only needed columns

### 6.3 Caching Strategy

- Browser caching for static assets
- React Query for API response caching
- Supabase real-time for live updates (no polling)

## 7. Monitoring & Maintenance

### 7.1 Database Monitoring

Via Supabase Dashboard:
- Query performance
- Connection pool usage
- Storage usage
- API request logs
- Error tracking

### 7.2 Backup Strategy

- Automatic daily backups (Supabase)
- Point-in-time recovery
- Manual backup before major changes

### 7.3 Maintenance Tasks

- Regular index maintenance
- Analyze query performance
- Monitor storage growth
- Review RLS policies
- Update dependencies

## 8. Migration from localStorage

### 8.1 Data Export

```typescript
// Export current localStorage data
const users = storageService.getUsers();
const issues = storageService.getIssues();
const comments = storageService.getAllComments();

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

### 8.2 Data Import

```typescript
// Import data to Supabase
async function importData(exportData: any) {
  // 1. Create users (via Supabase Auth)
  for (const user of exportData.users) {
    await supabase.auth.admin.createUser({
      email: user.email,
      password: 'temporary-password',
      email_confirm: true,
      user_metadata: {
        username: user.username,
        full_name: user.fullName,
        role: user.role,
      },
    });
  }

  // 2. Import issues
  const { error: issuesError } = await supabase
    .from('issues')
    .insert(exportData.issues);

  // 3. Import comments
  const { error: commentsError } = await supabase
    .from('comments')
    .insert(exportData.comments);
}
```

## 9. Troubleshooting

### Common Issues

**Issue**: RLS policies blocking queries
**Solution**: Check user authentication and policy conditions

**Issue**: Foreign key constraint violations
**Solution**: Ensure referenced records exist before insertion

**Issue**: Image upload failures
**Solution**: Check file size (<1MB) and MIME type

**Issue**: Real-time not working
**Solution**: Verify subscription setup and RLS policies

## 10. Contact & Support

**Supabase Integration**: Contact Miaoda official support to enable Supabase for your application.

**Technical Support**: For database-related issues, refer to:
- Supabase Documentation: https://supabase.com/docs
- PostgreSQL Documentation: https://www.postgresql.org/docs/
- CampusCare AI README: See README.md in project root

---

**Document Version**: 1.0  
**Last Updated**: 2025-12-13  
**Author**: CampusCare AI Development Team
