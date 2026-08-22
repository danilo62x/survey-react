import { useTranslation } from 'react-i18next'
import type { Contact, Response, Survey } from '@/data/types'
import Drawer from '@/components/ui/Drawer'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import { answerToText, answersToMap, contactById, isHiddenQuestion, ordered } from '@/data/query'
import { formatDateTime } from '@/lib/format'
import { formatSeconds } from '@/data/query'
import { SourceBadge } from './StatusPill'

interface Props {
  open: boolean
  onClose: () => void
  survey: Survey | undefined
  response: Response | null
  contacts: Contact[]
}

/** Resposta completa, pergunta a pergunta, com o que foi pulado marcado. */
export default function ResponseDrawer({ open, onClose, survey, response, contacts }: Props) {
  const { t, i18n } = useTranslation()

  const contact = response ? contactById(contacts, response.contactId) : undefined
  const map = response ? answersToMap(response.answers) : {}

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={t('results.responseTitle', { id: response?.id ?? 0 })}
      subtitle={response ? formatDateTime(response.at, i18n.language) : undefined}
      width="max-w-xl"
    >
      {response && survey && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <SourceBadge source={response.source} />
            <Badge color={response.completed ? 'success' : 'warning'} dot>
              {t(response.completed ? 'results.completed' : 'results.partial')}
            </Badge>
            <Badge color="gray" icon="clock">
              {formatSeconds(response.durationSec)}
            </Badge>
          </div>

          {contact && (
            <div className="flex items-center gap-3 rounded-xl border border-themed p-3">
              <Avatar src={contact.avatar} name={contact.name} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-heading">{contact.name}</p>
                <p className="truncate text-xs text-muted">{contact.email}</p>
              </div>
            </div>
          )}

          <ol className="flex flex-col gap-4">
            {ordered(survey.questions).map((question, index) => {
              const value = map[question.id]
              const hidden = isHiddenQuestion(survey, question.id, map)
              return (
                <li key={question.id} className="min-w-0 border-b border-themed pb-4 last:border-0 last:pb-0">
                  <p className="text-xs text-muted">
                    {t('results.questionNumber', { index: index + 1 })} · {t(`questionTypes.${question.type}`)}
                  </p>
                  <p className="mt-0.5 text-sm font-medium break-words text-heading">{question.title}</p>

                  {value !== undefined ? (
                    question.type === 'matriz' && typeof value === 'object' && !Array.isArray(value) ? (
                      <ul className="mt-2 flex flex-col gap-1">
                        {Object.entries(value as Record<string, string>).map(([row, column]) => (
                          <li key={row} className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="text-muted">{row}:</span>
                            <span className="font-medium text-body">{column}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm break-words text-body">{answerToText(value)}</p>
                    )
                  ) : (
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
                      <IconBase name={hidden ? 'git-branch' : 'minus'} size={14} />
                      {t(hidden ? 'results.hiddenByLogic' : 'results.skipped')}
                    </p>
                  )}
                </li>
              )
            })}
          </ol>
        </div>
      )}
    </Drawer>
  )
}
