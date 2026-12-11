// Format a salary like 1200000 -> "1.2M", 50000 -> "50K"
export const formatSalary = (salary) => {
  const value = Number(salary)
  if (!Number.isFinite(value)) return '-'
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}

// Convert an HTML string (from the rich text editor) to plain text
export const stripHtml = (html = '') => {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim()
}

// Shorten text to a maximum length, adding an ellipsis
export const truncate = (text = '', max = 150) =>
  text.length > max ? text.slice(0, max).trimEnd() + '…' : text
