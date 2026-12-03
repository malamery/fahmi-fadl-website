import type { SerializedEditorState, SerializedLexicalNode } from '@payloadcms/richtext-lexical/lexical'

type SerializedHeadingNode = SerializedLexicalNode & { tag: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'; children: SerializedLexicalNode[] }
import {
  RichText as LexicalRichText,
  type JSXConvertersFunction,
} from '@payloadcms/richtext-lexical/react'

/** Plain text of a lexical node (for heading ids and the table of contents). */
function nodeText(node: unknown): string {
  if (!node || typeof node !== 'object') return ''
  const n = node as { text?: string; children?: unknown[] }
  return (n.text ?? '') + (n.children ?? []).map(nodeText).join('')
}

/** Stable, Arabic-safe anchor id. */
export function headingId(text: string): string {
  return (
    'h-' +
    text
      .trim()
      .replace(/[\s‌]+/g, '-')
      .replace(/[^\p{L}\p{N}-]/gu, '')
      .slice(0, 60)
  )
}

export function extractToc(data: SerializedEditorState | null | undefined): { id: string; text: string }[] {
  const children = (data?.root?.children ?? []) as unknown as { type: string; tag?: string }[]
  return children
    .filter((c) => c.type === 'heading' && c.tag === 'h2')
    .map((c) => {
      const text = nodeText(c)
      return { id: headingId(text), text }
    })
}

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  heading: ({ node, nodesToJSX }) => {
    const h = node as unknown as SerializedHeadingNode
    const Tag = h.tag
    const children = nodesToJSX({ nodes: h.children })
    return <Tag id={headingId(nodeText(h))}>{children}</Tag>
  },
})

export function RichText({ data, className = '' }: { data?: SerializedEditorState | null; className?: string }) {
  if (!data) return null
  return <LexicalRichText data={data} converters={converters} className={`prose-ff ${className}`} disableContainer={false} />
}
