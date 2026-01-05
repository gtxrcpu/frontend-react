# Firebase Cloud Messaging (FCM) Setup Guide

## Prerequisites

1. Firebase project already created: `uas-react-39a53`
2. Project ID: `uas-react-39a53`
3. Sender ID: `727135574990`

## Setup Steps

### 1. Android Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select project: `uas-react-39a53`
3. Click on "Project Settings" (gear icon)
4. Scroll down to "Your apps" section
5. Click "Add app" → Select Android
6. Enter package name: `com.siakad.mobile`
7. Download `google-services.json`
8. Place the file in `project/` directory (root of the project folder)
9. **Important**: The file should be at `project/google-services.json` (not in a subdirectory)

### 2. iOS Configuration

1. In Firebase Console, go to "Project Settings"
2. Click "Add app" → Select iOS
3. Enter bundle ID: `com.siakad.mobile`
4. Download `GoogleService-Info.plist`
5. Place the file in `project/` directory (root of the project folder)
6. **Important**: The file should be at `project/GoogleService-Info.plist` (not in a subdirectory)

### 3. Enable Cloud Messaging

1. In Firebase Console, go to "Cloud Messaging" tab in Project Settings
2. Make sure Cloud Messaging API is enabled
3. Note down the Server Key (needed for backend)

### 4. Verify Configuration

After placing the files, your project structure should look like:

```
project/
├── google-services.json          ← Android config
├── GoogleService-Info.plist      ← iOS config
├── google-services.json.template ← Template (for reference)
├── GoogleService-Info.plist.template ← Template (for reference)
├── app.json                      ← Updated with FCM config
├── config/
│   └── firebase.ts              ← Updated with messaging
└── ...
```

### 5. Build the App

For Android:
```bash
cd project
npx expo prebuild --platform android
npx expo run:android
```

For iOS:
```bash
cd project
npx expo prebuild --platform ios
npx expo run:ios
```

### 6. Test Notifications

You can test FCM by:
1. Using Firebase Console → Cloud Messaging → Send test message
2. Using the backend API once implemented
3. Using FCM REST API with curl

## Important Notes

- **DO NOT commit** `google-services.json` and `GoogleService-Info.plist` to version control
- Add them to `.gitignore`:
  ```
  google-services.json
  GoogleService-Info.plist
  ```
- Template files are provided for reference only
- Each developer needs to download their own config files from Firebase Console

## Troubleshooting

### Android Issues

1. **Build fails**: Make sure `google-services.json` is in the correct location
2. **Notifications not received**: Check if FCM is enabled in Firebase Console
3. **Invalid sender ID**: Verify the sender ID matches in Firebase Console

### iOS Issues

1. **Build fails**: Make sure `GoogleService-Info.plist` is in the correct location
2. **Notifications not working**: Check APNs certificate in Firebase Console
3. **Permission denied**: Make sure notification permissions are requested

## Next Steps

After completing this setup:
1. Proceed to Task 2: Create FCM Service module
2. Implement token registration
3. Test notification receiving

## Resources

- [Expo Notifications Documentation](https://docs.expo.dev/versions/latest/sdk/notifications/)
- [Firebase Cloud Messaging Documentation](https://firebase.google.com/docs/cloud-messaging)
- [Expo FCM Guide](https://docs.expo.dev/push-notifications/fcm/)
