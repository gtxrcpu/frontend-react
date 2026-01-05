# Firestore Rules Setup Guide

## Quick Fix for Development

To fix the "Missing or insufficient permissions" error, you need to update Firestore security rules.

### Option 1: Using Firebase Console (Recommended)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `uas-react-39a53`
3. Click on "Firestore Database" in the left menu
4. Click on the "Rules" tab
5. Replace the existing rules with the following:

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read/write access to all documents for development
    // WARNING: Change these rules before deploying to production!
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

6. Click "Publish" button

### Option 2: Using Firebase CLI

If you have Firebase CLI installed:

```bash
cd project
firebase deploy --only firestore:rules
```

## Important Notes

⚠️ **WARNING**: The development rules above allow anyone to read/write to your database. This is ONLY for development purposes.

### For Production

Before deploying to production, update the rules to:

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    
    // Students collection
    match /students/{nim} {
      allow read: if request.auth != null && request.auth.uid == nim;
      allow write: if request.auth != null && request.auth.uid == nim;
      
      match /khs/{semester}/courses/{courseId} {
        allow read: if request.auth != null && request.auth.uid == nim;
        allow write: if request.auth != null && request.auth.uid == nim;
      }
      
      match /tasks/{taskId} {
        allow read: if request.auth != null && request.auth.uid == nim;
        allow write: if request.auth != null && request.auth.uid == nim;
      }
    }
    
    // Device tokens
    match /device_tokens/{tokenId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // Notification preferences
    match /notification_preferences/{nim} {
      allow read: if request.auth != null && request.auth.uid == nim;
      allow write: if request.auth != null && request.auth.uid == nim;
    }
  }
}
```

## Verify Rules Are Applied

After updating the rules:

1. Restart your Expo development server
2. Reload the app
3. The "Missing or insufficient permissions" errors should be gone

## Troubleshooting

If you still see permission errors:

1. Make sure you clicked "Publish" in Firebase Console
2. Wait a few seconds for rules to propagate
3. Clear app data and restart
4. Check that you're using the correct Firebase project

## Security Best Practices

- Never use `allow read, write: if true` in production
- Always authenticate users before allowing access
- Use Firebase Authentication for user management
- Implement proper role-based access control
- Regularly audit your security rules
