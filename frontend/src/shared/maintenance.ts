// Wordcharts is in maintenance mode and will be replaced by a new version soon.
// Existing charts can only be viewed. All features that create or modify charts
// are deactivated in the UI (and rejected by the server).
export const READ_ONLY_MODE = true

export const SHUTDOWN_DATE_META_NAME = 'wordcharts-shutdown-date'

// The optional shutdown date is configured on the server with the env variable
// MAINTENANCE_SHUTDOWN_DATE (YYYY-MM-DD) and passed to the app as a meta tag.
// Returns undefined if no (valid) date is configured.
export const getShutdownDate = (): Date | undefined => {
  const content = document.querySelector(`meta[name="${SHUTDOWN_DATE_META_NAME}"]`)?.getAttribute('content') ?? ''
  const matches = content.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (matches === null) return undefined

  const [year, month, day] = matches.slice(1).map((part) => parseInt(part, 10))
  const date = new Date(year, month - 1, day)
  // reject dates like 2027-02-31 that would silently roll over to the next month
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return undefined

  return date
}
