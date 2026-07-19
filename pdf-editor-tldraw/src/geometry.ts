import type { Box } from 'tldraw'
import type { PlacedPage } from './PdfEditor'

/** Does a shape's page-bounds box overlap this page's rectangle? */
export function boxOverlapsPage(box: Box, page: PlacedPage): boolean {
	return box.x < page.x + page.w && box.maxX > page.x && box.y < page.y + page.h && box.maxY > page.y
}
