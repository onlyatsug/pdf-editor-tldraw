import { useCallback, useRef, useState } from 'react'
import { loadPdf, type PdfFile } from './pdf'

export type Pdf = PdfFile

export function PdfPicker({ onOpenPdf }: { onOpenPdf: (pdf: Pdf) => void }) {
	const [dragging, setDragging] = useState(false)
	const [error, setError] = useState('')
	const [loading, setLoading] = useState(false)
	const inputRef = useRef<HTMLInputElement>(null)

	const handleFile = useCallback(
		async (file: File | undefined | null) => {
			if (!file) return
			if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
				setError('Isso não parece um arquivo PDF. Tente outro arquivo.')
				return
			}
			setError('')
			setLoading(true)
			try {
				const pdf = await loadPdf(file)
				onOpenPdf(pdf)
			} catch (err) {
				console.error(err)
				setError('Não consegui ler esse PDF. O arquivo pode estar corrompido ou protegido.')
			} finally {
				setLoading(false)
			}
		},
		[onOpenPdf]
	)

	return (
		<div className="PickerWrap">
			<div className="PickerCard">
				<h1>Editor de PDF</h1>
				<p className="sub">Abra um PDF e desenhe, anote ou marque em cima dele usando o tldraw.</p>
				<div
					className={'Dropzone' + (dragging ? ' drag' : '')}
					onClick={() => inputRef.current?.click()}
					onDragOver={(e) => {
						e.preventDefault()
						setDragging(true)
					}}
					onDragLeave={() => setDragging(false)}
					onDrop={(e) => {
						e.preventDefault()
						setDragging(false)
						handleFile(e.dataTransfer.files?.[0])
					}}
				>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6}>
						<path d="M12 16V4M12 4l-4 4M12 4l4 4" strokeLinecap="round" strokeLinejoin="round" />
						<path
							d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
					<div className="primary">Clique para escolher um PDF</div>
					<div className="secondary">ou arraste e solte o arquivo aqui</div>
					<input
						ref={inputRef}
						type="file"
						accept="application/pdf,.pdf"
						style={{ display: 'none' }}
						onChange={(e) => handleFile(e.target.files?.[0])}
					/>
				</div>
				{loading && (
					<div className="PickerLoading">
						<span className="Spinner" /> Processando o PDF…
					</div>
				)}
				{error && <div className="PickerError">{error}</div>}
			</div>
		</div>
	)
}
