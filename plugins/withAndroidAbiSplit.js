const { withAppBuildGradle } = require('expo/config-plugins');

const ABI_SPLITS_MARKER = '// Added by withAndroidAbiSplit';

const SPLITS_BLOCK = `    ${ABI_SPLITS_MARKER}
    splits {
        abi {
            enable true
            reset()
            include 'armeabi-v7a', 'arm64-v8a', 'x86', 'x86_64'
            universalApk false
        }
    }`;

/**
 * Expo config plugin to configure Android ABI splits in android/app/build.gradle
 * so per-architecture APKs are generated persistently across `expo prebuild`.
 */
function withAndroidAbiSplit(config) {
  return withAppBuildGradle(config, (modConfig) => {
    if (modConfig.modResults.language !== 'groovy') {
      throw new Error(
        `withAndroidAbiSplit only supports Groovy build.gradle, got: ${modConfig.modResults.language}`
      );
    }

    const contents = modConfig.modResults.contents;
    if (contents.includes(ABI_SPLITS_MARKER) || /\bsplits\s*\{/.test(contents)) {
      return modConfig;
    }

    const target = '    defaultConfig {';
    if (!contents.includes(target)) {
      throw new Error(
        'withAndroidAbiSplit: Could not find `defaultConfig {` in android/app/build.gradle'
      );
    }

    modConfig.modResults.contents = contents.replace(
      target,
      `${SPLITS_BLOCK}\n${target}`
    );

    return modConfig;
  });
}

module.exports = withAndroidAbiSplit;
