import FingerprintJS from "@fingerprintjs/fingerprintjs";

export async function getDeviceInfoWithFingerprint() {
  const fp = await FingerprintJS.load();
  const result = await fp.get();
  return {
    id: result.visitorId,
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    language: navigator.language,
    screen: {
      width: window.screen.width,
      height: window.screen.height,
    },
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}
