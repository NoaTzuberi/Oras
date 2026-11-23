import { describe, it, expect } from 'vitest'
import type { Job, Shift, UserProfile } from '../context/ShiftContext'
import { calcTaxInfo } from './calc'
import {
  PAY_COMPONENT_DEFAULTS,
  PAY_COMPONENT_TYPES,
  addMonths,
  componentAmount,
  defaultsFor,
  isActiveIn,
  isCurrentlyActive,
  monthKey,
  latestVersions,
  planDelete,
  planEdit,
  planResume,
  planStop,
  resolveTaxFlags,
  type PayComponent,
} from './payComponents'

const female: UserProfile = {
  gender: 'female', children: [], parentColumn: null, serviceType: 'none', dischargeDate: null,
  isMoshavMember: false, isNewImmigrant: false, immigrationYear: null, hasAcademicDegree: false,
  isPriorityArea: false, defaultHourlyRate: null,
}

const job = (id: string, over: Partial<Job> = {}): Job => ({
  id, name: id, hourlyRate: 50, geonameid: 293397, paysShabbatPremium: true,
  color: null, archived: false, pensionActive: true, pensionEmployeePct: 6, tipsInPayslip: true,
  weekPattern: null, customDailyThresholdHours: null, overtimeEnabled: null, shortDayWeekday: null,
  ...over,
})

/** An hourly shift at ₪50/h (base rate stored), no premiums. */
const shift = (date: string, hours = 8, jobId = 'A', rate = 50): Shift => ({
  id: `${jobId}-${date}-${hours}`, date, startTime: '09:00', endTime: '17:00', hours,
  salaryType: 'hourly', baseSalary: rate * hours, tips: 0, totalEarnings: rate * hours,
  isShabbatOrHoliday: false, used150: false,
  jobId, hourlyRate: rate, regularHours: hours, shabbatHours: 0,
  shabbatPremiumApplied: null, shabbatVerified: null,
  overtimeCalculated: null, dailyThresholdMinutes: null, isNightShift: null,
  overtimeMinutes125: null, overtimeMinutes150: null, shabbatOtMinutes175: null, shabbatOtMinutes200: null,
})

/** n shifts on n different dates in December 2026. */
const decShifts = (n: number, hours = 8, jobId = 'A') =>
  Array.from({ length: n }, (_, i) => shift(`2026-12-${String(i + 1).padStart(2, '0')}`, hours, jobId))

const DEC_2026 = { year: 2026, month: 11 }
const NOV_2026 = { year: 2026, month: 10 }

const component = (over: Partial<PayComponent>): PayComponent => ({
  id: 'c1', jobId: 'A', kind: 'addition', type: 'other', label: null,
  amountType: 'monthly', amount: 0, monthlyCap: null,
  isCash: null, taxableIncome: null, countsForBituachLeumi: null, taxDeductiblePct: null,
  activeFrom: '2026-12-01', activeTo: null, previousId: null,
  ...over,
})
const travel = (over: Partial<PayComponent> = {}) =>
  component({ id: 'travel', type: 'travel', amountType: 'per_workday', amount: 22.6, ...over })
const keren = (over: Partial<PayComponent> = {}) =>
  component({ id: 'keren', kind: 'deduction', type: 'keren_hishtalmut', amountType: 'percent_of_base', amount: 2.5, ...over })
const disability = (over: Partial<PayComponent> = {}) =>
  component({ id: 'disability', kind: 'deduction', type: 'disability_insurance', amount: 60, ...over })

describe('componentAmount', () => {
  it('travel ₪22.60 per workday × 15 work dates = ₪339', () => {
    expect(componentAmount(travel(), decShifts(15), DEC_2026)).toBe(339)
  })

  it('per workday counts distinct dates: two shifts on one date are one workday', () => {
    const shifts = [shift('2026-12-01', 4), shift('2026-12-01', 4), shift('2026-12-02')]
    expect(componentAmount(travel(), shifts, DEC_2026)).toBe(45.2)
  })

  it('keren hishtalmut 2.5% on a ₪8,000 base = ₪200', () => {
    // 20 shifts × 8h × ₪50 = ₪8,000
    expect(componentAmount(keren(), decShifts(20), DEC_2026)).toBe(200)
  })

  it('percent of base uses the base rate: no Shabbat premium, no tips', () => {
    const sat = { ...shift('2026-12-05'), baseSalary: 600, totalEarnings: 700, tips: 100, shabbatHours: 8, regularHours: 0 }
    // 8h × ₪50 = ₪400 base, 2.5% = ₪10 (not 2.5% of 600 or 700)
    expect(componentAmount(keren(), [sat], DEC_2026)).toBe(10)
  })

  it('per hour × the month\'s hours', () => {
    expect(componentAmount(component({ amountType: 'per_hour', amount: 3 }), decShifts(10, 7.5), DEC_2026)).toBe(225)
  })

  it('monthly cap is applied', () => {
    // 22 × 22.60 = 497.20, capped at 400
    expect(componentAmount(travel({ monthlyCap: 400 }), decShifts(22), DEC_2026)).toBe(400)
    // Below the cap: unchanged
    expect(componentAmount(travel({ monthlyCap: 400 }), decShifts(10), DEC_2026)).toBe(226)
  })

  it('nothing in a month with no shifts for that job (no payslip)', () => {
    expect(componentAmount(disability(), [], DEC_2026)).toBe(0)
  })

  it('a one-time payment applies in its month only, whatever active_to says', () => {
    const bonus = component({ type: 'bonus', amountType: 'one_time', amount: 1000, activeFrom: '2026-11-01', activeTo: null })
    expect(componentAmount(bonus, [shift('2026-11-10')], NOV_2026)).toBe(1000)
    expect(componentAmount(bonus, decShifts(5), DEC_2026)).toBe(0)
  })
})

describe('active months', () => {
  it('from active_from to active_to, both included', () => {
    const c = component({ activeFrom: '2026-10-01', activeTo: '2026-11-01' })
    expect(isActiveIn(c, { year: 2026, month: 8 })).toBe(false)
    expect(isActiveIn(c, { year: 2026, month: 9 })).toBe(true)
    expect(isActiveIn(c, NOV_2026)).toBe(true)
    expect(isActiveIn(c, DEC_2026)).toBe(false)
  })

  it('month keys across a year boundary', () => {
    expect(monthKey(DEC_2026)).toBe('2026-12-01')
    expect(addMonths('2026-12-01', 1)).toBe('2027-01-01')
    expect(addMonths('2027-01-01', -1)).toBe('2026-12-01')
  })
})

describe('calcTaxInfo with payslip components', () => {
  const jobs = [job('A')]

  it('no components: identical to before (regression guard)', () => {
    const shifts = decShifts(20)
    const before = calcTaxInfo(female, shifts, jobs, DEC_2026)
    const after = calcTaxInfo(female, shifts, jobs, DEC_2026, [])
    expect(after).toEqual(before)
    expect(after.incomeTaxBase).toBe(after.taxableGross)
    expect(after.insuredIncome).toBe(after.taxableGross)
    expect(after.payComponentLines).toEqual([])
  })

  it('worked example: ₪8,000 + travel + keren hishtalmut + disability insurance', () => {
    const shifts = decShifts(20) // 160h × ₪50
    const without = calcTaxInfo(female, shifts, jobs, DEC_2026)
    expect(without.netSalary).toBe(7148.84)

    const r = calcTaxInfo(female, shifts, jobs, DEC_2026, [travel(), keren(), disability()])
    expect(r.grossSalary).toBe(8000) // shift gross unchanged
    expect(r.incomeTaxBase).toBe(8452)
    expect(r.insuredIncome).toBe(8452)
    expect(r.incomeTax).toBe(69.38)
    expect(r.nationalInsurance).toBe(132.54)
    expect(r.healthInsurance).toBe(287.53)
    expect(r.pensionContribution).toBe(480)
    expect(r.componentCashAdditions).toBe(452)
    expect(r.componentDeductions).toBe(260)
    expect(r.netSalary).toBe(7222.55)
  })

  it('a component starting this month doesn\'t change last month\'s net', () => {
    const nov = [shift('2026-11-10'), shift('2026-11-11')]
    const before = calcTaxInfo(female, nov, jobs, NOV_2026)
    const after = calcTaxInfo(female, nov, jobs, NOV_2026, [travel({ activeFrom: '2026-12-01' }), keren({ activeFrom: '2026-12-01' })])
    expect(after).toEqual(before)
  })

  it('two jobs, components only on one: the other job gets no lines and its own month is unchanged', () => {
    const twoJobs = [job('A'), job('B')]
    const a = decShifts(10, 8, 'A')
    const b = decShifts(10, 8, 'B').map(s => ({ ...s, id: `B-${s.id}` }))
    const components = [travel(), keren()]

    const lines = calcTaxInfo(female, [...a, ...b], twoJobs, DEC_2026, components).payComponentLines
    expect(lines.length).toBe(2)
    expect(lines.every(l => l.jobId === 'A')).toBe(true)
    expect(lines.filter(l => l.jobId === 'B')).toEqual([])

    // B alone: A's components don't touch it
    expect(calcTaxInfo(female, b, twoJobs, DEC_2026, components)).toEqual(calcTaxInfo(female, b, twoJobs, DEC_2026))
  })

  it('a value benefit is taxed but not added to net', () => {
    const shifts = decShifts(20)
    const meals = component({ type: 'meals', amount: 500 })
    const r = calcTaxInfo(female, shifts, jobs, DEC_2026, [meals])
    expect(r.incomeTaxBase).toBe(8500)
    expect(r.insuredIncome).toBe(8500)
    expect(r.componentValueBenefits).toBe(500)
    expect(r.componentCashAdditions).toBe(0)
    // Net goes down by the extra tax and BL only
    const without = calcTaxInfo(female, shifts, jobs, DEC_2026)
    const extraTax = (r.incomeTax - without.incomeTax) + (r.nationalInsurance - without.nationalInsurance)
      + (r.healthInsurance - without.healthInsurance)
    expect(r.netSalary).toBeCloseTo(without.netSalary - extraTax, 2)
  })

  it('a non-taxable cash addition (user override) goes to net untouched', () => {
    const shifts = decShifts(20)
    const c = component({ amount: 300, taxableIncome: false, countsForBituachLeumi: false })
    const r = calcTaxInfo(female, shifts, jobs, DEC_2026, [c])
    const without = calcTaxInfo(female, shifts, jobs, DEC_2026)
    expect(r.incomeTax).toBe(without.incomeTax)
    expect(r.netSalary).toBe(round2(without.netSalary + 300))
  })

  it('union dues: 50% lowers the income-tax base, not the BL base; all of it comes off net', () => {
    const shifts = decShifts(25) // ₪10,000
    const dues = component({ kind: 'deduction', type: 'union_dues', amount: 100 })
    const r = calcTaxInfo(female, shifts, jobs, DEC_2026, [dues])
    const without = calcTaxInfo(female, shifts, jobs, DEC_2026)
    expect(r.incomeTaxBase).toBe(9950)
    expect(r.insuredIncome).toBe(10000)
    expect(r.nationalInsurance).toBe(without.nationalInsurance)
    // ₪50 less taxed at 14%: ₪7 less tax
    expect(r.incomeTax).toBe(round2(without.incomeTax - 7))
    expect(r.netSalary).toBe(round2(without.netSalary - 100 + 7))
  })
})

const round2 = (n: number) => Math.round(n * 100) / 100

describe('default tax treatment', () => {
  it('every type except "other" has an official source', () => {
    for (const d of Object.values(PAY_COMPONENT_DEFAULTS)) {
      expect(d.source).toMatch(/^https:\/\/(www\.)?(kolzchut\.org\.il|gov\.il|btl\.gov\.il)\//)
    }
  })

  it('every type resolves to defaults for its kind', () => {
    for (const type of PAY_COMPONENT_TYPES) {
      const kind = type === 'other' ? 'addition' : PAY_COMPONENT_DEFAULTS[type].kind
      expect(defaultsFor(kind, type).kind).toBe(kind)
    }
  })

  it('travel: cash, taxed, BL; keren and insurances: after tax only', () => {
    expect(resolveTaxFlags(travel())).toEqual({ isCash: true, taxableIncome: true, countsForBituachLeumi: true, taxDeductiblePct: 0 })
    for (const c of [keren(), disability()]) {
      expect(resolveTaxFlags(c)).toEqual({ isCash: true, taxableIncome: false, countsForBituachLeumi: false, taxDeductiblePct: 0 })
    }
  })

  it('user overrides win over the defaults', () => {
    expect(resolveTaxFlags(component({ type: 'meals', isCash: true })).isCash).toBe(true)
  })

  it('pre-fills: travel ₪22.60 per workday, keren 2.5% of base', () => {
    expect(PAY_COMPONENT_DEFAULTS.travel).toMatchObject({ amountType: 'per_workday', amount: 22.6 })
    expect(PAY_COMPONENT_DEFAULTS.keren_hishtalmut).toMatchObject({ amountType: 'percent_of_base', amount: 2.5 })
  })
})

describe('editing without changing past months', () => {
  const current = '2026-12-01'

  it('edit of a component that applied before: close at last month, new row from this month', () => {
    const c = travel({ activeFrom: '2026-09-01' })
    const ops = planEdit(c, { amount: 25 }, current)
    expect(ops).toEqual([
      { op: 'update', id: 'travel', changes: { activeTo: '2026-11-01' } },
      { op: 'insert', component: expect.objectContaining({ amount: 25, activeFrom: current, activeTo: null, type: 'travel', previousId: 'travel' }) },
    ])
    expect((ops[1] as { component: object }).component).not.toHaveProperty('id')
  })

  it('edit of a component that starts this month: in place', () => {
    expect(planEdit(travel(), { amount: 25 }, current)).toEqual([{ op: 'update', id: 'travel', changes: { amount: 25 } }])
  })

  it('stop from this month: applies until last month', () => {
    expect(planStop(travel({ activeFrom: '2026-09-01' }), current))
      .toEqual([{ op: 'update', id: 'travel', changes: { activeTo: '2026-11-01' } }])
  })

  it('stop of a component that never applied to a past month: deleted', () => {
    expect(planStop(travel(), current)).toEqual([{ op: 'delete', id: 'travel' }])
  })

  it('resume: a new row from this month', () => {
    const stopped = travel({ activeFrom: '2026-09-01', activeTo: '2026-10-01' })
    expect(planResume(stopped, current)).toEqual([
      { op: 'insert', component: expect.objectContaining({ activeFrom: current, activeTo: null, amount: 22.6, previousId: 'travel' }) },
    ])
    expect(isCurrentlyActive(stopped, current)).toBe(false)
  })

  it('delete (added by mistake): the component and all its earlier versions', () => {
    const v1 = travel({ id: 'v1', activeFrom: '2026-01-01', activeTo: '2026-05-01' })
    const v2 = travel({ id: 'v2', activeFrom: '2026-06-01', activeTo: '2026-11-01', amount: 20, previousId: 'v1' })
    const v3 = travel({ id: 'v3', activeFrom: '2026-12-01', amount: 25, previousId: 'v2' })
    const other = keren({ id: 'k' })
    expect(planDelete(v3, [v1, v2, v3, other])).toEqual([
      { op: 'delete', id: 'v3' }, { op: 'delete', id: 'v2' }, { op: 'delete', id: 'v1' },
    ])
  })

  it('Settings lists only the latest version of each component', () => {
    const v1 = travel({ id: 'v1', activeFrom: '2026-01-01', activeTo: '2026-11-01' })
    const v2 = travel({ id: 'v2', amount: 25, previousId: 'v1' })
    const stopped = keren({ id: 'k', activeFrom: '2026-03-01', activeTo: '2026-10-01' })
    expect(latestVersions([v1, v2, stopped]).map(c => c.id)).toEqual(['v2', 'k'])
  })

  it('stopping an edit made this month leaves the earlier version (stopped at last month) as the latest', () => {
    const v1 = travel({ id: 'v1', activeFrom: '2026-09-01', activeTo: '2026-11-01' })
    const v2 = travel({ id: 'v2', amount: 25, previousId: 'v1' })
    expect(planStop(v2, current)).toEqual([{ op: 'delete', id: 'v2' }])
    const remaining = [v1]
    expect(latestVersions(remaining)).toEqual([v1])
    expect(isCurrentlyActive(v1, current)).toBe(false)
  })

  it('stopping keeps last month\'s net and drops this month\'s', () => {
    const c = travel({ activeFrom: '2026-11-01' })
    const [op] = planStop(c, current)
    if (op?.op !== 'update') throw new Error('expected an update')
    const stopped = { ...c, ...op.changes }
    expect(componentAmount(stopped, [shift('2026-11-10')], NOV_2026)).toBe(22.6)
    expect(componentAmount(stopped, decShifts(3), DEC_2026)).toBe(0)
  })
})
