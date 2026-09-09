import { memo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeRaw from 'rehype-raw'
import type { Components } from 'react-markdown'
import { CodeBlock } from './CodeBlock'

const components: Components = {
  code(props) {
    const { className, children, ...rest } = props
    // A fenced block with no language (```text```) also lacks a className,
    // so className alone can't distinguish it from inline `code`. Inline
    // code spans never contain a literal newline, so fall back to that.
    const isInline = !className && !String(children).includes('\n')
    if (isInline) {
      return (
        <code className={className} {...rest}>
          {children}
        </code>
      )
    }
    return <CodeBlock className={className}>{children}</CodeBlock>
  },
  pre(props) {
    return <>{props.children}</>
  },
  a(props) {
    return <a {...props} target="_blank" rel="noopener noreferrer" />
  },
}

interface MarkdownViewerProps {
  content: string
}

export const MarkdownViewer = memo(function MarkdownViewer({
  content,
}: MarkdownViewerProps) {
  return (
    <div className="md-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeRaw, rehypeKatex]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
})
