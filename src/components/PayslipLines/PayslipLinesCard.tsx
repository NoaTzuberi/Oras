import { useTranslation } from 'react-i18next'
import type { Job } from '../../context/ShiftContext'
import type { PayComponentLine } from '../../tax/payComponents'
import { NO_JOB_COLOR, jobColor } from '../../utils/jobColors'
import { formatMoney } from '../../utils/format'
import { lineName } from './payslipText'
import './PayslipLines.css'

const round2 = (n: number) => Math.round(n * 100) / 100
const money = (n: number) => formatMoney(round2(n)).slice(1)

type Props = {
  lines: PayComponentLine[]
  jobs: Job[]
  /** On a job tab tax isn't split per job, so say where the total is. */
  onJobTab: boolean
}

/** Dashboard: "Also on your payslip this month". */
export const PayslipLinesCard = ({ lines, jobs, onJobTab }: Props) => {
  const { t } = useTranslation()
  const jobsById = new Map(jobs.map(j => [j.id, j]))

  const added = lines.filter(l => l.kind === 'addition' && l.isCash).reduce((s, l) => s + l.amount, 0)
  const taken = lines.filter(l => l.kind === 'deduction').reduce((s, l) => s + l.amount, 0)
  const savings = lines.filter(l => l.kind === 'deduction' && l.type === 'keren_hishtalmut').reduce((s, l) => s + l.amount, 0)

  const totals = [
    added > 0 ? t('payslip.dashboard.added', { amount: money(added) }) : null,
    taken > 0
      ? t('payslip.dashboard.taken', { amount: money(taken) }) + (savings > 0 ? t('payslip.dashboard.ofSavings', { amount: money(savings) }) : '')
      : null,
  ].filter(Boolean).join(' · ')

  return (
    <div className="card card--breakdown card--payslip">
      <h3>{t('payslip.dashboard.title')}</h3>
      <ul className="job-breakdown">
        {lines.map(l => {
          const job = jobsById.get(l.jobId)
          const sign = l.kind === 'deduction' ? '− ' : l.isCash ? '+ ' : ''
          return (
            <li
              key={l.componentId}
              className="job-breakdown__row"
              style={{ '--job-color': job ? jobColor(job) : NO_JOB_COLOR } as React.CSSProperties}
            >
              <span className="job-breakdown__name">
                <span className="job-breakdown__dot" aria-hidden="true" />
                <span className="job-breakdown__label">
                  {sign}{lineName(l, t)}{l.kind === 'addition' && !l.isCash ? ` ${t('payslip.dashboard.notCash')}` : ''}
                </span>
              </span>
              <span className="job-breakdown__value">{formatMoney(l.amount)}</span>
            </li>
          )
        })}
      </ul>
      {totals && <span className="card-payslip__totals">{totals}</span>}
      <span className="card-subtitle">{onJobTab ? t('payslip.dashboard.jobNote') : t('payslip.dashboard.subtitle')}</span>
    </div>
  )
}
