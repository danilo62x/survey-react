import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AnswerValue, Survey } from '@/data/types'
import {
  type AnswerMap,
  firstQuestionIndex,
  mapToAnswers,
  nextQuestionIndex,
  previousQuestionIndex,
  reachableQuestions,
  ordered,
} from '@/data/query'

interface FillingState {
  /** Formulário que está sendo preenchido — troca de slug zera o rascunho. */
  slug: string | null
  /** Índice da pergunta atual dentro de `survey.questions` ordenado. */
  index: number
  answers: AnswerMap
  startedAt: string | null
  /** Marcado ao enviar; a tela de agradecimento lê daqui. */
  submitted: boolean
  submittedAnswers: AnswerMap

  start: (survey: Survey) => void
  setAnswer: (questionId: string, value: AnswerValue) => void
  goNext: (survey: Survey) => void
  goBack: (survey: Survey) => void
  submit: (survey: Survey) => { answers: ReturnType<typeof mapToAnswers>; durationSec: number }
  restart: () => void
  isLast: (survey: Survey) => boolean
  progress: (survey: Survey) => { current: number; total: number; percent: number }
}

export const useFillingStore = create<FillingState>()(
  persist(
    (set, get) => ({
      slug: null,
      index: 0,
      answers: {},
      startedAt: null,
      submitted: false,
      submittedAnswers: {},

      start(survey) {
        if (get().slug === survey.slug && !get().submitted) {
          // Retoma o rascunho persistido do mesmo formulário.
          if (get().startedAt === null) set({ startedAt: new Date().toISOString() })
          return
        }
        set({
          slug: survey.slug,
          index: firstQuestionIndex(survey, {}),
          answers: {},
          startedAt: new Date().toISOString(),
          submitted: false,
          submittedAnswers: {},
        })
      },

      setAnswer(questionId, value) {
        set({ answers: { ...get().answers, [questionId]: value } })
      },

      goNext(survey) {
        const next = nextQuestionIndex(survey, get().index, get().answers)
        set({ index: Math.min(next, ordered(survey.questions).length) })
      },

      goBack(survey) {
        set({ index: previousQuestionIndex(survey, get().index, get().answers) })
      },

      submit(survey) {
        const started = get().startedAt ? new Date(get().startedAt as string).getTime() : Date.now()
        const durationSec = Math.max(20, Math.round((Date.now() - started) / 1000))
        const answers = mapToAnswers(get().answers)
        set({ submitted: true, submittedAnswers: { ...get().answers }, index: ordered(survey.questions).length })
        return { answers, durationSec }
      },

      restart() {
        set({ slug: null, index: 0, answers: {}, startedAt: null, submitted: false, submittedAnswers: {} })
      },

      isLast(survey) {
        const next = nextQuestionIndex(survey, get().index, get().answers)
        return next >= ordered(survey.questions).length
      },

      /** Só as perguntas alcançáveis contam na barra de progresso. */
      progress(survey) {
        const path = reachableQuestions(survey, get().answers)
        const qs = ordered(survey.questions)
        const currentId = qs[get().index]?.id
        const at = path.findIndex((q) => q.id === currentId)
        const total = Math.max(1, path.length)
        const current = at === -1 ? total : at + 1
        return { current, total, percent: Math.round(((current - 1) / total) * 100) }
      },
    }),
    {
      name: 'sv-filling',
      partialize: (s) => ({
        slug: s.slug,
        index: s.index,
        answers: s.answers,
        startedAt: s.startedAt,
        submitted: s.submitted,
        submittedAnswers: s.submittedAnswers,
      }),
    }
  )
)
