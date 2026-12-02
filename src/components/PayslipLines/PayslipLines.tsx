import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import type { IconType } from 'react-icons'
import {
  LuBus, LuUtensils, LuTreePalm, LuStar, LuGift, LuCirclePlus, LuPiggyBank, LuShieldCheck,
  LuHeartPulse, LuUmbrella, LuUsers, LuHandCoins, LuSandwich, LuCircleMinus, LuInfo, LuChevronDown,
  LuExternalLink,
} from 'react-icons/lu'
import { useShifts, type Job } from '../../context/ShiftContext'
import { Switch } from '../Switch/Switch'
import { InlineError } from '../InlineError/InlineError'
import { periodOf } from '../../tax/calc'
import { parseLocalISODate } from '../../utils/localDate'
import { formatMoney } from '../../utils/format'
import {
  ADDITION_TYPES, DEDUCTION_TYPES, componentAmount, defaultsFor, isCurrentlyActive, latestVersions,
  monthKey, resolveTaxFlags, versionChain,
  type AmountType, type MonthKey, type PayComponent, type PayComponentInput, type PayComponentKind,
  type PayComponentType,
} from '../../tax/payComponents'
import { componentLiveEffect } from '../../tax/payComponentEffect'
import { lineName, typeKey } from './payslipText'
import './PayslipLines.css'

// ── Helpers ───────────────────────────────────────


const ICONS: Record<string, IconType> = {
  travel: LuBus, meals: LuUtensils, recuperation: LuTreePalm, bonus: LuStar, holiday_gift: LuGift,
  other_addition: LuCirclePlus, keren_hishtalmut: LuPiggyBank, disability_insurance: LuShieldCheck,
  health_insurance: LuHeartPulse, life_insurance: LuUmbrella, union_dues: LuUsers,
  loan_repayment: LuHandCoins, meals_deduction: LuSandwich, other_deduction: LuCircleMinus,
}

/** Savings go in their own group (and are worded as savings, not as a loss). */
const isSavings = (c: Pick<PayComponent, 'kind' | 'type'>) => c.kind === 'deduction' && c.type === 'keren_hishtalmut'


/** "₪22.60" without the sign, for "₪{{amount}}" texts. */
const money = (n: number) => formatMoney(n).slice(1)

/** '2026-11-01' -> "11/2026" */
const monthLabel = (key: MonthKey) => {
  const [y, m] = key.split('-')
  return `${m}/${y}`
}

const currentMonthKey = () => monthKey(periodOf(new Date()))

/** The row's money line: "₪22.60 · For each day worked". */
const amountLine = (c: PayComponent, t: TFunction) => {
  const parts = c.amountType === 'percent_of_base'
    ? [t('payslip.form.percentLine', { pct: c.amount })]
    : [formatMoney(c.amount), t(`payslip.form.amountTypes.${c.amountType}`)]
  if (c.amountType === 'one_time') parts.push(monthLabel(c.activeFrom))
  if (c.monthlyCap != null) parts.push(t('payslip.form.capLine', { amount: money(c.monthlyCap) }))
  return parts.join(' · ')
}

/** The plain-words line: what this does to the user's money. */
const treatmentLine = (c: PayComponent, t: TFunction) => {
  const f = resolveTaxFlags(c)
  if (c.kind === 'deduction') {
    if (isSavings(c)) return t('payslip.treatment.savings')
    if (f.taxDeductiblePct > 0) return t('payslip.treatment.union', { pct: f.taxDeductiblePct })
    return t('payslip.treatment.deduction')
  }
  const taxed = f.taxableIncome || f.countsForBituachLeumi
  if (f.isCash) return taxed ? t('payslip.treatment.cash') : t('payslip.treatment.noTax')
  if (c.type === 'meals') return t('payslip.treatment.card')
  if (c.type === 'holiday_gift') return t('payslip.treatment.gift')
  return t('payslip.treatment.nonCash')
}

const siteName = (url: string, t: TFunction) => {
  if (url.includes('kolzchut.org.il')) return t('payslip.sites.kolzchut')
  if (url.includes('btl.gov.il')) return t('payslip.sites.btl')
  return t('payslip.sites.gov')
}

// ── Section ───────────────────────────────────────

type PensionProps = {
  active: boolean
  onActiveChange: (v: boolean) => void
  pct: string
  onPctChange: (v: string) => void
}

type SectionProps = {
  /** NULL while adding a new job: lines can be added once it's saved. */
  job: Job | null
  pension: PensionProps
  /** Just created: scroll here and say the job was saved. */
  justCreated?: boolean
}

/**
 * Settings → job: "What else is on your payslip?". Pension is edited here
 * but still saved with the job's Save button; payslip lines save right away.
 */
export const PayslipLinesSection = ({ job, pension, justCreated = false }: SectionProps) => {
  const { t } = useTranslation()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (justCreated) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [justCreated])
  const { payComponents } = useShifts()
  const [mode, setMode] = useState<{ kind: 'list' } | { kind: 'add' } | { kind: 'edit'; component: PayComponent }>({ kind: 'list' })
  const [showStopped, setShowStopped] = useState(false)
  const current = currentMonthKey()

  const latest = job ? latestVersions(payComponents.filter(c => c.jobId === job.id)) : []
  const active = latest.filter(c => isCurrentlyActive(c, current))
  const stopped = latest.filter(c => !isCurrentlyActive(c, current))
  const added = active.filter(c => c.kind === 'addition')
  const savings = active.filter(isSavings)
  const taken = active.filter(c => c.kind === 'deduction' && !isSavings(c))

  const pensionPctNumber = parseFloat(pension.pct)

  return (
    <div className="payslip-section" ref={ref}>
      <span className="payslip-section__title">{t('payslip.title')}</span>
      {justCreated && <p className="payslip-saved-note" role="status">{t('payslip.jobSaved')}</p>}
      {/* New job: no add button yet, so say the step is coming instead of "add them here" */}
      <span className="switch-hint">{job ? t('payslip.intro') : t('payslip.afterSaveHint')}</span>

      {added.length > 0 && <Group title={t('payslip.groupAdded')}>{added.map(c => <LineRow key={c.id} component={c} onEdit={() => setMode({ kind: 'edit', component: c })} />)}</Group>}

      <Group title={t('payslip.groupSavings')}>
        <Switch
          className="ui-switch-row--list"
          checked={pension.active}
          onChange={pension.onActiveChange}
          label={t('jobs.pension')}
          hint={pension.active
            ? t('jobs.pensionHint', { pct: isNaN(pensionPctNumber) ? 6 : pensionPctNumber })
            : t('jobs.pensionOffHint')}
        />
        {pension.active && (
          <label className="job-editor__field">
            <span className="switch-hint">{t('jobs.pensionPct')}</span>
            <div className="input-with-symbol">
              <input
                type="number"
                inputMode="decimal"
                className="settings-input"
                value={pension.pct}
                min={0}
                max={20}
                step={0.5}
                onChange={e => pension.onPctChange(e.target.value)}
              />
              <span className="per-label">%</span>
            </div>
          </label>
        )}
        {savings.map(c => <LineRow key={c.id} component={c} onEdit={() => setMode({ kind: 'edit', component: c })} />)}
      </Group>

      {taken.length > 0 && <Group title={t('payslip.groupTaken')}>{taken.map(c => <LineRow key={c.id} component={c} onEdit={() => setMode({ kind: 'edit', component: c })} />)}</Group>}

      {!job ? null : mode.kind === 'list' ? (
        <>
          {active.length === 0 && <p className="settings-hint payslip-empty">{t('payslip.empty')}</p>}
          <span className="switch-hint">{t('payslip.savesNow')}</span>
          <button type="button" className="add-child-btn job-add-btn" onClick={() => setMode({ kind: 'add' })}>{t('payslip.add')}</button>
        </>
      ) : (
        <LineEditor
          job={job}
          editing={mode.kind === 'edit' ? mode.component : null}
          onDone={() => setMode({ kind: 'list' })}
        />
      )}

      {stopped.length > 0 && (
        <>
          <button type="button" className="job-btn job-btn--ghost job-archived-toggle" onClick={() => setShowStopped(v => !v)}>
            {showStopped ? t('payslip.hideStopped') : t('payslip.showStopped', { count: stopped.length })}
          </button>
          {showStopped && stopped.map(c => <LineRow key={c.id} component={c} onEdit={() => setMode({ kind: 'edit', component: c })} />)}
        </>
      )}
    </div>
  )
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="payslip-group">
    <span className="payslip-group__title">{title}</span>
    {children}
  </div>
)

// ── One line ──────────────────────────────────────

const LineRow = ({ component: c, onEdit }: { component: PayComponent; onEdit: () => void }) => {
  const { t } = useTranslation()
  const { payComponents, shifts, jobs, userProfile, stopPayComponent, resumePayComponent } = useShifts()
  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState('')
  const current = currentMonthKey()
  const isActive = isCurrentlyActive(c, current)
  const Icon = ICONS[typeKey(c.kind, c.type)]
  const name = lineName(c, t)

  // This calendar month, with every job's shifts (tax is on all jobs together)
  const month = periodOf(new Date())
  const monthShifts = shifts.filter(s => {
    const d = parseLocalISODate(s.date)
    return d.getFullYear() === month.year && d.getMonth() === month.month
  })
  const thisMonth = isActive ? componentAmount(c, monthShifts.filter(s => s.jobId === c.jobId), month) : 0
  const live = thisMonth > 0 ? componentLiveEffect(c, payComponents, userProfile, monthShifts, jobs, month) : null

  const toggle = async (on: boolean) => {
    setError('')
    // Added this month: "off" would delete it, so ask first (same as Remove)
    if (!on && c.activeFrom >= current) return setRemoving(true)
    try {
      await (on ? resumePayComponent(c) : stopPayComponent(c))
    } catch {
      setError(t('payslip.errorSave'))
    }
  }

  // A one-time payment in a past month has no on/off: it happened
  const pastOneTime = c.amountType === 'one_time' && !isActive

  return (
    <div className={`payslip-line ${isActive ? '' : 'payslip-line--stopped'}`}>
      <div className="payslip-line__head">
        <span className="payslip-line__icon" aria-hidden="true">{Icon && <Icon />}</span>
        <span className="switch-title payslip-line__name">{name}</span>
        {!pastOneTime && (
          <Switch className="payslip-line__switch" checked={isActive} onChange={toggle} label={t('payslip.active')} />
        )}
      </div>
      <span className="payslip-line__amount">{amountLine(c, t)}</span>
      <span className="switch-hint payslip-line__treatment">{treatmentLine(c, t)}</span>
      {!isActive && !pastOneTime && c.activeTo && (
        <span className="switch-hint">{t('payslip.stoppedAfter', { month: monthLabel(c.activeTo) })}</span>
      )}
      {thisMonth > 0 && <span className="payslip-line__month">{t('payslip.thisMonth', { amount: money(thisMonth) })}</span>}
      {live && live.amount > 0 && (
        <span className="payslip-line__live">
          {t(live.kind === 'added' ? 'payslip.live.added' : live.kind === 'valueTax' ? 'payslip.live.valueTax' : 'payslip.live.unionSaved', { amount: money(Math.round(live.amount)) })}
        </span>
      )}

      {removing ? (
        <RemovePanel component={c} onClose={() => setRemoving(false)} />
      ) : (
        <div className="payslip-line__actions">
          {isActive && <button type="button" className="job-btn" onClick={onEdit}>{t('payslip.edit')}</button>}
          <button type="button" className="job-btn job-btn--ghost" onClick={() => setRemoving(true)}>{t('payslip.remove.removeBtn')}</button>
        </div>
      )}
      {error && <InlineError>{error}</InlineError>}
    </div>
  )
}

// ── Remove ────────────────────────────────────────

const RemovePanel = ({ component: c, onClose }: { component: PayComponent; onClose: () => void }) => {
  const { t } = useTranslation()
  const { payComponents, stopPayComponent, deletePayComponent } = useShifts()
  const current = currentMonthKey()
  const name = lineName(c, t)
  const addedThisMonth = c.activeFrom >= current
  // A stopped line has nothing to stop: only "delete from every month"
  const onlyDelete = !isCurrentlyActive(c, current)
  const [choice, setChoice] = useState<'stop' | 'delete'>(onlyDelete ? 'delete' : 'stop')
  const [confirming, setConfirming] = useState(onlyDelete && !addedThisMonth)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const from = versionChain(c, payComponents).reduce((min, v) => (v.activeFrom < min ? v.activeFrom : min), c.activeFrom)

  const run = async (action: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await action()
      onClose()
    } catch {
      setError(t('payslip.errorSave'))
      setBusy(false)
    }
  }

  const buttons = (label: string, action: () => void, danger = false) => (
    <div className="job-editor__actions">
      <button type="button" className="job-btn job-btn--ghost" onClick={onClose} disabled={busy}>{t('payslip.remove.cancel')}</button>
      <button type="button" className={`add-child-btn ${danger ? 'payslip-danger-btn' : ''}`} onClick={action} disabled={busy}>{label}</button>
    </div>
  )

  return (
    <div className="payslip-remove" role="group" aria-label={t('payslip.remove.title', { name })}>
      {addedThisMonth ? (
        <>
          <p className="payslip-remove__text">{t('payslip.remove.addedThisMonth', { name })}</p>
          {buttons(t('payslip.remove.removeBtn'), () => run(() => deletePayComponent(c)))}
        </>
      ) : confirming ? (
        <>
          <p className="payslip-remove__text">{t('payslip.remove.confirmDelete', { name, from: monthLabel(from) })}</p>
          {buttons(t('payslip.remove.deleteBtn'), () => run(() => deletePayComponent(c)), true)}
        </>
      ) : (
        <>
          <p className="payslip-remove__title">{t('payslip.remove.title', { name })}</p>
          <div className="payslip-remove__options" role="radiogroup">
            {(['stop', 'delete'] as const).map(opt => (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={choice === opt}
                className={`payslip-option ${choice === opt ? 'payslip-option--active' : ''}`}
                onClick={() => setChoice(opt)}
              >
                <span className="payslip-option__dot" aria-hidden="true" />
                <span className="payslip-option__text">
                  <span className="switch-title">{t(opt === 'stop' ? 'payslip.remove.stop' : 'payslip.remove.delete')}</span>
                  <span className="switch-hint">{t(opt === 'stop' ? 'payslip.remove.stopSub' : 'payslip.remove.deleteSub')}</span>
                </span>
              </button>
            ))}
          </div>
          {buttons(t('payslip.remove.removeBtn'), () =>
            choice === 'stop' ? run(() => stopPayComponent(c)) : setConfirming(true))}
        </>
      )}
      {error && <InlineError>{error}</InlineError>}
    </div>
  )
}

// ── Add / edit ────────────────────────────────────

const AMOUNT_TYPE_ORDER: AmountType[] = ['per_workday', 'monthly', 'percent_of_base', 'per_hour', 'one_time']

type EditorProps = {
  job: Job
  /** NULL = adding: starts with the type picker. */
  editing: PayComponent | null
  onDone: () => void
}

const LineEditor = ({ job, editing, onDone }: EditorProps) => {
  const [picked, setPicked] = useState<{ kind: PayComponentKind; type: PayComponentType } | null>(
    editing ? { kind: editing.kind, type: editing.type } : null,
  )
  if (!picked) return <TypePicker onPick={(kind, type) => setPicked({ kind, type })} onCancel={onDone} />
  return <LineForm job={job} kind={picked.kind} type={picked.type} editing={editing} onDone={onDone} />
}

const TypePicker = ({ onPick, onCancel }: { onPick: (kind: PayComponentKind, type: PayComponentType) => void; onCancel: () => void }) => {
  const { t } = useTranslation()
  const chip = (kind: PayComponentKind, type: PayComponentType) => {
    const key = typeKey(kind, type)
    const Icon = ICONS[key]
    return (
      <button key={key} type="button" className="payslip-chip" onClick={() => onPick(kind, type)}>
        <Icon aria-hidden="true" />
        <span>{t(`payslip.types.${key}.name`)}</span>
      </button>
    )
  }
  const taken = DEDUCTION_TYPES.filter(type => type !== 'keren_hishtalmut')
  return (
    <div className="job-editor payslip-picker">
      <span className="switch-title">{t('payslip.picker.title')}</span>
      <span className="payslip-group__title">{t('payslip.picker.added')}</span>
      <div className="payslip-chips">{[...ADDITION_TYPES, 'other' as const].map(type => chip('addition', type))}</div>
      <span className="payslip-group__title">{t('payslip.picker.savings')}</span>
      <div className="payslip-chips">{chip('deduction', 'keren_hishtalmut')}</div>
      <span className="payslip-group__title">{t('payslip.picker.taken')}</span>
      <div className="payslip-chips">{[...taken, 'other' as const].map(type => chip('deduction', type))}</div>
      <div className="job-editor__actions">
        <button type="button" className="job-btn job-btn--ghost" onClick={onCancel}>{t('payslip.remove.cancel')}</button>
      </div>
    </div>
  )
}

type FormProps = { job: Job; kind: PayComponentKind; type: PayComponentType; editing: PayComponent | null; onDone: () => void }

const LineForm = ({ job, kind, type, editing, onDone }: FormProps) => {
  const { t } = useTranslation()
  const { addPayComponent, editPayComponent } = useShifts()
  const d = defaultsFor(kind, type)
  const key = typeKey(kind, type)
  const Icon = ICONS[key]
  const current = currentMonthKey()
  const start = editing ? resolveTaxFlags(editing) : d

  const [label, setLabel] = useState(editing?.label ?? '')
  const [amountType, setAmountType] = useState<AmountType>(editing?.amountType ?? d.amountType)
  // "22.60", not "22.6"
  const amountText = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2))
  const [amount, setAmount] = useState(editing ? amountText(editing.amount) : d.amount != null ? amountText(d.amount) : '')
  const [cap, setCap] = useState(editing?.monthlyCap != null ? String(editing.monthlyCap) : '')
  // <input type="month"> works with 'YYYY-MM'
  const [oneTimeMonth, setOneTimeMonth] = useState((editing?.amountType === 'one_time' ? editing.activeFrom : current).slice(0, 7))
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [isCash, setIsCash] = useState(start.isCash)
  const [taxable, setTaxable] = useState(start.taxableIncome)
  const [insured, setInsured] = useState(start.countsForBituachLeumi)
  const [deductiblePct, setDeductiblePct] = useState(String(start.taxDeductiblePct))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const note = t(`payslip.types.${key}.note`, { defaultValue: '' })
  const isPercent = amountType === 'percent_of_base'
  const showCap = amountType !== 'monthly' && amountType !== 'one_time'
  const pastEdit = editing !== null && editing.activeFrom < current && editing.amountType !== 'one_time'

  const resetFlags = () => {
    setIsCash(d.isCash)
    setTaxable(d.taxableIncome)
    setInsured(d.countsForBituachLeumi)
    setDeductiblePct(String(d.taxDeductiblePct))
  }

  const save = async () => {
    setError('')
    const parsedAmount = parseFloat(amount)
    if (isNaN(parsedAmount) || parsedAmount < 0) return setError(t('payslip.form.errorAmount'))
    if (isPercent && parsedAmount > 100) return setError(t('payslip.form.errorPct'))
    const parsedCap = showCap && cap.trim() !== '' ? parseFloat(cap) : null
    if (parsedCap !== null && (isNaN(parsedCap) || parsedCap < 0)) return setError(t('payslip.form.errorAmount'))
    const parsedPct = parseFloat(deductiblePct)
    if (kind === 'deduction' && (isNaN(parsedPct) || parsedPct < 0 || parsedPct > 100)) return setError(t('payslip.form.errorPct'))

    // Store only real overrides: NULL follows the type's default (and any fix to it)
    const override = <T,>(value: T, def: T): T | null => (value === def ? null : value)
    const fields: Omit<PayComponentInput, 'jobId' | 'kind' | 'type' | 'activeFrom' | 'activeTo' | 'previousId'> = {
      label: label.trim() || null,
      amountType,
      amount: parsedAmount,
      monthlyCap: parsedCap,
      isCash: kind === 'addition' ? override(isCash, d.isCash) : null,
      taxableIncome: kind === 'addition' ? override(taxable, d.taxableIncome) : null,
      countsForBituachLeumi: kind === 'addition' ? override(insured, d.countsForBituachLeumi) : null,
      taxDeductiblePct: kind === 'deduction' ? override(parsedPct, d.taxDeductiblePct) : null,
    }
    const oneTimeFrom = `${oneTimeMonth}-01`

    setSaving(true)
    try {
      if (editing) {
        await editPayComponent(editing, {
          ...fields,
          ...(amountType === 'one_time' ? { activeFrom: oneTimeFrom, activeTo: oneTimeFrom } : {}),
        })
      } else {
        const activeFrom = amountType === 'one_time' ? oneTimeFrom : current
        await addPayComponent({
          ...fields, jobId: job.id, kind, type, activeFrom,
          activeTo: amountType === 'one_time' ? activeFrom : null, previousId: null,
        })
      }
      onDone()
    } catch {
      setError(t('payslip.errorSave'))
      setSaving(false)
    }
  }

  return (
    <div className="job-editor payslip-form">
      <div className="payslip-line__head">
        <span className="payslip-line__icon" aria-hidden="true"><Icon /></span>
        <span className="switch-title payslip-line__name">{t(`payslip.types.${key}.name`)}</span>
      </div>
      <span className="payslip-form__desc">{t(`payslip.types.${key}.desc`)}</span>
      {note && <span className="payslip-form__note"><LuInfo aria-hidden="true" /> {note}</span>}

      <label className="job-editor__field">
        <span className="switch-hint">{t('payslip.form.name')}</span>
        <input className="settings-input" value={label} maxLength={80} placeholder={t(`payslip.types.${key}.name`)} onChange={e => setLabel(e.target.value)} />
      </label>

      <div className="job-editor__field">
        <span className="switch-hint">{t('payslip.form.how')}</span>
        <div className="payslip-amount-types" role="radiogroup" aria-label={t('payslip.form.how')}>
          {AMOUNT_TYPE_ORDER.map(at => (
            <button
              key={at}
              type="button"
              role="radio"
              aria-checked={amountType === at}
              className={`toggle-btn ${amountType === at ? 'toggle-btn--active' : ''}`}
              onClick={() => setAmountType(at)}
            >
              {t(`payslip.form.amountTypes.${at}`)}
            </button>
          ))}
        </div>
        {isPercent && <span className="switch-hint payslip-info"><LuInfo aria-hidden="true" /> {t('payslip.form.noExtrasInfo')}</span>}
      </div>

      {amountType === 'one_time' && (
        <label className="job-editor__field">
          <span className="switch-hint">{t('payslip.form.oneTimeMonth')}</span>
          <input type="month" className="settings-input" value={oneTimeMonth} max={current.slice(0, 7)} onChange={e => e.target.value && setOneTimeMonth(e.target.value)} />
        </label>
      )}

      <label className="job-editor__field">
        <span className="switch-hint">{t('payslip.form.amount')}</span>
        <div className="input-with-symbol">
          {!isPercent && <span className="symbol">₪</span>}
          <input type="number" inputMode="decimal" className="settings-input" value={amount} min={0} max={isPercent ? 100 : undefined} step="0.01" onChange={e => setAmount(e.target.value)} />
          {isPercent && <span className="per-label">%</span>}
        </div>
      </label>

      {showCap && (
        <label className="job-editor__field">
          <span className="switch-hint">{t('payslip.form.cap')}</span>
          <div className="input-with-symbol">
            <span className="symbol">₪</span>
            <input type="number" inputMode="decimal" className="settings-input" value={cap} min={0} step="0.01" onChange={e => setCap(e.target.value)} />
          </div>
          <span className="switch-hint">{t('payslip.form.capHint')}</span>
        </label>
      )}

      <button type="button" className="payslip-advanced-toggle" aria-expanded={advancedOpen} onClick={() => setAdvancedOpen(v => !v)}>
        <LuChevronDown className={advancedOpen ? 'is-open' : ''} aria-hidden="true" />
        {t('payslip.form.advanced')}
      </button>

      {advancedOpen && (
        <div className="payslip-advanced">
          {kind === 'addition' ? (
            <>
              <Switch className="ui-switch-row--list" checked={isCash} onChange={setIsCash} label={t('payslip.form.isCash')} hint={t('payslip.form.isCashHint')} />
              <Switch className="ui-switch-row--list" checked={taxable} onChange={setTaxable} label={t('payslip.form.taxable')} />
              <Switch className="ui-switch-row--list" checked={insured} onChange={setInsured} label={t('payslip.form.bl')} />
            </>
          ) : (
            <label className="job-editor__field">
              <span className="switch-hint">{t('payslip.form.deductiblePct')}</span>
              <div className="input-with-symbol">
                <input type="number" inputMode="decimal" className="settings-input" value={deductiblePct} min={0} max={100} onChange={e => setDeductiblePct(e.target.value)} />
                <span className="per-label">%</span>
              </div>
            </label>
          )}
          <div className="payslip-advanced__footer">
            {d.source && (
              <a className="payslip-source" href={d.source} target="_blank" rel="noreferrer">
                {t('payslip.form.source', { site: siteName(d.source, t) })} <LuExternalLink aria-hidden="true" />
              </a>
            )}
            <button type="button" className="job-btn job-btn--ghost" onClick={resetFlags}>{t('payslip.form.reset')}</button>
          </div>
        </div>
      )}

      {pastEdit && <span className="switch-hint">{t('payslip.form.editNote')}</span>}
      {error && <InlineError>{error}</InlineError>}

      <div className="job-editor__actions">
        <button type="button" className="job-btn job-btn--ghost" onClick={onDone} disabled={saving}>{t('payslip.remove.cancel')}</button>
        <button type="button" className="add-child-btn" onClick={save} disabled={saving}>
          {saving ? t('shiftForm.saving') : t('jobs.save')}
        </button>
      </div>
    </div>
  )
}
