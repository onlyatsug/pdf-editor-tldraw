# Editor de PDF — tldraw

Um editor de PDF simples, inspirado no [exemplo oficial do tldraw](https://tldraw.dev/examples/pdf-editor):
você abre um PDF, cada página vira uma imagem travada no canvas, você desenha/anota em cima
com as ferramentas do tldraw, e depois exporta um PDF novo já com as anotações.

## Como rodar

```bash
npm install
npm run dev
```

Abre o endereço que o Vite mostrar no terminal (normalmente `http://localhost:5173`).

## Build de produção

```bash
npm run build
npm run preview   # opcional, serve o build localmente pra conferir
```

O resultado fica em `dist/` — é estático, dá pra hospedar em qualquer lugar (Vercel, Netlify,
GitHub Pages, um bucket S3, etc).

## Como está organizado

- `src/App.tsx` — troca entre a tela de "escolher PDF" e a tela de "editar"
- `src/pdf.ts` — lê o arquivo PDF e rasteriza cada página em PNG usando `pdf.js`
- `src/PdfPicker.tsx` — tela inicial (clique ou arraste-e-solte um PDF)
- `src/PdfEditor.tsx` — monta o canvas do tldraw, cria uma imagem travada por página
- `src/ExportPdfButton.tsx` — recorta cada página (imagem + anotações) e remonta um PDF com `jsPDF`
- `src/geometry.ts` — utilitário pra saber se uma anotação pertence a qual página

## Notas técnicas

- As páginas são rasterizadas a até 2.5x de escala (limitado a ~1600px de largura) — dá pra
  ajustar em `RENDER_TARGET_WIDTH_PX` e `MAX_RENDER_SCALE` no `src/pdf.ts` se quiser mais/menos
  qualidade.
- A exportação usa `Editor.toImage()` por página (cortando pela caixa exata da página) e depois
  `jsPDF.addImage()` pra montar o PDF final, preservando o tamanho original de cada página em pt.
- Testado com `tldraw@5`, `pdfjs-dist@6`, `jspdf@2` (veja `package.json` para as versões exatas
  instaladas).
