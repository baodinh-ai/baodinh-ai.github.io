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
      en: 'From Machine Learning to AI Agents',
    },
    description: {
      vi: 'Mình bắt đầu với vài dòng Python để đoán giá nhà. Đến cuối series, mình muốn tự làm một AI Agent biết dùng công cụ.',
      en: "An ongoing series on the foundations of modern AI, starting with classical machine learning and working toward neural networks, language models, and agents. Where possible, we'll build the models from scratch and work through the mathematics behind them.",
    },
    chapters: [
      {
        number: 1,
        title: { vi: 'Nền tảng ML', en: 'Machine learning foundations' },
        description: {
          vi: 'Máy học được gì từ một bảng số liệu? Mình thử cho nó đoán giá nhà rồi kiểm tra xem nó đoán lệch bao nhiêu.',
          en: 'Learning from data, linear regression, gradient descent, model evaluation, and classification.',
        },
      },
      {
        number: 2,
        title: { vi: 'Deep learning', en: 'Deep learning' },
        description: {
          vi: 'Mình sẽ thử viết một mạng nơ-ron nhỏ, xem nó sửa sai thế nào rồi dùng nó để phân loại ảnh.',
          en: 'Neural networks, backpropagation, the practical details of training, and convolutional networks.',
        },
      },
      {
        number: 3,
        title: { vi: 'Biểu diễn ngôn ngữ', en: 'Representing language' },
        description: {
          vi: 'Cùng là chữ “đá”, sao “đá bóng” và “nước đá” lại khác nhau? Mình sẽ tìm hiểu cách Transformer dùng những từ xung quanh để phân biệt.',
          en: 'Embeddings, attention, and the Transformer.',
        },
      },
      {
        number: 4,
        title: { vi: 'LLM', en: 'Large language models' },
        description: {
          vi: 'Mô hình ngôn ngữ lớn được huấn luyện thế nào? Nếu muốn nó trả lời dựa trên tài liệu của mình thì phải làm gì?',
          en: 'Pretraining, fine-tuning, prompting, and retrieval-augmented generation.',
        },
      },
      {
        number: 5,
        title: { vi: 'AI Agent', en: 'AI Agents' },
        description: {
          vi: 'Mình sẽ cho mô hình gọi công cụ, đọc kết quả rồi tự chọn bước tiếp theo. Cuối cùng là kiểm tra xem nó có làm đúng việc mình giao không.',
          en: 'Tool use, planning, memory, and how to evaluate an agent.',
        },
      },
    ],
  },
]

const seriesMap = new Map(seriesList.map((s) => [s.slug, s]))

export function getSeries(slug: string): SeriesDef | undefined {
  return seriesMap.get(slug)
}
