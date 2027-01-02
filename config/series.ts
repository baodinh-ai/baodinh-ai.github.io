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
        title: { vi: 'Toán cho Machine Learning', en: 'Mathematics for Machine Learning' },
        description: {
          vi: 'Vector, ma trận, đạo hàm, thống kê mô tả, xác suất và entropy: phần toán mà các mô hình phía sau thật sự dùng.',
          en: 'Vectors, matrices, derivatives, descriptive statistics, probability, and entropy: the math the later models actually use.',
        },
      },
      {
        number: 2,
        title: { vi: 'Supervised Learning', en: 'Supervised Learning' },
        description: {
          vi: 'Linear regression, gradient descent, overfitting và cách đánh giá mô hình, rồi logistic regression, cross-entropy và softmax.',
          en: 'Linear regression, gradient descent, overfitting and evaluation, then logistic regression, cross-entropy, and softmax regression.',
        },
      },
      {
        number: 3,
        title: { vi: 'Decision Tree và Ensemble', en: 'Decision Trees and Ensembles' },
        description: {
          vi: 'Decision tree, random forest, AdaBoost, gradient boosting, XGBoost, LightGBM, và giải thích mô hình bằng SHAP.',
          en: 'Decision trees, random forests, AdaBoost, gradient boosting, XGBoost, LightGBM, and explaining predictions with SHAP.',
        },
      },
      {
        number: 4,
        title: { vi: 'Unsupervised Learning và Time Series', en: 'Unsupervised Learning and Time Series' },
        description: {
          vi: 'K-means, PCA, Gaussian mixture, và một dự án dữ liệu bảng làm từ đầu đến cuối. Phần time series mình sẽ viết sau.',
          en: 'K-means, PCA, Gaussian mixtures, and an end-to-end project on tabular data. The time series posts are still to come.',
        },
      },
      {
        number: 5,
        title: { vi: 'Huấn luyện mạng nơ-ron', en: 'Training Neural Networks' },
        description: {
          vi: 'Backpropagation, các optimizer, learning rate schedule, khởi tạo trọng số, normalization, residual connection và dropout: những thứ quyết định một mạng sâu có học được hay không.',
          en: 'Backpropagation, optimizers, learning rate schedules, initialization, normalization, residual connections, and dropout: what decides whether a deep network learns at all.',
        },
      },
      {
        number: 6,
        title: { vi: 'Convolutional Neural Network', en: 'Convolutional Neural Networks' },
        description: {
          vi: 'Cho mạng biết điểm ảnh nào nằm cạnh nhau, chuẩn hóa sau mỗi lớp, mượn một mạng đã học sẵn cho dữ liệu của mình, rồi dạy một mạng nhỏ bằng một mạng to.',
          en: 'Telling a network which pixels are neighbors, normalizing after each layer, borrowing a pretrained network for new data, then teaching a small network with a large one.',
        },
      },
      {
        number: 7,
        title: { vi: 'Sequence Model', en: 'Sequence Models' },
        description: {
          vi: 'Cắt câu thành token, đổi từ thành vector, rồi đọc cả chuỗi bằng RNN, LSTM, GRU và viết lại nó bằng seq2seq.',
          en: 'Cutting text into tokens, turning words into vectors, and reading whole sequences with RNNs, LSTMs, GRUs, and seq2seq.',
        },
      },
      {
        number: 8,
        title: { vi: 'Transformer', en: 'Transformers' },
        description: {
          vi: 'Cùng là chữ “đá”, sao “đá bóng” và “nước đá” lại khác nhau? Attention, Transformer, một GPT nhỏ, BERT và Mixture of Experts.',
          en: 'How does a word pick up meaning from its neighbors? Attention, the Transformer, a tiny GPT, BERT, and mixture of experts.',
        },
      },
      {
        number: 9,
        title: { vi: 'Vision Transformer', en: 'Vision Transformers' },
        description: {
          vi: 'Cắt ảnh thành từng mảnh rồi đọc như đọc câu: ViT và Swin Transformer. Phần nhận diện và phân vùng vật thể mình sẽ viết sau.',
          en: 'Cutting an image into patches and reading it like a sentence: ViT and the Swin Transformer. Posts on detection and segmentation are still to come.',
        },
      },
      {
        number: 10,
        title: { vi: 'Reinforcement Learning', en: 'Reinforcement Learning' },
        description: {
          vi: 'Học từ phần thưởng thay vì từ đáp án: MDP, Q-learning, DQN, policy gradient và PPO.',
          en: 'Learning from rewards instead of answers: MDPs, Q-learning, DQN, policy gradients, and PPO.',
        },
      },
      {
        number: 11,
        title: { vi: 'Large Language Model', en: 'Large Language Models' },
        description: {
          vi: 'Bên trong một LLM, cách chạy nó cho nhanh và nhẹ, cách dạy thêm, và cách cho nó đọc tài liệu của mình (RAG).',
          en: 'What is inside an LLM, how to run it fast and small, how to train it further, and how to let it read your documents (RAG).',
        },
      },
      {
        number: 12,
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
