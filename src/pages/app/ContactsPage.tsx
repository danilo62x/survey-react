import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import FilterBar, { FilterSelect } from '@/components/ui/FilterBar'
import EmptyState from '@/components/ui/EmptyState'
import ModalBase from '@/components/ui/ModalBase'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import Pagination from '@/components/ui/Pagination'
import { SourceBadge } from '@/components/sv/StatusPill'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSurveyStore } from '@/stores/survey'
import { useUiStore } from '@/stores/ui'
import { formatDate } from '@/lib/format'
import { allTags, ordered } from '@/data/query'
import type { Contact, ResponseSource } from '@/data/types'

const PAGE_SIZE = 10

export default function ContactsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('contacts.title'))

  const contacts = useSurveyStore((s) => s.contacts)
  const responses = useSurveyStore((s) => s.responses)
  const surveys = useSurveyStore((s) => s.surveys)
  const updateContact = useSurveyStore((s) => s.updateContact)
  const removeContact = useSurveyStore((s) => s.removeContact)
  const notify = useUiStore((s) => s.notifySuccess)

  const [term, setTerm] = useState('')
  const [tag, setTag] = useState('all')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState<Contact | null>(null)
  const [tagDraft, setTagDraft] = useState('')

  const tags = useMemo(() => allTags(contacts), [contacts])

  /** Origem e nota (NPS) vêm das respostas — nada disso é gravado no contato. */
  const enriched = useMemo(() => {
    return contacts.map((contact) => {
      const rows = responses
        .filter((r) => r.contactId === contact.id)
        .sort((a, b) => b.at.localeCompare(a.at))
      let score: number | null = null
      for (const response of rows) {
        const survey = surveys.find((s) => s.id === response.surveyId)
        if (!survey) continue
        const question = ordered(survey.questions).find((q) => q.type === 'nps')
        if (!question) continue
        const answer = response.answers.find((a) => a.questionId === question.id)
        if (typeof answer?.value === 'number') {
          score = answer.value
          break
        }
      }
      return {
        contact,
        responses: rows.length,
        lastAt: rows[0]?.at ?? contact.lastAt,
        source: (rows[0]?.source ?? 'link') as ResponseSource,
        score,
      }
    })
  }, [contacts, responses, surveys])

  const filtered = enriched
    .filter((row) => {
      const haystack = `${row.contact.name} ${row.contact.email}`.toLowerCase()
      return haystack.includes(term.trim().toLowerCase())
    })
    .filter((row) => (tag === 'all' ? true : row.contact.tags.includes(tag)))
    .sort((a, b) => (b.lastAt || '').localeCompare(a.lastAt || ''))

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const openEdit = (contact: Contact) => {
    setEditing(contact)
    setTagDraft(contact.tags.join(', '))
  }

  const saveTags = () => {
    if (!editing) return
    const parsed = tagDraft
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    updateContact(editing.id, { tags: [...new Set(parsed)] })
    setEditing(null)
    notify(t('contacts.saved'))
  }

  const scoreTone = (score: number | null) => {
    if (score === null) return 'gray' as const
    if (score >= 9) return 'success' as const
    if (score >= 7) return 'warning' as const
    return 'error' as const
  }

  return (
    <>
      <PageHeader
        title={t('contacts.title')}
        subtitle={t('contacts.subtitle', { count: contacts.length })}
      />

      <FilterBar search={term} onSearch={setTerm} searchPlaceholder={t('contacts.searchPlaceholder')}>
        <FilterSelect
          label={t('contacts.tag')}
          value={tag}
          onChange={(value) => {
            setTag(value)
            setPage(1)
          }}
        >
          <option value="all">{t('common.all')}</option>
          {tags.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </FilterSelect>
      </FilterBar>

      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl border">
          <EmptyState
            icon="users"
            title={t('contacts.emptyTitle')}
            description={t('contacts.emptyDesc')}
            action={
              <button
                type="button"
                onClick={() => {
                  setTerm('')
                  setTag('all')
                }}
                className="inline-flex h-10 items-center rounded-lg border border-themed px-4 text-sm font-medium text-body"
              >
                {t('common.clearFilters')}
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div className="surface-card overflow-hidden rounded-2xl border">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[52rem] text-left text-sm">
                <thead>
                  <tr className="border-b border-themed">
                    <th className="px-5 py-3 font-medium text-muted">{t('contacts.person')}</th>
                    <th className="px-5 py-3 font-medium text-muted">{t('contacts.tags')}</th>
                    <th className="px-5 py-3 font-medium text-muted">{t('contacts.origin')}</th>
                    <th className="px-5 py-3 text-right font-medium text-muted">{t('contacts.responses')}</th>
                    <th className="px-5 py-3 text-center font-medium text-muted">{t('contacts.score')}</th>
                    <th className="px-5 py-3 font-medium text-muted">{t('contacts.lastAt')}</th>
                    <th className="px-5 py-3 text-right font-medium text-muted">{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((row) => (
                    <tr
                      key={row.contact.id}
                      className="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5"
                    >
                      <td className="max-w-[18rem] px-5 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar src={row.contact.avatar} name={row.contact.name} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-heading">{row.contact.name}</p>
                            <p className="truncate text-xs text-muted">{row.contact.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {row.contact.tags.length === 0 && <span className="text-xs text-muted">—</span>}
                          {row.contact.tags.map((item) => (
                            <Badge key={item} color="gray">
                              {item}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <SourceBadge source={row.source} />
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums text-body">{row.responses}</td>
                      <td className="px-5 py-3 text-center">
                        <Badge color={scoreTone(row.score)}>{row.score === null ? '—' : row.score}</Badge>
                      </td>
                      <td className="px-5 py-3 text-muted">
                        {row.lastAt ? formatDate(row.lastAt, i18n.language) : '—'}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(row.contact)}
                            title={t('contacts.editTags')}
                            aria-label={t('contacts.editTags')}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-heading"
                          >
                            <IconBase name="tag" size={15} />
                          </button>
                          <a
                            href={`mailto:${row.contact.email}`}
                            title={t('contacts.sendEmail')}
                            aria-label={t('contacts.sendEmail')}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-heading"
                          >
                            <IconBase name="mail" size={15} />
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              removeContact(row.contact.id)
                              notify(t('contacts.removed'))
                            }}
                            title={t('common.remove')}
                            aria-label={t('common.remove')}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500"
                          >
                            <IconBase name="trash" size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-5">
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </div>
        </>
      )}

      <ModalBase
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={t('contacts.editTags')}
        subtitle={editing?.name}
        footer={(close) => (
          <>
            <button
              type="button"
              onClick={close}
              className="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body"
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={saveTags}
              className="h-10 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              {t('common.save')}
            </button>
          </>
        )}
      >
        <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="tags">
          {t('contacts.tags')}
        </label>
        <input
          id="tags"
          value={tagDraft}
          onChange={(e) => setTagDraft(e.target.value)}
          placeholder={t('contacts.tagsPlaceholder')}
          className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"
        />
        <p className="mt-1.5 text-xs text-muted">{t('contacts.tagsHint')}</p>
      </ModalBase>
    </>
  )
}
