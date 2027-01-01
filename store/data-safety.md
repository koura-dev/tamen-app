# Google Play Data safety draft

**Status:** Draft; verify against the exact release binary before submission.

- **Data collected by the developer:** None identified in the current code.
- **Data shared with third parties by the developer:** None identified in the
  current code.
- **Location:** Requested only for on-device prayer-time and Qibla calculations;
  cached locally. No location upload is implemented.
- **App activity and preferences:** Settings, bookmarks, reading position,
  Azkar progress, and Tasbih progress are stored on-device.
- **Notifications:** Prayer and Azkar reminders are scheduled locally.
- **Accounts, ads, analytics:** No account, advertising, or analytics SDK is
  present in the current implementation.
- **Encryption in transit:** Not applicable to the current offline features.
  Reassess if a remote service is enabled.

The optional API transport is not connected to a data feature in the current
app. Reassess this declaration if a remote endpoint is configured or used.
Complete Play Console's declarations based on the submitted binary and the
platform's current definitions.
