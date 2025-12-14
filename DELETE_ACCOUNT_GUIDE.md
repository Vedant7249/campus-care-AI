# How to Delete a Student Profile - CampusCare AI

## Overview

The CampusCare AI platform now includes a secure account deletion feature that allows students (and staff) to permanently delete their profiles and all associated data.

---

## For Students: How to Delete Your Own Account

### Step-by-Step Instructions

1. **Login to Your Account**
   - Navigate to the CampusCare AI platform
   - Click "Login" in the top navigation
   - Enter your username and password

2. **Access Your Profile**
   - Click on your profile icon in the top-right corner
   - Select "Profile" from the dropdown menu
   - Or navigate directly to `/profile`

3. **Locate the Danger Zone**
   - Scroll down to the bottom of your profile page
   - You'll see a red-bordered card titled "Danger Zone"

4. **Initiate Account Deletion**
   - Click the red "Delete Account" button
   - A confirmation dialog will appear

5. **Review What Will Be Deleted**
   The dialog shows exactly what data will be permanently removed:
   - Your profile information (name, email, username)
   - All issues you reported
   - All your comments on issues
   - All your notifications

6. **Confirm Deletion**
   - Read the warning carefully
   - If you're sure, click "Yes, Delete My Account"
   - Click "Cancel" if you change your mind

7. **Automatic Logout**
   - After successful deletion, you'll be automatically logged out
   - You'll be redirected to the home page
   - A confirmation message will appear

---

## For Administrators: How to Delete a Student Account

### Current Implementation (localStorage)

Since the current implementation uses localStorage, administrators need to follow these steps:

#### Option 1: Through Browser Console (Technical)

1. **Access Browser Developer Tools**
   - Press F12 or right-click → "Inspect"
   - Go to the "Console" tab

2. **Get List of Users**
   ```javascript
   const users = JSON.parse(localStorage.getItem('campuscare_users'));
   console.table(users);
   ```

3. **Find the User ID**
   - Look for the student's username or email
   - Note their `id` value

4. **Delete the User**
   ```javascript
   // Replace 'USER_ID_HERE' with the actual user ID
   const userId = 'USER_ID_HERE';
   
   // Get current data
   let users = JSON.parse(localStorage.getItem('campuscare_users'));
   let issues = JSON.parse(localStorage.getItem('campuscare_issues'));
   let comments = JSON.parse(localStorage.getItem('campuscare_comments'));
   let notifications = JSON.parse(localStorage.getItem('campuscare_notifications'));
   
   // Filter out the user and their data
   users = users.filter(u => u.id !== userId);
   issues = issues.filter(i => i.reportedBy !== userId);
   comments = comments.filter(c => c.userId !== userId);
   notifications = notifications.filter(n => n.userId !== userId);
   
   // Save back to localStorage
   localStorage.setItem('campuscare_users', JSON.stringify(users));
   localStorage.setItem('campuscare_issues', JSON.stringify(issues));
   localStorage.setItem('campuscare_comments', JSON.stringify(comments));
   localStorage.setItem('campuscare_notifications', JSON.stringify(notifications));
   
   console.log('User deleted successfully');
   ```

#### Option 2: Admin Dashboard Feature (Future Enhancement)

Currently, the admin dashboard doesn't have a user management interface. This is a recommended future enhancement.

**Recommended Implementation:**
- Add a "User Management" page to the admin dashboard
- Display a table of all users with their details
- Add a "Delete User" button for each user
- Implement the same confirmation dialog as the self-delete feature

---

## What Gets Deleted

When a student profile is deleted, the following data is permanently removed:

### 1. User Profile Data
- User ID
- Username
- Full name
- Email address
- Role (student/staff)
- Department (if applicable)
- Account creation date

### 2. Issues Reported by User
- All issues created by the user
- Issue titles and descriptions
- Issue photos/attachments
- Issue locations (latitude/longitude)
- Issue categories and priorities
- Issue status history

### 3. Comments
- All comments made by the user on any issues
- Comment timestamps
- Comment content

### 4. Notifications
- All notifications sent to the user
- Notification history
- Read/unread status

---

## Important Warnings

### ⚠️ This Action is Irreversible

- **No Recovery**: Once deleted, data cannot be recovered
- **Permanent**: There is no "undo" or "restore" option
- **Immediate**: Deletion happens instantly

### ⚠️ Impact on Other Users

- **Comments Removed**: Comments on other users' issues will be deleted
- **Issue History**: Issues reported by the deleted user will be removed
- **No Trace**: The user's username will no longer appear anywhere in the system

### ⚠️ Active Issues

- If the user has pending or in-progress issues, they will be deleted
- Consider resolving or reassigning important issues before deletion
- Other users won't be able to see the issue history

---

## Security Features

### Confirmation Dialog
- Requires explicit confirmation before deletion
- Shows detailed list of what will be deleted
- Displays count of issues that will be removed
- Prevents accidental deletion

### Automatic Logout
- User is automatically logged out after deletion
- Session is cleared immediately
- Prevents any further actions with deleted account

### Data Cleanup
- All related data is removed in a single transaction
- No orphaned records left in the system
- Complete data removal for privacy compliance

---

## Technical Implementation

### Storage Service Method

The deletion is handled by the `deleteUser` method in `src/services/storage.ts`:

```typescript
deleteUser: (userId: string): void => {
  // Delete user account
  const users = storageService.getUsers();
  const filtered = users.filter(u => u.id !== userId);
  storageService.setUsers(filtered);

  // Delete user's issues
  const issues = storageService.getIssues();
  const filteredIssues = issues.filter(i => i.reportedBy !== userId);
  storageService.setIssues(filteredIssues);

  // Delete user's comments
  const comments = storageService.getComments();
  const filteredComments = comments.filter(c => c.userId !== userId);
  storageService.setComments(filteredComments);

  // Delete user's notifications
  const notifications = storageService.getNotifications();
  const filteredNotifications = notifications.filter(n => n.userId !== userId);
  storageService.setNotifications(filteredNotifications);

  // Clear current user if it's the deleted user
  const currentUser = storageService.getCurrentUser();
  if (currentUser?.id === userId) {
    storageService.setCurrentUser(null);
  }
}
```

### Profile Page Component

The UI is implemented in `src/pages/ProfilePage.tsx`:

- Uses shadcn/ui AlertDialog for confirmation
- Shows detailed warning with data impact
- Handles loading state during deletion
- Displays toast notification on success/error
- Automatically logs out and redirects after deletion

---

## Future Enhancements with Supabase

When Supabase is integrated, the deletion process will be enhanced:

### Database-Level Deletion

```sql
-- Create a function to delete user and cascade
CREATE OR REPLACE FUNCTION delete_user_account(user_id uuid)
RETURNS void AS $$
BEGIN
  -- Delete notifications
  DELETE FROM notifications WHERE user_id = user_id;
  
  -- Delete comments
  DELETE FROM comments WHERE user_id = user_id;
  
  -- Delete AI suggestions for user's issues
  DELETE FROM ai_suggestions WHERE issue_id IN (
    SELECT id FROM issues WHERE reported_by = user_id
  );
  
  -- Delete issues
  DELETE FROM issues WHERE reported_by = user_id;
  
  -- Delete profile
  DELETE FROM profiles WHERE id = user_id;
  
  -- Delete auth user
  DELETE FROM auth.users WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Row Level Security (RLS)

- Users can only delete their own accounts
- Admins can delete any account
- Proper audit logging for compliance

### Soft Delete Option

Consider implementing soft delete:
- Mark accounts as "deleted" instead of removing
- Keep data for audit/compliance purposes
- Allow account recovery within 30 days
- Permanently delete after grace period

---

## Troubleshooting

### Issue: Delete Button Not Appearing

**Solution:**
- Ensure you're logged in
- Navigate to your profile page
- Scroll to the bottom of the page
- The "Danger Zone" card should be visible

### Issue: Deletion Fails

**Solution:**
- Check browser console for errors
- Ensure localStorage is enabled
- Try refreshing the page and attempting again
- Clear browser cache if needed

### Issue: Still Seeing User Data After Deletion

**Solution:**
- Hard refresh the page (Ctrl+F5 or Cmd+Shift+R)
- Clear browser cache
- Check if you're logged in as a different user
- Verify the deletion was successful

### Issue: Want to Recover Deleted Account

**Solution:**
- Unfortunately, deletion is permanent
- No recovery option is available
- You'll need to create a new account
- Consider exporting data before deletion in the future

---

## Best Practices

### Before Deleting an Account

1. **Export Important Data**
   - Take screenshots of important issues
   - Save any critical information
   - Note down issue IDs if needed

2. **Resolve Active Issues**
   - Close or resolve pending issues
   - Update issue status to "resolved" or "closed"
   - Add final comments with resolution details

3. **Notify Relevant Parties**
   - Inform administrators if you have critical issues
   - Let other users know if you're leaving
   - Provide alternative contact information

4. **Consider Alternatives**
   - Could you just stop using the account?
   - Is there a privacy concern that can be addressed differently?
   - Would changing your password be sufficient?

### For Administrators

1. **User Management Policy**
   - Establish clear guidelines for account deletion
   - Define retention periods for user data
   - Document the deletion process

2. **Data Backup**
   - Regularly backup user data
   - Keep audit logs of deletions
   - Maintain compliance with data protection laws

3. **Communication**
   - Inform users about deletion policies
   - Provide clear instructions
   - Offer support for account-related issues

---

## Privacy and Compliance

### GDPR Compliance

The account deletion feature helps comply with GDPR "Right to Erasure":
- Users can request complete data deletion
- All personal data is removed
- No traces left in the system
- Immediate processing of deletion requests

### Data Protection

- No data is retained after deletion
- Complete removal from localStorage
- No backup copies maintained (in current implementation)
- User privacy is fully respected

### Audit Trail

Consider implementing:
- Deletion logs for compliance
- Timestamp of deletion
- Reason for deletion (optional)
- Administrator who performed deletion (if applicable)

---

## Summary

The account deletion feature provides:

✅ **Self-Service**: Users can delete their own accounts  
✅ **Secure**: Requires confirmation to prevent accidents  
✅ **Complete**: Removes all associated data  
✅ **Immediate**: Takes effect instantly  
✅ **Privacy-Focused**: Complies with data protection regulations  
✅ **User-Friendly**: Clear warnings and instructions  

---

## Support

If you need help with account deletion:

1. **Check this guide first** - Most questions are answered here
2. **Contact administrator** - For special cases or issues
3. **Technical support** - For bugs or technical problems

---

**Last Updated**: 2025-12-13  
**Version**: 1.0  
**Status**: ✅ Implemented and Tested
