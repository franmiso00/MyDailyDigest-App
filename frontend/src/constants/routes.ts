export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  VERIFY_EMAIL: '/verify-email',
  ONBOARDING: {
    BASE: '/onboarding',
    SOURCES: '/onboarding/sources',
    TOPICS: '/onboarding/topics',
    DELIVERY: '/onboarding/delivery',
  },
  DASHBOARD: '/dashboard',
  SETTINGS: {
    BASE: '/settings',
    PROFILE: '/settings/profile',
    SOURCES: '/settings/sources',
    TOPICS: '/settings/topics',
    DELIVERY: '/settings/delivery',
    ACCOUNT: '/settings/account',
  },
} as const

