# CampusCare AI Platform Requirements Document

## 1. Application Overview

### 1.1 Application Name
CampusCare AI\n
### 1.2 Application Logo
Use the provided logo image:086b114c1094ac63db89dcbf8ee63de8-removebg-preview.png as the official application logo across all platforms (mobile and web).

### 1.3 Application Description
A comprehensive mobile and web platform for reporting and resolving campus issues using AI-powered prioritization and geolocation technology. The platform enables students and staff to report campus problems and allows administrative staff to efficiently manage and resolve these issues. Integrated with Gemini AI to provide intelligent issue resolution suggestions and automatic detection of physical infrastructure problems requiring emergency helpline support.

### 1.4 Platform Type
- Mobile Application (iOS and Android)
- Web Application

## 2. Core Features
\n### 2.1 Home Page
- **Welcome Section:**
  + Display application logo: 086b114c1094ac63db89dcbf8ee63de8-removebg-preview.png
  + Brief introduction to CampusCare AI platform
  + Key features overview with icons
- **Emergency Contact Section:**
  + Prominent display of helpline number: 7249522847
  + Click-to-call button for direct phone contact
  + WhatsApp contact button with redirect to: https://wa.me/917249522847
  + Visual indicators: Phone icon and WhatsApp icon
  + Emergency contact availability information
- **Quick Access Navigation:**
  + Report Issue button\n  + Track Issues button
  + View Campus Map button
- **Platform Statistics (Optional):**
  + Total issues resolved
  + Average resolution time
  + Active users count

### 2.2 User Management
- User registration and authentication system
- Role-based access control (students, staff, administrators)
- **Student Profile Deletion:**
  + Administrators can delete student profiles from the system
  + Deletion process includes:
    * Soft delete option: Deactivate account (set is_active to FALSE) while preserving historical data
    * Hard delete option: Permanently remove user record and associated data
    * Confirmation dialog to prevent accidental deletion
    * Cascade handling: When deleting a student profile, system will handle related records (reported issues, notifications) according to defined rules
  + Access control: Only administrators have permission to delete student profiles
  + Audit trail: Log all deletion actions with timestamp and administrator ID

### 2.3 Issue Reporting
- Issue submission with categorization:\n  + Equipment issues\n  + Safety concerns
  + Infrastructure problems
  + Cleanliness issues
  + **Physical infrastructure emergencies (water leak, electricity issues, etc.)**
- Geolocation integration for precise issue location
- Photo/media attachment support
\n### 2.4 AI-Powered Processing
- Automatic issue prioritization based on:
  + Severity level\n  + Location data
  + Department availability
- Intelligent department routing
- Issue classification and tagging
- Gemini AI integration for generating issue resolution suggestions
- **AI-based physical problem detection:**
  + Automatic identification of physical infrastructure issues (water leak, electricity problems, plumbing issues, etc.)
  + Detection logic: When AI identifies issues that require physical intervention and cannot be resolved through software solutions
  + Trigger conditions: Keywords detection (water leak, electricity loose, power outage, electrical fault, plumbing emergency, etc.)
\n### 2.5 Issue Tracking
- Real-time issue status updates
- Push notifications for status changes
- Issue history and timeline view
- Gemini AI-powered solution recommendations displayed in track issue interface
- AI-generated step-by-step resolution guidance
- **Emergency helpline display for physical problems:**
  + When AI detects physical infrastructure issues, display emergency contact options
  + Helpline number: 7249522847
  + WhatsApp redirect button for instant messaging support
  + Clear messaging: 'This issue requires immediate physical assistance. Please contact our emergency helpline or connect via WhatsApp.'

### 2.6 Administrative Dashboard
- Centralized issue management interface
- Issue assignment to departments/staff
- Status update capabilities
- Analytics and reporting tools
- User management interface with student profile deletion functionality
- Emergency helpline call logs and WhatsApp interaction tracking

### 2.7 Google Maps Integration
- Interactive campus map\n- Issue location visualization
- Navigation to issue locations
- Reference link: https://share.google/jBWsGHW0PYUAb7WFo\n
### 2.8 Emergency Contact Integration
- **Helpline calling functionality:**
  + Direct call button to emergency helpline: 7249522847
  + Click-to-call feature on mobile devices
  + Call logging for administrative tracking
- **WhatsApp integration:**
  + Redirect to WhatsApp with pre-filled message template
  + WhatsApp link format: https://wa.me/917249522847?text=Hello, I need help with a campus issue
  + Automatic issue details attachment (issue ID, category, location) in WhatsApp message

## 3. Technical Requirements

### 3.1 Frontend Technology
- Mobile: React Native (iOS and Android)
- Web: React\n\n### 3.2 Backend Technology
- Node.js with Express framework
- Firebase for real-time database management
- Firebase Authentication\n\n### 3.3 AI Integration
- AI algorithms for issue prioritization
- Machine learning models for classification
- Gemini AI API integration for issue resolution suggestions
- **Natural Language Processing (NLP) for physical problem detection:**
  + Keyword extraction and pattern matching
  + Context analysis to identify emergency situations
  + Classification model to distinguish AI-solvable vs. physical intervention issues

### 3.4 Third-party Services
- Google Maps API for geolocation and mapping
- Gemini AI API for intelligent problem-solving recommendations
- **WhatsApp Business API for messaging integration**
- **Telephony API for call functionality (Twilio or native device calling)**

### 3.5 Security Measures
- Robust user data protection
- Secure authentication protocols
- Data encryption\n- Privacy compliance\n- Role-based access control for sensitive operations (including profile deletion)

### 3.6 Performance Requirements\n- Scalable architecture for large user base
- Optimized real-time data synchronization
- Fast response times\n- Emergency contact features with minimal latency

### 3.7 Testing Requirements
- Unit testing for all components
- Integration testing\n- End-to-end testing
- Performance testing
- Security testing for deletion operations
- **Emergency contact feature testing (call and WhatsApp redirect)**

### 3.8 Code Quality Standards
- Clean code principles
- SOLID principles adherence
- Code documentation
- Version control via GitHub
\n## 4. Database Schema Design

### 4.1 Database Technology Selection
**Chosen Database:** PostgreSQL

**Justification:** PostgreSQL is selected for its robust relational data structure support, ACID compliance, excellent performance with complex queries, strong geospatial capabilities (PostGIS extension for location data), and proven scalability for campus-scale applications.

### 4.2 Core Data Entities & Schema Design

#### 4.2.1 Users Table
**Table Name:** users

**Fields:**
- user_id: UUID PRIMARY KEY
- email: VARCHAR(255) UNIQUE NOT NULL
- password_hash: VARCHAR(255) NOT NULL
- full_name: VARCHAR(100) NOT NULL
- role: ENUM('student', 'staff', 'administrator') NOT NULL
- phone_number: VARCHAR(20)\n- created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n- is_active: BOOLEAN DEFAULT TRUE
- deleted_at: TIMESTAMP (for soft delete tracking)
- deleted_by: UUID FOREIGN KEY REFERENCES users(user_id) (administrator who performed deletion)

**Indexes:** email, role\n
#### 4.2.2 Issues Table
**Table Name:** issues

**Fields:**
- issue_id: UUID PRIMARY KEY
- reporter_id: UUID NOT NULL FOREIGN KEY REFERENCES users(user_id)\n- category: ENUM('equipment', 'safety', 'infrastructure', 'cleanliness', 'physical_emergency') NOT NULL
- title: VARCHAR(200) NOT NULL
- description: TEXT NOT NULL
- priority: ENUM('low', 'medium', 'high', 'critical')
- status: ENUM('pending', 'in_progress', 'resolved', 'closed') DEFAULT 'pending'
- location_latitude: DECIMAL(10, 8) NOT NULL
- location_longitude: DECIMAL(11, 8) NOT NULL
- location_description: VARCHAR(255)\n- assigned_department: VARCHAR(100)
- assigned_to: UUID FOREIGN KEY REFERENCES users(user_id)
- **requires_physical_intervention: BOOLEAN DEFAULT FALSE**
- **emergency_contact_displayed: BOOLEAN DEFAULT FALSE**
- created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- resolved_at: TIMESTAMP\n\n**Indexes:** reporter_id, status, category, priority, created_at, requires_physical_intervention
**Spatial Index:** location_latitude, location_longitude

#### 4.2.3 Issue Media Table
**Table Name:** issue_media

**Fields:**
- media_id: UUID PRIMARY KEY
- issue_id: UUID NOT NULL FOREIGN KEY REFERENCES issues(issue_id) ON DELETE CASCADE
- media_type: ENUM('image', 'video') NOT NULL
- media_url: VARCHAR(500) NOT NULL
- uploaded_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
\n**Indexes:** issue_id\n
#### 4.2.4 Issue Updates Table
**Table Name:** issue_updates

**Fields:**
- update_id: UUID PRIMARY KEY
- issue_id: UUID NOT NULL FOREIGN KEY REFERENCES issues(issue_id) ON DELETE CASCADE
- updated_by: UUID NOT NULL FOREIGN KEY REFERENCES users(user_id)\n- update_type: ENUM('status_change', 'comment', 'assignment', 'resolution', 'emergency_contact') NOT NULL
- previous_status: VARCHAR(50)
- new_status: VARCHAR(50)
- comment: TEXT
- created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

**Indexes:** issue_id, created_at

#### 4.2.5 AI Solutions Table
**Table Name:** ai_solutions

**Fields:**
- solution_id: UUID PRIMARY KEY
- issue_id: UUID NOT NULL FOREIGN KEY REFERENCES issues(issue_id) ON DELETE CASCADE
- gemini_response: TEXT NOT NULL
- solution_steps: JSONB\n- confidence_score: DECIMAL(3, 2)
- **is_physical_problem: BOOLEAN DEFAULT FALSE**
- generated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- is_helpful: BOOLEAN\n- feedback_comment: TEXT
\n**Indexes:** issue_id, generated_at

#### 4.2.6 Departments Table
**Table Name:** departments

**Fields:**\n- department_id: UUID PRIMARY KEY
- department_name: VARCHAR(100) UNIQUE NOT NULL
- contact_email: VARCHAR(255)\n- contact_phone: VARCHAR(20)
- is_active: BOOLEAN DEFAULT TRUE\n- created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
\n**Indexes:** department_name

#### 4.2.7 Notifications Table\n**Table Name:** notifications

**Fields:**
- notification_id: UUID PRIMARY KEY\n- user_id: UUID NOT NULL FOREIGN KEY REFERENCES users(user_id) ON DELETE CASCADE\n- issue_id: UUID FOREIGN KEY REFERENCES issues(issue_id) ON DELETE CASCADE
- notification_type: ENUM('status_update', 'assignment', 'resolution', 'comment', 'emergency_contact') NOT NULL
- message: TEXT NOT NULL
- is_read: BOOLEAN DEFAULT FALSE\n- created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

**Indexes:** user_id, is_read, created_at

#### 4.2.8 User Deletion Audit Table
**Table Name:** user_deletion_audit
\n**Fields:**
- audit_id: UUID PRIMARY KEY
- deleted_user_id: UUID NOT NULL\n- deleted_user_email: VARCHAR(255) NOT NULL
- deleted_user_role: VARCHAR(50) NOT NULL
- deletion_type: ENUM('soft', 'hard') NOT NULL
- deleted_by: UUID NOT NULL FOREIGN KEY REFERENCES users(user_id)\n- deletion_reason: TEXT
- deleted_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
\n**Indexes:** deleted_user_id, deleted_by, deleted_at

#### 4.2.9 Emergency Contact Logs Table
**Table Name:** emergency_contact_logs
\n**Fields:**
- log_id: UUID PRIMARY KEY
- issue_id: UUID NOT NULL FOREIGN KEY REFERENCES issues(issue_id) ON DELETE CASCADE
- user_id: UUID NOT NULL FOREIGN KEY REFERENCES users(user_id)\n- contact_type: ENUM('phone_call', 'whatsapp') NOT NULL
- contact_number: VARCHAR(20) DEFAULT '7249522847'
- contact_timestamp: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- issue_description_sent: TEXT
\n**Indexes:** issue_id, user_id, contact_timestamp

### 4.3 Entity Relationships
- Users (1) → Issues (Many): One user can report multiple issues
- Users (1) → Issues (Many): One user can be assigned multiple issues
- Issues (1) → Issue Media (Many): One issue can have multiple media attachments
- Issues (1) → Issue Updates (Many): One issue can have multiple status updates
- Issues (1) → AI Solutions (Many): One issue can have multiple AI-generated solutions
- Users (1) → Notifications (Many): One user can receive multiple notifications
- Issues (1) → Notifications (Many): One issue can trigger multiple notifications
- Users (1) → User Deletion Audit (Many): One administrator can perform multiple deletion operations
- **Issues (1) → Emergency Contact Logs (Many): One issue can trigger multiple emergency contact attempts**
- **Users (1) → Emergency Contact Logs (Many): One user can make multiple emergency contact attempts**

### 4.4 Data Operations & Security
\n#### 4.4.1CRUD Operations
\n**Users:**
- Create: Register new user with hashed password
- Read: Retrieve user profile, authentication\n- Update: Modify user information, role changes
- Delete:\n  + **Soft Delete (Recommended):** Set is_active to FALSE, record deleted_at timestamp and deleted_by administrator ID, preserve all historical data and relationships
  + **Hard Delete (Permanent):**
    * Create audit record in user_deletion_audit table before deletion
    * Handle cascade operations:\n      - Notifications: DELETE CASCADE (automatically removed)\n      - Issues reported by user: Keep issues but anonymize reporter (set reporter_id to system account)
      - Issues assigned to user: Reassign to department or unassign\n    * Permanently remove user record from users table
  + Both operations require administrator authentication and confirmation

**Issues:**\n- Create: Submit new issue with location and media\n- Read: View issue details, filter by status/category/priority
- Update: Change status, assign to staff, update priority, **mark requires_physical_intervention flag**
- Delete: Soft delete for resolved issues\n\n**AI Solutions:**
- Create: Generate solution via Gemini AI when issue is tracked, **detect physical problems and set is_physical_problem flag**
- Read: Display solution in track issue interface, **show emergency contact options if physical problem detected**
- Update: Record user feedback on solution helpfulness
- Delete: Archive outdated solutions

**Emergency Contact Logs:**
- Create: Log each emergency contact attempt (phone call or WhatsApp)
- Read: View contact history for issues and users
- Update: Not applicable\n- Delete: Archive logs after retention period

#### 4.4.2 Data Validation Rules
- Email format validation (RFC 5322 standard)
- Password minimum length: 8 characters
- Phone number format validation
- Location coordinates within valid range (latitude: -90 to 90, longitude: -180 to 180)
- Non-null constraints on all required fields
- Enum value validation for category, priority, status, role
- Deletion operation validation: Only administrators can delete student profiles
- **Emergency contact number validation: Must be valid phone number format**

#### 4.4.3 Security Measures
- Password hashing using bcrypt (cost factor: 12)
- Encryption of sensitive personal information (phone numbers) using AES-256
- Row-level security policies for role-based access\n- SQL injection prevention through parameterized queries
- Regular security audits and vulnerability scanning
- Deletion operation logging and audit trail
- Two-factor confirmation for hard delete operations
- **Emergency contact logs encryption and access control**

### 4.5 Implementation Steps

#### Step 1: Database Creation
```sql
CREATE DATABASE campuscare_db;
CREATE EXTENSION IF NOT EXISTS 'uuid-ossp';
CREATE EXTENSION IF NOT EXISTS 'postgis';
```

#### Step 2: Create Tables in Order
1. Create users table
2. Create departments table
3. Create issues table
4. Create issue_media table
5. Create issue_updates table
6. Create ai_solutions table
7. Create notifications table
8. Create user_deletion_audit table
9. **Create emergency_contact_logs table**

#### Step 3: Set Up Indexes and Constraints
- Create all primary key constraints
- Create foreign key relationships
- Add unique constraints\n- Create performance indexes
- Set up spatial indexes for location data

#### Step 4: Database Connection Configuration
**Connection String Format:**
```\npostgresql://username:password@host:port/campuscare_db?sslmode=require
```

**Environment Variables:**
- DB_HOST: Database server address
- DB_PORT: 5432 (default PostgreSQL port)
- DB_NAME: campuscare_db
- DB_USER: Application database user
- DB_PASSWORD: Encrypted password
- DB_SSL: true\n- **EMERGENCY_HELPLINE: 7249522847**
- **WHATSAPP_NUMBER: 917249522847**\n
#### Step 5: Migration Scripts
- Use migration tools (e.g., Knex.js, Sequelize) for version-controlled schema changes
- Maintain rollback scripts for each migration
- Test migrations in staging environment before production deployment

## 5. AI Physical Problem Detection Logic

### 5.1 Detection Workflow
1. **Issue Submission:** User submits issue with description and category
2. **AI Analysis:** Gemini AI analyzes issue description using NLP
3. **Keyword Detection:** System checks for physical problem keywords:\n   - Water-related: water leak, pipe burst, flooding, plumbing issue, drainage problem
   - Electricity-related: electricity loose, power outage, electrical fault, short circuit, wiring issue, no power
   - Other physical: gas leak, structural damage, HVAC failure\n4. **Classification:** AI determines if issue requires physical intervention
5. **Flag Setting:** Set requires_physical_intervention = TRUE in issues table
6. **Emergency Contact Display:** Show helpline number and WhatsApp redirect option
7. **Notification:** Send notification to user with emergency contact information
8. **Logging:** Record emergency contact display in emergency_contact_logs table
\n### 5.2 Emergency Contact UI Flow
**Mobile App:**
- Display prominent alert banner:'Emergency Physical Issue Detected'
- Show two action buttons:
  +'Call Helpline: 7249522847' (direct call)
  + 'Contact via WhatsApp' (redirect to WhatsApp)
- Include issue details in WhatsApp pre-filled message
\n**Web App:**
- Display modal dialog with emergency contact options
- Provide clickable phone number (tel: link)\n- WhatsApp web redirect button
- Copy number to clipboard option
\n### 5.3 Gemini AI Prompt Template for Physical Problem Detection
```
Analyze the following campus issue and determine if it requires immediate physical intervention:

Issue Title: [title]
Issue Description: [description]
Category: [category]

Classify as:
1. Physical Emergency (requires immediate helpline contact): water leak, electricity issues, gas leak, structural damage\n2. Standard Issue (can be resolved through normal workflow)\n\nProvide:\n- Classification: Physical Emergency / Standard Issue
- Confidence Score: 0-1\n- Reasoning: Brief explanation\n- Recommended Action: If physical emergency, suggest contacting helpline 7249522847
```

## 6. Deliverables

### 6.1 Applications
- Fully functional iOS mobile application
- Fully functional Android mobile application
- Fully functional web application
\n### 6.2 Documentation
- User manual
- Technical guide
- API references
- Deployment guide
- Database schema documentation
- Migration guide
- Administrator guide (including student profile deletion procedures)
- **Emergency contact integration guide**
- **AI physical problem detection documentation**

### 6.3 Source Code
- Complete source code repository on GitHub
- README with setup instructions
- Code comments and documentation
- Database migration scripts
\n## 7. Design Style\n
### 7.1 Brand Identity
- Application logo: Use086b114c1094ac63db89dcbf8ee63de8-removebg-preview.png
- Logo placement: Top-left corner of navigation bar (mobile and web), splash screen, login/registration pages, **home page header**
- Logo sizing: Maintain aspect ratio, recommended height40-48px for navigation, full-screen for splash\n\n### 7.2 Color Scheme
- Primary color: Professional blue (#2196F3) representing trust and technology
- Secondary color: Fresh green (#4CAF50) for success states and positive actions
- Accent color: Alert orange (#FF9800) for warnings and priority issues
- **Emergency color: Urgent red (#F44336) for physical emergency alerts and helpline buttons**
- Neutral colors: Clean whites and light grays for backgrounds\n
### 7.3 Visual Elements
- Modern card-based layout for issue display
- Clear iconography for issue categories
- Status badges with color coding (pending, in-progress, resolved)\n- Smooth transitions and micro-interactions
- AI solution display with highlighted step-by-step guidance
- Confirmation dialogs for critical operations (profile deletion) with clear warning indicators
- **Emergency alert banners with red background and white text**
- **Prominent call-to-action buttons for helpline and WhatsApp (red background, white icons)**
- **Phone and WhatsApp icons for emergency contact options**
- **Home page hero section with welcoming visuals and clear emergency contact display**

### 7.4 Layout Design
- **Home Page Layout:**
  + Hero section with logo and welcome message
  + Emergency contact card prominently displayed (red accent, phone and WhatsApp buttons)
  + Quick access navigation cards (Report Issue, Track Issues, View Map)
  + Optional statistics section at bottom
- Mobile: Bottom navigation with key sections (Home, Report, Track, Profile)
- Web: Sidebar navigation for administrative dashboard
- Responsive grid layout adapting to different screen sizes
- Clear visual hierarchy with prominent call-to-action buttons
- Dedicated AI solution panel in track issue interface
- Administrative user management interface with search, filter, and deletion controls
- **Emergency contact section in issue tracking interface (displayed when physical problem detected)**
- **Floating action button for quick emergency contact access**

## 8. External Resources
- Google Maps Integration: https://share.google/jBWsGHW0PYUAb7WFo\n- **Emergency Helpline: 7249522847**
- **WhatsApp Contact: https://wa.me/917249522847**