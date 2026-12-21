import Alert from 'react-bootstrap/Alert'
import { FormattedDate, FormattedMessage } from 'react-intl'
import { READ_ONLY_MODE, getShutdownDate } from '../maintenance'

export function MaintenanceNotice({ className }: { className?: string }): React.ReactElement | null {
  if (!READ_ONLY_MODE) return null

  const shutdownDate = getShutdownDate()

  return (
    <Alert variant="warning" className={className} data-testid="maintenance-notice">
      <FormattedMessage
        id="maintenance.notice"
        defaultMessage="WordCharts will soon be replaced by a new version. Until then, existing charts can only be viewed."
      />
      {shutdownDate !== undefined &&
        <>
          {' '}
          <span data-testid="maintenance-shutdown-date">
            <FormattedMessage
              id="maintenance.shutdown"
              defaultMessage="The current version of WordCharts will be shut down completely on {date}."
              values={{ date: <FormattedDate value={shutdownDate} year="numeric" month="long" day="numeric" /> }}
            />
          </span>
        </>}
    </Alert>
  )
}
