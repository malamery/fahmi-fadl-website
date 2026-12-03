/** Minimal builders for Lexical rich-text JSON, used by the seed. */
type Dir = 'rtl' | 'ltr'

const text = (t: string, bold = false) => ({ type: 'text', text: t, format: bold ? 1 : 0, style: '', mode: 'normal', detail: 0, version: 1 })

export const lex = (dir: Dir) => {
  const base = { direction: dir, format: '', indent: 0, version: 1 }
  return {
    p: (t: string) => ({ ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: [text(t)] }),
    h2: (t: string) => ({ ...base, type: 'heading', tag: 'h2', children: [text(t)] }),
    h3: (t: string) => ({ ...base, type: 'heading', tag: 'h3', children: [text(t)] }),
    ul: (items: string[]) => list(items, 'bullet'),
    ol: (items: string[]) => list(items, 'number'),
    doc: (...children: object[]) => ({ root: { ...base, type: 'root', children } }),
  }
  function list(items: string[], listType: 'bullet' | 'number') {
    return {
      ...base,
      type: 'list',
      listType,
      tag: listType === 'number' ? 'ol' : 'ul',
      start: 1,
      children: items.map((t, i) => ({ ...base, type: 'listitem', value: i + 1, children: [text(t)] })),
    }
  }
}
