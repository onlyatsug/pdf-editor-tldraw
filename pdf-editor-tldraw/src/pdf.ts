import * as pdfjsLib from 'pdfjs-dist'
// Vite handles this ?url import and gives us a hashed, hosted URL for the worker file.
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

const RENDER_TARGET_WIDTH_PX = 1600 // cap raster width for perf/quality balance
const MAX_RENDER_SCALE = 2.5

export interface PdfPage {
	src: string // data URL (PNG) of the rendered page
	pixelWidth: number
	pixelHeight: number
	/** Original page size in PDF points (72dpi), used to rebuild the PDF at export time. */
	pointWidth: number
	pointHeight: number
}

export interface PdfFile {
	name: string
	pages: PdfPage[]
}

/** Reads a File, rasterizes every page to a PNG data URL via pdf.js. */
export async function loadPdf(file: File): Promise<PdfFile> {
	const buffer = await file.arrayBuffer()
	const doc = await pdfjsLib.getDocument({ data: buffer }).promise

	const pages: PdfPage[] = []

	for (let i = 1; i <= doc.numPages; i++) {
		const page = await doc.getPage(i)
		const baseViewport = page.getViewport({ scale: 1 }) // points
		const scale = Math.min(MAX_RENDER_SCALE, RENDER_TARGET_WIDTH_PX / baseViewport.width)
		const viewport = page.getViewport({ scale })

		const canvas = document.createElement('canvas')
		canvas.width = Math.ceil(viewport.width)
		canvas.height = Math.ceil(viewport.height)

		await page.render({ canvas, viewport }).promise

		pages.push({
			src: canvas.toDataURL('image/png'),
			pixelWidth: canvas.width,
			pixelHeight: canvas.height,
			pointWidth: baseViewport.width,
			pointHeight: baseViewport.height,
		})

		// Help the GC along on large documents.
		canvas.width = 0
		canvas.height = 0
	}

	return { name: file.name.replace(/\.pdf$/i, ''), pages }
}
