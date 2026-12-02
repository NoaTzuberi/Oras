import { describe, it, expect } from 'vitest'
import type { Job, Shift, UserProfile } from '../context/ShiftContext'
import { componentLiveEffect } from './payComponentEffect'
import type { PayComponent } from './payComponents'

const female: UserProfile = {
  gender: 'female', children: [], parentColumn: null, serviceType: 'none', dischargeDate: null,
  isMoshavMember: false, isNewImmigrant: false, immigrationYear: null, hasAcademicDegree: false,
  isPriorityArea: false, defaultHourlyRate: null,
}
const job: Job = {
  id: 'A', name: 'A', hourlyRate: 50, geonameid: 293397, paysShabbatPremium: true,
  color: null, archived: false, pensionActive: true, pensionEmployeePct: 6, tipsInPayslip: true,
  weekPattern: null, customDailyThresholdHours: null, overtimeEnabled: null, shortDayWeekday: null,
}
// 20 days × 8h × ₪50 = ₪8,000 in December 2026
const shifts: Shift[] = Array.from({ length: 20 }, (_, i) => ({
  id: `s${i}`, date: `2026-12-${String(i + 1).padStart(2, '0')}`, startTime: '09:00', endTime: '17:00', hours: 8,
  salaryType: 'hourly', baseSalary: 400, tips: 0, totalEarnings: 400, isShabbatOrHoliday: false, used150: false,
  jobId: 'A', hourlyRate: 50, regularHours: 8, shabbatHours: 0, shabbatPremiumApplied: null, shabbatVerified: null,
  overtimeCalculated: null, dailyThresholdMinutes: null, isNightShift: null,
  overtimeMinutes125: null, overtimeMinutes150: null, shabbatOtMinutes175: null, shabbatOtMinutes200: null,
}))
const DEC = { year: 2026, month: 11 }
const c = (over: Partial<PayComponent>): PayComponent => ({
  id: 'x', jobId: 'A', kind: 'addition', type: 'other', label: null, amountType: 'monthly', amount: 0,
  monthlyCap: null, isCash: null, taxableIncome: null, countsForBituachLeumi: null, taxDeductiblePct: null,
  activeFrom: '2026-12-01', activeTo: null, previousId: null, ...over,
})
const effect = (comp: PayComponent, all: PayComponent[] = [comp]) => componentLiveEffect(comp, all, female, shifts, [job], DEC)

describe('componentLiveEffect (₪8,000 a month)', () => {
  it('travel ₪452: about ₪334 reaches the account', () => {
    expect(effect(c({ type: 'travel', amountType: 'per_workday', amount: 22.6 }))).toEqual({ kind: 'added', amount: 333.71 })
  })

  it('₪500 meal card: about ₪131 tax', () => {
    expect(effect(c({ type: 'meals', amount: 500 }))).toEqual({ kind: 'valueTax', amount: 130.85 })
  })

  it('union fees: the tax they save (here limited by the small tax left)', () => {
    expect(effect(c({ kind: 'deduction', type: 'union_dues', amount: 100 }))).toEqual({ kind: 'taxSaved', amount: 6.1 })
  })

  it('a plain deduction or a line with nothing this month: no live line', () => {
    expect(effect(c({ kind: 'deduction', type: 'loan_repayment', amount: 300 }))).toBeNull()
    expect(effect(c({ type: 'bonus', amountType: 'one_time', amount: 1000, activeFrom: '2026-11-01' }))).toBeNull()
  })

  it('counts the other lines too (tax is on everything together)', () => {
    const travel = c({ id: 't', type: 'travel', amountType: 'per_workday', amount: 22.6 })
    const bonus = c({ id: 'b', type: 'bonus', amountType: 'one_time', amount: 3000 })
    const alone = effect(travel)!
    const withBonus = effect(travel, [travel, bonus])!
    expect(withBonus.amount).toBeLessThan(alone.amount) // higher bracket with the bonus
  })
})
