import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CONTACTS, RESPONSES, SURVEYS, TEMPLATES, blankQuestion } from '@/data/mock'
import { ordered, slugify } from '@/data/query'
import type {
  Answer,
  Contact,
  LogicRule,
  Question,
  QuestionType,
  Response,
  ResponseSource,
  Survey,
  TemplateModel,
} from '@/data/types'

const nextId = (rows: { id: number }[]) => (rows.length ? Math.max(...rows.map((r) => r.id)) + 1 : 1)

const uid = (prefix: string) => `${prefix}${Math.random().toString(36).slice(2, 8)}`

/** Reescreve os ids das perguntas/opções ao copiar um formulário ou modelo. */
function cloneQuestions(questions: Question[], logic: LogicRule[]) {
  const idMap = new Map<string, string>()
  const cloned = ordered(questions).map((q, index) => {
    const id = uid('q')
    idMap.set(q.id, id)
    return {
      ...q,
      id,
      order: index,
      choices: q.choices.map((c, i) => ({ id: `${id}-o${i + 1}`, label: c.label })),
      rows: [...q.rows],
      columns: [...q.columns],
    }
  })
  const rules = logic
    .filter((r) => idMap.has(r.questionId) && idMap.has(r.targetId))
    .map((r) => ({
      ...r,
      id: uid('r'),
      questionId: idMap.get(r.questionId)!,
      targetId: idMap.get(r.targetId)!,
    }))
  return { questions: cloned, logic: rules }
}

function uniqueSlug(surveys: Survey[], base: string): string {
  let slug = base || 'formulario'
  let n = 2
  while (surveys.some((s) => s.slug === slug)) slug = `${base}-${n++}`
  return slug
}

export interface NewResponseInput {
  surveyId: number
  answers: Answer[]
  durationSec: number
  completed: boolean
  source: ResponseSource
}

interface SurveyState {
  surveys: Survey[]
  responses: Response[]
  contacts: Contact[]
  templates: TemplateModel[]

  // ---- Formulários ----
  addSurvey: (title: string, description?: string) => Survey
  createFromTemplate: (templateId: number, title?: string) => Survey | undefined
  updateSurvey: (id: number, patch: Partial<Survey>) => void
  removeSurvey: (id: number) => void
  duplicateSurvey: (id: number) => Survey | undefined
  publishSurvey: (id: number) => void
  closeSurvey: (id: number) => void
  reopenSurvey: (id: number) => void
  registerView: (id: number) => void

  // ---- Perguntas ----
  addQuestion: (surveyId: number, type: QuestionType) => Question | undefined
  updateQuestion: (surveyId: number, questionId: string, patch: Partial<Question>) => void
  removeQuestion: (surveyId: number, questionId: string) => void
  moveQuestion: (surveyId: number, from: number, to: number) => void
  duplicateQuestion: (surveyId: number, questionId: string) => void

  // ---- Lógica ----
  addRule: (surveyId: number) => void
  updateRule: (surveyId: number, ruleId: string, patch: Partial<LogicRule>) => void
  removeRule: (surveyId: number, ruleId: string) => void

  // ---- Respostas e contatos ----
  registerResponse: (input: NewResponseInput) => Response
  removeResponse: (id: number) => void
  updateContact: (id: number, patch: Partial<Contact>) => void
  removeContact: (id: number) => void

  reset: () => void
}

const seed = () => ({
  surveys: SURVEYS.map((s) => ({
    ...s,
    questions: s.questions.map((q) => ({ ...q, choices: q.choices.map((c) => ({ ...c })) })),
    logic: s.logic.map((r) => ({ ...r })),
  })),
  responses: RESPONSES.map((r) => ({ ...r, answers: r.answers.map((a) => ({ ...a })) })),
  contacts: CONTACTS.map((c) => ({ ...c, tags: [...c.tags] })),
  templates: TEMPLATES.map((t) => ({ ...t })),
})

export const useSurveyStore = create<SurveyState>()(
  persist(
    (set, get) => ({
      ...seed(),

      // ---- Formulários -------------------------------------------------
      addSurvey(title, description = '') {
        const now = new Date().toISOString()
        const survey: Survey = {
          id: nextId(get().surveys),
          slug: uniqueSlug(get().surveys, slugify(title)),
          title,
          description,
          status: 'rascunho',
          coverSeed: slugify(title) || 'novo',
          color: '#465fff',
          questions: [blankQuestion('texto-curto', uid('q'), 0)],
          logic: [],
          thankYou: 'Obrigado por responder!',
          createdAt: now,
          publishedAt: '',
          closesAt: null,
          views: 0,
        }
        set({ surveys: [...get().surveys, survey] })
        return survey
      },

      createFromTemplate(templateId, title) {
        const template = get().templates.find((t) => t.id === templateId)
        if (!template) return undefined
        const now = new Date().toISOString()
        const name = title?.trim() || template.name
        const { questions, logic } = cloneQuestions(template.questions, [])
        const survey: Survey = {
          id: nextId(get().surveys),
          slug: uniqueSlug(get().surveys, slugify(name)),
          title: name,
          description: template.objective,
          status: 'rascunho',
          coverSeed: template.slug,
          color: template.color,
          questions,
          logic,
          thankYou: 'Obrigado por responder!',
          createdAt: now,
          publishedAt: '',
          closesAt: null,
          views: 0,
        }
        set({ surveys: [...get().surveys, survey] })
        return survey
      },

      updateSurvey(id, patch) {
        set({ surveys: get().surveys.map((s) => (s.id === id ? { ...s, ...patch } : s)) })
      },

      removeSurvey(id) {
        set({
          surveys: get().surveys.filter((s) => s.id !== id),
          responses: get().responses.filter((r) => r.surveyId !== id),
        })
      },

      duplicateSurvey(id) {
        const source = get().surveys.find((s) => s.id === id)
        if (!source) return undefined
        const { questions, logic } = cloneQuestions(source.questions, source.logic)
        const copy: Survey = {
          ...source,
          id: nextId(get().surveys),
          slug: uniqueSlug(get().surveys, `${source.slug}-copia`),
          title: `${source.title} (cópia)`,
          status: 'rascunho',
          questions,
          logic,
          createdAt: new Date().toISOString(),
          publishedAt: '',
          closesAt: null,
          views: 0,
        }
        set({ surveys: [...get().surveys, copy] })
        return copy
      },

      publishSurvey(id) {
        set({
          surveys: get().surveys.map((s) =>
            s.id === id
              ? { ...s, status: 'publicado', publishedAt: s.publishedAt || new Date().toISOString(), closesAt: null }
              : s
          ),
        })
      },

      closeSurvey(id) {
        set({
          surveys: get().surveys.map((s) =>
            s.id === id ? { ...s, status: 'encerrado', closesAt: new Date().toISOString() } : s
          ),
        })
      },

      reopenSurvey(id) {
        set({
          surveys: get().surveys.map((s) =>
            s.id === id ? { ...s, status: 'publicado', closesAt: null } : s
          ),
        })
      },

      registerView(id) {
        set({ surveys: get().surveys.map((s) => (s.id === id ? { ...s, views: s.views + 1 } : s)) })
      },

      // ---- Perguntas ---------------------------------------------------
      addQuestion(surveyId, type) {
        const survey = get().surveys.find((s) => s.id === surveyId)
        if (!survey) return undefined
        const question = blankQuestion(type, uid('q'), survey.questions.length)
        set({
          surveys: get().surveys.map((s) =>
            s.id === surveyId ? { ...s, questions: [...s.questions, question] } : s
          ),
        })
        return question
      },

      updateQuestion(surveyId, questionId, patch) {
        set({
          surveys: get().surveys.map((s) =>
            s.id === surveyId
              ? { ...s, questions: s.questions.map((q) => (q.id === questionId ? { ...q, ...patch } : q)) }
              : s
          ),
        })
      },

      removeQuestion(surveyId, questionId) {
        set({
          surveys: get().surveys.map((s) => {
            if (s.id !== surveyId) return s
            const questions = ordered(s.questions)
              .filter((q) => q.id !== questionId)
              .map((q, i) => ({ ...q, order: i }))
            return {
              ...s,
              questions,
              // Regras que citam a pergunta removida deixam de existir.
              logic: s.logic.filter((r) => r.questionId !== questionId && r.targetId !== questionId),
            }
          }),
        })
      },

      moveQuestion(surveyId, from, to) {
        set({
          surveys: get().surveys.map((s) => {
            if (s.id !== surveyId) return s
            const list = ordered(s.questions)
            if (from < 0 || from >= list.length) return s
            const target = Math.max(0, Math.min(to, list.length - 1))
            const [moved] = list.splice(from, 1)
            list.splice(target, 0, moved)
            return { ...s, questions: list.map((q, i) => ({ ...q, order: i })) }
          }),
        })
      },

      duplicateQuestion(surveyId, questionId) {
        set({
          surveys: get().surveys.map((s) => {
            if (s.id !== surveyId) return s
            const list = ordered(s.questions)
            const index = list.findIndex((q) => q.id === questionId)
            if (index === -1) return s
            const id = uid('q')
            const copy: Question = {
              ...list[index],
              id,
              title: `${list[index].title} (cópia)`,
              choices: list[index].choices.map((c, i) => ({ id: `${id}-o${i + 1}`, label: c.label })),
              rows: [...list[index].rows],
              columns: [...list[index].columns],
            }
            list.splice(index + 1, 0, copy)
            return { ...s, questions: list.map((q, i) => ({ ...q, order: i })) }
          }),
        })
      },

      // ---- Lógica ------------------------------------------------------
      addRule(surveyId) {
        const survey = get().surveys.find((s) => s.id === surveyId)
        if (!survey || survey.questions.length < 2) return
        const list = ordered(survey.questions)
        const rule: LogicRule = {
          id: uid('r'),
          questionId: list[0].id,
          operator: 'igual',
          value: list[0].choices[0]?.label ?? '',
          action: 'pular-para',
          targetId: list[list.length - 1].id,
        }
        set({
          surveys: get().surveys.map((s) => (s.id === surveyId ? { ...s, logic: [...s.logic, rule] } : s)),
        })
      },

      updateRule(surveyId, ruleId, patch) {
        set({
          surveys: get().surveys.map((s) =>
            s.id === surveyId
              ? { ...s, logic: s.logic.map((r) => (r.id === ruleId ? { ...r, ...patch } : r)) }
              : s
          ),
        })
      },

      removeRule(surveyId, ruleId) {
        set({
          surveys: get().surveys.map((s) =>
            s.id === surveyId ? { ...s, logic: s.logic.filter((r) => r.id !== ruleId) } : s
          ),
        })
      },

      // ---- Respostas e contatos ---------------------------------------
      registerResponse(input) {
        const survey = get().surveys.find((s) => s.id === input.surveyId)
        const now = new Date().toISOString()

        // Se a pessoa deixou um e-mail, ela vira (ou reencontra) um contato.
        let contacts = get().contacts
        let contactId: number | null = null
        const emailQuestion = survey?.questions.find((q) => q.type === 'email')
        const emailAnswer = emailQuestion
          ? input.answers.find((a) => a.questionId === emailQuestion.id)
          : undefined
        const email = typeof emailAnswer?.value === 'string' ? emailAnswer.value.trim().toLowerCase() : ''

        if (email) {
          const found = contacts.find((c) => c.email.toLowerCase() === email)
          if (found) {
            contactId = found.id
            contacts = contacts.map((c) =>
              c.id === found.id ? { ...c, responseCount: c.responseCount + 1, lastAt: now } : c
            )
          } else {
            const created: Contact = {
              id: nextId(contacts),
              name: email.split('@')[0].replace(/[._-]/g, ' '),
              email,
              avatar: '',
              tags: ['novo'],
              responseCount: 1,
              lastAt: now,
            }
            contactId = created.id
            contacts = [...contacts, created]
          }
        }

        const response: Response = {
          id: nextId(get().responses),
          surveyId: input.surveyId,
          at: now,
          durationSec: input.durationSec,
          completed: input.completed,
          source: input.source,
          contactId,
          answers: input.answers.map((a) => ({ ...a })),
        }

        set({ responses: [...get().responses, response], contacts })
        return response
      },

      removeResponse(id) {
        set({ responses: get().responses.filter((r) => r.id !== id) })
      },

      updateContact(id, patch) {
        set({ contacts: get().contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)) })
      },

      removeContact(id) {
        set({
          contacts: get().contacts.filter((c) => c.id !== id),
          responses: get().responses.map((r) => (r.contactId === id ? { ...r, contactId: null } : r)),
        })
      },

      reset() {
        set({ ...seed() })
      },
    }),
    { name: 'sv-data' }
  )
)
