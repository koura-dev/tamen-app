# AppGallery release checklist

- [ ] Review the bundled Quran text attribution and license; verify the bundled
      data with `npm run validate:quran`.
- [ ] Review Azkar sources, exact wording, repeat counts, and religious content;
      verify the bundled data with `npm run validate:azkar`.
- [ ] Ensure store copy distinguishes offline Quran/Azkar and local calculations
      from streamed recitations, Madinah athan audio, and optional place lookup.
- [ ] Publish the privacy policy and replace its URL and contact-email
      placeholders in the store materials.
- [ ] Confirm `com.tamen.app` identifiers and the public version/build numbers.
- [ ] Verify runtime permission prompts and the final merged manifest include
      only permissions needed for location, local notifications, and background
      audio/full-screen athan.
- [ ] Verify Arabic/English switching, RTL, light/dark themes, font scaling, and
      accessibility on the release build.
- [ ] Test compass calibration, location fallback, haptics, and background
      notifications on a real Android/Huawei device.
- [ ] Confirm notification channels and bundled/streamed athan behavior
      on-device, including offline behavior.
- [ ] Generate and protect an upload keystore; provide its path and credentials
      through secure Gradle/EAS environment configuration, never source control.
- [ ] Run typecheck, unit tests, both data validators, Expo Doctor, and a
      signed production AAB/APK build.
- [ ] Submit only after the release binary and store privacy declarations have
      been reviewed.
