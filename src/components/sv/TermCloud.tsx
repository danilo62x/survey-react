import { useTranslation } from 'react-i18next'
import type { TermCount } from '@/data/types'

interface Props {
  terms: TermCount[]
  samples: string[]
}

/** Termos frequentes + amostras — o "gráfico" das perguntas de texto livre. */
export default function TermCloud({ terms, samples }: Props) {
  const { t } = useTranslation()

  if (terms.length === 0 && samples.length === 0) {
    return <p className="text-sm text-muted">{t('results.noAnswers')}</p>
  }

  const max = Math.max(...terms.map((term) => term.count), 1)

  return (
    <div>
      {terms.length > 0 && (
        <>
          <p className="text-xs font-medium tracking-wide text-muted uppercase">{t('results.topTerms')}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {terms.map((term) => {
              const weight = term.count / max
              return (
                <span
                  key={term.term}
                  className="inline-flex items-center gap-1.5 rounded-full border border-themed px-3 py-1"
                  style={{
                    fontSize: `${12 + Math.round(weight * 5)}px`,
                    backgroundColor: `rgba(70, 95, 255, ${0.06 + weight * 0.16})`,
                  }}
                >
                  <span className="text-body">{term.term}</span>
                  <span className="text-xs tabular-nums text-muted">{term.count}</span>
                </span>
              )
            })}
          </div>
        </>
      )}

      {samples.length > 0 && (
        <>
          <p className="mt-6 text-xs font-medium tracking-wide text-muted uppercase">{t('results.samples')}</p>
          <ul className="mt-3 flex flex-col gap-2">
            {samples.map((sample, i) => (
              <li
                key={`${sample}-${i}`}
                className="rounded-xl border border-themed px-4 py-3 text-sm break-words text-body"
              >
                “{sample}”
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
