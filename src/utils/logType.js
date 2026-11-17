// Tipos de log que o ESP32 e o backend realmente gravam.
const LOG_TYPES = {
  ACCESS_GRANTED: { icon: 'mdi-door-open', color: 'success' },
  ACCESS_DENIED: { icon: 'mdi-door-closed-lock', color: 'error' },
  OK: { icon: 'mdi-check-circle-outline', color: 'success' },
  SUCCESS: { icon: 'mdi-check-circle-outline', color: 'success' },
  INFO: { icon: 'mdi-information-outline', color: 'info' },
  UPDATE: { icon: 'mdi-pencil-outline', color: 'info' },
  WARN: { icon: 'mdi-alert-outline', color: 'warning' },
  WARNING: { icon: 'mdi-alert-outline', color: 'warning' },
  ERROR: { icon: 'mdi-alert-circle-outline', color: 'error' }
}

const UNKNOWN = { icon: 'mdi-circle-outline', color: 'grey' }

export function logTypeStyle(type) {
  return LOG_TYPES[type] || UNKNOWN
}
