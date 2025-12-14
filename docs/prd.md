# CampusCare AI Platform Requirements Document

## 1. Application Overview

### 1.1 Application Name\nCampusCare AI\n
### 1.2 Application Logo
Use the provided logo image:086b114c1094ac63db89dcbf8ee63de8-removebg-preview.png as the official application logo across all platforms (mobile and web).

### 1.3 Application Description
A comprehensive mobile and web platform for reporting and resolving campus issues using AI-powered prioritization and geolocation technology. The platform enables students and staff to report campus problems and allows administrative staff to efficiently manage and resolve these issues. Integrated with Gemini AI to provide intelligent issue resolution suggestions.

### 1.4 Platform Type
- Mobile Application (iOS and Android)
- Web Application

## 2. Core Features

### 2.1 User Management
- User registration and authentication system
- Role-based access control (students, staff, administrators)
\n### 2.2 Issue Reporting
- Issue submission with categorization:\n  + Equipment issues
  + Safety concerns
  + Infrastructure problems
  + Cleanliness issues\n- Geolocation integration for precise issue location
- Photo/media attachment support

### 2.3 AI-Powered Processing
- Automatic issue prioritization based on:
  + Severity level
  + Location data
  + Department availability
- Intelligent department routing
- Issue classification and tagging
- Gemini AI integration for generating issue resolution suggestions

### 2.4 Issue Tracking
- Real-time issue status updates
- Push notifications for status changes
- Issue history and timeline view
- Gemini AI-powered solution recommendations displayed in track issue interface
- AI-generated step-by-step resolution guidance

### 2.5 Administrative Dashboard
- Centralized issue management interface
- Issue assignment to departments/staff
- Status update capabilities
- Analytics and reporting tools
\n### 2.6 Google Maps Integration
- Interactive campus map\n- Issue location visualization
- Navigation to issue locations
- Reference link: https://share.google/jBWsGHW0PYUAb7WFo\n
## 3. Technical Requirements

### 3.1 Frontend Technology
- Mobile: React Native (iOS and Android)
- Web: React\n\n### 3.2 Backend Technology
- Node.js with Express framework
- Firebase for real-time database management
- Firebase Authentication
\n### 3.3 AI Integration
- AI algorithms for issue prioritization
- Machine learning models for classification
- Gemini AI API integration for issue resolution suggestions

### 3.4 Third-party Services
- Google Maps API for geolocation and mapping
- Gemini AI API for intelligent problem-solving recommendations
\n### 3.5 Security Measures
- Robust user data protection
- Secure authentication protocols
- Data encryption\n- Privacy compliance

### 3.6 Performance Requirements\n- Scalable architecture for large user base
- Optimized real-time data synchronization
- Fast response times\n\n### 3.7 Testing Requirements
- Unit testing for all components
- Integration testing\n- End-to-end testing
- Performance testing
\n### 3.8 Code Quality Standards
- Clean code principles
- SOLID principles adherence
- Code documentation
- Version control via GitHub

## 4. Database Schema Design

### 4.1 Database Technology Selection
**Chosen Database:** PostgreSQL

**Justification:** PostgreSQL is selected for its robust relational data structure support, ACID compliance, excellent performance with complex queries, strong geospatial capabilities (PostGIS extension for location data), and proven scalability for campus-scale applications.

### 4.2 Core Data Entities & Schema Design

#### 4.2.1 Users Table
**Table Name:** users
\n**Fields:**
- user_id: UUID PRIMARY KEY
- email: VARCHAR(255) UNIQUE NOT NULL
- password_hash: VARCHAR(255) NOT NULL
- full_name: VARCHAR(100) NOT NULL
- role: ENUM('student', 'staff', 'administrator') NOT NULL
- phone_number: VARCHAR(20)\n- created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- is_active: BOOLEAN DEFAULT TRUE
\n**Indexes:** email, role\n
#### 4.2.2 Issues Table
**Table Name:** issues

**Fields:**
- issue_id: UUID PRIMARY KEY
- reporter_id: UUID NOT NULL FOREIGN KEY REFERENCES users(user_id)\n- category: ENUM('equipment', 'safety', 'infrastructure', 'cleanliness') NOT NULL
- title: VARCHAR(200) NOT NULL
- description: TEXT NOT NULL
- priority: ENUM('low', 'medium', 'high', 'critical')
- status: ENUM('pending', 'in_progress', 'resolved', 'closed') DEFAULT 'pending'
- location_latitude: DECIMAL(10, 8) NOT NULL
- location_longitude: DECIMAL(11, 8) NOT NULL
- location_description: VARCHAR(255)\n- assigned_department: VARCHAR(100)\n- assigned_to: UUID FOREIGN KEY REFERENCES users(user_id)
- created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- resolved_at: TIMESTAMP
\n**Indexes:** reporter_id, status, category, priority, created_at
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
- updated_by: UUID NOT NULL FOREIGN KEY REFERENCES users(user_id)\n- update_type: ENUM('status_change', 'comment', 'assignment', 'resolution') NOT NULL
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
- notification_type: ENUM('status_update', 'assignment', 'resolution', 'comment') NOT NULL\n- message: TEXT NOT NULL\n- is_read: BOOLEAN DEFAULT FALSE\n- created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

**Indexes:** user_id, is_read, created_at

### 4.3 Entity Relationships
- Users (1) → Issues (Many): One user can report multiple issues
- Users (1) → Issues (Many): One user can be assigned multiple issues
- Issues (1) → Issue Media (Many): One issue can have multiple media attachments
- Issues (1) → Issue Updates (Many): One issue can have multiple status updates
- Issues (1) → AI Solutions (Many): One issue can have multiple AI-generated solutions\n- Users (1) → Notifications (Many): One user can receive multiple notifications
- Issues (1) → Notifications (Many): One issue can trigger multiple notifications

### 4.4 Data Operations & Security
\n#### 4.4.1CRUD Operations
\n**Users:**
- Create: Register new user with hashed password
- Read: Retrieve user profile, authentication\n- Update: Modify user information, role changes
- Delete: Soft delete (set is_active to FALSE)

**Issues:**\n- Create: Submit new issue with location and media
- Read: View issue details, filter by status/category/priority
- Update: Change status, assign to staff, update priority
- Delete: Soft delete for resolved issues

**AI Solutions:**
- Create: Generate solution via Gemini AI when issue is tracked
- Read: Display solution in track issue interface
- Update: Record user feedback on solution helpfulness
- Delete: Archive outdated solutions

#### 4.4.2 Data Validation Rules
- Email format validation (RFC 5322 standard)
- Password minimum length: 8 characters
- Phone number format validation
- Location coordinates within valid range (latitude: -90 to 90, longitude: -180 to 180)\n- Non-null constraints on all required fields
- Enum value validation for category, priority, status, role

#### 4.4.3 Security Measures
- Password hashing using bcrypt (cost factor: 12)
- Encryption of sensitive personal information (phone numbers) using AES-256
- Row-level security policies for role-based access
- SQL injection prevention through parameterized queries
- Regular security audits and vulnerability scanning

### 4.5 Implementation Steps

#### Step 1: Database Creation
```sql
CREATE DATABASE campuscare_db;
CREATE EXTENSION IF NOT EXISTS'uuid-ossp';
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

#### Step 3: Set Up Indexes and Constraints
- Create all primary key constraints
- Create foreign key relationships
- Add unique constraints\n- Create performance indexes
- Set up spatial indexes for location data

#### Step 4: Database Connection Configuration
**Connection String Format:**
```
postgresql://username:password@host:port/campuscare_db?sslmode=require
```

**Environment Variables:**
- DB_HOST: Database server address
- DB_PORT: 5432 (default PostgreSQL port)
- DB_NAME: campuscare_db
- DB_USER: Application database user
- DB_PASSWORD: Encrypted password
- DB_SSL: true\n
#### Step 5: Migration Scripts
- Use migration tools (e.g., Knex.js, Sequelize) for version-controlled schema changes
- Maintain rollback scripts for each migration
- Test migrations in staging environment before production deployment

## 5. Deliverables

### 5.1 Applications
- Fully functional iOS mobile application
- Fully functional Android mobile application
- Fully functional web application
\n### 5.2 Documentation
- User manual
- Technical guide
- API references
- Deployment guide
- Database schema documentation
- Migration guide

### 5.3 Source Code
- Complete source code repository on GitHub
- README with setup instructions
- Code comments and documentation
- Database migration scripts
\n## 6. Design Style\n
### 6.1 Brand Identity
- Application logo: Use086b114c1094ac63db89dcbf8ee63de8-removebg-preview.png
- Logo placement: Top-left corner of navigation bar (mobile and web), splash screen, login/registration pages
- Logo sizing: Maintain aspect ratio, recommended height40-48px for navigation, full-screen for splash\n
### 6.2 Color Scheme
- Primary color: Professional blue (#2196F3) representing trust and technology
- Secondary color: Fresh green (#4CAF50) for success states and positive actions
- Accent color: Alert orange (#FF9800) for warnings and priority issues
- Neutral colors: Clean whites and light grays for backgrounds

### 6.3 Visual Elements
- Modern card-based layout for issue display
- Clear iconography for issue categories
- Status badges with color coding (pending, in-progress, resolved)
- Smooth transitions and micro-interactions
- AI solution display with highlighted step-by-step guidance
\n### 6.4 Layout Design
- Mobile: Bottom navigation with key sections (Report, Track, Profile)
- Web: Sidebar navigation for administrative dashboard
- Responsive grid layout adapting to different screen sizes
- Clear visual hierarchy with prominent call-to-action buttons
- Dedicated AI solution panel in track issue interface

## 7. External Resources
- Google Maps Integration: https://share.google/jBWsGHW0PYUAb7WFo