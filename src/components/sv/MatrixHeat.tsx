import { useTranslation } from 'react-i18next'
import type { MatrixSummary } from '@/data/types'

interface Props {
  matrix: MatrixSummary
  color?: string
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ]
}

/** Matriz de calor: quanto mais escuro, mais respostas naquela combinação. */
export default function MatrixHeat({ matrix, color = '#465fff' }: Props) {
  const { t } = useTranslation()
  const [r, g, b] = hexToRgb(color)

  if (matrix.total === 0) {
    return <p className="text-sm text-muted">{t('results.noAnswers')}</p>
  }

  const cellOf = (row: string, column: string) =>
    matrix.cells.find((c) => c.row === row && c.column === column)

  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <table className="w-full min-w-[34rem] border-collapse text-sm">
        <thead>
          <tr>
            <th className="w-1/3 px-2 pb-2 text-left text-xs font-medium text-muted">{t('results.matrixRow')}</th>
            {matrix.columns.map((column) => (
              <th key={column} className="px-2 pb-2 text-center text-xs font-medium text-muted">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.rows.map((row) => (
            <tr key={row}>
              <th scope="row" className="py-1.5 pr-3 text-left text-sm font-medium text-body">
                <span className="block max-w-[14rem] truncate" title={row}>
                  {row}
                </span>
              </th>
              {matrix.columns.map((column) => {
                const cell = cellOf(row, column)
                const intensity = matrix.max ? (cell?.count ?? 0) / matrix.max : 0
                const strong = intensity > 0.55
                return (
                  <td key={column} className="p-1">
                    <div
                      className={`flex h-12 flex-col items-center justify-center rounded-lg text-xs font-semibold ${
                        strong ? 'text-white' : 'text-body'
                      }`}
                      style={{ backgroundColor: `rgba(${r}, ${g}, ${b}, ${0.08 + intensity * 0.85})` }}
                      title={`${row} — ${column}: ${cell?.count ?? 0} (${cell?.percent ?? 0}%)`}
                    >
                      <span>{cell?.count ?? 0}</span>
                      <span className={`text-[10px] font-normal ${strong ? 'text-white/80' : 'text-muted'}`}>
                        {cell?.percent ?? 0}%
                      </span>
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
