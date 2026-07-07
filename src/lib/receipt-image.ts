// Renders the live receipt DOM to a PNG, entirely client-side: clone the node,
// inline the page's stylesheets into an SVG <foreignObject>, rasterize on a
// canvas, and hand back a Blob for the clipboard or a download.

const XHTML_NS = 'http://www.w3.org/1999/xhtml'

function collectCss(): string {
  const chunks: string[] = []
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      for (const rule of Array.from(sheet.cssRules)) chunks.push(rule.cssText)
    } catch {
      // cross-origin stylesheet — nothing of ours lives there
    }
  }
  return chunks.join('\n')
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('could not rasterize receipt'))
    img.src = url
  })
}

export interface SnapshotOptions {
  /** CSS selectors removed from the clone (e.g. buttons that shouldn't print) */
  omit?: string[]
  /** device-pixel multiplier for the PNG */
  scale?: number
  /** paper-colored margin around the receipt, in CSS px */
  pad?: number
}

export async function elementToPngBlob(
  el: HTMLElement,
  { omit = [], scale = 2, pad = 28 }: SnapshotOptions = {},
): Promise<Blob> {
  const width = Math.ceil(el.getBoundingClientRect().width)
  let height = Math.ceil(el.getBoundingClientRect().height)

  const clone = el.cloneNode(true) as HTMLElement
  for (const selector of omit) {
    for (const doomed of Array.from(clone.querySelectorAll(selector))) {
      const live = el.querySelector(selector)
      if (live instanceof HTMLElement) {
        const { marginTop, marginBottom } = getComputedStyle(live)
        height -= live.offsetHeight + parseFloat(marginTop) + parseFloat(marginBottom)
      }
      doomed.remove()
    }
  }

  // Wrap in an XHTML div so XMLSerializer emits namespace-correct markup, and
  // ship the whole stylesheet along — :root rules land on the SVG root, so the
  // CSS custom properties and rem sizing resolve exactly as on the page.
  const wrapper = document.createElementNS(XHTML_NS, 'div')
  const style = document.createElementNS(XHTML_NS, 'style')
  style.textContent = collectCss()
  wrapper.appendChild(style)
  wrapper.appendChild(clone)

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
    `<foreignObject width="100%" height="100%">` +
    new XMLSerializer().serializeToString(wrapper) +
    `</foreignObject></svg>`

  // Data URI, not a blob URL: Chromium taints the canvas when a foreignObject
  // SVG arrives via blob URL, which blocks toBlob(); data URIs stay clean.
  const img = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)
  const canvas = document.createElement('canvas')
  canvas.width = (width + pad * 2) * scale
  canvas.height = (height + pad * 2) * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')
  const page =
    getComputedStyle(document.documentElement).getPropertyValue('--page').trim() || '#f2ead9'
  ctx.fillStyle = page
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.scale(scale, scale)
  ctx.drawImage(img, pad, pad, width, height)
  return await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG encoding failed'))), 'image/png'),
  )
}

/**
 * Copy the element to the clipboard as a PNG; if the Clipboard API can't take
 * images (Firefox without the flag, insecure contexts), download it instead.
 * Returns which path was taken.
 */
export async function copyElementAsImage(
  el: HTMLElement,
  filename: string,
  options?: SnapshotOptions,
): Promise<'copied' | 'downloaded'> {
  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    try {
      // Pass the promise itself — Safari requires the ClipboardItem to be
      // constructed synchronously within the user gesture.
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': elementToPngBlob(el, options) }),
      ])
      return 'copied'
    } catch {
      // fall through to download
    }
  }
  const blob = await elementToPngBlob(el, options)
  const blobUrl = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = blobUrl
  a.download = filename
  a.click()
  URL.revokeObjectURL(blobUrl)
  return 'downloaded'
}
