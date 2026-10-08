// server/config/constants.js

// User Roles
const USER_ROLES = {
  ADMIN: 'admin',
  FACILITY_STAFF: 'facility-staff',
  RESIDENT: 'resident'
};

// User Status
const USER_STATUS = {
  ACTIVE: 'active',
  PENDING: 'pending',
  BLOCKED: 'blocked',
  SUSPENDED: 'suspended',
  INACTIVE: 'inactive'
};

// Staff Tiers
const STAFF_TIERS = {
  GENERAL: 1,        // General staff
  DEPUTY: 2,         // Deputies / Senior staff
  FACILITY_HEAD: 3,  // Facility heads
  GENERAL_MANAGER: 4 // General managers
};

// Staff Types
const STAFF_TYPES = {
  FRONT_DESK: 'front-desk',
  SECURITY: 'security',
  INTERN: 'intern',
  FACILITY_HEAD: 'facility-head',
  FACILITY_DEPUTY: 'facility-deputy',
  SENIOR_OPERATOR: 'senior-operator',
  GENERAL_MANAGER: 'general-manager',
  OPERATIONS_MANAGER: 'operations-manager',
  SHIFT_LEAD: 'shift-lead'
};

// Booking Status
const BOOKING_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  BLOCKED: 'blocked',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed'
};

// Maintenance Report Status
const REPORT_STATUS = {
  SUBMITTED: 'submitted',
  ACKNOWLEDGED: 'acknowledged',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
  CLOSED: 'closed'
};

// Maintenance Priority
const REPORT_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
};

// Maintenance Categories
const REPORT_CATEGORIES = {
  EQUIPMENT: 'equipment',
  CLEANLINESS: 'cleanliness',
  SAFETY: 'safety',
  FACILITY: 'facility',
  OTHER: 'other'
};

// Event Types
const EVENT_TYPES = {
  TOURNAMENT: 'tournament',
  TRAINING: 'training',
  SOCIAL: 'social',
  MEETING: 'meeting',
  MAINTENANCE: 'maintenance',
  OTHER: 'other'
};

// Notification Types
const NOTIFICATION_TYPES = {
  BOOKING_STATUS: 'booking_status',
  EVENT: 'event',
  CLOSURE: 'closure',
  MAINTENANCE: 'maintenance',
  REPORT_UPDATE: 'report_update',
  ANNOUNCEMENT: 'announcement',
  SYSTEM: 'system'
};

// Facility Types
const FACILITY_TYPES = {
  TENNIS: 'tennis',
  BASKETBALL: 'basketball',
  FOOTBALL: 'football',
  VOLLEYBALL: 'volleyball',
  SWIMMING: 'swimming',
  GYM: 'gym',
  SQUASH: 'squash',
  BADMINTON: 'badminton',
  OTHER: 'other'
};

// Closure Reasons
const CLOSURE_REASONS = {
  MAINTENANCE: 'maintenance',
  WEATHER: 'weather',
  EVENT: 'event',
  EMERGENCY: 'emergency',
  RENOVATION: 'renovation',
  OTHER: 'other'
};

// Operational hours (default)
const DEFAULT_OPERATIONAL_HOURS = {
  monday:    { open: '05:00', close: '20:00' },
  tuesday:   { open: '05:00', close: '20:00' },
  wednesday: { open: '05:00', close: '20:00' },
  thursday:  { open: '05:00', close: '20:00' },
  friday:    { open: '05:00', close: '20:00' },
  saturday:  { open: '07:00', close: '18:00' },
  sunday:    { open: '07:00', close: '18:00' }
};

// Permissions by role
const ROLE_PERMISSIONS = {
  [USER_ROLES.ADMIN]: [
    'manage_users',
    'manage_staff',
    'manage_facilities',
    'manage_bookings',
    'approve_bookings',
    'manage_events',
    'manage_maintenance',
    'view_reports',
    'manage_system',
    'send_notifications',
    'manage_roles'
  ],
  [USER_ROLES.FACILITY_STAFF]: [
    'view_users',
    'view_facilities',
    'manage_bookings',
    'approve_bookings_assigned',
    'manage_events_assigned',
    'view_maintenance',
    'update_maintenance',
    'view_reports'
  ],
  [USER_ROLES.RESIDENT]: [
    'view_facilities',
    'create_booking',
    'view_own_bookings',
    'cancel_own_booking',
    'view_events',
    'rsvp_events',
    'submit_maintenance',
    'view_own_reports',
    'update_profile'
  ]
};

// Staff permissions by tier
const TIER_PERMISSIONS = {
  [STAFF_TIERS.GENERAL]: [
    'view_bookings',
    'manage_checkins',
    'report_maintenance',
    'update_facility_status'
  ],
  [STAFF_TIERS.DEPUTY]: [
    'approve_bookings_assigned',
    'handle_maintenance',
    'assist_events',
    'manage_equipment'
  ],
  [STAFF_TIERS.FACILITY_HEAD]: [
    'approve_reject_bookings_assigned',
    'create_events_assigned',
    'approve_maintenance_assigned',
    'view_facility_reports',
    'assign_staff_duties',
    'override_deputy_decisions'
  ],
  [STAFF_TIERS.GENERAL_MANAGER]: [
    'approve_bookings_all',
    'manage_all_staff',
    'create_events_all',
    'approve_maintenance_all',
    'view_global_reports',
    'manage_pricing',
    'manage_facility_availability',
    'manage_system_settings'
  ]
};

// Validation rules
const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_REGEX: /^\+?[\d\s\-()]+$/,
  PASSWORD_MIN_LENGTH: 6,
  MAX_PROFILE_PICTURE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  BOOKING_SLOT_DURATION: 60 * 60 * 1000, // 1 hour in milliseconds
  MAX_GROUP_SIZE: 50,
  MAX_DESCRIPTION_LENGTH: 1000
};

module.exports = {
  USER_ROLES,
  USER_STATUS,
  STAFF_TIERS,
  STAFF_TYPES,
  BOOKING_STATUS,
  REPORT_STATUS,
  REPORT_PRIORITY,
  REPORT_CATEGORIES,
  EVENT_TYPES,
  NOTIFICATION_TYPES,
  FACILITY_TYPES,
  CLOSURE_REASONS,
  DEFAULT_OPERATIONAL_HOURS,
  ROLE_PERMISSIONS,
  TIER_PERMISSIONS,
  VALIDATION
};