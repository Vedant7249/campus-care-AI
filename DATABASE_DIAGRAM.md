# CampusCare AI - Database Schema Diagram

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          CAMPUSCARE AI DATABASE SCHEMA                       │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────┐
│    auth.users        │  (Supabase Auth - Managed)
│──────────────────────│
│ • id (uuid) PK       │
│ • email              │
│ • encrypted_password │
│ • created_at         │
└──────────────────────┘
          │
          │ 1:1 (trigger auto-creates)
          ▼
┌──────────────────────┐
│     profiles         │  (User Information)
│──────────────────────│
│ • id (uuid) PK ──────┼──► FK: auth.users(id)
│ • username (unique)  │
│ • full_name          │
│ • email (unique)     │
│ • role (enum)        │    ┌─────────────────────┐
│ • department         │    │ user_role (ENUM)    │
│ • created_at         │    │─────────────────────│
│ • updated_at         │    │ • student           │
└──────────────────────┘    │ • staff             │
          │                 │ • admin             │
          │ 1:N             └─────────────────────┘
          ▼
┌──────────────────────┐
│      issues          │  (Campus Issue Reports)
│──────────────────────│
│ • id (uuid) PK       │
│ • title              │
│ • description        │    ┌─────────────────────┐
│ • category (enum) ───┼───►│ issue_category      │
│ • status (enum) ─────┼───►│─────────────────────│
│ • priority (enum) ───┼───►│ • equipment         │
│ • latitude           │    │ • safety            │
│ • longitude          │    │ • infrastructure    │
│ • building           │    │ • cleanliness       │
│ • room               │    └─────────────────────┘
│ • images (text[])    │
│ • reported_by ───────┼──► FK: profiles(id)
│ • assigned_to ───────┼──► FK: profiles(id)
│ • assigned_dept      │    ┌─────────────────────┐
│ • resolved_at        │    │ issue_status        │
│ • created_at         │    │─────────────────────│
│ • updated_at         │    │ • pending           │
└──────────────────────┘    │ • in-progress       │
          │                 │ • resolved          │
          │                 │ • closed            │
          │                 └─────────────────────┘
          │
          │                 ┌─────────────────────┐
          │                 │ issue_priority      │
          │                 │─────────────────────│
          │                 │ • low               │
          │                 │ • medium            │
          │                 │ • high              │
          │                 │ • critical          │
          │                 └─────────────────────┘
          │
          ├─────────────────┬─────────────────┬──────────────────┐
          │ 1:N             │ 1:N             │ 1:N              │ 1:N
          ▼                 ▼                 ▼                  ▼
┌──────────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────────┐
│    comments      │ │notifications │ │ai_suggestions│ │  Storage Bucket  │
│──────────────────│ │──────────────│ │──────────────│ │──────────────────│
│ • id (uuid) PK   │ │ • id (uuid)  │ │ • id (uuid)  │ │  issue-images    │
│ • issue_id ──────┼►│ • user_id ───┼►│ • issue_id ──┼►│──────────────────│
│ • user_id ───────┼►│ • issue_id ──┼►│ • suggestion │ │ Max: 1MB         │
│ • content        │ │ • message    │ │ • confidence │ │ Formats:         │
│ • created_at     │ │ • read       │ │ • generated  │ │ • JPEG           │
└──────────────────┘ │ • created_at │ └──────────────┘ │ • PNG            │
                     └──────────────┘                  │ • WEBP           │
                                                        │ • GIF            │
                                                        └──────────────────┘
```

## Table Details

### 1. profiles
**Purpose**: User accounts with role-based access control

**Key Fields**:
- `id`: UUID, links to auth.users
- `role`: student | staff | admin
- `department`: For staff/admin only

**Relationships**:
- 1:1 with auth.users (auto-created via trigger)
- 1:N with issues (as reporter)
- 1:N with issues (as assignee)

**RLS Policies**:
- ✅ Public read (transparency)
- ✅ Users update own (except role)
- ✅ Admins update any

---

### 2. issues
**Purpose**: Campus issue reports with geolocation and AI prioritization

**Key Fields**:
- `category`: equipment | safety | infrastructure | cleanliness
- `status`: pending | in-progress | resolved | closed
- `priority`: low | medium | high | critical (AI-calculated)
- `latitude`, `longitude`: GPS coordinates
- `images`: Array of image URLs

**Relationships**:
- N:1 with profiles (reporter)
- N:1 with profiles (assignee)
- 1:N with comments
- 1:N with notifications
- 1:N with ai_suggestions

**RLS Policies**:
- ✅ Public read (transparency)
- ✅ Auth users create
- ✅ Staff update any
- ✅ Users update own pending

**Indexes**:
- reported_by, assigned_to (foreign keys)
- status, category, priority (filtering)
- created_at DESC (recent issues)
- Full-text search (title, description)

---

### 3. comments
**Purpose**: Issue discussions and updates

**Key Fields**:
- `issue_id`: Links to issue
- `user_id`: Comment author
- `content`: Comment text

**Relationships**:
- N:1 with issues (CASCADE DELETE)
- N:1 with profiles (author)

**RLS Policies**:
- ✅ Public read
- ✅ Auth users create
- ❌ No updates (immutable)

---

### 4. notifications
**Purpose**: User alerts for issue updates

**Key Fields**:
- `user_id`: Recipient
- `issue_id`: Related issue
- `message`: Notification text
- `read`: Boolean flag

**Relationships**:
- N:1 with profiles (CASCADE DELETE)
- N:1 with issues (CASCADE DELETE)

**RLS Policies**:
- ✅ Users read own
- ✅ Users mark own as read
- ❌ System-generated only

**Triggers**:
- Auto-created on issue status change
- Auto-created on comment creation
- Auto-created on issue assignment

---

### 5. ai_suggestions
**Purpose**: AI-generated solution suggestions

**Key Fields**:
- `issue_id`: Associated issue
- `suggestion`: AI-generated text (markdown)
- `confidence_score`: 0.0 to 1.0

**Relationships**:
- N:1 with issues (CASCADE DELETE)

**RLS Policies**:
- ✅ Public read
- ❌ System-generated only
- ❌ No updates (immutable)

**AI Integration**:
- Generated via Gemini 2.5 Flash
- Streaming response
- Markdown formatted
- Includes: root cause, actions, solutions, safety, resources, time

---

## Data Flow Diagrams

### User Registration Flow
```
1. User signs up
   ↓
2. Supabase Auth creates auth.users record
   ↓
3. Trigger fires: on_auth_user_created
   ↓
4. Function creates profiles record
   ↓
5. User can now create issues
```

### Issue Creation Flow
```
1. User fills out issue form
   ↓
2. Upload images to Storage
   ↓
3. Get public URLs
   ↓
4. Insert issue record with image URLs
   ↓
5. Issue appears in dashboard
   ↓
6. AI can generate solution
```

### AI Solution Generation Flow
```
1. User clicks "Generate Solution"
   ↓
2. Frontend calls generateIssueSolution()
   ↓
3. Service sends request to Gemini API
   ↓
4. AI streams response (SSE)
   ↓
5. Frontend displays streaming text
   ↓
6. Solution stored in ai_suggestions table
   ↓
7. Available for future reference
```

### Notification Flow
```
1. Issue status changes
   ↓
2. Trigger fires: on_issue_status_change
   ↓
3. Notification record created
   ↓
4. Real-time subscription pushes to frontend
   ↓
5. User sees notification
   ↓
6. User marks as read
```

---

## Security Architecture

### Row Level Security (RLS)

```
┌─────────────────────────────────────────────────────────────┐
│                    RLS POLICY MATRIX                         │
├──────────────┬────────┬────────┬────────┬────────┬──────────┤
│ Table        │ SELECT │ INSERT │ UPDATE │ DELETE │ Notes    │
├──────────────┼────────┼────────┼────────┼────────┼──────────┤
│ profiles     │ Public │ Own    │ Own*   │ Cascade│ *No role │
│ issues       │ Public │ Auth   │ Staff  │ None   │ Immutable│
│ comments     │ Public │ Auth   │ None   │ None   │ Immutable│
│ notifications│ Own    │ System │ Own**  │ Cascade│ **Read   │
│ ai_suggest   │ Public │ System │ None   │ Cascade│ Immutable│
└──────────────┴────────┴────────┴────────┴────────┴──────────┘
```

### Authentication Flow

```
┌──────────────┐
│   Browser    │
└──────────────┘
       │
       │ 1. Login (email/password)
       ▼
┌──────────────┐
│ Supabase Auth│
└──────────────┘
       │
       │ 2. Validate credentials
       ▼
┌──────────────┐
│  JWT Token   │
└──────────────┘
       │
       │ 3. Include in requests
       ▼
┌──────────────┐
│ RLS Policies │ ◄─── Check auth.uid()
└──────────────┘
       │
       │ 4. Allow/Deny
       ▼
┌──────────────┐
│   Database   │
└──────────────┘
```

---

## Performance Optimization

### Index Strategy

```
┌─────────────────────────────────────────────────────────────┐
│                      INDEX COVERAGE                          │
├──────────────┬──────────────────────┬────────────────────────┤
│ Table        │ Index                │ Purpose                │
├──────────────┼──────────────────────┼────────────────────────┤
│ profiles     │ id (PK)              │ Primary key            │
│              │ username (UNIQUE)    │ Login lookup           │
│              │ email (UNIQUE)       │ Email lookup           │
├──────────────┼──────────────────────┼────────────────────────┤
│ issues       │ id (PK)              │ Primary key            │
│              │ reported_by          │ User's issues          │
│              │ assigned_to          │ Staff assignments      │
│              │ status               │ Filter by status       │
│              │ category             │ Filter by category     │
│              │ priority             │ Sort by priority       │
│              │ created_at DESC      │ Recent issues          │
│              │ title, description   │ Full-text search       │
├──────────────┼──────────────────────┼────────────────────────┤
│ comments     │ id (PK)              │ Primary key            │
│              │ issue_id             │ Issue's comments       │
│              │ user_id              │ User's comments        │
├──────────────┼──────────────────────┼────────────────────────┤
│ notifications│ id (PK)              │ Primary key            │
│              │ user_id              │ User's notifications   │
│              │ read                 │ Unread filter          │
├──────────────┼──────────────────────┼────────────────────────┤
│ ai_suggest   │ id (PK)              │ Primary key            │
│              │ issue_id             │ Issue's suggestions    │
└──────────────┴──────────────────────┴────────────────────────┘
```

### Query Performance Targets

| Operation | Target | Notes |
|-----------|--------|-------|
| Issue list | <50ms | With pagination |
| Issue detail | <30ms | Single record |
| Comment insert | <20ms | With trigger |
| Full-text search | <100ms | With index |
| AI generation | <10s | Streaming |
| Image upload | <2s | 1MB limit |

---

## Storage Architecture

### File Organization

```
issue-images/
├── {userId}/
│   ├── {issueId}/
│   │   ├── {timestamp}_{random}.jpg
│   │   ├── {timestamp}_{random}.png
│   │   └── {timestamp}_{random}.webp
│   └── {issueId}/
│       └── ...
└── {userId}/
    └── ...
```

### Storage Policies

```
┌─────────────────────────────────────────────────────────────┐
│                    STORAGE POLICIES                          │
├──────────────┬──────────────────────────────────────────────┤
│ Operation    │ Policy                                        │
├──────────────┼──────────────────────────────────────────────┤
│ Upload       │ Authenticated users only                      │
│ Read         │ Public (anyone can view)                      │
│ Update       │ Not allowed (immutable)                       │
│ Delete       │ Owner or admin only                           │
│ Max Size     │ 1MB per file                                  │
│ Formats      │ JPEG, PNG, WEBP, GIF                          │
└──────────────┴──────────────────────────────────────────────┘
```

---

## Migration Timeline

### Phase 1: Schema Setup (Completed ✅)
- [x] Design database schema
- [x] Create migration files
- [x] Define RLS policies
- [x] Set up triggers
- [x] Configure storage

### Phase 2: Integration (Pending ⏳)
- [ ] Enable Supabase
- [ ] Run migrations
- [ ] Create Supabase client
- [ ] Implement API layer
- [ ] Update authentication

### Phase 3: Testing (Pending ⏳)
- [ ] Test CRUD operations
- [ ] Verify RLS policies
- [ ] Test AI integration
- [ ] Test real-time updates
- [ ] Performance testing

### Phase 4: Migration (Pending ⏳)
- [ ] Export localStorage data
- [ ] Import to Supabase
- [ ] Verify data integrity
- [ ] Switch to database
- [ ] Remove localStorage code

---

**Document Version**: 1.0  
**Last Updated**: 2025-12-13  
**Author**: CampusCare AI Development Team
