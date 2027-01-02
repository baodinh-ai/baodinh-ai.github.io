# Đề xuất danh sách bài mới cho series Từ ML cơ bản đến AI Agent

Đề xuất và được duyệt ngày 31/12/2026.

**Đã làm:** đổi tên, chia lại 12 chương ở cả hai ngôn ngữ; viết cụm optimizer (Momentum và Nesterov; AdaGrad, RMSProp và Adam; Learning Rate Schedule; thêm AdamW vào bài Dropout và Weight Decay); viết cụm normalization (viết lại Batch Normalization; bài mới LayerNorm, InstanceNorm và GroupNorm); viết cụm RNN (viết lại RNN và Backpropagation Through Time; bài mới LSTM và GRU, Seq2Seq và Bahdanau Attention); viết bốn bài mới Knowledge Distillation, Mixture of Experts, Vision Transformer và Swin Transformer. **Chưa làm:** các bài mới và bài viết sâu lại khác. Bốn bài chờ viết lại đang mang tên tạm, khớp với nội dung hiện có: SHAP; Semantic Search; KV Cache; Policy Gradient cho Language Model. Khi viết xong thì đổi sang tên trong danh sách dưới đây.

Claude và GPT-6.3-Astra (qua Codex) lập hai bản độc lập từ cùng dữ liệu: 75 bài hiện có và chương trình AIO2026 (Module 0–6 có lịch từng buổi, Module 7–10 mới có tên chủ đề). Sau đó gộp lại và phản biện một vòng.

## 1. Tóm tắt

| | Số bài |
| --- | --- |
| Hiện có | 75 |
| Bài mới hoàn toàn | 24 |
| Bài tách ra từ bài cũ | 7 |
| **Tổng, 12 chương** | **106** |

Trong 75 bài cũ: 55 bài chỉ đổi tên, 19 bài viết sâu lại, 1 bài giữ nguyên. Không xóa bài nào, slug cũ giữ hết. Tám bài có dấu † là nhánh mở rộng, bỏ qua vẫn đọc tiếp được.

## 2. Danh sách hiện tại sai ở đâu

1. **Độ chi tiết lệch.** Cây và ensemble có 8 bài riêng, còn RNN, LSTM và mô hình ngôn ngữ dồn vào một bài (#49), GRU chỉ được nhắc tên. Cả reinforcement learning chỉ có một bài (#61).
2. **Mỗi bài đi sâu một góc rồi dừng.** #38 chứng minh tốc độ hội tụ của momentum rất kỹ nhưng không có RMSProp, AdaGrad. #40 suy đạo hàm qua BatchNorm nhưng không có InstanceNorm, GroupNorm.
3. **Thiếu hẳn:** MoE, Vision Transformer, Swin, distillation, seq2seq, MDP/Bellman, Q-learning, DQN, PPO, DPO, multi-agent, time series.
4. **Kiến thức bị giấu.** Speculative decoding nằm trong bài Agent Loop, kiểm định McNemar nằm trong bài Prompting, GQA nằm trong bài về mô hình Base.
5. **Tên bài kể chuyện thay vì nói chủ đề.** "Đường tắt: train một mạng sâu 42 lớp" thì không ai tìm Residual Connection mà ra được.
6. **Chương V gánh cả cách train mạng lẫn thị giác máy tính**, nên phần thị giác dừng ở transfer learning.

## 3. Quy tắc đặt tên

- Tên bài là tên chủ đề. Con số, câu chuyện, kết quả bất ngờ chuyển xuống phần mô tả và mở bài.
- Tên phương pháp giữ tiếng Anh: Residual Connection, Batch Normalization, Mixture of Experts.
- Thuật ngữ toán đã quen trong tiếng Việt thì để tiếng Việt: đạo hàm, ma trận, định lý Bayes.
- Nhiều kỹ thuật chung một bài thì nêu đủ tên: "LayerNorm, InstanceNorm và GroupNorm".

## 4. Danh sách mới

**In đậm** là bài mới hoặc tách ra. `#n` là số `order` hiện tại.

### Chương I. Toán cho Machine Learning (10 bài)

| # | Tên bài | Việc | Từ bài cũ | Nội dung chính |
| --- | --- | --- | --- | --- |
| 0 | Bài 0. Từ ML cơ bản đến AI Agent | viết sâu lại | #0 Bài 0. Tự học AI thì bắt đầu từ đâu? | Vẽ lại lộ trình theo 12 chương, chỉ ra nhánh nào đọc riêng được. |
| 1 | Vector và Dot Product | đổi tên | #1 Vector và tích vô hướng trong NumPy | Giữ nội dung. |
| 2 | Ma trận và phép nhân ma trận | đổi tên | #2 Ma trận, shape và phép nhân ma trận trong NumPy | Giữ nội dung. |
| 3 | Eigenvalue, Eigenvector và SVD | đổi tên | #3 Tìm vector riêng trong một đám điểm | Giữ nội dung. |
| 4 | Đạo hàm và Gradient | đổi tên | #4 Kiểm tra gradient của MSE bằng NumPy | Giữ nội dung. |
| 5 | Thống kê mô tả | đổi tên | #5 Thống kê mô tả trước khi fit mô hình giá nhà | Giữ nội dung. |
| 6 | Xác suất có điều kiện và định lý Bayes | đổi tên | #6 Xác suất có điều kiện và định lý Bayes qua một triệu lượt xét nghiệm giả lập | Giữ nội dung. |
| 7 | Các phân phối xác suất | đổi tên | #7 Năm phân phối xác suất hay gặp trong machine learning | Giữ nội dung. |
| 8 | Maximum Likelihood Estimation | đổi tên | #8 Vì sao ước lượng hợp lý cực đại dẫn tới MSE | Giữ nội dung. |
| 9 | Entropy, Cross-Entropy và KL Divergence | giữ | #9 Entropy, cross-entropy và KL divergence | Giữ nội dung. |

### Chương II. Supervised Learning (14 bài)

| # | Tên bài | Việc | Từ bài cũ | Nội dung chính |
| --- | --- | --- | --- | --- |
| 1 | Linear Regression | đổi tên | #10 Machine learning là gì? Thử đoán giá nhà bằng NumPy | Giữ nội dung. |
| 2 | Multiple Linear Regression và Normal Equation | đổi tên | #11 Hồi quy tuyến tính nhiều đặc trưng và phương trình chuẩn | Giữ nội dung. |
| 3 | Gradient Descent | đổi tên | #12 Tự cài đặt gradient descent từ đầu | Giữ nội dung. |
| 4 | SGD và Mini-Batch Gradient Descent | đổi tên | #13 Stochastic và mini-batch gradient descent | Giữ nội dung. |
| 5 | Overfitting và Bias–Variance | đổi tên | #14 Overfitting: chia dữ liệu thành train, validation và test | Giữ nội dung. |
| 6 | Cross-Validation và Regression Metrics | đổi tên | #15 Cross-validation và các thước đo hồi quy | Giữ nội dung. |
| 7 | Ridge, Lasso và Elastic Net | đổi tên | #16 Regularization: Ridge, Lasso và Elastic Net | Giữ nội dung. |
| 8 | Logistic Regression | đổi tên | #17 Logistic regression: từ dự đoán giá đến có hay không | Giữ nội dung. |
| 9 | Cross-Entropy Loss | đổi tên | #18 Cross-entropy, suy ra bằng hai cách | Giữ nội dung. |
| 10 | Softmax Regression | đổi tên | #19 Softmax regression: khi có nhiều hơn hai lớp | Giữ nội dung. |
| 11 | Precision, Recall, F1 và ROC-AUC | đổi tên | #20 Đo mô hình phân loại: khi accuracy chưa đủ | Giữ nội dung. |
| 12 | **Confidence Interval và Hypothesis Testing** | tách | #62 | Khoảng Wald và Wilson, paired bootstrap, McNemar để so hai mô hình trên cùng tập test. AIO M2. |
| 13 | K-Nearest Neighbors | đổi tên | #21 k-nearest neighbors: mô hình không cần huấn luyện | Giữ nội dung. |
| 14 | Naive Bayes | đổi tên | #22 Naive Bayes: lọc tin rác bằng cách đếm từ | Giữ nội dung. |

### Chương III. Decision Tree và Ensemble (9 bài)

| # | Tên bài | Việc | Từ bài cũ | Nội dung chính |
| --- | --- | --- | --- | --- |
| 1 | Decision Tree | đổi tên | #23 Cây quyết định: chia dữ liệu bằng entropy và Gini | Giữ nội dung. |
| 2 | Bagging | đổi tên | #24 Bagging: vì sao lấy trung bình nhiều mô hình lại tốt hơn | Giữ nội dung. |
| 3 | Random Forest | đổi tên | #25 Random forest: cho mỗi nhánh nhìn ít cột hơn | Giữ nội dung. |
| 4 | AdaBoost | đổi tên | #26 AdaBoost: học từ những chỗ đã sai | Giữ nội dung. |
| 5 | Gradient Boosting | đổi tên | #27 Gradient boosting từ con số không | Giữ nội dung. |
| 6 | XGBoost | đổi tên | #28 XGBoost: boosting với đạo hàm bậc hai và mức phạt | Giữ nội dung. |
| 7 | LightGBM và CatBoost | đổi tên | #29 LightGBM và CatBoost: cây nhanh hơn trên dữ liệu lớn | Giữ nội dung. |
| 8 | SHAP và TreeSHAP | viết sâu lại | #30 Giải thích dự đoán của mô hình bằng SHAP | Thêm phần còn thiếu: lần theo từng nhánh cây để thấy TreeSHAP tính ra sao, và chuyện gì xảy ra khi các cột tương quan. AIO M3. |
| 9 | **Hyperparameter Tuning với Optuna** | mới |  | Random search và TPE với cùng số lượt thử, pruning, và điểm validation bị lạc quan bao nhiêu khi dùng lại nhiều lần. AIO M3. |

### Chương IV. Unsupervised Learning và Time Series (6 bài)

| # | Tên bài | Việc | Từ bài cũ | Nội dung chính |
| --- | --- | --- | --- | --- |
| 1 | K-Means | đổi tên | #31 K-means: gom nhóm khi không có đáp án | Giữ nội dung. |
| 2 | Principal Component Analysis | đổi tên | #32 PCA: nén 64 con số xuống còn 10 | Giữ nội dung. |
| 3 | Gaussian Mixture Model và EM | đổi tên | #33 Gaussian mixture: gom nhóm có xác suất | Giữ nội dung. |
| 4 | Data Leakage và Distribution Shift: Bank Marketing | đổi tên | #34 Một dự án dữ liệu bảng từ đầu đến cuối | Giữ nội dung. |
| 5 | **Time Series Forecasting** | mới |  | Lag feature, rolling mean, seasonal baseline. So chia ngẫu nhiên với walk-forward validation, đo MAE theo từng tầm dự báo. AIO M3. |
| 6 | **DLinear và NLinear †** | mới |  | Tách trend và phần dư, dự báo nhiều bước bằng least squares, so với LightGBM và seasonal naive. AIO M4. |

### Chương V. Huấn luyện mạng nơ-ron (11 bài)

| # | Tên bài | Việc | Từ bài cũ | Nội dung chính |
| --- | --- | --- | --- | --- |
| 1 | Multilayer Perceptron | đổi tên | #35 Mạng nơ-ron: thêm một lớp ở giữa | Giữ nội dung. |
| 2 | Backpropagation | đổi tên | #36 Lan truyền ngược: mỗi trọng số cần sửa bao nhiêu? | Giữ nội dung. |
| 3 | PyTorch Training Loop | đổi tên | #37 Từ NumPy sang PyTorch: một vòng lặp huấn luyện | Giữ nội dung. |
| 4 | Momentum và Nesterov | viết sâu lại | #38 Momentum và Adam: đi nhanh hơn trong một cái khe hẹp | Giữ phân tích hội tụ đang có, thêm EMA và công thức lookahead của Nesterov. Chọn learning rate bằng validation thay vì tập test. |
| 5 | **AdaGrad, RMSProp và Adam** | tách | #38 | AdaGrad cộng dồn nên bước teo dần, RMSProp sửa bằng EMA, Adam ghép thêm momentum và bias correction. Đo cỡ bước thật của từng tham số khi gradient thưa hoặc đổi thang. AIO M6. |
| 6 | **Learning Rate Schedule** | tách | #38 | Warmup, linear, cosine, OneCycle. Đo số bước tới ngưỡng và độ nhạy với learning rate đỉnh. |
| 7 | Vanishing Gradient và Weight Initialization | viết sâu lại | #39 Vì sao mạng sâu từng rất khó train? | Suy Xavier và He theo cả hai chiều, thêm orthogonal init, dead ReLU và GELU, đo mạng 10–50 lớp. AIO M4, M6. |
| 8 | Batch Normalization | viết sâu lại | #40 BatchNorm và LayerNorm: chuẩn hóa ngay trong mạng | Giữ phần đạo hàm và tính bất biến theo thang. Thêm batch size nhỏ, running mean, và so train/eval trên cùng một tập ảnh. |
| 9 | Residual Connection | đổi tên | #44 Đường tắt: train một mạng sâu 42 lớp | Giữ nội dung. |
| 10 | Dropout, Weight Decay và AdamW | viết sâu lại | #41 Dropout, weight decay và khi chỉ có một nghìn ảnh | Vì sao Adam cộng L2 khác với decoupled weight decay: suy ra trên giấy rồi đo. |
| 11 | **Muon †** | mới |  | Trực giao hóa ma trận cập nhật bằng Newton–Schulz, so với AdamW trên Tiny GPT. |

### Chương VI. Convolutional Neural Network (8 bài)

| # | Tên bài | Việc | Từ bài cũ | Nội dung chính |
| --- | --- | --- | --- | --- |
| 1 | Convolution | đổi tên | #42 Tích chập: một bộ lọc nhỏ trượt khắp tấm ảnh | Giữ nội dung. |
| 2 | Convolutional Neural Network | viết sâu lại | #43 Mạng tích chập: từ nét cạnh đến cả chiếc giày | Receptive field qua từng lớp, pooling và stride, convolution 1×1. AIO M5. |
| 3 | **LayerNorm, InstanceNorm và GroupNorm** | tách | #40 | Mỗi loại lấy trung bình trên trục nào của tensor N×C×H×W. GroupNorm nối hai loại kia: G=1 và G=C. Đo ở batch size 1, 2, 8, 64. |
| 4 | **MobileNet và Depthwise Separable Convolution** | mới |  | Đếm phép tính, rồi đo xem ít phép tính hơn có thật sự chạy nhanh hơn trên CPU không. AIO M5. |
| 5 | Transfer Learning | đổi tên | #45 Mượn một mạng đã học sẵn để nhìn ảnh vệ tinh | Giữ nội dung. |
| 6 | **Knowledge Distillation** | mới |  | Soft target, temperature và hệ số T². CNN nhỏ học từ nhãn thật, từ teacher, và từ cả hai. AIO M6. |
| 7 | **Self-Supervised Learning: SimCLR †** | mới |  | NT-Xent loss, representation collapse, linear probe khi có ít nhãn. AIO M6. |
| 8 | **Continual Learning †** | mới |  | Ma trận quên giữa các nhiệm vụ. So fine-tune lần lượt, replay buffer và EWC. AIO M6. |

### Chương VII. Sequence Model (6 bài)

| # | Tên bài | Việc | Từ bài cũ | Nội dung chính |
| --- | --- | --- | --- | --- |
| 1 | Tokenization và BPE | đổi tên | #46 BPE: cắt câu thành token | Giữ nội dung. |
| 2 | Word Embedding | đổi tên | #47 Word embedding: hiểu một từ qua những từ đứng cạnh nó | Giữ nội dung. |
| 3 | Neural Language Model | đổi tên | #48 Đoán chữ tiếp theo: mô hình ngôn ngữ trên Truyện Kiều | Giữ nội dung. |
| 4 | RNN và Backpropagation Through Time | viết sâu lại | #49 RNN và LSTM: đọc từng chữ và nhớ | Tự viết backward qua thời gian, tích các Jacobian, gradient clipping, truncated BPTT. AIO M5. |
| 5 | **LSTM và GRU** | tách | #49 | Tự cài cả hai rồi đối chiếu PyTorch. So trí nhớ, gradient theo khoảng cách, perplexity và thời gian ở số tham số gần nhau. AIO M5. |
| 6 | **Seq2Seq và Bahdanau Attention** | mới |  | Encoder–decoder nén cả câu vào một vector nên hỏng ở chuỗi dài, rồi attention sửa lại. Teacher forcing. |

### Chương VIII. Transformer (8 bài)

| # | Tên bài | Việc | Từ bài cũ | Nội dung chính |
| --- | --- | --- | --- | --- |
| 1 | Scaled Dot-Product Attention | đổi tên | #50 Attention: chữ “đá” nhìn sang chữ bên cạnh | Giữ nội dung. |
| 2 | Transformer | viết sâu lại | #51 Transformer: lắp từng bộ phận rồi tháo từng bộ phận | Encoder-only, decoder-only và encoder–decoder. Chi phí attention theo độ dài. Giữ thí nghiệm tháo từng bộ phận. AIO M5. |
| 3 | **Positional Encoding: Sinusoidal, RoPE, ALiBi** | tách | #51 | Train ở một độ dài, chấm ở độ dài lớn hơn, xem cách nào còn trụ được. |
| 4 | **Pre-Norm, Post-Norm và RMSNorm** | mới |  | Gradient theo độ sâu và nhu cầu warmup ở 3, 6, 12 khối. |
| 5 | Tiny GPT trên Truyện Kiều | đổi tên | #52 Train một GPT nhỏ làm thơ lục bát | Giữ nội dung. |
| 6 | BERT và Contextual Embedding | đổi tên | #53 BERT và vector theo ngữ cảnh | Giữ nội dung. |
| 7 | **Mixture of Experts** | mới |  | Router top-1/top-2, load-balancing loss, expert collapse. So với hai mạng dense: cùng số tham số hoạt động và cùng tổng tham số. AIO M6. |
| 8 | **Named Entity Recognition với BERT †** | mới |  | Khớp nhãn BIO với subword, F1 theo thực thể. AIO M6 (POS tagging). |

### Chương IX. Vision Transformer (5 bài)

| # | Tên bài | Việc | Từ bài cũ | Nội dung chính |
| --- | --- | --- | --- | --- |
| 1 | **Vision Transformer** | mới |  | Patch embedding chính là convolution có stride. So với CNN cùng cỡ khi ít dữ liệu và khi có pretrain. AIO M5. |
| 2 | **Swin Transformer** | mới |  | Window attention, shifted window, mask, patch merging. Suy chi phí từ bậc hai xuống tuyến tính theo số patch. AIO M6. |
| 3 | **Multi-Label Classification và Object Localization †** | mới |  | Sigmoid BCE thay softmax, box regression, IoU. AIO M5, M6. |
| 4 | **Object Detection †** | mới |  | Anchor, NMS, focal loss, AP50 trên detector nhỏ tự viết. AIO M7. |
| 5 | **Semantic Segmentation và U-Net †** | mới |  | Skip connection, Dice loss khi mask lệch lớp. AIO M7. |

### Chương X. Reinforcement Learning (5 bài)

| # | Tên bài | Việc | Từ bài cũ | Nội dung chính |
| --- | --- | --- | --- | --- |
| 1 | **Markov Decision Process và Bellman Equation** | mới |  | State, action, reward, return. Giải GridWorld bằng hệ phương trình và bằng value iteration. |
| 2 | **Q-Learning và SARSA** | mới |  | TD error, on-policy và off-policy, ε-greedy trên Cliff Walking. |
| 3 | **Deep Q-Network** | mới |  | Replay buffer và target network, tắt từng thứ trên CartPole. |
| 4 | **REINFORCE và Actor–Critic** | mới |  | Policy gradient, reward-to-go, baseline, và phương sai của gradient giảm bao nhiêu. |
| 5 | **Proximal Policy Optimization** | mới |  | Importance ratio, clipped objective, GAE. Theo dõi KL và clip fraction. |

### Chương XI. Large Language Model (14 bài)

| # | Tên bài | Việc | Từ bài cũ | Nội dung chính |
| --- | --- | --- | --- | --- |
| 1 | Kiến trúc LLM: Qwen3 | viết sâu lại | #55 Một mô hình Base đã biết những gì? | GQA, SwiGLU, RMSNorm, tied embedding: đếm từng tham số và so với Tiny GPT. |
| 2 | Token Sampling: Temperature, Top-k, Top-p | đổi tên | #56 Chọn token tiếp theo | Giữ nội dung. |
| 3 | KV Cache và Grouped-Query Attention | viết sâu lại | #57 KV cache: đừng đọc lại từ đầu | Công thức bộ nhớ cache, so MHA, GQA và MQA khi đọc prompt và khi sinh. |
| 4 | **Speculative Decoding** | tách | #67 | Hiện nằm lẫn trong bài Agent Loop. Thêm draft model, xác suất chấp nhận min(1, p/q), và kiểm tra phân phối đầu ra không đổi. |
| 5 | Quantization | đổi tên | #58 Lượng tử hóa: vẫn mô hình đó, một phần tư bộ nhớ | Giữ nội dung. |
| 6 | LoRA | viết sâu lại | #59 Fine-tune bằng LoRA | Gradient của BA, hệ số α/r, quét rank và vị trí gắn adapter. |
| 7 | Supervised Fine-Tuning | đổi tên | #60 Từ mô hình Base thành trợ lý | Giữ nội dung. |
| 8 | **Preference Learning và DPO** | mới |  | Bradley–Terry, reward model nhỏ, rồi suy DPO từ bài toán có phạt KL. |
| 9 | GRPO | viết sâu lại | #61 Dạy GPT nhỏ gieo vần bằng phần thưởng | Bài hiện tại là REINFORCE với baseline theo nhóm. Nâng lên GRPO thật: dùng lại rollout nhiều bước với clipped ratio, so với bản cũ. |
| 10 | Prompting và Chain-of-Thought | đổi tên | #62 Prompt, đo bằng số | Giữ nội dung. |
| 11 | Structured Output và Constrained Decoding | đổi tên | #63 Bắt mô hình trả về JSON đúng khuôn | Giữ nội dung. |
| 12 | Semantic Search, BM25 và Reranking | viết sâu lại | #54 Tìm kiếm theo nghĩa trên chính blog này | Tự tính BM25, gộp bằng RRF, thêm cross-encoder. Đo Recall@k và MRR. |
| 13 | Retrieval-Augmented Generation | viết sâu lại | #64 Hỏi blog này: RAG | Tách lỗi tìm với lỗi trả lời, chunk size, câu hỏi không có đáp án. |
| 14 | Fine-Tuning và RAG | viết sâu lại | #65 Fine-tune hay RAG? | Thêm fine-tune bằng cặp hỏi đáp và cấu hình kết hợp cả hai, để kết luận xứng với tên bài. |

### Chương XII. AI Agent (10 bài)

| # | Tên bài | Việc | Từ bài cũ | Nội dung chính |
| --- | --- | --- | --- | --- |
| 1 | Tool Calling | đổi tên | #66 Điều gì xảy ra khi mô hình dùng công cụ? | Giữ nội dung. |
| 2 | Agent Loop | đổi tên | #67 Vòng lặp của agent trong sáu mươi dòng | Giữ nội dung. |
| 3 | Agent Evaluation | viết sâu lại | #68 Agent có thật sự làm việc đó không? | Chấm riêng đáp án, bằng chứng và đường đi. Thêm bộ việc chưa từng dùng để thiết kế agent. |
| 4 | Tool Design | đổi tên | #69 Thiết kế công cụ cho một mô hình nhỏ | Giữ nội dung. |
| 5 | Agent Planning | viết sâu lại | #70 Agent có cần lập kế hoạch không? | ReAct, plan-and-execute và workflow cố định, với cùng ngân sách token. |
| 6 | Agent Memory | đổi tên | #71 Agent nên ghi lại điều gì? | Giữ nội dung. |
| 7 | Model Context Protocol | đổi tên | #72 Từng tin nhắn đi qua dây trong MCP | Giữ nội dung. |
| 8 | **Multi-Agent Architecture** | mới |  | Supervisor–worker và generator–reviewer. So với một agent được cấp cùng tổng token: sửa thêm được bao nhiêu lỗi, mất gì khi bàn giao. |
| 9 | Prompt Injection | đổi tên | #73 Khi trang web ra lệnh cho agent | Giữ nội dung. |
| 10 | Agent chạy lại thí nghiệm ML | viết sâu lại | #74 Một agent chạy lại chính blog này | Mở rộng bộ kết luận, thêm bộ đáp án độc lập với script của mình. |

## 5. Thứ tự làm

**Đợt 1. Đổi tên và sắp lại chương** cho 55 bài, cả hai ngôn ngữ. Làm sau khi xử lý mục 8.

**Đợt 2. Mười hai bài, theo cụm để dùng chung code:**

1. Momentum và Nesterov
2. AdaGrad, RMSProp và Adam
3. Learning Rate Schedule
4. Batch Normalization
5. LayerNorm, InstanceNorm và GroupNorm
6. RNN và Backpropagation Through Time
7. LSTM và GRU
8. Seq2Seq và Bahdanau Attention
9. Knowledge Distillation
10. Mixture of Experts
11. Vision Transformer
12. Swin Transformer

**Đợt 3. Tám bài:** Multi-Agent Architecture, năm bài chương Reinforcement Learning, Preference Learning và DPO, GRPO.

**Đợt 4. Bảy bài mới còn lại:** Pre-Norm/Post-Norm/RMSNorm, Positional Encoding, Speculative Decoding, Confidence Interval, Optuna, Time Series, MobileNet. Xen kẽ 15 bài cũ cần viết sâu lại.

**Đợt 5. Tám bài †.**

## 6. Chỗ hai bên không đồng ý và cách chốt

| Chỗ | Claude | Astra | Chốt |
| --- | --- | --- | --- |
| RMSProp | trước Adam | ban đầu xếp sau Adam | Trước Adam. Astra đồng ý ở vòng 2. |
| Lion, Muon | chung bài với AdamW | bỏ khỏi series | AdamW ghép với Weight Decay, Muon thành bài † riêng, bỏ Lion. |
| Activation Function | bài riêng | gộp | Gộp: ReLU, GELU vào #39, SwiGLU vào #55. |
| Kiến trúc CNN | VGG, Inception, MobileNet | gộp vào #43 | Thu hẹp còn MobileNet, để có một câu hỏi đo được. |
| MCP (#72), Fine-Tuning và RAG (#65) | giữ | ban đầu muốn đưa ra ngoài | Giữ cả hai, #65 phải thêm thí nghiệm. |
| Diffusion, Flow Matching | để dành một chương | series riêng | Để dành, xem mục 7. |

## 7. Chưa đưa vào

- **VAE, Diffusion Model, Flow Matching:** để dành cho một chương Generative Model, viết khi AIO dạy tới Module 8–9.
- **Genetic Algorithm** (AIO có 2 buổi): hợp làm ghi chép lẻ ngoài series.
- **Hybrid CNN–Transformer:** nói trong bài Vision Transformer.
- **SQL, PySpark, Snowflake, Docker, AWS, CI/CD, kỹ năng mềm:** không thuộc trục của series.
- **VQA, video, visual grounding:** hợp làm dự án riêng sau chương IX.

## 8. Việc kỹ thuật phải làm trước khi đổi tên

1. **Đóng băng bộ bài của các thí nghiệm.** `notebooks/chapter-8/*/cong_cu.py` (bản Anh: `tools.py`) lấy các bài có `chapter < 8` và nhân tiêu đề 5 lần vào chỉ mục tìm kiếm. Đổi tên hay đổi chương là đổi luôn dữ liệu thí nghiệm của chương Agent. Bài #54 và #65 cũng chạy trên nội dung blog. Cần lưu một bản cố định.
2. `velite.config.ts` đang giới hạn `chapter` từ 1 đến 8, cần nâng lên 12. Sửa cả `config/series.ts` và phần cấu hình Pages CMS.
3. Kệ sách trên trang chủ đang vẽ 8 cuốn, cần xem lại bố cục khi có 12.
4. Đánh lại `order`, `related`, và các câu nhắc "chương VII", "bài trước", "bài sau" trong nội dung cả hai ngôn ngữ.
5. `WRITING_STYLE.md`, mục "Post titles", đang khuyến khích kiểu tên cũ ("How Gradient Descent Actually Works"). Cần sửa theo mục 3.
