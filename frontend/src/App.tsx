import { useRef, useState } from 'react'
import Portfolio from './components/portfolio/Portfolio'
import ProcessingScreen from './components/upload/ProcessingScreen'
import UploadPage from './components/upload/UploadPage'
import { ApiError, parseResume } from './services/resumeApi'
import type { ParseResult } from './types/profile'

type AppState =
  | { status: 'idle'; error: string | null }
  | { status: 'processing' }
  | { status: 'done'; result: ParseResult }

export default function App() {
  const [file, setFile] = useState<File | null>(null)
  const [state, setState] = useState<AppState>({ status: 'idle', error: null })
  const abortRef = useRef<AbortController | null>(null)

  async function generate() {
    // Guard against double clicks: only one request at a time.
    if (!file || state.status === 'processing') return

    const controller = new AbortController()
    abortRef.current = controller
    setState({ status: 'processing' })

    try {
      const result = await parseResume(file, controller.signal)
      setState({ status: 'done', result })
      window.scrollTo({ top: 0 })
    } catch (err) {
      if (err instanceof ApiError && err.code === 'CANCELLED') {
        setState({ status: 'idle', error: null })
        return
      }
      const message = err instanceof ApiError ? err.message : 'Something went wrong. Please try again.'
      setState({ status: 'idle', error: message })
    } finally {
      abortRef.current = null
    }
  }

  function cancel() {
    abortRef.current?.abort()
  }

  function startOver() {
    setFile(null)
    setState({ status: 'idle', error: null })
    window.scrollTo({ top: 0 })
  }

  function selectFile(next: File | null) {
    setFile(next)
    // Picking a different file clears the old server error.
    if (state.status === 'idle' && state.error) setState({ status: 'idle', error: null })
  }

  if (state.status === 'processing' && file) {
    return <ProcessingScreen fileName={file.name} onCancel={cancel} />
  }

  if (state.status === 'done') {
    return <Portfolio result={state.result} fileName={file?.name ?? 'resume.pdf'} onStartOver={startOver} />
  }

  return (
    <UploadPage
      file={file}
      onFileChange={selectFile}
      onGenerate={generate}
      serverError={state.status === 'idle' ? state.error : null}
    />
  )
}
