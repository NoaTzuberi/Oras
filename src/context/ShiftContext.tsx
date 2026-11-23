import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { reportError } from '../lib/sentry'
import { historyWindow } from '../utils/dates'
import { pickLastUsedJobId } from '../utils/jobs'
import { parseLocalISODate } from '../utils/localDate'
import { calcTaxInfo, periodOf, type TaxInfo } from '../tax/calc'
import { earlierUpdatesExpanded, shouldShowWhatsNew } from '../utils/whatsNew'
import { childrenToStored, parseStoredChildren, type Child, type ParentColumn } from '../tax/children'
import type { WeekPattern } from '../utils/overtime'
import {
  isPayComponentType, monthKey, planDelete, planEdit, planResume, planStop,
  type PayComponent, type PayComponentInput, type PayComponentOp,
} from '../tax/payComponents'

export type Shift = {
  id: string
  date: string
  startTime: string
  endTime: string
  hours: number
  salaryType: 'hourly' | 'total'
  baseSalary: number
  tips: number
  totalEarnings: number
  isShabbatOrHoliday: boolean
  used150: boolean
  // Added with jobs. NULL on shifts saved before that (and before backfill).
  jobId: string | null
  hourlyRate: number | null
  regularHours: number | null
  shabbatHours: number | null
  shabbatPremiumApplied: boolean | null
  shabbatVerified: boolean | null
  // Added with overtime. All NULL on shifts saved before that: they keep
  // the previous calculation (see utils/shiftPay overtimeColumns).
  overtimeCalculated: boolean | null
  dailyThresholdMinutes: number | null
  isNightShift: boolean | null
  overtimeMinutes125: number | null
  overtimeMinutes150: number | null
  shabbatOtMinutes175: number | null
  shabbatOtMinutes200: number | null
}

export type Job = {
  id: string
  // NULL for the default job made by the backfill: shown as t('jobs.defaultName')
  name: string | null
  hourlyRate: number | null
  geonameid: number
  // NULL = the user hasn't said yet (backfilled jobs)
  paysShabbatPremium: boolean | null
  color: string | null
  archived: boolean
  // Tax settings. NULL = the default (pension on at 6%, tips on the payslip).
  pensionActive: boolean | null
  pensionEmployeePct: number | null
  tipsInPayslip: boolean | null
  // Overtime settings. NULL = the default (5-day week, OT on, short day not known).
  weekPattern: WeekPattern | null
  customDailyThresholdHours: number | null
  overtimeEnabled: boolean | null
  shortDayWeekday: number | null
}

// color is assigned by the database and not editable yet
export type JobInput = Omit<Job, 'id' | 'color'>

export type ServiceType = 'none' | 'military' | 'national'

export type UserProfile = {
  gender: 'male' | 'female' | null
  children: Child[]
  // Tax column for child points; NULL = 1 for women, 2 for men
  parentColumn: ParentColumn | null
  serviceType: ServiceType
  dischargeDate: string | null
  // No longer counted or editable (see calcCreditPoints); kept as stored
  isMoshavMember: boolean
  isNewImmigrant: boolean
  immigrationYear: number | null
  hasAcademicDegree: boolean
  // No longer counted or editable (see calcCreditPoints); kept as stored
  isPriorityArea: boolean
  defaultHourlyRate: number | null
}

export type { TaxInfo } from '../tax/calc'

type ShiftsContextType = {
  shifts: Shift[]
  addShift: (shift: Omit<Shift, 'id'>) => Promise<void>
  updateShift: (id: string, shift: Omit<Shift, 'id'>) => Promise<void>
  deleteShift: (id: string) => Promise<void>
  jobs: Job[]
  addJob: (job: JobInput) => Promise<Job>
  updateJob: (id: string, job: JobInput) => Promise<void>
  /** All of the user's payslip components, every job, past rows included. */
  payComponents: PayComponent[]
  addPayComponent: (component: PayComponentInput) => Promise<void>
  /** Past months keep their net (see planEdit). */
  editPayComponent: (component: PayComponent, changes: Partial<PayComponentInput>) => Promise<void>
  /** "Stop from this month" and the active toggle off. */
  stopPayComponent: (component: PayComponent) => Promise<void>
  /** Active toggle back on. */
  resumePayComponent: (component: PayComponent) => Promise<void>
  /** "Delete, added by mistake": removes every version, past months change. */
  deletePayComponent: (component: PayComponent) => Promise<void>
  lastUsedJobId: string | null
  userProfile: UserProfile
  setUserProfile: (profile: UserProfile) => Promise<void>
  taxInfo: TaxInfo
  loadingData: boolean
  /** The one-time "What's New" modal should show (see the whats_new_seen_at migration) */
  whatsNewPending: boolean
  /** "Earlier updates" starts open: the user never saw the previous version */
  whatsNewEarlierExpanded: boolean
  markWhatsNewSeen: () => Promise<void>
  filteredShifts: Shift[]
selectedMonth: Date
setSelectedMonth: React.Dispatch<React.SetStateAction<Date>>
}

const defaultProfile: UserProfile = {
  gender: null,
  children: [],
  parentColumn: null,
  serviceType: 'none',
  dischargeDate: null,
  isMoshavMember: false,
  isNewImmigrant: false,
  immigrationYear: null,
  hasAcademicDegree: false,
  isPriorityArea: false,
  defaultHourlyRate: null,
}

export type MonthlyBreakdown = {
  year: number
  month: number
  hours: number
  grossEarnings: number
  avgHourlyRate: number
}

export const getMonthlyBreakdown = (shifts: Shift[], monthsCount: number): MonthlyBreakdown[] => {
  const now = new Date()
  const result: MonthlyBreakdown[] = []

  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const year = d.getFullYear()
    const month = d.getMonth()

    const monthShifts = shifts.filter(s => {
      const sd = parseLocalISODate(s.date)
      return sd.getFullYear() === year && sd.getMonth() === month
    })

    const hours = parseFloat(monthShifts.reduce((sum, s) => sum + s.hours, 0).toFixed(2))
    const grossEarnings = parseFloat(monthShifts.reduce((sum, s) => sum + s.totalEarnings, 0).toFixed(2))
    const avgHourlyRate = hours > 0 ? parseFloat((grossEarnings / hours).toFixed(2)) : 0

    result.push({ year, month, hours, grossEarnings, avgHourlyRate })
  }

  return result
}

// ── Context ───────────────────────────────────────

// Bounds the shifts fetch to a rolling window instead of a user's entire
// history: 12 months back (covers the stats page's 6-month breakdown with
// room to spare) plus a 1-month buffer for forward-dated shifts.
const HISTORY_MONTHS_BACK = 12
const HISTORY_MONTHS_FORWARD = 1

const getHistoryWindow = () => historyWindow(HISTORY_MONTHS_BACK, HISTORY_MONTHS_FORWARD)

// ── Row mapping ───────────────────────────────────

/* eslint-disable @typescript-eslint/no-explicit-any -- untyped Supabase rows */
const numOrNull = (v: any): number | null => (v === null || v === undefined ? null : Number(v))

const rowToShift = (s: any): Shift => ({
  id: s.id,
  date: s.date,
  startTime: s.start_time,
  endTime: s.end_time,
  hours: s.hours,
  salaryType: s.salary_type,
  baseSalary: s.base_salary,
  tips: s.tips,
  totalEarnings: s.total_earnings,
  isShabbatOrHoliday: s.is_shabbat_or_holiday,
  used150: s.used_150,
  jobId: s.job_id ?? null,
  hourlyRate: numOrNull(s.hourly_rate),
  regularHours: numOrNull(s.regular_hours),
  shabbatHours: numOrNull(s.shabbat_hours),
  shabbatPremiumApplied: s.shabbat_premium_applied ?? null,
  shabbatVerified: s.shabbat_verified ?? null,
  overtimeCalculated: s.overtime_calculated ?? null,
  dailyThresholdMinutes: numOrNull(s.daily_threshold_minutes),
  isNightShift: s.is_night_shift ?? null,
  overtimeMinutes125: numOrNull(s.overtime_minutes_125),
  overtimeMinutes150: numOrNull(s.overtime_minutes_150),
  shabbatOtMinutes175: numOrNull(s.shabbat_ot_minutes_175),
  shabbatOtMinutes200: numOrNull(s.shabbat_ot_minutes_200),
})

const rowToJob = (j: any): Job => ({
  id: j.id,
  name: j.name,
  hourlyRate: numOrNull(j.hourly_rate),
  geonameid: j.geonameid,
  paysShabbatPremium: j.pays_shabbat_premium ?? null,
  color: j.color ?? null,
  archived: j.archived,
  pensionActive: j.pension_active ?? null,
  pensionEmployeePct: numOrNull(j.pension_employee_pct),
  tipsInPayslip: j.tips_in_payslip ?? null,
  weekPattern: j.week_pattern ?? null,
  customDailyThresholdHours: numOrNull(j.custom_daily_threshold_hours),
  overtimeEnabled: j.overtime_enabled ?? null,
  shortDayWeekday: numOrNull(j.short_day_weekday),
})
const rowToPayComponent = (c: any): PayComponent => ({
  id: c.id,
  jobId: c.job_id,
  kind: c.kind,
  type: isPayComponentType(c.type) ? c.type : 'other',
  label: c.label ?? null,
  amountType: c.amount_type,
  amount: Number(c.amount),
  monthlyCap: numOrNull(c.monthly_cap),
  isCash: c.is_cash ?? null,
  taxableIncome: c.taxable_income ?? null,
  countsForBituachLeumi: c.counts_for_bituach_leumi ?? null,
  taxDeductiblePct: numOrNull(c.tax_deductible_pct),
  activeFrom: c.active_from,
  activeTo: c.active_to ?? null,
  previousId: c.previous_id ?? null,
})
/* eslint-enable @typescript-eslint/no-explicit-any */

const payComponentToRow = (c: Partial<PayComponentInput>) => {
  const row: Record<string, unknown> = {}
  if (c.jobId !== undefined) row.job_id = c.jobId
  if (c.kind !== undefined) row.kind = c.kind
  if (c.type !== undefined) row.type = c.type
  if (c.label !== undefined) row.label = c.label?.trim() || null
  if (c.amountType !== undefined) row.amount_type = c.amountType
  if (c.amount !== undefined) row.amount = c.amount
  if (c.monthlyCap !== undefined) row.monthly_cap = c.monthlyCap
  if (c.isCash !== undefined) row.is_cash = c.isCash
  if (c.taxableIncome !== undefined) row.taxable_income = c.taxableIncome
  if (c.countsForBituachLeumi !== undefined) row.counts_for_bituach_leumi = c.countsForBituachLeumi
  if (c.taxDeductiblePct !== undefined) row.tax_deductible_pct = c.taxDeductiblePct
  if (c.activeFrom !== undefined) row.active_from = c.activeFrom
  if (c.activeTo !== undefined) row.active_to = c.activeTo
  if (c.previousId !== undefined) row.previous_id = c.previousId
  return row
}

/** PostgREST "table not in the schema cache" / Postgres "undefined table". */
const isMissingTable = (error: { code?: string } | null) =>
  error?.code === 'PGRST205' || error?.code === '42P01'

/** The current month in the user's time zone, as stored ('YYYY-MM-01'). */
const currentMonthKey = () => monthKey(periodOf(new Date()))

// Old columns (used_150, is_shabbat_or_holiday, base_salary, total_earnings)
// keep being written so older app versions still read correct data.
const shiftToRow = (shift: Omit<Shift, 'id'>) => ({
  date: shift.date,
  start_time: shift.startTime,
  end_time: shift.endTime,
  hours: shift.hours,
  salary_type: shift.salaryType,
  base_salary: shift.baseSalary,
  tips: shift.tips,
  total_earnings: shift.totalEarnings,
  is_shabbat_or_holiday: shift.isShabbatOrHoliday,
  used_150: shift.used150,
  job_id: shift.jobId,
  hourly_rate: shift.hourlyRate,
  regular_hours: shift.regularHours,
  shabbat_hours: shift.shabbatHours,
  shabbat_premium_applied: shift.shabbatPremiumApplied,
  shabbat_verified: shift.shabbatVerified,
  overtime_calculated: shift.overtimeCalculated,
  daily_threshold_minutes: shift.dailyThresholdMinutes,
  is_night_shift: shift.isNightShift,
  overtime_minutes_125: shift.overtimeMinutes125,
  overtime_minutes_150: shift.overtimeMinutes150,
  shabbat_ot_minutes_175: shift.shabbatOtMinutes175,
  shabbat_ot_minutes_200: shift.shabbatOtMinutes200,
})

const jobToRow = (job: JobInput) => ({
  name: job.name?.trim() || null,
  hourly_rate: job.hourlyRate,
  geonameid: job.geonameid,
  pays_shabbat_premium: job.paysShabbatPremium,
  archived: job.archived,
  pension_active: job.pensionActive,
  pension_employee_pct: job.pensionEmployeePct,
  tips_in_payslip: job.tipsInPayslip,
  week_pattern: job.weekPattern,
  custom_daily_threshold_hours: job.customDailyThresholdHours,
  overtime_enabled: job.overtimeEnabled,
  short_day_weekday: job.shortDayWeekday,
})

const LAST_JOB_KEY = 'oras.lastJobId'

const readLastJobId = (): string | null => {
  try { return localStorage.getItem(LAST_JOB_KEY) } catch { return null }
}

const writeLastJobId = (id: string | null) => {
  try {
    if (id) localStorage.setItem(LAST_JOB_KEY, id)
  } catch { /* storage unavailable: fall back to the latest shift's job */ }
}


const ShiftsContext = createContext<ShiftsContextType | null>(null)

export const ShiftsProvider = ({ children }: { children: ReactNode }) => {
  const [shifts, setShifts] = useState<Shift[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [payComponents, setPayComponents] = useState<PayComponent[]>([])
  const [storedLastJobId, setStoredLastJobId] = useState<string | null>(() => readLastJobId())
  const [userProfile, setUserProfileState] = useState<UserProfile>(defaultProfile)
  // undefined = unknown (not loaded, or the column doesn't exist yet): don't show
  const [whatsNewSeenAt, setWhatsNewSeenAt] = useState<string | null | undefined>(undefined)
  // All of the user's shifts, not just the loaded 12-month window
  const [shiftCount, setShiftCount] = useState<number | null>(null)
  const [loadingData, setLoadingData] = useState(true)
  const [selectedMonth, setSelectedMonth] = useState(new Date())

  // Load data when component mounts
  useEffect(() => {
    loadUserData()
  }, [])

  const loadUserData = async () => {
    setLoadingData(true)
    try {
      // Get current logged in user
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setLoadingData(false)
        return
      }

      // Load shifts (bounded to a rolling window, not the user's entire history)
      const { from, to } = getHistoryWindow()
      const { data: shiftsData, error: shiftsError } = await supabase
        .from('shifts')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', from)
        .lte('date', to)
        .order('date', { ascending: false })

      if (shiftsError) {
        console.error('Shifts error:', shiftsError)
        reportError(shiftsError)
      }

      if (shiftsData) {
        setShifts(shiftsData.map(rowToShift))
      }

      const { count, error: countError } = await supabase
        .from('shifts')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
      if (countError) reportError(countError)
      setShiftCount(countError ? null : count ?? 0)

      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true })

      if (jobsError) {
        console.error('Jobs error:', jobsError)
        reportError(jobsError)
      }

      if (jobsData) {
        setJobs(jobsData.map(rowToJob))
      }

      // Payslip components. A missing table (migration not run yet) = none.
      const { data: componentsData, error: componentsError } = await supabase
        .from('job_pay_components')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true })

      if (isMissingTable(componentsError)) {
        // Deploy order is migration first, so make it visible, but net still works
        reportError(new Error('job_pay_components table missing (migration 20261124120000 not run?)'))
      } else if (componentsError) {
        console.error('Pay components error:', componentsError)
        reportError(componentsError)
      } else if (componentsData) {
        setPayComponents(componentsData.map(rowToPayComponent))
      }

      // Load profile
      const { data: profileData, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (profileError) {
        console.error('Profile error:', profileError)
        reportError(profileError)
      }

      if (profileData) {
        setUserProfileState({
          gender: profileData.gender ?? null,
          children: parseStoredChildren(profileData.children, new Date().getFullYear()),
          parentColumn: profileData.parent_column === 1 || profileData.parent_column === 2 ? profileData.parent_column : null,
          serviceType: profileData.service_type ?? 'none',
          dischargeDate: profileData.discharge_date ?? null,
          isMoshavMember: profileData.is_moshav_member ?? false,
          isNewImmigrant: profileData.is_new_immigrant ?? false,
          immigrationYear: profileData.immigration_year ?? null,
          hasAcademicDegree: profileData.has_academic_degree ?? false,
          isPriorityArea: profileData.is_priority_area ?? false,
          defaultHourlyRate: profileData.default_hourly_rate ?? null,
        })
        if ('whats_new_seen_at' in profileData) {
          setWhatsNewSeenAt(profileData.whats_new_seen_at)
        } else {
          // Column not returned (migration missing / stale API schema): don't show, but make it visible
          reportError(new Error('user_profiles.whats_new_seen_at missing from the profile row'))
        }
      }
    } catch (e) {
      console.error('Error loading data:', e)
      reportError(e)
    } finally {
      setLoadingData(false)
    }
  }

  const addShift = async (shift: Omit<Shift, 'id'>) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not signed in')

    const { data, error } = await supabase
      .from('shifts')
      .insert({ user_id: user.id, ...shiftToRow(shift) })
      .select()
      .single()

    if (error) {
      console.error('Error adding shift:', error)
      reportError(error)
      throw error
    }

    setShifts(prev => [rowToShift(data), ...prev])
    rememberJob(shift.jobId)
  }

  const updateShift = async (id: string, shift: Omit<Shift, 'id'>) => {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not signed in')

  const { data, error } = await supabase
    .from('shifts')
    .update(shiftToRow(shift))
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) {
    console.error('Error updating shift:', error)
    reportError(error)
    throw error
  }

  setShifts(prev => prev.map(s => s.id === id ? rowToShift(data) : s))
  rememberJob(shift.jobId)
}

  const rememberJob = (jobId: string | null) => {
    if (!jobId) return
    writeLastJobId(jobId)
    setStoredLastJobId(jobId)
  }

  const addJob = async (job: JobInput): Promise<Job> => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not signed in')

    const { data, error } = await supabase
      .from('jobs')
      .insert({ user_id: user.id, ...jobToRow(job) })
      .select()
      .single()

    if (error) {
      console.error('Error adding job:', error)
      reportError(error)
      throw error
    }

    const created = rowToJob(data)
    setJobs(prev => [...prev, created])
    return created
  }

  const updateJob = async (id: string, job: JobInput) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not signed in')

    const { data, error } = await supabase
      .from('jobs')
      .update(jobToRow(job))
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating job:', error)
      reportError(error)
      throw error
    }

    setJobs(prev => prev.map(j => j.id === id ? rowToJob(data) : j))
  }

  const lastUsedJobId = pickLastUsedJobId(jobs, shifts, storedLastJobId)

  /**
   * Runs the ops in order (close the old row, then insert the new one). Not
   * one transaction: if a later op fails, the earlier ones are reverted, so
   * a failed edit doesn't leave a component stopped.
   */
  const applyPayComponentOps = async (ops: PayComponentOp[]) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not signed in')

    const done: { op: PayComponentOp; before?: PayComponent; created?: PayComponent }[] = []
    try {
      for (const op of ops) {
        if (op.op === 'insert') {
          const { data, error } = await supabase
            .from('job_pay_components')
            .insert({ user_id: user.id, ...payComponentToRow(op.component) })
            .select()
            .single()
          if (error) throw error
          const created = rowToPayComponent(data)
          setPayComponents(prev => [...prev, created])
          done.push({ op, created })
        } else if (op.op === 'update') {
          const before = payComponents.find(c => c.id === op.id)
          const { data, error } = await supabase
            .from('job_pay_components')
            .update(payComponentToRow(op.changes))
            .eq('id', op.id)
            .eq('user_id', user.id)
            .select()
            .single()
          if (error) throw error
          const updated = rowToPayComponent(data)
          setPayComponents(prev => prev.map(c => c.id === op.id ? updated : c))
          done.push({ op, before })
        } else {
          const { error } = await supabase
            .from('job_pay_components')
            .delete()
            .eq('id', op.id)
            .eq('user_id', user.id)
          if (error) throw error
          setPayComponents(prev => prev.filter(c => c.id !== op.id))
          done.push({ op })
        }
      }
    } catch (error) {
      console.error('Error saving pay component:', error)
      reportError(error)
      // Undo what already went through (a delete is always the only op here)
      for (const step of [...done].reverse()) {
        try {
          if (step.created) {
            await supabase.from('job_pay_components').delete().eq('id', step.created.id).eq('user_id', user.id)
            setPayComponents(prev => prev.filter(c => c.id !== step.created!.id))
          } else if (step.before && step.op.op === 'update') {
            const before = step.before
            await supabase.from('job_pay_components').update(payComponentToRow(before)).eq('id', before.id).eq('user_id', user.id)
            setPayComponents(prev => prev.map(c => c.id === before.id ? before : c))
          }
        } catch (revertError) {
          reportError(revertError)
        }
      }
      throw error
    }
  }

  const addPayComponent = (component: PayComponentInput) =>
    applyPayComponentOps([{ op: 'insert', component }])
  const editPayComponent = (component: PayComponent, changes: Partial<PayComponentInput>) =>
    applyPayComponentOps(planEdit(component, changes, currentMonthKey()))
  const stopPayComponent = (component: PayComponent) =>
    applyPayComponentOps(planStop(component, currentMonthKey()))
  const resumePayComponent = (component: PayComponent) =>
    applyPayComponentOps(planResume(component, currentMonthKey()))
  // Every version in one query, so it's all or nothing
  const deletePayComponent = async (component: PayComponent) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not signed in')
    const ids = planDelete(component, payComponents).map(op => (op.op === 'delete' ? op.id : '')).filter(Boolean)
    const { error } = await supabase
      .from('job_pay_components')
      .delete()
      .in('id', ids)
      .eq('user_id', user.id)
    if (error) {
      console.error('Error deleting pay component:', error)
      reportError(error)
      throw error
    }
    setPayComponents(prev => prev.filter(c => !ids.includes(c.id)))
  }

  const deleteShift = async (id: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not signed in')

    const { error } = await supabase
      .from('shifts')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      console.error('Error deleting shift:', error)
      reportError(error)
      throw error
    }

    setShifts(prev => prev.filter(s => s.id !== id))
  }

  const setUserProfile = async (profile: UserProfile) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not signed in')

    const { error } = await supabase
      .from('user_profiles')
      .upsert({
        id: user.id,
        gender: profile.gender,
        children: childrenToStored(profile.children, new Date().getFullYear()),
        parent_column: profile.parentColumn,
        service_type: profile.serviceType,
        discharge_date: profile.dischargeDate,
        is_moshav_member: profile.isMoshavMember,
        is_new_immigrant: profile.isNewImmigrant,
        immigration_year: profile.immigrationYear,
        has_academic_degree: profile.hasAcademicDegree,
        is_priority_area: profile.isPriorityArea,
        default_hourly_rate: profile.defaultHourlyRate,
      })

    if (error) {
      console.error('Error saving profile:', error)
      reportError(error)
      throw error
    }

    setUserProfileState(profile)
  }

const filteredShifts = shifts.filter(shift => {
  const shiftDate = parseLocalISODate(shift.date)

  return (
    shiftDate.getMonth() === selectedMonth.getMonth() &&
    shiftDate.getFullYear() === selectedMonth.getFullYear()
  )
})

  const taxInfo = calcTaxInfo(userProfile, filteredShifts, jobs, periodOf(selectedMonth), payComponents)

  // Users with shifts who haven't seen this version (see WHATS_NEW_RELEASED_AT)
  const whatsNewPending = shouldShowWhatsNew({
    loading: loadingData, seenAt: whatsNewSeenAt, shiftCount, loadedShifts: shifts.length,
  })

  /** Hides it right away; if saving fails it may show again on another visit. */
  const markWhatsNewSeen = async () => {
    const now = new Date().toISOString()
    setWhatsNewSeenAt(now)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { error } = await supabase
      .from('user_profiles')
      .update({ whats_new_seen_at: now })
      .eq('id', user.id)
    if (error) {
      console.error('Error saving whats_new_seen_at:', error)
      reportError(error)
    }
  }
  return (
  <ShiftsContext.Provider
    value={{
      shifts,
      filteredShifts,

      selectedMonth,
      setSelectedMonth,

      addShift,
      deleteShift,
      updateShift,

      jobs,
      addJob,
      updateJob,
      lastUsedJobId,

      payComponents,
      addPayComponent,
      editPayComponent,
      stopPayComponent,
      resumePayComponent,
      deletePayComponent,

      userProfile,
      setUserProfile,

      taxInfo,
      loadingData,
      whatsNewPending,
      whatsNewEarlierExpanded: earlierUpdatesExpanded(whatsNewSeenAt),
      markWhatsNewSeen,
    }}
  >
    {children}
  </ShiftsContext.Provider>
)
}

export const useShifts = () => {
  const ctx = useContext(ShiftsContext)
  if (!ctx) throw new Error('useShifts must be used inside ShiftsProvider')
  return ctx
}