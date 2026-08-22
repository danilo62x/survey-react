import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Survey } from '@/data/types'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase'
import QrCode from './QrCode'

interface Props {
  survey: Survey
}

/** Link público, código de leitura e trecho para incorporar. */
export default function ShareBox({ survey }: Props) {
  const { t } = useTranslation()
  const notify = useUiStore((s) => s.notifySuccess)
  const [copied, setCopied] = useState<string | null>(null)

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://sondagem.app'
  const link = `${origin}/f/${survey.slug}`
  const embed = `<iframe src="${link}" width="100%" height="640" frameborder="0" title="${survey.title}"></iframe>`

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Navegador sem permissão de área de transferência: seguimos com o aviso.
    }
    setCopied(key)
    notify(t('share.copied'))
    setTimeout(() => setCopied(null), 2000)
  }

  const box = 'surface-card rounded-2xl border p-5 md:p-6'

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className={`${box} lg:col-span-2`}>
        <h3 className="text-base font-semibold text-heading">{t('share.linkTitle')}</h3>
        <p className="mt-1 text-sm text-muted">{t('share.linkDesc')}</p>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            readOnly
            value={link}
            aria-label={t('share.linkTitle')}
            className="focus-ring min-w-0 flex-1 rounded-lg border border-themed bg-gray-50 px-3.5 py-2.5 text-sm text-body dark:bg-gray-900/40"
          />
          <button
            type="button"
            onClick={() => copy(link, 'link')}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name={copied === 'link' ? 'check' : 'copy'} size={16} />
            {copied === 'link' ? t('share.copiedShort') : t('common.copy')}
          </button>
        </div>

        <h3 className="mt-8 text-base font-semibold text-heading">{t('share.embedTitle')}</h3>
        <p className="mt-1 text-sm text-muted">{t('share.embedDesc')}</p>
        <textarea
          readOnly
          rows={3}
          value={embed}
          aria-label={t('share.embedTitle')}
          className="focus-ring mt-4 w-full resize-none rounded-lg border border-themed bg-gray-50 px-3.5 py-2.5 font-mono text-xs text-body dark:bg-gray-900/40"
        />
        <button
          type="button"
          onClick={() => copy(embed, 'embed')}
          className="mt-3 inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name={copied === 'embed' ? 'check' : 'code'} size={16} />
          {copied === 'embed' ? t('share.copiedShort') : t('share.copyEmbed')}
        </button>
      </div>

      <div className={`${box} flex flex-col items-center text-center`}>
        <h3 className="text-base font-semibold text-heading">{t('share.qrTitle')}</h3>
        <p className="mt-1 text-sm text-muted">{t('share.qrDesc')}</p>
        <div className="mt-5">
          <QrCode value={link} />
        </div>
        <a
          href={link}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="external-link" size={16} />
          {t('share.openForm')}
        </a>
      </div>
    </div>
  )
}
