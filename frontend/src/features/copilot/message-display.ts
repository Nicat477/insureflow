// Presentation only: keep original answer and sources for conversation memory.
type DisplayMessage = { role: 'user'|'assistant'; text: string; scope?: string; sources?: readonly unknown[] }
const technicalLine = /^(?:Qwen3 · RAG · pgvector|PostgreSQL · Hybrid search|PostgreSQL · pgvector|Lokal ehtiyat kataloq|Локальный резервный каталог|Local fallback catalog)$/
export function displayMessage(m: DisplayMessage): string {
 if(m.role !== 'assistant' || m.scope !== 'knowledge') return m.text
 const text=m.text.split('\n').filter(line=>!technicalLine.test(line.trim())).join('\n')
 if(!m.sources?.length) return text
 return text.replace(/[ \t]*\[\d{1,3}\]/g,'').replace(/[ \t]+([.,;:!?])/g,'$1').replace(/^[ \t]+/gm,'').trim()
}
