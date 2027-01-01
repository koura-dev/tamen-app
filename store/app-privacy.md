# Apple App Privacy draft

**Status:** Draft; verify against the exact release binary and Apple's current
privacy-label definitions before submission.

The current implementation does not send app data to a developer-operated
service and has no account, advertising, or analytics SDK. Location is used
on-device for prayer-time and Qibla calculations, and app settings, bookmarks,
reading position, Azkar progress, Tasbih progress, and cached coordinates are
stored locally. Notifications are scheduled locally.

Based on that implementation, no data is currently identified as collected by
the developer. Confirm the final answers in App Store Connect and reevaluate if
remote data services or third-party SDKs are added.
