import type { TFunction } from 'i18next'
import type { PayComponent, PayComponentKind, PayComponentType } from '../../tax/payComponents'

/** i18n key for a type ('other' has one per kind): payslip.types.<key>. */
export const typeKey = (kind: PayComponentKind, type: PayComponentType) =>
  type === 'other' ? (kind === 'addition' ? 'other_addition' : 'other_deduction') : type

/** The user's own name for the line, else the type's name. */
export const lineName = (c: Pick<PayComponent, 'kind' | 'type' | 'label'>, t: TFunction) =>
  c.label ?? t(`payslip.types.${typeKey(c.kind, c.type)}.name`)
