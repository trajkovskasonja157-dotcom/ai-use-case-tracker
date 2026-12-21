// Horizontal bar chart with a label and a value on every bar. Single series,
// so every bar is royal blue and there is no legend. Screen readers get the
// same numbers as a table. `columns` sets the value column width, so that
// every bar in one chart ends at the same place.
export default function BarList({
  items,
  caption,
  labelHeader,
  valueHeader,
  columns = 'sm:grid-cols-[minmax(8rem,11rem)_1fr_4rem]',
}) {
  const max = Math.max(0, ...items.map((item) => item.value))

  return (
    <figure>
      <ul aria-hidden="true" className="space-y-3">
        {items.map((item) => {
          const width = max > 0 ? (item.value / max) * 100 : 0
          return (
            <li
              key={item.key}
              className={`grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 ${columns}`}
            >
              <span className="flex min-w-0 items-center gap-2 font-medium">
                {item.prefix && (
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sky-soft text-xs font-bold text-royal">
                    {item.prefix}
                  </span>
                )}
                <span className="truncate">{item.label}</span>
              </span>
              <span className="col-span-2 row-start-2 h-3 rounded-full bg-ice sm:col-span-1 sm:row-start-1 sm:col-start-2">
                {width > 0 && (
                  <span
                    className="block h-full min-w-1.5 rounded-full bg-royal"
                    style={{ width: `${width}%` }}
                  />
                )}
              </span>
              <span className="text-right text-sm font-semibold whitespace-nowrap tabular-nums sm:col-start-3">
                {item.valueLabel}
              </span>
            </li>
          )
        })}
      </ul>
      <table className="sr-only">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{labelHeader}</th>
            <th scope="col">{valueHeader}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.key}>
              <th scope="row">{item.prefix ? `${item.prefix}. ${item.label}` : item.label}</th>
              <td>{item.valueLabel}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
