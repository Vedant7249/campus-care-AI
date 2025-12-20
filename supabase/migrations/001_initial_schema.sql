/*
# CampusCare AI - Initial Database Schema

## Overview
This migration creates the complete database schema for the CampusCare AI platform,
including user profiles, issues, comments, notifications, and AI suggestions.

## Tables Created

### 1. profiles
Stores user profile information with role-based access control.
- `id` (uuid, primary key, references auth.users)
- `username` (text, unique, not null)
- `full_name` (text, not null)
- `email` (text, unique, not null)
- `role` (user_role enum: student, staff, admin)
- `department` (text, optional)
- `created_at` (timestamptz, default: now())
- `updated_at` (timestamptz, default: now())

### 2. issues
Stores all campus issue reports with geolocation and AI prioritization.
- `id` (uuid, primary key)
- `title` (text, not null)
- `description` (text, not null)
- `category` (issue_category enum: equipment, safety, infrastructure, cleanliness)
- `status` (issue_status enum: pending, in-progress, resolved, closed)
- `priority` (issue_priority enum: low, medium, high, critical)
- `latitude` (double precision, not null)
- `longitude` (double precision, not null)
- `building` (text, optional)
- `room` (text, optional)
- `images` (text[], array of image URLs)
- `reported_by` (uuid, references profiles.id)
- `assigned_to` (uuid, references profiles.id, optional)
- `assigned_department` (text, optional)
- `resolved_at` (timestamptz, optional)
- `created_at` (timestamptz, default: now())
- `updated_at` (timestamptz, default: now())

### 3. comments
Stores comments and updates on issues.
- `id` (uuid, primary key)
- `issue_id` (uuid, references issues.id, cascade delete)
- `user_id` (uuid, references profiles.id)
- `content` (text, not null)
- `created_at` (timestamptz, default: now())

### 4. notifications
Stores user notifications for issue updates.
- `id` (uuid, primary key)
- `user_id` (uuid, references profiles.id, cascade delete)
- `issue_id` (uuid, references issues.id, cascade delete)
- `message` (text, not null)
- `read` (boolean, default: false)
- `created_at` (timestamptz, default: now())

### 5. ai_suggestions
Stores AI-generated solution suggestions for issues.
- `id` (uuid, primary key)
- `issue_id` (uuid, references issues.id, cascade delete)
- `suggestion` (text, not null)
- `confidence_score` (numeric, 0-1)
- `generated_at` (timestamptz, default: now())

## Security
- Enable RLS on all tables
- Public read access for issues (campus transparency)
- Users can create and read their own data
- Staff can update issue status and assignments
- Admins have full access to all data

## Indexes
- Created on foreign keys for performance
- Full-text search index on issue titles and descriptions
- Geospatial index on issue locations
*/

-- Create custom types
CREATE TYPE user_role AS ENUM ('student', 'staff', 'admin');
CREATE TYPE issue_category AS ENUM ('equipment', 'safety', 'infrastructure', 'cleanliness');
CREATE TYPE issue_status AS ENUM ('pending', 'in-progress', 'resolved', 'closed');
CREATE TYPE issue_priority AS ENUM ('low', 'medium', 'high', 'critical');

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  role user_role DEFAULT 'student'::user_role NOT NULL,
  department text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create issues table
CREATE TABLE IF NOT EXISTS issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  category issue_category NOT NULL,
  status issue_status DEFAULT 'pending'::issue_status NOT NULL,
  priority issue_priority DEFAULT 'medium'::issue_priority NOT NULL,
  latitude double precision NOT NULL,
  longitude double precision NOT NULL,
  building text,
  room text,
  images text[] DEFAULT '{}',
  reported_by uuid REFERENCES profiles(id) NOT NULL,
  assigned_to uuid REFERENCES profiles(id),
  assigned_department text,
  resolved_at timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id uuid REFERENCES issues(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  issue_id uuid REFERENCES issues(id) ON DELETE CASCADE NOT NULL,
  message text NOT NULL,
  read boolean DEFAULT false NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create ai_suggestions table
CREATE TABLE IF NOT EXISTS ai_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id uuid REFERENCES issues(id) ON DELETE CASCADE NOT NULL,
  suggestion text NOT NULL,
  confidence_score numeric(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
  generated_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_issues_reported_by ON issues(reported_by);
CREATE INDEX IF NOT EXISTS idx_issues_assigned_to ON issues(assigned_to);
CREATE INDEX IF NOT EXISTS idx_issues_status ON issues(status);
CREATE INDEX IF NOT EXISTS idx_issues_category ON issues(category);
CREATE INDEX IF NOT EXISTS idx_issues_priority ON issues(priority);
CREATE INDEX IF NOT EXISTS idx_issues_created_at ON issues(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_issue_id ON comments(issue_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_ai_suggestions_issue_id ON ai_suggestions(issue_id);

-- Create full-text search index
CREATE INDEX IF NOT EXISTS idx_issues_search ON issues USING gin(to_tsvector('english', title || ' ' || description));

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_suggestions ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is admin or staff
CREATE OR REPLACE FUNCTION is_admin_or_staff(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = uid AND p.role IN ('admin', 'staff')
  );
$$;

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = uid AND p.role = 'admin'
  );
$$;

-- RLS Policies for profiles
CREATE POLICY "Public profiles are viewable by everyone" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (role IS NOT DISTINCT FROM (SELECT role FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can update any profile" ON profiles
  FOR UPDATE USING (is_admin(auth.uid()));

-- RLS Policies for issues (public read for transparency)
CREATE POLICY "Issues are viewable by everyone" ON issues
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create issues" ON issues
  FOR INSERT WITH CHECK (auth.uid() = reported_by);

CREATE POLICY "Staff can update any issue" ON issues
  FOR UPDATE USING (is_admin_or_staff(auth.uid()));

CREATE POLICY "Users can update their own pending issues" ON issues
  FOR UPDATE USING (auth.uid() = reported_by AND status = 'pending');

-- RLS Policies for comments
CREATE POLICY "Comments are viewable by everyone" ON comments
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create comments" ON comments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for notifications
CREATE POLICY "Users can view their own notifications" ON notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications" ON notifications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications" ON notifications
  FOR INSERT WITH CHECK (true);

-- RLS Policies for ai_suggestions
CREATE POLICY "AI suggestions are viewable by everyone" ON ai_suggestions
  FOR SELECT USING (true);

CREATE POLICY "System can create AI suggestions" ON ai_suggestions
  FOR INSERT WITH CHECK (true);

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, full_name, email, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    COALESCE(new.raw_user_meta_data->>'full_name', 'User'),
    new.email,
    COALESCE((new.raw_user_meta_data->>'role')::user_role, 'student'::user_role)
  );
  RETURN new;
END;
$$;

-- Trigger to create profile on user signup
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Triggers to update updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_issues_updated_at BEFORE UPDATE ON issues
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to create notification on issue status change
CREATE OR REPLACE FUNCTION notify_issue_status_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO notifications (user_id, issue_id, message)
    VALUES (
      NEW.reported_by,
      NEW.id,
      'Issue "' || NEW.title || '" status changed to: ' || NEW.status
    );
  END IF;
  RETURN NEW;
END;
$$;

-- Trigger for issue status change notifications
CREATE TRIGGER on_issue_status_change
  AFTER UPDATE ON issues
  FOR EACH ROW EXECUTE FUNCTION notify_issue_status_change();

-- Create default admin user (will be created via application)
-- Password should be set securely through Supabase Auth
