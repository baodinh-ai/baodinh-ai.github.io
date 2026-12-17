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
        title: { vi: 'Toán nền cho ML', en: 'Mathematics for machine learning' },
        description: {
          vi: 'Vector, ma trận, đạo hàm, thống kê mô tả, xác suất và entropy: phần toán mà các mô hình phía sau thật sự dùng.',
          en: 'Vectors, matrices, derivatives, descriptive statistics, probability, and entropy: the math the later models actually use.',
        },
      },
      {
        number: 2,
        title: { vi: 'Học có giám sát', en: 'Supervised learning' },
        description: {
          vi: 'Hồi quy tuyến tính, gradient descent, overfitting và cách đánh giá mô hình, rồi logistic regression, cross-entropy và softmax.',
          en: 'Linear regression, gradient descent, overfitting and evaluation, then logistic regression, cross-entropy, and softmax regression.',
        },
      },
      {
        number: 3,
        title: { vi: 'Cây quyết định và ensemble', en: 'Decision trees and ensembles' },
        description: {
          vi: 'Decision tree, random forest, AdaBoost, gradient boosting, XGBoost, LightGBM, và giải thích mô hình bằng SHAP.',
          en: 'Decision trees, random forests, AdaBoost, gradient boosting, XGBoost, LightGBM, and explaining predictions with SHAP.',
        },
      },
      {
        number: 4,
        title: { vi: 'Học không giám sát', en: 'Unsupervised learning' },
        description: {
          vi: 'K-means, PCA, và một dự án dữ liệu bảng làm từ đầu đến cuối.',
          en: 'K-means, PCA, and an end-to-end project on tabular data.',
        },
      },
      {
        number: 5,
        title: { vi: 'Deep learning', en: 'Deep learning' },
        description: {
          vi: 'Mạng nơ-ron, lan truyền ngược, các optimizer, và mạng tích chập để phân loại ảnh.',
          en: 'Neural networks, backpropagation, optimizers, and convolutional networks.',
        },
      },
      {
        number: 6,
        title: { vi: 'Biểu diễn ngôn ngữ', en: 'Representing language' },
        description: {
          vi: 'Cùng là chữ “đá”, sao “đá bóng” và “nước đá” lại khác nhau? Embedding, attention và Transformer.',
          en: 'Embeddings, attention, and the Transformer.',
        },
      },
      {
        number: 7,
        title: { vi: 'LLM', en: 'Large language models' },
        description: {
          vi: 'Pretraining, fine-tuning, prompting, và trả lời dựa trên tài liệu (RAG).',
          en: 'Pretraining, fine-tuning, prompting, and retrieval-augmented generation.',
        },
      },
      {
        number: 8,
        title: { vi: 'AI Agent', en: 'AI Agents' },
        description: {
          vi: 'Cho mô hình gọi công cụ, lập kế hoạch, nhớ, và kiểm tra xem nó có làm đúng việc được giao không.',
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
