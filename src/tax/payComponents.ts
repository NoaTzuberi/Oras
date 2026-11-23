import type { Shift } from '../context/ShiftContext'
import type { Sourced } from './types'
// calc.ts imports this file too; the cycle is safe because each side only
// uses the other inside functions.
import { pensionableWage, type TaxPeriod } from './calc'

// Payslip components per job: additions and deductions that appear on a
// payslip next to the pay for hours. Stored in public.job_pay_components
// (migration 20261124120000). Applied live in calcTaxInfo, never written
// to shifts, so stored shift pay never changes.

// ── Types ─────────────────────────────────────────

export type PayComponentKind = 'addition' | 'deduction'

export const ADDITION_TYPES = ['travel', 'meals', 'recuperation', 'bonus', 'holiday_gift'] as const
export const DEDUCTION_TYPES = [
  'keren_hishtalmut', 'disability_insurance', 'health_insurance', 'life_insurance',
  'union_dues', 'loan_repayment', 'meals_deduction',
] as const
/** 'other' exists on both sides; its defaults depend on the kind. */
export const PAY_COMPONENT_TYPES = [...ADDITION_TYPES, ...DEDUCTION_TYPES, 'other'] as const
export type PayComponentType = (typeof PAY_COMPONENT_TYPES)[number]

export const AMOUNT_TYPES = ['per_workday', 'monthly', 'percent_of_base', 'per_hour', 'one_time'] as const
export type AmountType = (typeof AMOUNT_TYPES)[number]

/**
 * A month as stored in the database: the first day, 'YYYY-MM-01'. Compared
 * as strings (same order as dates).
 */
export type MonthKey = string

export type PayComponent = {
  id: string
  jobId: string
  kind: PayComponentKind
  /** Unknown values from the database are read as 'other'. */
  type: PayComponentType
  /** User text. NULL = show the type's name. */
  label: string | null
  amountType: AmountType
  /** ₪, or % for percent_of_base. */
  amount: number
  monthlyCap: number | null
  // NULL = the type's default (see PAY_COMPONENT_DEFAULTS)
  isCash: boolean | null
  taxableIncome: boolean | null
  countsForBituachLeumi: boolean | null
  taxDeductiblePct: number | null
  activeFrom: MonthKey
  /** Last month it applies. NULL = still active. */
  activeTo: MonthKey | null
  /** The version this row continues (edit / resume). NULL = the first. */
  previousId: string | null
}

export type PayComponentInput = Omit<PayComponent, 'id'>

// ── Months ────────────────────────────────────────

export const monthKey = ({ year, month }: TaxPeriod): MonthKey =>
  `${year}-${String(month + 1).padStart(2, '0')}-01`

export const addMonths = (key: MonthKey, delta: number): MonthKey => {
  const [y, m] = key.split('-').map(Number)
  const total = y * 12 + (m - 1) + delta
  return monthKey({ year: Math.floor(total / 12), month: total % 12 })
}

export const isActiveIn = (c: Pick<PayComponent, 'amountType' | 'activeFrom' | 'activeTo'>, month: TaxPeriod): boolean => {
  const key = monthKey(month)
  // A one-time payment belongs to its month only, whatever active_to says
  if (c.amountType === 'one_time') return key === c.activeFrom
  return c.activeFrom <= key && (c.activeTo === null || key <= c.activeTo)
}

// ── Default tax treatment per type ────────────────

// Kol Zchut: travel reimbursement is taxed and charged Bituach Leumi and
// health; maximum by the cheapest public fare, 22.60 ₪ per workday.
const SRC_TRAVEL =
  'https://www.kolzchut.org.il/he/%D7%94%D7%97%D7%96%D7%A8_%D7%94%D7%95%D7%A6%D7%90%D7%95%D7%AA_%D7%A0%D7%A1%D7%99%D7%A2%D7%94'
// Bituach Leumi: insured income = income taxed under section 2(2), pay and
// benefits "in money or in money's worth".
const SRC_BTL_INCOME = 'https://www.btl.gov.il/Insurance/Maasik/Pages/hacnasaHacayevet.aspx'
// Government catering FAQ: a legally subsidized meal is "זקיפת הטבה", the
// full benefit is taxed (value only, not paid as cash).
const SRC_MEALS =
  'https://www.gov.il/BlobFolder/reports/catering-payment-methods/he/files_Publishes_catering-payment-methods-faq.pdf'
// Kol Zchut: recuperation pay is taxed, charged BL and health, and not part
// of the wage for pension or severance.
const SRC_RECUPERATION =
  'https://www.kolzchut.org.il/he/%D7%93%D7%9E%D7%99_%D7%94%D7%91%D7%A8%D7%90%D7%94'
// Kol Zchut (Rosh Hashana): income tax is due on the full value of a
// holiday gift. Many employers pay that tax for the employee (gross-up),
// which this can't know: the UI says so.
const SRC_HOLIDAY_GIFT =
  'https://www.kolzchut.org.il/he/%D7%A8%D7%90%D7%A9_%D7%94%D7%A9%D7%A0%D7%94'
// Kol Zchut: the employee's 2.5% is not tax-exempt and comes out of net pay
// (the exemption is on the employer's part).
const SRC_KEREN =
  'https://www.kolzchut.org.il/he/%D7%A7%D7%A8%D7%9F_%D7%94%D7%A9%D7%AA%D7%9C%D7%9E%D7%95%D7%AA'
// Kol Zchut: employer contributions to pension + disability insurance are
// tax-free up to 7.5% of salary / 2,582 ₪ a month (2026). An amount the
// employee pays from salary is a deduction after tax.
const SRC_DISABILITY =
  'https://www.kolzchut.org.il/he/%D7%A4%D7%98%D7%95%D7%A8_%D7%9E%D7%9E%D7%A1_%D7%94%D7%9B%D7%A0%D7%A1%D7%94_%D7%A2%D7%9C_%D7%94%D7%A4%D7%A8%D7%A9%D7%95%D7%AA_%D7%94%D7%9E%D7%A2%D7%A1%D7%99%D7%A7_%D7%9C%D7%91%D7%99%D7%98%D7%95%D7%97_%D7%A4%D7%A0%D7%A1%D7%99%D7%95%D7%A0%D7%99_%D7%95%D7%9C%D7%91%D7%99%D7%98%D7%95%D7%97_%D7%90%D7%95%D7%91%D7%93%D7%9F_%D7%9B%D7%95%D7%A9%D7%A8_%D7%A2%D7%91%D7%95%D7%93%D7%94'
// Tax Authority circular 19/2004: the section 45a credit is for the risk
// (death) part of life insurance only. Not modeled (v1): the credit may come
// back in an annual tax refund.
const SRC_LIFE =
  'https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-19-2004/he/Policy_IncomeTaxInst_hoz19-2004.pdf'
// Joint Tax Authority / Bituach Leumi circular: 50% of the organizational
// fee is deductible from salary (section 17); the deduction does not reduce
// BL income. For a union member it's 50% of the fee they'd otherwise pay,
// so 50% of the dues is an approximation.
const SRC_UNION =
  'https://www.btl.gov.il/Insurance/HozrimBituah/Hozrim/%D7%A0%D7%99%D7%9B%D7%95%D7%99%20%D7%94%D7%95%D7%A6%D7%90%D7%95%D7%AA%20%D7%9E%D7%94%D7%9B%D7%A0%D7%A1%D7%AA%20%D7%A2%D7%91%D7%95%D7%93%D7%94%20%D7%A0%D7%99%D7%9B%D7%95%D7%99%20%D7%93%D7%9E%D7%99%20%D7%97%D7%91%D7%A8%20%D7%98%D7%99%D7%A4%D7%95%D7%9C.pdf'
// Kol Zchut: deductions allowed from wages (Wage Protection Law): union
// dues, and other deductions (loans) only with the employee's written consent.
const SRC_WAGE_DEDUCTIONS =
  'https://www.kolzchut.org.il/he/%D7%A0%D7%99%D7%9B%D7%95%D7%99%D7%99%D7%9D_%D7%9E%D7%A9%D7%9B%D7%A8_%D7%94%D7%A2%D7%95%D7%91%D7%93'

/** Travel reimbursement: legal maximum per workday (Kol Zchut, 2026). */
export const TRAVEL_DAILY_MAX: Sourced<number> = { value: 22.6, year: 2026, source: SRC_TRAVEL }
/** Keren hishtalmut: the usual employee share of the wage (Kol Zchut). */
export const KEREN_EMPLOYEE_PCT: Sourced<number> = { value: 2.5, year: 2026, source: SRC_KEREN }

export type PayComponentDefaults = {
  kind: PayComponentKind
  amountType: AmountType
  /** Pre-filled amount; NULL = the user enters it. */
  amount: number | null
  isCash: boolean
  taxableIncome: boolean
  countsForBituachLeumi: boolean
  taxDeductiblePct: number
  /** Official source for the treatment. NULL only for 'other'. */
  source: string | null
  /**
   * The default depends on the employer or the sources aren't definitive:
   * the UI shows a hint instead of presenting it as certain.
   */
  uncertain: boolean
}

// A deduction off net pay after tax, no effect on tax or BL
const afterTax = (source: string | null, uncertain = false): Omit<PayComponentDefaults, 'kind'> => ({
  amountType: 'monthly', amount: null, isCash: true,
  taxableIncome: false, countsForBituachLeumi: false, taxDeductiblePct: 0, source, uncertain,
})
// Wage paid as money: taxed, charged BL, added to net
const wage = (source: string | null, amountType: AmountType = 'monthly', uncertain = false): Omit<PayComponentDefaults, 'kind'> => ({
  amountType, amount: null, isCash: true,
  taxableIncome: true, countsForBituachLeumi: true, taxDeductiblePct: 0, source, uncertain,
})

const ADDITION_DEFAULTS: Record<(typeof ADDITION_TYPES)[number], PayComponentDefaults> = {
  travel: { kind: 'addition', ...wage(SRC_TRAVEL, 'per_workday'), amount: TRAVEL_DAILY_MAX.value },
  // Value only by default (card / app). Some employers pay meal money as
  // cash on the payslip: the user switches "paid as cash" on.
  meals: { kind: 'addition', ...wage(SRC_MEALS, 'monthly', true), isCash: false },
  recuperation: { kind: 'addition', ...wage(SRC_RECUPERATION, 'one_time') },
  bonus: { kind: 'addition', ...wage(SRC_BTL_INCOME, 'one_time') },
  holiday_gift: { kind: 'addition', ...wage(SRC_HOLIDAY_GIFT, 'one_time', true), isCash: false },
}

const DEDUCTION_DEFAULTS: Record<(typeof DEDUCTION_TYPES)[number], PayComponentDefaults> = {
  keren_hishtalmut: {
    kind: 'deduction', ...afterTax(SRC_KEREN), amountType: 'percent_of_base', amount: KEREN_EMPLOYEE_PCT.value,
  },
  // Often inside the pension fund already, or paid by the employer
  disability_insurance: { kind: 'deduction', ...afterTax(SRC_DISABILITY, true) },
  // No official source found for employer-paid group health insurance; an
  // amount the employee pays from salary comes off net.
  health_insurance: { kind: 'deduction', ...afterTax(SRC_BTL_INCOME, true) },
  life_insurance: { kind: 'deduction', ...afterTax(SRC_LIFE, true) },
  union_dues: { kind: 'deduction', ...afterTax(SRC_UNION, true), taxDeductiblePct: 50 },
  loan_repayment: { kind: 'deduction', ...afterTax(SRC_WAGE_DEDUCTIONS) },
  meals_deduction: { kind: 'deduction', ...afterTax(SRC_MEALS) },
}

const OTHER_DEFAULTS: Record<PayComponentKind, PayComponentDefaults> = {
  // Taxed wage: the safest guess for an unknown addition
  addition: { kind: 'addition', ...wage(null) },
  deduction: { kind: 'deduction', ...afterTax(null) },
}

export const PAY_COMPONENT_DEFAULTS = { ...ADDITION_DEFAULTS, ...DEDUCTION_DEFAULTS }

export const isPayComponentType = (v: unknown): v is PayComponentType =>
  typeof v === 'string' && (PAY_COMPONENT_TYPES as readonly string[]).includes(v)

export const defaultsFor = (kind: PayComponentKind, type: PayComponentType): PayComponentDefaults => {
  if (type === 'other') return OTHER_DEFAULTS[kind]
  const d = PAY_COMPONENT_DEFAULTS[type]
  // A known type stored with the other kind: treat as that kind's 'other'
  return d.kind === kind ? d : OTHER_DEFAULTS[kind]
}

/** The tax treatment in effect: the user's overrides, else the type's defaults. */
export const resolveTaxFlags = (c: Pick<PayComponent, 'kind' | 'type' | 'isCash' | 'taxableIncome' | 'countsForBituachLeumi' | 'taxDeductiblePct'>) => {
  const d = defaultsFor(c.kind, c.type)
  return {
    isCash: c.isCash ?? d.isCash,
    taxableIncome: c.taxableIncome ?? d.taxableIncome,
    countsForBituachLeumi: c.countsForBituachLeumi ?? d.countsForBituachLeumi,
    taxDeductiblePct: c.taxDeductiblePct ?? d.taxDeductiblePct,
  }
}

// ── Monthly amounts ───────────────────────────────

const round2 = (n: number) => Math.round(n * 100) / 100

/**
 * One component's amount for a month, from that job's shifts in the month.
 * A job with no shifts in the month gets nothing: no payslip for that job,
 * so no monthly or one-time amounts either.
 */
export const componentAmount = (c: PayComponent, jobMonthShifts: Shift[], month: TaxPeriod): number => {
  if (!isActiveIn(c, month) || jobMonthShifts.length === 0) return 0
  let amount: number
  switch (c.amountType) {
    case 'per_workday':
      amount = c.amount * new Set(jobMonthShifts.map(s => s.date)).size
      break
    case 'per_hour':
      amount = c.amount * jobMonthShifts.reduce((sum, s) => sum + s.hours, 0)
      break
    case 'percent_of_base':
      // Same base as pension: base rate × hours, no premiums, no tips
      amount = jobMonthShifts.reduce((sum, s) => sum + pensionableWage(s), 0) * c.amount / 100
      break
    case 'monthly':
    case 'one_time':
      amount = c.amount
      break
  }
  if (c.monthlyCap != null) amount = Math.min(amount, c.monthlyCap)
  return round2(Math.max(0, amount))
}

export type PayComponentLine = {
  componentId: string
  jobId: string
  kind: PayComponentKind
  type: PayComponentType
  label: string | null
  amount: number
} & ReturnType<typeof resolveTaxFlags>

/**
 * The month's components with their amounts, per job. `monthShifts` are the
 * month's shifts of all jobs. Components that come to 0 are left out.
 */
export const componentLinesForMonth = (components: PayComponent[], monthShifts: Shift[], month: TaxPeriod): PayComponentLine[] => {
  const lines: PayComponentLine[] = []
  for (const c of components) {
    const amount = componentAmount(c, monthShifts.filter(s => s.jobId === c.jobId), month)
    if (amount <= 0) continue
    lines.push({
      componentId: c.id, jobId: c.jobId, kind: c.kind, type: c.type, label: c.label, amount,
      ...resolveTaxFlags(c),
    })
  }
  return lines
}

export type PayComponentTotals = {
  /** Additions that go into the income-tax base. */
  taxableAdditions: number
  /** Additions that go into the Bituach Leumi + health base. */
  insuredAdditions: number
  /** Additions paid as money (added to net). */
  cashAdditions: number
  /** Value-only benefits: may be taxed, never added to net. */
  valueBenefits: number
  /** All deductions, taken off net after tax. */
  deductions: number
  /** The part of deductions that reduces the income-tax base. */
  taxDeductible: number
}

export const sumComponentLines = (lines: PayComponentLine[]): PayComponentTotals => {
  const t: PayComponentTotals = {
    taxableAdditions: 0, insuredAdditions: 0, cashAdditions: 0, valueBenefits: 0, deductions: 0, taxDeductible: 0,
  }
  for (const l of lines) {
    if (l.kind === 'addition') {
      if (l.taxableIncome) t.taxableAdditions += l.amount
      if (l.countsForBituachLeumi) t.insuredAdditions += l.amount
      if (l.isCash) t.cashAdditions += l.amount
      else t.valueBenefits += l.amount
    } else {
      t.deductions += l.amount
      t.taxDeductible += l.amount * l.taxDeductiblePct / 100
    }
  }
  for (const k of Object.keys(t) as (keyof PayComponentTotals)[]) t[k] = round2(t[k])
  return t
}

// ── Editing without changing past months ──────────

export type PayComponentOp =
  | { op: 'insert'; component: PayComponentInput }
  | { op: 'update'; id: string; changes: Partial<PayComponentInput> }
  | { op: 'delete'; id: string }

const withoutId = (c: PayComponent): PayComponentInput => {
  const copy: Partial<PayComponent> = { ...c }
  delete copy.id
  return copy as PayComponentInput
}

/** It hasn't applied to any month before `current`. */
const onlyFromCurrent = (c: PayComponent, current: MonthKey) => c.activeFrom >= current

/**
 * Edit. A component that already applied to past months is closed at last
 * month and continued by a new row from this month, so past months keep
 * their net. One that starts this month (or later) is updated in place, and
 * so is a one-time payment (editing it is correcting that one month).
 */
export const planEdit = (c: PayComponent, changes: Partial<PayComponentInput>, current: MonthKey): PayComponentOp[] => {
  if (onlyFromCurrent(c, current) || c.amountType === 'one_time') {
    return [{ op: 'update', id: c.id, changes }]
  }
  return [
    { op: 'update', id: c.id, changes: { activeTo: addMonths(current, -1) } },
    { op: 'insert', component: { ...withoutId(c), ...changes, activeFrom: current, activeTo: null, previousId: c.id } },
  ]
}

/**
 * "Stop from this month" (also the active toggle off): applies until last
 * month. One that never applied to a past month has nothing to keep, so
 * it's deleted.
 */
export const planStop = (c: PayComponent, current: MonthKey): PayComponentOp[] => {
  if (onlyFromCurrent(c, current)) return [{ op: 'delete', id: c.id }]
  if (c.amountType === 'one_time') return [] // already in the past: nothing to stop
  return [{ op: 'update', id: c.id, changes: { activeTo: addMonths(current, -1) } }]
}

/** Active toggle back on: a new row from this month, same settings. */
export const planResume = (c: PayComponent, current: MonthKey): PayComponentOp[] => {
  return [{ op: 'insert', component: { ...withoutId(c), activeFrom: current, activeTo: null, previousId: c.id } }]
}

/** The row and every earlier version of it, latest first. */
export const versionChain = (c: PayComponent, all: PayComponent[]): PayComponent[] => {
  const byId = new Map(all.map(x => [x.id, x]))
  const chain: PayComponent[] = []
  const seen = new Set<string>()
  for (let cur: PayComponent | undefined = c; cur && !seen.has(cur.id); cur = cur.previousId ? byId.get(cur.previousId) : undefined) {
    seen.add(cur.id)
    chain.push(cur)
  }
  return chain
}

/** "Delete, added by mistake": the component and its earlier versions, gone from every month. */
export const planDelete = (c: PayComponent, all: PayComponent[]): PayComponentOp[] =>
  versionChain(c, all).map(v => ({ op: 'delete' as const, id: v.id }))

/** What Settings lists: the latest version of each component (no row continues it). */
export const latestVersions = (all: PayComponent[]): PayComponent[] => {
  const continued = new Set(all.map(c => c.previousId).filter((id): id is string => id !== null))
  return all.filter(c => !continued.has(c.id))
}

/** Still applies this month or later (shown as active in Settings). */
export const isCurrentlyActive = (c: PayComponent, current: MonthKey): boolean =>
  c.amountType === 'one_time' ? c.activeFrom >= current : c.activeTo === null || c.activeTo >= current
