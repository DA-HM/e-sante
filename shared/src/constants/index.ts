export const API_ROUTES = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    CHANGE_PASSWORD: '/auth/change-password',
    ENABLE_MFA: '/auth/mfa/enable',
    VERIFY_MFA: '/auth/mfa/verify',
    DISABLE_MFA: '/auth/mfa/disable',
    PROFILE: '/auth/profile',
  },
  PATIENTS: {
    LIST: '/patients',
    CREATE: '/patients',
    GET: (id: string) => `/patients/${id}`,
    UPDATE: (id: string) => `/patients/${id}`,
    DELETE: (id: string) => `/patients/${id}`,
    SEARCH: '/patients/search',
    ALLERGIES: (id: string) => `/patients/${id}/allergies`,
    MEDICAL_HISTORY: (id: string) => `/patients/${id}/medical-history`,
    DOCUMENTS: (id: string) => `/patients/${id}/documents`,
  },
  APPOINTMENTS: {
    LIST: '/appointments',
    CREATE: '/appointments',
    GET: (id: string) => `/appointments/${id}`,
    UPDATE: (id: string) => `/appointments/${id}`,
    DELETE: (id: string) => `/appointments/${id}`,
    CANCEL: (id: string) => `/appointments/${id}/cancel`,
    CONFIRM: (id: string) => `/appointments/${id}/confirm`,
    CALENDAR: '/appointments/calendar',
    AVAILABILITY: '/appointments/availability',
  },
  PRESCRIPTIONS: {
    LIST: '/prescriptions',
    CREATE: '/prescriptions',
    GET: (id: string) => `/prescriptions/${id}`,
    UPDATE: (id: string) => `/prescriptions/${id}`,
    DELETE: (id: string) => `/prescriptions/${id}`,
    ACTIVE: '/prescriptions/active',
    EXPIRED: '/prescriptions/expired',
    PDF: (id: string) => `/prescriptions/${id}/pdf`,
  },
  PHARMACY: {
    INVENTORY: '/pharmacy/inventory',
    DISPENSE: '/pharmacy/dispense',
    STOCK_ALERTS: '/pharmacy/stock-alerts',
    MEDICATION_SEARCH: '/pharmacy/medications/search',
    ORDER_MEDICATION: '/pharmacy/order',
  },
  LABORATORY: {
    RESULTS: '/laboratory/results',
    CREATE_RESULT: '/laboratory/results',
    GET_RESULT: (id: string) => `/laboratory/results/${id}`,
    UPDATE_RESULT: (id: string) => `/laboratory/results/${id}`,
    TEST_TYPES: '/laboratory/test-types',
  },
  NFC: {
    GENERATE_CARD: '/nfc/generate',
    READ_CARD: '/nfc/read',
    DEACTIVATE_CARD: '/nfc/deactivate',
    ACTIVATE_CARD: '/nfc/activate',
    CARD_INFO: (cardId: string) => `/nfc/card/${cardId}`,
  },
  NOTIFICATIONS: {
    LIST: '/notifications',
    MARK_READ: (id: string) => `/notifications/${id}/read`,
    PREFERENCES: '/notifications/preferences',
    SEND: '/notifications/send',
  },
  ANALYTICS: {
    DASHBOARD: '/analytics/dashboard',
    HEALTH_METRICS: '/analytics/health-metrics',
    DISEASE_TRENDS: '/analytics/disease-trends',
    EXPORT: '/analytics/export',
    REPORTS: '/analytics/reports',
  },
  ADMIN: {
    USERS: '/admin/users',
    HEALTH_CENTERS: '/admin/health-centers',
    SYSTEM_CONFIG: '/admin/config',
    AUDIT_LOGS: '/admin/audit-logs',
    STATISTICS: '/admin/statistics',
  },
  FILES: {
    UPLOAD: '/files/upload',
    DOWNLOAD: (id: string) => `/files/${id}`,
    DELETE: (id: string) => `/files/${id}`,
  },
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

export const ERROR_CODES = {
  // Authentication errors
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  MFA_REQUIRED: 'MFA_REQUIRED',
  MFA_INVALID: 'MFA_INVALID',
  ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',
  EMAIL_NOT_VERIFIED: 'EMAIL_NOT_VERIFIED',
  
  // Authorization errors
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  ACCESS_DENIED: 'ACCESS_DENIED',
  
  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',
  MISSING_REQUIRED_FIELD: 'MISSING_REQUIRED_FIELD',
  
  // Resource errors
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  RESOURCE_ALREADY_EXISTS: 'RESOURCE_ALREADY_EXISTS',
  RESOURCE_CONFLICT: 'RESOURCE_CONFLICT',
  
  // Business logic errors
  APPOINTMENT_UNAVAILABLE: 'APPOINTMENT_UNAVAILABLE',
  PRESCRIPTION_EXPIRED: 'PRESCRIPTION_EXPIRED',
  MEDICATION_OUT_OF_STOCK: 'MEDICATION_OUT_OF_STOCK',
  NFC_CARD_INVALID: 'NFC_CARD_INVALID',
  NFC_CARD_DEACTIVATED: 'NFC_CARD_DEACTIVATED',
  
  // System errors
  DATABASE_ERROR: 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',
  FILE_UPLOAD_ERROR: 'FILE_UPLOAD_ERROR',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  
  // Generic errors
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
} as const;

export const NOTIFICATION_TYPES = {
  APPOINTMENT_REMINDER: 'APPOINTMENT_REMINDER',
  APPOINTMENT_CANCELLED: 'APPOINTMENT_CANCELLED',
  APPOINTMENT_CONFIRMED: 'APPOINTMENT_CONFIRMED',
  PRESCRIPTION_READY: 'PRESCRIPTION_READY',
  MEDICATION_LOW_STOCK: 'MEDICATION_LOW_STOCK',
  LAB_RESULT_READY: 'LAB_RESULT_READY',
  SYSTEM_MAINTENANCE: 'SYSTEM_MAINTENANCE',
  SECURITY_ALERT: 'SECURITY_ALERT',
  WELCOME_EMAIL: 'WELCOME_EMAIL',
  PASSWORD_RESET: 'PASSWORD_RESET',
  MFA_ENABLED: 'MFA_ENABLED',
} as const;

export const NOTIFICATION_CHANNELS = {
  EMAIL: 'EMAIL',
  SMS: 'SMS',
  PUSH: 'PUSH',
  IN_APP: 'IN_APP',
} as const;

export const FILE_TYPES = {
  IMAGE: {
    JPEG: 'image/jpeg',
    PNG: 'image/png',
    GIF: 'image/gif',
    WEBP: 'image/webp',
  },
  DOCUMENT: {
    PDF: 'application/pdf',
    DOC: 'application/msword',
    DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    TXT: 'text/plain',
  },
  MEDICAL: {
    DICOM: 'application/dicom',
    HL7: 'application/hl7-v2',
  },
} as const;

export const MAX_FILE_SIZES = {
  AVATAR: 2 * 1024 * 1024, // 2MB
  DOCUMENT: 10 * 1024 * 1024, // 10MB
  MEDICAL_IMAGE: 20 * 1024 * 1024, // 20MB
  VIDEO: 100 * 1024 * 1024, // 100MB
} as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

export const CACHE_KEYS = {
  USER_PROFILE: (userId: string) => `user:profile:${userId}`,
  PATIENT_DATA: (patientId: string) => `patient:data:${patientId}`,
  APPOINTMENTS: (userId: string, date: string) => `appointments:${userId}:${date}`,
  PRESCRIPTIONS: (patientId: string) => `prescriptions:${patientId}`,
  INVENTORY: (healthCenterId: string) => `inventory:${healthCenterId}`,
  SESSION: (sessionId: string) => `session:${sessionId}`,
  RATE_LIMIT: (identifier: string) => `rate_limit:${identifier}`,
  MFA_ATTEMPTS: (userId: string) => `mfa_attempts:${userId}`,
} as const;

export const CACHE_TTL = {
  SHORT: 5 * 60, // 5 minutes
  MEDIUM: 30 * 60, // 30 minutes
  LONG: 2 * 60 * 60, // 2 hours
  DAY: 24 * 60 * 60, // 24 hours
  WEEK: 7 * 24 * 60 * 60, // 7 days
} as const;

export const SECURITY = {
  BCRYPT_ROUNDS: 12,
  JWT_ALGORITHM: 'HS256',
  SESSION_TIMEOUT: 15 * 60, // 15 minutes
  MAX_LOGIN_ATTEMPTS: 5,
  LOGIN_ATTEMPT_TIMEOUT: 15 * 60, // 15 minutes
  PASSWORD_MIN_LENGTH: 14,
  PASSWORD_MAX_LENGTH: 128,
  MFA_CODE_LENGTH: 6,
  MFA_CODE_TTL: 30, // 30 seconds
  NFC_DATA_TTL: 365 * 24 * 60 * 60, // 1 year
} as const;

export const HEALTH_CENTER_TYPES = {
  HOSPITAL: 'HOSPITAL',
  CLINIC: 'CLINIC',
  PHARMACY: 'PHARMACY',
  LABORATORY: 'LABORATORY',
} as const;

export const APPOINTMENT_TYPES = {
  CONSULTATION: 'CONSULTATION',
  FOLLOW_UP: 'FOLLOW_UP',
  URGENCY: 'URGENCY',
  VACCINATION: 'VACCINATION',
  PREVENTIVE_CHECKUP: 'PREVENTIVE_CHECKUP',
  SPECIALIST: 'SPECIALIST',
} as const;

export const PRESCRIPTION_FREQUENCIES = {
  ONCE: 'UNE FOIS',
  DAILY: 'QUOTIDIEN',
  TWICE_DAILY: 'DEUX FOIS PAR JOUR',
  THREE_TIMES_DAILY: 'TROIS FOIS PAR JOUR',
  WEEKLY: 'HEBDOMADAIRE',
  MONTHLY: 'MENSUEL',
  AS_NEEDED: 'SI BESOIN',
} as const;

export const MEDICATION_UNITS = {
  TABLET: 'COMPRIMÉ',
  CAPSULE: 'GÉLULE',
  ML: 'ML',
  MG: 'MG',
  G: 'G',
  IU: 'UI',
  DROPS: 'GOUTTES',
  PUFF: 'BOUFFÉE',
  PATCH: 'PATCH',
} as const;
