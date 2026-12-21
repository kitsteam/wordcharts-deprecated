import Alert from 'react-bootstrap/Alert'
import { FormattedMessage } from 'react-intl'
import { READ_ONLY_MODE } from '../maintenance'

export function MaintenanceNotice({ className }: { className?: string }): React.ReactElement | null {
  if (!READ_ONLY_MODE) return null

  return (
    <Alert variant="warning" className={className} data-testid="maintenance-notice">
      <FormattedMessage
        id="maintenance.notice"
        defaultMessage="WordCharts will soon be replaced by a new version. Until then, existing charts can only be viewed."
      />
    </Alert>
  )
}
