const hoursFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function formatHours(hours) {
  return `${hoursFormat.format(Number(hours))} h per week`
}

export function formatDate(value) {
  return dateFormat.format(new Date(value))
}

export function pluralize(count, word) {
  return `${count} ${count === 1 ? word : `${word}s`}`
}
