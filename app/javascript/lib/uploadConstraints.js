export const ALLOWED_EXTENSIONS = [
  'csv', 'pdf', 'xlsx', 'md', 'properties', 'xls',
  'vtt', 'html', 'txt', 'htm', 'docx', 'mdx', 'markdown',
]
export const MAX_FILE_SIZE = 15 * 1024 * 1024 // 15 MB
export const MAX_FILES_PER_BATCH = 5

export const ACCEPT = {
  'text/plain': ['.txt', '.md', '.markdown', '.mdx', '.properties', '.vtt'],
  'text/csv': ['.csv'],
  'text/html': ['.html', '.htm'],
  'application/pdf': ['.pdf'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
}

export function extensionOf(filename) {
  const i = filename.lastIndexOf('.')
  return i === -1 ? '' : filename.slice(i + 1).toLowerCase()
}

export const TEXT_PREVIEW_EXTENSIONS = [
  'txt', 'md', 'mdx', 'markdown', 'csv', 'properties', 'vtt', 'html', 'htm',
]

export function clientPreviewKind(filename) {
  const ext = extensionOf(filename)
  if (TEXT_PREVIEW_EXTENSIONS.includes(ext)) return 'text'
  if (ext === 'pdf') return 'pdf'
  return 'none'
}
export function rejectionMessage(error) {
  switch (error.code) {
    case 'file-invalid-type':
      return 'file type not allowed'
    case 'file-too-large':
      return 'exceeds 15MB'
    case 'too-many-files':
      return `up to ${MAX_FILES_PER_BATCH} files per upload`
    default:
      return error.message
  }
}
