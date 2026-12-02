import type { Job, Shift, UserProfile } from '../context/ShiftContext'
import { calcTaxInfo, type TaxPeriod } from './calc'
import { componentAmount, resolveTaxFlags, type PayComponent } from './payComponents'

const round2 = (n: number) => Math.round(n * 100) / 100

export type ComponentLiveEffect =
  /** Cash addition: how much of it reaches the account after tax. */
  | { kind: 'added'; amount: number }
  /** Value-only addition (card, gift): the tax it causes. */
  | { kind: 'valueTax'; amount: number }
  /** Deduction with a tax-deductible share (union fees): the tax it saves. */
  | { kind: 'taxSaved'; amount: number }

/**
 * What one payslip line does to this month's money, with the user's real
 * numbers: the month's net with every component, minus the net without this
 * one. Tax is on all jobs together, so `monthShifts` are every job's shifts.
 * NULL when the line has nothing to show (0 this month, or a plain deduction
 * whose effect is just its amount).
 */
export const componentLiveEffect = (
  component: PayComponent,
  all: PayComponent[],
  profile: UserProfile,
  monthShifts: Shift[],
  jobs: Job[],
  month: TaxPeriod,
): ComponentLiveEffect | null => {
  const amount = componentAmount(component, monthShifts.filter(s => s.jobId === component.jobId), month)
  if (amount <= 0) return null
  const flags = resolveTaxFlags(component)
  const isAddition = component.kind === 'addition'
  if (!isAddition && flags.taxDeductiblePct <= 0) return null

  const withIt = calcTaxInfo(profile, monthShifts, jobs, month, all).netSalary
  const without = calcTaxInfo(profile, monthShifts, jobs, month, all.filter(c => c.id !== component.id)).netSalary
  const delta = round2(withIt - without)

  if (isAddition) {
    return flags.isCash ? { kind: 'added', amount: delta } : { kind: 'valueTax', amount: round2(-delta) }
  }
  // delta = -amount + tax saved
  return { kind: 'taxSaved', amount: round2(delta + amount) }
}
