import { useCallback, useRef, useState } from 'react'
import { AssetRecordType, createShapeId, Editor, Tldraw } from 'tldraw'
import type { TLShapeId } from 'tldraw'
import type { Pdf } from './PdfPicker'
import { ExportPdfButton } from './ExportPdfButton'

const PAGE_GAP = 60

export interface PlacedPage {
	shapeId: TLShapeId
	x: number
	y: number
	w: number
	h: number
	pointWidth: number
	pointHeight: number
}

export function PdfEditor({ pdf, onBack }: { pdf: Pdf; onBack: () => void }) {
	const editorRef = useRef<Editor | null>(null)
	const [pages, setPages] = useState<PlacedPage[]>([])

	const handleMount = useCallback(
		(editor: Editor) => {
			editorRef.current = editor

			const maxWidth = Math.max(...pdf.pages.map((p) => p.pixelWidth))
			let y = 0
			const placed: PlacedPage[] = []

			for (const page of pdf.pages) {
				const shapeId = createShapeId()
				const assetId = AssetRecordType.createId()
				const x = (maxWidth - page.pixelWidth) / 2

				editor.createAssets([
					AssetRecordType.create({
						id: assetId,
						type: 'image',
						props: {
							name: 'page.png',
							src: page.src,
							w: page.pixelWidth,
							h: page.pixelHeight,
							mimeType: 'image/png',
							isAnimated: false,
						},
						meta: {},
					}),
				])

				editor.createShapes([
					{
						id: shapeId,
						type: 'image',
						x,
						y,
						isLocked: true,
						props: { w: page.pixelWidth, h: page.pixelHeight, assetId },
					},
				])

				placed.push({
					shapeId,
					x,
					y,
					w: page.pixelWidth,
					h: page.pixelHeight,
					pointWidth: page.pointWidth,
					pointHeight: page.pointHeight,
				})

				y += page.pixelHeight + PAGE_GAP
			}

			setPages(placed)

			requestAnimationFrame(() => {
				editor.zoomToFit({ animation: { duration: 0 } })
				editor.setCurrentTool('draw')
			})
		},
		[pdf]
	)

	return (
		<div className="EditorWrap">
			<div className="Toolbar">
				<div className="group">
					<button className="TbBtn" onClick={onBack}>
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
							<path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
						</svg>
						Novo PDF
					</button>
					<div className="FilenamePill" title={pdf.name}>
						{pdf.name}.pdf
					</div>
				</div>
				<div className="group">
					<ExportPdfButton editorRef={editorRef} pages={pages} name={pdf.name} />
				</div>
			</div>
			<Tldraw onMount={handleMount} />
		</div>
	)
}
