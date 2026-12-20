import 'katex/dist/katex.min.css'
import type { ComponentProps, ReactNode } from 'react'
import * as runtime from 'react/jsx-runtime'
import type { Lang } from '@/config/site'
import { getDictionary } from '@/i18n'
import { Callout, Cite, Steps, type CalloutType } from './callout'
import { Chart } from './chart'
import { CopyButton } from './copy-button'
import { Figure, Gallery, Video } from './figure'
import { Mermaid } from './mermaid'
import { Visual, type VisualBlock } from './visual'

type MDXComponents = Record<string, (props: never) => ReactNode>

/** Velite biên dịch MDX thành thân hàm; chạy lúc build để lấy component. */
function getMDXComponent(code: string) {
  const fn = new Function(code)
  return fn({ ...runtime }).default as (props: { components?: MDXComponents }) => ReactNode
}

function createComponents(lang: Lang, visuals: VisualBlock[]): MDXComponents {
  const dict = getDictionary(lang)
  return {
    // Khối code của rehype-pretty-code: bọc thêm khung và nút sao chép.
    figure: (props: ComponentProps<'figure'> & { 'data-rehype-pretty-code-figure'?: string }) => {
      if (props['data-rehype-pretty-code-figure'] === undefined) return <figure {...props} />
      return (
        <div className="code-block">
          <figure {...props} />
          <CopyButton label={dict.code.copy} doneLabel={dict.code.copied} />
        </div>
      )
    },
    table: (props: ComponentProps<'table'>) => (
      <div className="table-wrap" tabIndex={0}>
        <table {...props} />
      </div>
    ),
    a: ({ href = '', ...props }: ComponentProps<'a'>) => {
      const external = /^https?:\/\//.test(href)
      return <a href={href} {...props} {...(external ? { rel: 'noopener' } : {})} />
    },
    Callout: (props: { type?: CalloutType; title?: string; children?: ReactNode }) => <Callout lang={lang} {...props} />,
    Figure,
    Gallery,
    Video,
    Cite,
    Steps,
    Mermaid,
    Chart: (props: ComponentProps<typeof Chart>) => (
      <Chart lang={lang} {...props} />
    ),
    Visual: ({ id }: { id: string }) => <Visual id={id} visuals={visuals} lang={lang} />,
  } as unknown as MDXComponents
}

export function MDXContent({ code, lang, visuals = [] }: { code: string; lang: Lang; visuals?: VisualBlock[] }) {
  // Nội dung MDX đã biên dịch là một hàm thuần (không hook) → gọi trực tiếp, chỉ chạy một lần lúc build.
  const render = getMDXComponent(code)
  return render({ components: createComponents(lang, visuals) })
}
