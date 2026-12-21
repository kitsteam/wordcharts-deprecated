import { afterEach, describe, expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { IntlProvider } from 'react-intl'
import { MemoryRouter } from 'react-router-dom'
import RightColumn from '../start/RightColumn'
import { AdminOptionToolbar } from './components/AdminOptionToolbar'
import { FeedbackChartUserPage } from '../feedback-chart/FeedbackChartUserPage'
import { RestChartContext } from '../feedback-chart/RestChartProvider'
import { wordsAsTableRows } from './wordsMappingUtils'
import { MaintenanceNotice } from './components/MaintenanceNotice'
import { READ_ONLY_MODE, SHUTDOWN_DATE_META_NAME, getShutdownDate } from './maintenance'
import de from '../../compiled-lang/de.json'

// Wordcharts is in maintenance mode: everything is read only.
describe('read-only maintenance mode', () => {
  test('is active', () => {
    expect(READ_ONLY_MODE).toBe(true)
  })

  test('landing page shows the notice and disables the create buttons', () => {
    render(
      <IntlProvider locale="de" defaultLocale="en" messages={de}>
        <MemoryRouter>
          <RightColumn />
        </MemoryRouter>
      </IntlProvider>
    )

    expect(screen.getByText('Wordcharts wird zeitnahe durch eine neue Version abgelöst. Es kann bis dahin nur lesend auf alte Ressourcen zugegriffen werden.')).toBeDefined()
    expect((screen.getByText('Text').closest('button') as HTMLButtonElement).disabled).toBe(true)
    expect((screen.getByText('Feedback').closest('button') as HTMLButtonElement).disabled).toBe(true)
  })

  test('admin toolbar only offers sharing and download', () => {
    render(
      <IntlProvider locale="en" defaultLocale="en">
        <AdminOptionToolbar id="1" adminId="2" clearChart={vi.fn()} setRotationAngle={vi.fn()} setWordFilter={vi.fn()} filterFromServer={[]} showSharingOption={false} wordChartSettings={{}} />
      </IntlProvider>
    )

    expect(screen.queryByTestId('settings-button')).toBeNull()
    expect(screen.queryByText('Clear')).toBeNull()
    expect(screen.queryByTestId('feedback-chart-admin-settings')).toBeNull()
    expect(screen.getByTestId('share-feedback-button')).toBeDefined()
    expect(screen.getByText('Download')).toBeDefined()
  })

  test('word table has no delete button', () => {
    render(
      <IntlProvider locale="en" defaultLocale="en">
        {wordsAsTableRows([{ name: 'Test', value: 4, grammatical_categories: ['noun'] }], vi.fn())}
      </IntlProvider>
    )

    expect(screen.getByText(/^Test/)).toBeDefined()
    expect(screen.queryByTestId('delete-word')).toBeNull()
  })

  test('feedback page shows no input form', () => {
    const chart = { grammatical_search_filter: [], name: 'test', language: 'de', chart_type: 'feedback', id: '123', admin_url_id: '456', settings: {}, words: [], created_at: new Date(), updated_at: new Date() }
    render(
      <IntlProvider locale="en" defaultLocale="en">
        <RestChartContext.Provider value={{ adminId: undefined, id: '123', chart, chartLoaded: true }}>
          <FeedbackChartUserPage />
        </RestChartContext.Provider>
      </IntlProvider>
    )

    expect(screen.queryByText(/Submit Feedback/i)).toBeNull()
    expect(screen.getByTestId('maintenance-notice')).toBeDefined()
  })
})

describe('maintenance notice shutdown date', () => {
  const setShutdownDate = (content: string): void => {
    const meta = document.createElement('meta')
    meta.setAttribute('name', SHUTDOWN_DATE_META_NAME)
    meta.setAttribute('content', content)
    document.head.appendChild(meta)
  }

  const renderNotice = (): void => {
    render(
      <IntlProvider locale="de" defaultLocale="en" messages={de}>
        <MaintenanceNotice />
      </IntlProvider>
    )
  }

  afterEach(() => {
    document.head.querySelectorAll(`meta[name="${SHUTDOWN_DATE_META_NAME}"]`).forEach((meta) => { meta.remove() })
  })

  test('is not shown if no date is configured', () => {
    renderNotice()

    expect(getShutdownDate()).toBeUndefined()
    expect(screen.getByTestId('maintenance-notice')).toBeDefined()
    expect(screen.queryByTestId('maintenance-shutdown-date')).toBeNull()
  })

  test('is shown if a date is configured', () => {
    setShutdownDate('2027-03-31')
    renderNotice()

    expect(screen.getByTestId('maintenance-shutdown-date').textContent).toBe('Die aktuelle Version von WordCharts wird am 31. März 2027 vollständig abgeschalten.')
  })

  test.each(['', '31.03.2027', '2027-02-31', 'soon'])('is not shown for the invalid date "%s"', (content) => {
    setShutdownDate(content)
    renderNotice()

    expect(getShutdownDate()).toBeUndefined()
    expect(screen.queryByTestId('maintenance-shutdown-date')).toBeNull()
  })
})
