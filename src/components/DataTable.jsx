const cell = 'py-3 pr-6 align-top text-left'

export default function DataTable({ caption, columns, rows }) {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full text-sm leading-relaxed border-collapse ${columns.length > 2 ? 'min-w-[36rem]' : ''}`}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b-2 border-ink">
            {columns.map((c) => <th key={c} scope="col" className={`${cell} font-medium`}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(([head, ...rest], i) => (
            <tr key={i} className="border-b border-rule">
              <th scope="row" className={`${cell} font-medium`}>{head}</th>
              {rest.map((value, j) => <td key={j} className={`${cell} text-ink-muted`}>{value}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
