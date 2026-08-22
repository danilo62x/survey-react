import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { FormStatus, QuestionType, ResponseSource } from '@/data/types'
import { QUESTION_ICON } from '@/lib/questionTypes'

const STATUS_COLOR: Record<FormStatus, 'brand' | 'success' | 'warning' | 'gray'> = {
  rascunho: 'warning',
  publicado: 'success',
  encerrado: 'gray',
}

export function SurveyStatus({ status }: { status: FormStatus }) {
  const { t } = useTranslation()
  return (
    <Badge color={STATUS_COLOR[status]} dot>
      {t(`statuses.${status}`)}
    </Badge>
  )
}

const SOURCE_ICON: Record<ResponseSource, string> = {
  link: 'link',
  email: 'mail',
  qr: 'qr',
  incorporado: 'code',
}

export function SourceBadge({ source }: { source: ResponseSource }) {
  const { t } = useTranslation()
  return (
    <Badge color="gray" icon={SOURCE_ICON[source]}>
      {t(`sources.${source}`)}
    </Badge>
  )
}

export function TypeBadge({ type }: { type: QuestionType }) {
  const { t } = useTranslation()
  return (
    <Badge color="brand" icon={QUESTION_ICON[type]}>
      {t(`questionTypes.${type}`)}
    </Badge>
  )
}
