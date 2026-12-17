// Keep in line with MAX_UPLOAD_MB on the backend (default 5).
export const MAX_FILE_MB = 5

/** Returns an error message, or null if the file looks fine. The backend checks again. */
export function validateResumeFile(file: File): string | null {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (!isPdf) {
    return 'Only PDF files are supported. Please choose a .pdf resume.'
  }
  if (file.size === 0) {
    return 'This file is empty. Please choose another PDF.'
  }
  if (file.size > MAX_FILE_MB * 1024 * 1024) {
    return `This file is ${formatFileSize(file.size)}. The maximum size is ${MAX_FILE_MB} MB.`
  }
  return null
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
