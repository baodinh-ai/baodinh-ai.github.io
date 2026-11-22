/**
 * Khai báo series. Mỗi series có slug, tên, mô tả và danh sách chương.
 * Thêm series mới ở đây rồi chạy `npm run cms:sync` để Pages CMS có lựa chọn mới.
 */

type Localized = { vi: string; en: string }

export type ChapterDef = {
  number: number
  title: Localized
  description: Localized
}

export type SeriesDef = {
  slug: string
  title: Localized
  description: Localized
  chapters: ChapterDef[]
}

export const seriesList: SeriesDef[] = [
  {
    slug: 'ml-den-agent',
    title: {
      vi: 'Từ ML cơ bản đến AI Agent',
      en: 'From ML basics to AI agents',
    },
    description: {
      vi: 'Series dạy học đi từ nền tảng machine learning lên deep learning, Transformer, LLM và AI Agent. Mỗi bài có code chạy được hoặc nguồn dẫn rõ ràng.',
      en: 'A teaching series from machine learning foundations to deep learning, Transformers, LLMs and AI agents, with runnable code or clear sources in every post.',
    },
    chapters: [
      {
        number: 1,
        title: { vi: 'Nền tảng ML', en: 'ML foundations' },
        description: {
          vi: 'Học từ dữ liệu, hồi quy tuyến tính, gradient descent, đánh giá mô hình, phân loại.',
          en: 'Learning from data, linear regression, gradient descent, evaluation, classification.',
        },
      },
      {
        number: 2,
        title: { vi: 'Deep learning', en: 'Deep learning' },
        description: {
          vi: 'Mạng nơ-ron, backpropagation, mẹo huấn luyện, CNN.',
          en: 'Neural networks, backpropagation, training tricks, CNNs.',
        },
      },
      {
        number: 3,
        title: { vi: 'Biểu diễn ngôn ngữ', en: 'Representing language' },
        description: {
          vi: 'Embedding, attention, Transformer.',
          en: 'Embeddings, attention, Transformers.',
        },
      },
      {
        number: 4,
        title: { vi: 'LLM', en: 'LLMs' },
        description: {
          vi: 'Pretraining, fine-tuning, prompting, RAG và truy hồi.',
          en: 'Pretraining, fine-tuning, prompting, RAG and retrieval.',
        },
      },
      {
        number: 5,
        title: { vi: 'AI Agent', en: 'AI agents' },
        description: {
          vi: 'Tool use, lập kế hoạch, bộ nhớ, đánh giá agent.',
          en: 'Tool use, planning, memory, evaluating agents.',
        },
      },
    ],
  },
]

const seriesMap = new Map(seriesList.map((s) => [s.slug, s]))

export function getSeries(slug: string): SeriesDef | undefined {
  return seriesMap.get(slug)
}
