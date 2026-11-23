import { describe, it, expect } from 'vitest'
import { FEATURES, isFeatureAvailable } from './registry'

describe('feature registry', () => {
  it('everything is available to everyone for now', () => {
    for (const f of FEATURES) expect(isFeatureAvailable(f.id)).toBe(true)
  })

  it('pay components are not future-premium; the four payslip/report features are', () => {
    const premium = FEATURES.filter(f => f.futurePremium).map(f => f.id).sort()
    expect(premium).toEqual(['advancedInsights', 'exportReports', 'payslipCheck', 'payslipUpload'])
    expect(FEATURES.find(f => f.id === 'payComponents')?.futurePremium).toBe(false)
  })
})
