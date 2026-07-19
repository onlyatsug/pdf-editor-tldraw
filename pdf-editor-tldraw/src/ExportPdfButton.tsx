import { jsPDF } from 'jspdf'
import { useCallback, useState } from 'react'
import { Box } from 'tldraw'
import type { Editor } from 'tldraw'
import type { PlacedPage } from './PdfEditor'
import { boxOverlapsPage } from './geometry'

export function ExportPdfButton({
	editorRef,
	pages,
	name,
}: {
	editorRef: React.RefObject<Editor | null>
	pages: PlacedPage[]
	name: string
}) {
	const [exporting, setExporting] = useState(false)
	const [toast, setToast] = useState('')

	const showToast = useCallback((msg: string, ms = 2600) => {
		setToast(msg)
		if (ms) setTimeout(() => setToast(''), ms)
	}, [])

	const handleExport = useCallback(async () => {
		const editor = editorRef.current
		if (!editor || pages.length === 0) return

		setExporting(true)
		try {
			const allShapeIds = Array.from(editor.getCurrentPageShapeIds())
			const shapeBoxes = allShapeIds
				.map((id) => ({ id, box: editor.getShapePageBounds(id) }))
				.filter((s): s is { id: (typeof allShapeIds)[number]; box: Box } => !!s.box)

			const first = pages[0]
			const doc = new jsPDF({
				unit: 'pt',
				format: [first.pointWidth, first.pointHeight],
				orientation: first.pointWidth > first.pointHeight ? 'l' : 'p',
			})

			for (let i = 0; i < pages.length; i++) {
				const page = pages[i]
				const pageBox = new Box(page.x, page.y, page.w, page.h)

				const idsInPage = shapeBoxes
					.filter(({ box }) => boxOverlapsPage(box, page))
					.map(({ id }) => id)

				const { blob } = await editor.toImage(idsInPage.length ? idsInPage : [page.shapeId], {
					format: 'png',
					background: true,
					bounds: pageBox,
					padding: 0,
					scale: 1,
				})
				const dataUrl = await blobToDataUrl(blob)

				if (i > 0) {
					doc.addPage([page.pointWidth, page.pointHeight], page.pointWidth > page.pointHeight ? 'l' : 'p')
				}
				doc.addImage(dataUrl, 'PNG', 0, 0, page.pointWidth, page.pointHeight)
			}

			doc.save(`${name || 'documento'}-anotado.pdf`)
			showToast('PDF exportado com sucesso.')
		} catch (err) {
			console.error(err)
			showToast('Não consegui exportar o PDF. Veja o console para detalhes.', 3400)
		} finally {
			setExporting(false)
		}
	}, [editorRef, pages, name, showToast])

	return (
		<>
			<button className="TbBtn primary" onClick={handleExport} disabled={exporting || pages.length === 0}>
				{exporting ? (
					<>
						<span className="Spinner light" /> Exportando…
					</>
				) : (
					<>
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
							<path d="M12 4v12M12 16l-4-4M12 16l4-4" strokeLinecap="round" strokeLinejoin="round" />
							<path
								d="M4 18v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						</svg>
						Exportar PDF
					</>
				)}
			</button>
			<div className={'Toast' + (toast ? ' show' : '')}>{toast || ''}</div>
		</>
	)
}

function blobToDataUrl(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader()
		reader.onload = () => resolve(reader.result as string)
		reader.onerror = reject
		reader.readAsDataURL(blob)
	})
}
