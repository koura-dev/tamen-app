const fs = require('node:fs/promises');
const path = require('node:path');
const { withAndroidManifest, withDangerousMod } = require('expo/config-plugins');

const original = `    builder.setContentIntent(
      createNotificationResponseIntent(
        context,
        notification,
        defaultAction
      )
    )`;

const replacement = `    val contentIntent = createNotificationResponseIntent(
      context,
      notification,
      defaultAction
    )
    builder.setContentIntent(contentIntent)
    val isAthanNotification = content.body?.optString("url")?.startsWith("/athan") == true
    if (isAthanNotification) {
      builder.setCategory(NotificationCompat.CATEGORY_ALARM)
      builder.setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      if (content.body?.optString("athanSound") != "silent") {
        builder.setFullScreenIntent(contentIntent, true)
      }
    }`;

const previousReplacement = `    val contentIntent = createNotificationResponseIntent(
      context,
      notification,
      defaultAction
    )
    builder.setContentIntent(contentIntent)
    if (content.body?.optString("url")?.startsWith("/athan") == true) {
      builder.setCategory(NotificationCompat.CATEGORY_ALARM)
      builder.setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      builder.setFullScreenIntent(contentIntent, true)
    }`;

const legacyReplacement = `    val contentIntent = createNotificationResponseIntent(
      context,
      notification,
      defaultAction
    )
    builder.setContentIntent(contentIntent)
    if (content.body?.optString("url")?.startsWith("/athan") == true) {
      builder.setFullScreenIntent(contentIntent, true)
    }`;

module.exports = function withFullScreenAthan(config) {
  config = withAndroidManifest(config, (config) => {
    const mainActivity = config.modResults.manifest.application?.[0]?.activity?.find(
      (activity) => activity.$['android:name'] === '.MainActivity',
    );
    if (!mainActivity) {
      throw new Error('Unable to configure the athan activity for the lock screen.');
    }
    mainActivity.$['android:showWhenLocked'] = 'true';
    mainActivity.$['android:turnScreenOn'] = 'true';
    return config;
  });

  return withDangerousMod(config, [
    'android',
    async (config) => {
      const builderPath = path.join(
        config.modRequest.projectRoot,
        'node_modules',
        'expo-notifications',
        'android',
        'src',
        'main',
        'java',
        'expo',
        'modules',
        'notifications',
        'notifications',
        'presentation',
        'builders',
        'ExpoNotificationBuilder.kt',
      );
      const source = await fs.readFile(builderPath, 'utf8');

      if (source.includes(replacement)) {
        return config;
      }
      if (source.includes(previousReplacement)) {
        await fs.writeFile(
          builderPath,
          source.replace(previousReplacement, replacement),
          'utf8',
        );
        return config;
      }
      if (source.includes(legacyReplacement)) {
        await fs.writeFile(
          builderPath,
          source.replace(legacyReplacement, replacement),
          'utf8',
        );
        return config;
      }
      if (!source.includes(original)) {
        throw new Error(
          'Unable to enable full-screen athan notifications: Expo notification builder changed.',
        );
      }

      await fs.writeFile(builderPath, source.replace(original, replacement), 'utf8');
      return config;
    },
  ]);
};
