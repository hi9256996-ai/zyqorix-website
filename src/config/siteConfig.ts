export interface ReleaseEntry {
  version: string;
  dateLabel: string;
  stage: string;
  highlights: string[];
}

export interface SocialChannel {
  id: string;
  label: string;
  handle: string;
  url: string;
}

/**
 * CONFIGURABLE APK DOWNLOAD URL
 * Leave empty ("") until the real signed Android APK URL is ready.
 * Example: "https://cdn.zyqorix.com/releases/zyqorix-v1.0.0.apk"
 */
export const APK_DOWNLOAD_URL = '';

export function isApkDownloadReady(): boolean {
  return APK_DOWNLOAD_URL.trim().length > 0;
}

/**
 * ZYQORIX Android APK metadata configuration.
 */
export const APK_CONFIG = {
  appName: 'ZYQORIX',
  packageId: 'com.zyqorix.app',
  tagline: 'The Future of Esports',
  summary:
    'Mobile esports tournament companion built for structured Solo, Duo, and Squad events, scheduled match calendars, room credential access, and verified standings.',
  latestVersion: 'v1.0.0 (Coming Soon)',
  androidCompatibility: 'Android 8.0+ (API 26)',
  architecture: 'Universal ARM64 / ARMv7',
  fileSize: 'TBA upon signed build',
  downloadUrl: APK_DOWNLOAD_URL,
  versionHistory: [
    {
      version: 'v1.0.0',
      dateLabel: 'Initial Public Release Target',
      stage: 'Scheduled',
      highlights: [
        'Free tournament browsing across Solo, Duo, and Squad ladders.',
        'Dedicated room details view with countdown indicators and copy buttons.',
        'Schedule alerts, official tournament notices, and standings tables.',
      ],
    },
    {
      version: 'v0.9.0',
      dateLabel: 'Pre-Release Engineering Milestone',
      stage: 'Internal Build',
      highlights: [
        'Lightweight Android networking layer for fast schedule refreshes.',
        'Streamlined player and squad registration workflow.',
        'High-contrast dark interface tuned for OLED mobile screens.',
      ],
    },
  ] as ReleaseEntry[],
};

export const SUPPORT_INFO = {
  email: 'support@zyqorix.com',
  partnersEmail: 'partners@zyqorix.com',
  responseTime: 'Within 24 to 48 hours',
  coverage: 'Online Competitive Regions',
};

/**
 * Configurable social links. Populate `url` when official channels go live.
 */
export const SOCIAL_CHANNELS: SocialChannel[] = [
  { id: 'discord', label: 'Discord', handle: '@zyqorix', url: '' },
  { id: 'youtube', label: 'YouTube', handle: '@zyqorix', url: '' },
  { id: 'instagram', label: 'Instagram', handle: '@zyqorix', url: '' },
  { id: 'x', label: 'X', handle: '@zyqorix', url: '' },
];

export const BRAND_IMAGES = {
  arenaBackdrop: '/src/assets/images/zyqorix_arena_backdrop_1797325606025.jpg',
  showcaseLobby: '/src/assets/images/zyqorix_showcase_lobby_1797325605808.jpg',
  showcaseBracket: '/src/assets/images/zyqorix_showcase_bracket_1797325615039.jpg',
  showcaseStage: '/src/assets/images/zyqorix_showcase_stage_1797325607349.jpg',
} as const;
