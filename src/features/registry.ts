// Features that may become premium later. There are no payments yet:
// isFeatureAvailable returns true for everyone. See README, "Future premium
// features", for how to flip one.

export type FeatureId =
  | 'payComponents'
  | 'payslipUpload'
  | 'payslipCheck'
  | 'exportReports'
  | 'advancedInsights'

export type Feature = {
  id: FeatureId
  /** Planned to be premium. Has no effect until isFeatureAvailable checks it. */
  futurePremium: boolean
  description: string
}

export const FEATURES: readonly Feature[] = [
  { id: 'payComponents', futurePremium: false, description: 'Payslip components per job (additions and deductions) in the net calculation' },
  { id: 'payslipUpload', futurePremium: true, description: 'Upload a payslip (PDF / photo) and store it with the month' },
  { id: 'payslipCheck', futurePremium: true, description: 'Compare an uploaded payslip with the calculated pay and flag differences' },
  { id: 'exportReports', futurePremium: true, description: 'Export monthly / yearly reports (PDF, CSV)' },
  { id: 'advancedInsights', futurePremium: true, description: 'Trends and insights beyond the monthly dashboard' },
]

export const getFeature = (id: FeatureId): Feature | undefined => FEATURES.find(f => f.id === id)

/** Everyone gets every registered feature for now (no plans yet). */
export const isFeatureAvailable = (id: FeatureId): boolean => getFeature(id) !== undefined
