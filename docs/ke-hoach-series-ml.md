# Kế hoạch bài viết: series From Machine Learning to AI Agents

Tài liệu nội bộ (không xuất ra site). Tiêu đề bài ghi bằng tiếng Anh theo `WRITING_STYLE.md`;
nếu bài viết bằng tiếng Việt thì dùng làm `englishTitle`.

## 1. Hiện trạng (cập nhật 25/12/2026)

Mọi bài đã đăng đều có bản tiếng Anh và tiếng Việt.

| Chương | Bài đã đăng | order |
| --- | --- | --- |
| 1 | Bài 0 (lộ trình), 1.1–1.9 | 0–9 |
| 2 | 2.1 hồi quy tuyến tính, 2.3 gradient descent, 2.4 SGD và mini-batch | 10, 12, 13 |

Bài đã viết, còn để nháp (`draft: true`): 2.2 phương trình chuẩn, 2.5 overfitting, 2.6 cross-validation, và toàn bộ
phần còn lại từ chương 2 tới chương 7 (2.7–2.11, 2.A, 2.B, 3.1–3.8, 4.1–4.4, 5.1–5.11, 6.1–6.9, 7.1–7.11, xem bảng ở mục 6). Bài mẫu không đăng:
`mau-trinh-bay`, `mau-du-an`.

## 2. Thứ tự đề xuất và lý do khác với danh sách gốc

Danh sách gốc: toán → Linear Regression, Decision Tree, K-means, SHAP, Random Forest → AdaBoost,
XGBoost, LightGBM → cross-entropy, softmax regression. Mình giữ tinh thần đó nhưng đổi vài chỗ,
vì bài sau cần dùng kiến thức của bài trước:

1. **Thêm đạo hàm và gradient vào phần toán.** Gradient descent, logistic regression, gradient
   boosting và backpropagation đều cần đạo hàm riêng và quy tắc dây chuyền (chain rule).
2. **Entropy nằm trong phần toán.** Decision Tree chọn cách chia nút bằng entropy hoặc Gini, nên
   người đọc cần biết entropy trước khi đến cây.
3. **Cross-entropy và softmax regression đứng ngay sau logistic regression, trước cây.** Cross-entropy
   chính là hàm loss của logistic regression. XGBoost và LightGBM cũng tối ưu log loss khi phân loại,
   và bài gradient boosting cần đạo hàm của loss này. Để chúng ở cuối thì các bài boosting phải
   giải thích lại.
4. **SHAP đứng sau boosting.** SHAP là cách giải thích mô hình, không phải một mô hình. TreeSHAP
   minh họa rõ nhất trên mô hình XGBoost/LightGBM đã train. Thêm nữa, feature importance của
   Random Forest bị lệch, đó là lý do tự nhiên để cần đến SHAP.
5. **K-means sang chương học không giám sát, đi cùng PCA.** K-means không có nhãn y, nên đặt chung
   với các mô hình có giám sát dễ gây lẫn. PCA dùng lại trị riêng/vector riêng từ phần toán.
6. **Thêm đánh giá mô hình, overfitting, cross-validation và regularization.** Thiếu các bài này thì
   khi so sánh Random Forest với XGBoost sẽ không có thước đo đáng tin.

## 3. Cấu trúc chương mới

| Chương | Tên (EN) | Số bài |
| --- | --- | --- |
| 1 | Mathematics for machine learning | 9 |
| 2 | Supervised learning: regression and classification | 11 (+2 bài phụ) |
| 3 | Decision trees and ensembles | 8 |
| 4 | Unsupervised learning | 3 (+1 bài phụ) |
| 5 | Deep learning | 9 (+2 bài phụ) |
| 6 | Representing language | 9 |
| 7 | Large language models | 9 (+2 bài phụ) |
| 8 | AI Agents | 8 (+1 bài phụ) |

Bài 0 (lộ trình) vẫn đứng đầu series.

**Bộ dữ liệu xuyên suốt**, để người đọc không phải làm quen dữ liệu mới ở mỗi bài:

- *20 căn nhà giả lập* (từ Bài 1): cho hồi quy tuyến tính, gradient descent, regularization.
- *"Căn này có vượt ngân sách không?"* (đã gợi ý trong Bài 0): cho logistic regression và cross-entropy.
- *California Housing* (`sklearn.datasets.fetch_california_housing`, dữ liệu thật): cho thống kê mô tả, cây, boosting, SHAP.
- *Adult Income* (`fetch_openml("adult")`): cho phân loại bằng cây và boosting, có biến phân loại và dữ liệu lệch lớp.
- *Digits 8×8* (`load_digits`): cho softmax regression và PCA.

## 4. Chi tiết từng bài

Mỗi bài ghi: mục tiêu, nội dung chính, code hoặc thí nghiệm, và liên kết với các bài khác.
Bài toán nên ngắn (6–10 phút đọc). Chỉ dạy phần toán mà các bài sau thật sự dùng.

### Chương 1. Mathematics for machine learning

#### 1.1 Vectors and Dot Products in NumPy
- **Mục tiêu:** hiểu một căn nhà là một vector đặc trưng, và dự đoán của mô hình tuyến tính là một tích vô hướng.
- **Nội dung:** vector, cộng vector và nhân với số; tích vô hướng xem như tổng có trọng số; độ dài (norm L1, L2); khoảng cách Euclid; cosine similarity.
- **Code:** biểu diễn 20 căn nhà bằng mảng NumPy, tính giá dự đoán cho cả 20 căn bằng một phép `@`, so với vòng lặp `for`.
- **Liên kết:** khoảng cách dùng lại ở K-means (4.1); cosine dùng lại ở embedding (chương 6).

#### 1.2 Matrices, Shapes, and Matrix Multiplication
- **Mục tiêu:** quen với cách viết dữ liệu dạng ma trận `X` (n × d), và đọc được shape của mọi phép tính.
- **Nội dung:** nhân ma trận và quy tắc khớp shape; chuyển vị; ma trận đơn vị, ma trận nghịch đảo và khi nào không có nghịch đảo; broadcasting trong NumPy; ma trận xem như phép biến đổi (xoay, co giãn một hình 2D).
- **Code:** `X @ w` cho nhiều đặc trưng; vẽ một hình vuông trước và sau khi nhân với vài ma trận 2×2.
- **Liên kết:** phương trình chuẩn (2.2), lớp tuyến tính trong mạng nơ-ron (chương 5).

#### 1.3 Eigenvectors and Eigenvalues, Visually
- **Mục tiêu:** hiểu vector riêng là những hướng mà ma trận chỉ kéo giãn chứ không xoay.
- **Nội dung:** định nghĩa `Av = λv`; trị riêng của ma trận đối xứng; ma trận hiệp phương sai và hướng mà dữ liệu trải rộng nhất; nhắc qua SVD.
- **Code:** `np.linalg.eigh` trên ma trận hiệp phương sai của một đám điểm 2D, vẽ hai vector riêng chồng lên dữ liệu.
- **Liên kết:** PCA (4.2). Ghi rõ trong bài là có thể để đến PCA rồi đọc.

#### 1.4 Derivatives, Partial Derivatives, and the Gradient
- **Mục tiêu:** biết gradient chỉ hướng làm hàm tăng nhanh nhất, và biết tự kiểm tra một đạo hàm.
- **Nội dung:** đạo hàm xem như độ dốc; đạo hàm của x², eˣ, log x; đạo hàm riêng của hàm hai biến `f(w, b)`; vector gradient; quy tắc dây chuyền.
- **Code:** hàm `numerical_grad` dùng sai phân hữu hạn, so với đạo hàm giải tích của MSE; vẽ đường đồng mức của MSE theo (w, b) kèm mũi tên gradient.
- **Liên kết:** gradient descent (2.3) dùng lại hàm kiểm tra này; quy tắc dây chuyền là nền của backpropagation (chương 5).

#### 1.5 Descriptive Statistics: Looking at Data Before Modeling
- **Mục tiêu:** đọc được một bộ dữ liệu thật trước khi chọn mô hình.
- **Nội dung:** trung bình, trung vị, mode; phương sai và độ lệch chuẩn (`ddof=0` và `ddof=1`); phân vị và IQR; ngoại lai; histogram và boxplot; hệ số tương quan Pearson, và vì sao tương quan không phải nhân quả.
- **Code:** California Housing: tự tính rồi so với `df.describe()`; chỉ ra giá nhà bị chặn ở mức 5.0 (dấu hiệu dữ liệu đã bị cắt trần).
- **Liên kết:** chuẩn hóa đặc trưng (2.3), chọn đặc trưng (2.7), phân tích khám phá trong dự án cuối (4.4).

#### 1.6 Probability Basics: Conditional Probability and Bayes' Rule
- **Mục tiêu:** tính đúng xác suất có điều kiện, nhất là khi trực giác dễ sai.
- **Nội dung:** không gian mẫu, biến cố; xác suất có điều kiện; độc lập; công thức Bayes (ví dụ xét nghiệm dương tính khi bệnh hiếm); biến ngẫu nhiên, kỳ vọng, phương sai.
- **Code:** mô phỏng 1 triệu lần bằng `np.random` để kiểm tra kết quả tính tay của công thức Bayes.
- **Liên kết:** Naive Bayes (bài phụ 2.B), MLE (1.8).

#### 1.7 Probability Distributions You Will Meet in ML
- **Mục tiêu:** biết các phân phối mà các mô hình sau giả định.
- **Nội dung:** Bernoulli, nhị thức, Categorical, phân phối đều, phân phối chuẩn; PMF và PDF; định lý giới hạn trung tâm minh họa bằng mô phỏng.
- **Code:** lấy mẫu và vẽ histogram từng phân phối; trung bình của n biến đều tiến dần về hình chuông.
- **Liên kết:** Bernoulli ↔ logistic regression (2.8), Categorical ↔ softmax (2.10), phân phối chuẩn ↔ nhiễu trong hồi quy (1.8).

#### 1.8 Likelihood and Maximum Likelihood Estimation
- **Mục tiêu:** thấy hàm loss không phải tự nhiên mà có: nó đến từ việc giả định cách dữ liệu được sinh ra.
- **Nội dung:** likelihood và log-likelihood; MLE cho tham số p của đồng xu (ra đúng trung bình mẫu); giả sử nhiễu Gaussian thì tối đa hóa likelihood tương đương với tối thiểu hóa MSE; nhắc trước MAP (prior) cho regularization.
- **Code:** vẽ log-likelihood theo p, đỉnh nằm đúng ở trung bình mẫu; chứng minh bằng số rằng tối thiểu MSE và tối đa likelihood Gaussian ra cùng w, b trên dữ liệu 20 căn nhà.
- **Liên kết:** MSE của Bài 1, cross-entropy (2.9), Ridge xem như MAP (2.7).

#### 1.9 Entropy, Cross-Entropy, and KL Divergence
- **Mục tiêu:** có một thước đo cho "độ bất định", dùng cho cả cây quyết định lẫn hàm loss.
- **Nội dung:** lượng thông tin `-log p`; entropy của đồng xu theo p; cross-entropy H(p, q) và KL divergence (không đối xứng); so sánh entropy với Gini impurity.
- **Code:** vẽ entropy và Gini theo p trên cùng một đồ thị; tính KL giữa hai phân phối nhỏ theo cả hai chiều.
- **Liên kết:** Decision Tree (3.1), cross-entropy loss (2.9), sau này là KL trong RLHF và distillation (chương 7).

### Chương 2. Supervised learning: regression and classification

#### 2.1 Understanding Machine Learning through Linear Regression *(đã đăng)*
- Giữ nguyên nội dung. Chỉ đổi chapter/order và bỏ tiền tố "Bài 1." (xem mục 5).
- Có thể thêm một dòng đầu bài trỏ về phần toán (1.1, 1.4) cho ai muốn ôn trước.

#### 2.2 Linear Regression with Many Features: The Normal Equation
- **Mục tiêu:** hiểu `np.linalg.lstsq` ở Bài 1 thật ra đã làm gì.
- **Nội dung:** thêm đặc trưng (số phòng, tuổi nhà) và viết ở dạng ma trận; suy ra phương trình chuẩn `XᵀXw = Xᵀy` bằng gradient bằng 0; phép chiếu; vì sao nên dùng `lstsq`/`solve` thay cho `inv` (ổn định số, ma trận suy biến); hệ số đổi theo thang đo của đặc trưng.
- **Code:** giải bằng phương trình chuẩn, so với `lstsq` và `sklearn.LinearRegression`; tạo hai đặc trưng gần trùng nhau để xem `inv` báo lỗi hoặc cho hệ số rất lớn.
- **Liên kết:** 1.2, 1.4; Ridge (2.7) sửa được trường hợp suy biến.

#### 2.3 Implementing Gradient Descent from Scratch *(bản nháp hiện có)*
- **Mục tiêu:** tìm w, b mà không cần công thức nghiệm đóng.
- **Nội dung:** giữ phần đã viết; thay đoạn tự giải thích đạo hàm bằng link sang 1.4; learning rate quá nhỏ, vừa, quá lớn; vì sao cần chuẩn hóa đặc trưng (đường đồng mức bị kéo dài); điều kiện dừng.
- **Code:** dùng `numerical_grad` của 1.4 để kiểm tra gradient tự viết; vẽ quỹ đạo của (w, b) trên đường đồng mức với 3 learning rate.
- **Liên kết:** 2.4, gradient boosting (3.5), các optimizer (chương 5).

#### 2.4 Stochastic and Mini-Batch Gradient Descent
- **Mục tiêu:** hiểu vì sao các mô hình lớn không bao giờ dùng toàn bộ dữ liệu cho mỗi bước.
- **Nội dung:** batch, SGD, mini-batch; epoch; nhiễu của gradient; giảm dần learning rate; nhắc trước momentum.
- **Code:** so sánh đường loss của ba cách trên 10.000 căn nhà giả lập, tính theo số lần xem dữ liệu và theo thời gian chạy.
- **Liên kết:** vòng lặp train của mạng nơ-ron (chương 5).

#### 2.5 Overfitting: Train, Validation, and Test Sets
- **Mục tiêu:** thấy một mô hình có thể khớp hoàn hảo dữ liệu train mà dự đoán tệ.
- **Nội dung:** đặc trưng đa thức; underfitting và overfitting; tách train/validation/test và vai trò của từng tập; trực giác về bias–variance.
- **Code:** khớp đa thức bậc 1 đến 15 trên 20 căn nhà; vẽ lỗi train và lỗi test theo bậc.
- **Liên kết:** 2.6, 2.7; bagging giảm variance (3.2).

#### 2.6 Cross-Validation and Regression Metrics
- **Mục tiêu:** đo mô hình hồi quy một cách đáng tin.
- **Nội dung:** MAE, MSE, RMSE, R² và khi nào dùng cái nào; k-fold cross-validation; rò rỉ dữ liệu (chuẩn hóa trước khi tách tập); `Pipeline` của scikit-learn.
- **Code:** California Housing: một ví dụ rò rỉ dữ liệu làm điểm số đẹp giả, rồi sửa bằng Pipeline.
- **Liên kết:** mọi bài so sánh mô hình phía sau đều dùng cách đánh giá này.

#### 2.7 Regularization: Ridge, Lasso, and Elastic Net
- **Mục tiêu:** chống overfitting bằng cách phạt hệ số lớn.
- **Nội dung:** phạt L2 và L1; hình học của ràng buộc (hình tròn và hình thoi) và vì sao Lasso làm hệ số về đúng 0; chọn λ bằng cross-validation; Ridge xem như MAP với prior Gaussian.
- **Code:** vẽ đường đi của hệ số theo λ với Ridge và Lasso trên đa thức bậc 15 ở bài 2.5.
- **Liên kết:** 1.8 (MAP); tham số `lambda`/`alpha` của XGBoost (3.6); weight decay (chương 5).

#### 2.8 Logistic Regression: From Prices to Yes-or-No
- **Mục tiêu:** chuyển từ dự đoán một con số sang dự đoán một xác suất.
- **Nội dung:** bài toán "căn này có vượt ngân sách không?"; hàm sigmoid; đường biên quyết định; vì sao dùng MSE cho phân loại không tốt (loss không lồi, gradient nhỏ); log loss suy ra từ likelihood Bernoulli.
- **Code:** logistic regression bằng NumPy và gradient descent; vẽ đường biên quyết định trên mặt phẳng (diện tích, số phòng).
- **Liên kết:** 1.7, 1.8; 2.9 đi sâu vào loss.

#### 2.9 Cross-Entropy Loss, Derived Two Ways
- **Mục tiêu:** hiểu cross-entropy là loss mặc định của phân loại.
- **Nội dung:** suy ra từ MLE (1.8) và từ cross-entropy giữa hai phân phối (1.9); gradient của sigmoid kết hợp BCE là `(p − y)x`; ổn định số (cắt giá trị, tính từ logit, log-sum-exp); vì sao các thư viện có `BCEWithLogits`.
- **Code:** tự cài BCE, so với `sklearn.metrics.log_loss`; ví dụ BCE ra `nan` khi p = 0 và cách sửa.
- **Liên kết:** 2.10; boosting cho phân loại (3.5–3.7); hàm loss của LLM (chương 7).

#### 2.10 Softmax Regression for Multi-Class Classification
- **Mục tiêu:** mở rộng logistic regression sang nhiều lớp. Đây cũng là lớp đầu ra của mọi mạng phân loại.
- **Nội dung:** hàm softmax và tính ổn định (trừ đi giá trị lớn nhất); temperature; categorical cross-entropy; gradient `p − onehot(y)`; one-vs-rest so với softmax.
- **Code:** softmax regression bằng NumPy trên Digits 8×8 (khoảng 95% accuracy); vẽ trọng số của từng lớp thành ảnh 8×8.
- **Liên kết:** mạng nơ-ron đầu tiên (chương 5) chỉ cần thêm một lớp ẩn vào mô hình này; temperature khi sinh văn bản (chương 7).

#### 2.11 Classification Metrics: Beyond Accuracy
- **Mục tiêu:** đánh giá đúng bộ phân loại, nhất là khi dữ liệu lệch lớp.
- **Nội dung:** ma trận nhầm lẫn; accuracy dễ đánh lừa thế nào; precision, recall, F1; đường ROC và AUC; đường precision–recall; chọn ngưỡng theo chi phí của từng loại sai; nhắc qua calibration.
- **Code:** Adult Income với logistic regression: một mô hình luôn đoán "≤50K" vẫn đạt khoảng 76% accuracy; vẽ ROC và PR.
- **Liên kết:** dùng cho mọi bài phân loại ở chương 3.

**Bài phụ (type: note, ngắn, có thể đăng xen kẽ):**

- **2.A k-Nearest Neighbors: A Model That Does Not Train.** Dùng khoảng cách từ 1.1; vì sao phải chuẩn hóa đặc trưng; "lời nguyền số chiều".
- **2.B Naive Bayes for Text Classification.** Dùng công thức Bayes từ 1.6 để lọc spam; giả định độc lập và Laplace smoothing.

### Chương 3. Decision trees and ensembles

#### 3.1 Decision Trees: Splitting Data with Entropy and Gini
- **Mục tiêu:** hiểu cây tự chọn câu hỏi để chia dữ liệu như thế nào.
- **Nội dung:** information gain và độ giảm Gini (dùng 1.9); cây hồi quy (giảm phương sai); thuật toán tham lam; độ sâu và overfitting; tiền cắt tỉa (`max_depth`, `min_samples_leaf`) và cắt tỉa theo chi phí–độ phức tạp; cây không cần chuẩn hóa đặc trưng.
- **Code:** tự viết cây phân loại khoảng 60 dòng (chỉ đặc trưng số), so với `DecisionTreeClassifier`; vẽ cây đã học trên Adult Income.
- **Liên kết:** 3.2–3.7 đều dựng trên bài này.

#### 3.2 Bagging: Why Averaging Many Models Works
- **Mục tiêu:** hiểu vì sao lấy trung bình nhiều mô hình nhiễu lại giảm được variance.
- **Nội dung:** bootstrap; phương sai của trung bình các biến có tương quan, `ρσ² + (1−ρ)σ²/n`, và vì sao tương quan giữa các mô hình là giới hạn; out-of-bag.
- **Code:** bagging 1, 10, 100 cây sâu, vẽ lỗi test theo số cây.
- **Liên kết:** 2.5 (variance), 3.3.

#### 3.3 Random Forests
- **Mục tiêu:** hiểu Random Forest là bagging cộng với chọn ngẫu nhiên đặc trưng ở mỗi lần chia.
- **Nội dung:** nhắc lại cây ở 3.1 (có link); `max_features` làm các cây bớt tương quan với nhau (nối với công thức ở 3.2); OOB score; các siêu tham số đáng chỉnh; feature importance theo impurity và độ lệch của nó với đặc trưng có nhiều giá trị.
- **Code:** thêm một cột số ngẫu nhiên vào dữ liệu: importance theo impurity vẫn xếp nó khá cao, permutation importance thì không.
- **Liên kết:** 3.1, 3.2; SHAP (3.8) giải quyết vấn đề importance.

#### 3.4 AdaBoost: Learning from Mistakes
- **Mục tiêu:** chuyển sang boosting: mô hình sau sửa lỗi của mô hình trước.
- **Nội dung:** weak learner (decision stump); đánh lại trọng số mẫu; công thức trọng số α; liên hệ với loss mũ; nhạy với ngoại lai.
- **Code:** tự cài AdaBoost với stump trên dữ liệu 2D, vẽ đường biên sau 1, 5, 50 vòng.
- **Liên kết:** 3.5 tổng quát hóa ý tưởng này.

#### 3.5 Gradient Boosting from Scratch
- **Mục tiêu:** thấy gradient boosting chính là gradient descent, chỉ có điều mỗi bước là một cây.
- **Nội dung:** khớp phần dư bằng gradient âm của MSE (nối với 2.3); learning rate/shrinkage và số cây; subsampling; phiên bản cho phân loại với log loss (nối với 2.9).
- **Code:** tự cài gradient boosting cho hồi quy bằng cây của scikit-learn, so với `GradientBoostingRegressor` trên California Housing.
- **Liên kết:** 3.6 và 3.7 là các bản cài đặt tối ưu của ý tưởng này.

#### 3.6 XGBoost: Second-Order Boosting with Regularization
- **Mục tiêu:** hiểu XGBoost thêm gì so với gradient boosting cơ bản.
- **Nội dung:** khai triển Taylor bậc hai (gradient và hessian); hàm mục tiêu có regularization (γ, λ) và công thức gain khi chia; trọng số tối ưu của lá; xử lý giá trị thiếu; early stopping; các siêu tham số quan trọng.
- **Code:** tự tính gain của một lần chia bằng tay trên vài mẫu, so với kết quả của XGBoost; train trên Adult Income với early stopping.
- **Liên kết:** 2.7 (λ), 2.9 (gradient và hessian của log loss).

#### 3.7 LightGBM and CatBoost: Faster Trees on Large Data
- **Mục tiêu:** biết LightGBM nhanh hơn nhờ đâu và khi nào chọn thư viện nào.
- **Nội dung:** chia nút theo histogram; cây mọc theo lá (leaf-wise) so với theo tầng (level-wise); GOSS và EFB; xử lý biến phân loại; CatBoost và ordered target encoding (giới thiệu ngắn).
- **Code:** benchmark thời gian train và AUC của XGBoost, LightGBM, CatBoost trên cùng dữ liệu, cùng ngân sách chỉnh tham số.
- **Liên kết:** 3.6; dự án cuối (4.4).

#### 3.8 Explaining Model Predictions with SHAP
- **Mục tiêu:** giải thích vì sao mô hình đưa ra một dự đoán cụ thể.
- **Nội dung:** ba cách đo importance (impurity, permutation, SHAP); giá trị Shapley từ lý thuyết trò chơi, tính tay với 3 đặc trưng; tính chất cộng tính; TreeSHAP; biểu đồ summary, dependence, waterfall; giới hạn (đặc trưng tương quan với nhau, SHAP không phải nhân quả).
- **Code:** tính Shapley chính xác bằng cách duyệt mọi tập con với 3 đặc trưng, so với thư viện `shap`; giải thích mô hình XGBoost của 3.6.
- **Liên kết:** 3.3 (độ lệch của impurity importance), 3.6.

### Chương 4. Unsupervised learning

#### 4.1 K-Means Clustering
- **Mục tiêu:** gom nhóm dữ liệu khi không có nhãn.
- **Nội dung:** hàm mục tiêu (inertia); thuật toán Lloyd; khởi tạo k-means++; chọn k (elbow, silhouette); giới hạn (cụm không tròn, nhạy với thang đo).
- **Code:** tự cài K-means; nén màu ảnh chụp `china.jpg` có sẵn trong scikit-learn (danielbuechele, CC BY 2.0) xuống 4, 8, 16 màu. Không dùng `study.webp` như dự định ban đầu vì đó là ảnh AI.
- **Liên kết:** 1.1 (khoảng cách); 4.3.

#### 4.2 Principal Component Analysis
- **Mục tiêu:** giảm số chiều mà giữ được nhiều thông tin nhất.
- **Nội dung:** ma trận hiệp phương sai và vector riêng (nối với 1.3); tỷ lệ phương sai giải thích được; PCA bằng SVD; dùng PCA để trực quan hóa và để tiền xử lý.
- **Code:** chiếu Digits 64 chiều xuống 2D và tô màu theo nhãn; dựng lại ảnh từ k thành phần.
- **Liên kết:** 1.3; embedding (chương 6).

#### 4.3 Gaussian Mixture Models and EM *(bài phụ)*
- K-means "mềm": mỗi điểm thuộc mỗi cụm với một xác suất; thuật toán EM; dùng lại 1.7 và 1.8.

#### 4.4 An End-to-End Tabular ML Project
- **Mục tiêu:** ráp mọi thứ lại trên một bài toán thật, kể cả những chỗ không chạy.
- **Nội dung:** phân tích khám phá (1.5) → baseline (2.1/2.8) → Random Forest → XGBoost/LightGBM → cross-validation (2.6) → chọn ngưỡng (2.11) → SHAP (3.8) → ghi lại các thử nghiệm không cải thiện được gì.
- **Code:** nằm trọn trong bài, dữ liệu Bank Marketing (UCI 222, CC BY 4.0). Chấm theo thời gian: 2008 để học, 2009 để so mô hình, 2010 chỉ mở một lần. Có thể đăng thêm ở trang Dự án khi bật cờ `projects`.

### Chương 5. Deep learning

Dữ liệu chung từ 5.3 tới 5.8 là FashionMNIST, train trên CPU nên mỗi thí nghiệm chỉ dùng 20.000 ảnh hoặc ít hơn.

- **5.1 A First Neural Network:** XOR bằng tay, hai vầng trăng, mạng 33 tham số học bằng đạo hàm số. Dẫn sang 5.2 vì cách tính đó quá chậm.
- **5.2 Backpropagation from Scratch:** quy tắc dây chuyền đi ngược, kiểm tra bằng đạo hàm số, chữ số 8 × 8. Ảnh dịch một điểm thì hỏng, để dành cho 5.8.
- **5.3 A PyTorch Training Loop:** autograd so với 5.2, năm bước của vòng lặp, quên `zero_grad` thì sao.
- **5.4 Momentum and Adam:** thung lũng dẹt, rồi quét learning rate cho SGD, momentum, Adam.
- **5.5 Vanishing Gradients and Initialization:** đo gradient từng lớp của mạng 10 lớp; Xavier và He.
- **5.6 Batch and Layer Normalization** *(bài phụ)*: cùng một bảng số, chuẩn hóa theo cột hay theo hàng; quên `eval()`.
- **5.7 Dropout and Weight Decay:** so dropout, weight decay và dịch ảnh. Accuracy gần như không đổi, loss và ảnh dịch thì đổi nhiều.
- **5.8 Convolution:** viết tay, bộ lọc cạnh, chữ số dịch chỗ của 5.2.
- **5.9 Convolutional Neural Networks:** so với MLP cùng cỡ, và giới hạn khi ảnh dịch xa.
- **5.10 Residual Connections** *(bài phụ)*: mạng 42 lớp có và không có đường tắt.
- **5.11 Transfer Learning:** ResNet-18 trên ảnh vệ tinh EuroSAT, 5 tới 100 ảnh mỗi loại.

### Chương 6. Representing language

Truyện Kiều là văn bản chung của 6.3, 6.4, 6.6, 6.7, luôn chấm trên 300 câu cuối để các bài so được với nhau
(perplexity: đếm một chữ 8,9; hai chữ 6,6; MLP 5,63; LSTM 5,37; GPT 4,89).

- **6.1 Tokenization and BPE:** tự viết BPE; token của GPT-2 cho tiếng Việt; NFC và NFD.
- **6.2 Word Embeddings:** đếm từ gần nhau, PMI, SVD. Chữ "đá" (EN: "bank") chỉ có một vector.
- **6.3 Neural Language Models:** n-gram, perplexity, MLP trên ký tự, nhiệt độ.
- **6.4 Recurrent Neural Networks:** RNN quên sau vài chục bước, LSTM và cổng quên.
- **6.5 Attention From Scratch:** "đá" dịch về phía chữ đứng cạnh; query, key, value; một lớp attention tự học tra danh bạ.
- **6.6 The Transformer, Built and Taken Apart:** lắp GPT, rồi bỏ từng bộ phận.
- **6.7 Training a Tiny GPT on Vietnamese Verse:** 842 nghìn tham số, chấm nhịp và vần bằng máy, tìm đầu attention nhìn về tiếng gieo vần.
- **6.8 BERT and Contextual Embeddings:** vector của "đá" (EN: "bank") tách nghĩa qua từng lớp.
- **6.9 Semantic Search Over This Blog:** multilingual-e5-small so với TF-IDF trên 20 câu hỏi, gộp hai cách, hỏi khác ngôn ngữ. Dẫn sang RAG.

### Chương 7. Large language models

Chương 6 dừng ở một GPT 842 nghìn tham số chỉ biết viết tiếp. Chương này lấy một mô hình cùng kiến trúc nhưng đã
đọc rất nhiều, mổ nó ra, dạy nó trả lời, rồi cho nó trả lời câu hỏi về blog này. Câu hỏi của Bài 0 ("fine-tune hay
RAG?") được trả lời bằng số ở bài cuối chương.

**Mô hình chung:** Qwen3-0.6B, cả bản `Base` lẫn bản đã dạy trả lời (Apache 2.0). Nó là Transformer thuần như bài 6.6, có
đủ hai bản để so trước và sau, và chạy được trên CPU. GPT nhỏ của 6.7 quay lại ở 7.1 và 7.7.

#### 7.1 What a Base Model Already Knows
- **Mục tiêu:** thấy pretraining vẫn là vòng lặp của 6.7, chỉ khác lượng dữ liệu và cỡ mô hình.
- **Nội dung:** mở mô hình ra, chỉ từng bộ phận đã gặp ở 6.6 (và RoPE, RMSNorm); mô hình càng to, dữ liệu càng nhiều thì loss giảm theo đường gần thẳng trên thang log; bản Base chỉ viết tiếp, hỏi thì nó viết thêm câu hỏi (lời hứa cuối 6.7).
- **Code:** đếm tham số từng phần; perplexity trên mỗi ký tự, so với GPT nhỏ; bốn cỡ GPT nhỏ trên cùng dữ liệu để vẽ đường scaling.
- **Liên kết:** 6.6, 6.7, 2.9 (cross-entropy).

#### 7.2 Choosing the Next Token
- **Mục tiêu:** cùng một mô hình, cách bốc token quyết định nó lặp, nhạt hay nói bừa.
- **Nội dung:** greedy và chuyện lặp vòng; nhiệt độ (đã có ở 6.3); top-k, top-p, min-p; vì sao nhiệt độ 0 chưa chắc cho cùng một câu trả lời.
- **Code:** tự viết hàm bốc token khoảng 20 dòng; vẽ phân phối ở một chỗ mô hình chắc chắn và một chỗ nó phân vân; đo tỷ lệ cụm từ bị lặp theo từng cách.
- **Liên kết:** 2.10 và 6.3 (nhiệt độ), 1.9 (entropy).

#### 7.3 The KV Cache *(bài phụ)*
- **Mục tiêu:** hiểu vì sao token đầu tiên lâu, các token sau nhanh, và vì sao ngữ cảnh dài tốn bộ nhớ.
- **Nội dung:** không có cache thì mỗi token phải tính lại cả câu; key và value cũ không đổi nên giữ lại được; bộ nhớ của cache theo độ dài.
- **Code:** thêm cache vào attention của 6.6, kiểm tra logits giống hệt; đo thời gian theo độ dài, có và không có cache.
- **Liên kết:** 6.5, 6.6; prompt caching khi agent chạy nhiều vòng (8.2).

#### 7.4 Quantization: The Same Model in a Quarter of the Memory
- **Mục tiêu:** biết 4 bit nghĩa là gì và mất gì khi dùng nó.
- **Nội dung:** float32, bfloat16, int8, int4; làm tròn cả bảng so với từng nhóm nhỏ; một trọng số quá lớn làm hỏng cả nhóm; GGUF.
- **Code:** tự lượng tử hóa một ma trận rồi cả mô hình; bảng cỡ, tốc độ, perplexity ở 16, 8, 4, 3 và 2 bit.
- **Liên kết:** 7.1 (perplexity); mô hình của chương 8 là bản 4 bit.

#### 7.5 Fine-Tuning with LoRA
- **Mục tiêu:** dạy thêm cho một mô hình lớn mà chỉ train chưa tới 1% tham số.
- **Nội dung:** ma trận hạng thấp `W + BA`, nối với SVD ở 1.3; vì sao B bắt đầu bằng 0; hạng, learning rate; gộp LoRA vào trọng số; quên những gì đã biết.
- **Code:** lớp LoRA khoảng 15 dòng, so với thư viện `peft`; dạy Qwen viết lục bát, chấm nhịp và vần bằng đúng hàm của 6.7 (lời hứa ở phần Giới hạn của 6.7).
- **Liên kết:** 1.3, 5.11 (transfer learning), 6.7.

#### 7.6 From Base Model to Assistant
- **Mục tiêu:** biến bản Base thành một mô hình chịu trả lời.
- **Nội dung:** chat template chỉ là văn bản có vài token đặc biệt; chỉ tính loss ở phần trả lời; token dừng; dữ liệu ít mà sạch.
- **Code:** LoRA trên phần tiếng Việt của Aya (8.676 cặp hỏi đáp do người viết, Apache 2.0; bản EN dùng phần tiếng Anh); so câu trả lời trước và sau; thử bỏ phần che loss để xem hỏng gì.
- **Liên kết:** 7.5, 7.1.

#### 7.7 Teaching a Tiny GPT to Rhyme with Rewards
- **Mục tiêu:** hiểu RLHF qua một phần thưởng chấm được bằng máy: câu tám có đủ tám tiếng và có vần không.
- **Nội dung:** từ đáp án mẫu sang điểm thưởng; policy gradient; so với trung bình của nhóm (ý chính của GRPO); KL giữ mô hình không trôi khỏi bản gốc; ăn gian điểm thưởng; RLHF và DPO khác bài này ở đâu.
- **Code:** lấy GPT nhỏ của 6.7, train tiếp bằng phần thưởng; đo nhịp, vần, perplexity, tỷ lệ tiếng có thật; bỏ KL rồi xem nó ăn gian kiểu gì.
- **Liên kết:** 6.7, 1.9 (KL, đã hứa trong kế hoạch bài đó), 2.3.

#### 7.8 Prompting, Measured
- **Mục tiêu:** đo từng mẹo viết prompt thay vì tin lời khuyên.
- **Nội dung:** zero-shot, few-shot, cho nghĩ từng bước, chế độ thinking của Qwen3; đổi thứ tự ví dụ hay đổi cách hỏi thì điểm nhảy bao nhiêu; khoảng tin cậy khi chỉ có một trăm câu.
- **Code:** cùng một bộ câu hỏi đọc hiểu (Belebele, có cả tiếng Việt và tiếng Anh, CC BY-SA 4.0) và một bộ toán đố ngắn (GSM8K, MIT); bảng điểm và số token mỗi cách phải trả.
- **Liên kết:** 2.6 và 2.11 (đánh giá), 7.6.

#### 7.9 Making a Model Return Valid JSON *(bài phụ)*
- **Mục tiêu:** ép đầu ra đúng khuôn, thay vì xin mô hình làm cho đúng.
- **Nội dung:** chặn mọi token không hợp lệ trước khi bốc; đúng cú pháp chưa phải là đúng nội dung.
- **Code:** đọc tin rao bán nhà thành diện tích, số phòng, giá; đếm số lần JSON hỏng khi chỉ dặn bằng lời và khi có chặn token.
- **Liên kết:** 7.2; lời gọi công cụ ở 8.1 cũng là JSON.

#### 7.10 Asking This Blog: Retrieval-Augmented Generation
- **Mục tiêu:** nối ô tìm kiếm của 6.9 với một mô hình biết đọc.
- **Nội dung:** ghép đoạn tìm được vào prompt, dẫn nguồn; tách lỗi tìm sai với lỗi đọc sai; đưa mấy đoạn thì vừa; câu không có trong blog ("cách nấu phở bò") và cách để nó nói không biết.
- **Code:** dùng lại `blog.vi.tsv` và cách tìm gộp của 6.9; bộ câu hỏi mới có đáp án ngắn chấm được bằng máy, kèm vài câu blog không trả lời được.
- **Liên kết:** 6.9, 2.A (kNN đã hứa quay lại ở chương 7), 7.8.

#### 7.11 Fine-Tuning or Retrieval?
- **Mục tiêu:** trả lời câu hỏi của Bài 0 bằng số.
- **Nội dung:** bốn cách trên cùng bộ câu hỏi của 7.10: hỏi thẳng, fine-tune trên blog, RAG, cả hai; fine-tune học giọng văn dễ hơn học sự kiện; sửa một bài viết thì mỗi cách phải làm lại những gì.
- **Code:** LoRA trên 53 bài, bảng điểm, thời gian chuẩn bị, thời gian trả lời.
- **Liên kết:** 7.5, 7.10, Bài 0. Khép chương.

### Chương 8. AI Agents

Đích đến là việc đã hẹn ở Bài 0: "Chạy lại ví dụ giá nhà với 500 căn xem giá dự đoán thay đổi bao nhiêu". Mỗi bài thêm một
phần cho cùng một agent, viết bằng Python thuần, không dùng framework.

**Mô hình chung:** Qwen3.5-4B bản 4 bit (Apache 2.0, file 2,7 GB), chạy bằng `llama-server` của llama.cpp ngay trên máy. Không cần khóa API, không tốn tiền, người đọc chạy lại được. `llama-server` nói cùng kiểu API với nhiều dịch vụ, nên ai muốn dùng mô hình lớn hơn chỉ cần đổi địa chỉ. Bài nào in kết quả thì ghi `seed` và số lượt chạy.

**Công cụ chung:** `tim_bai` (tìm bài), `doc_code` (đọc code của bài), `chay_python` (chạy trong tiến trình riêng, có giới hạn giờ). Code của agent chỉ được đọc các bài trên blog và ghi trong một thư mục tạm.

#### 8.1 What Happens When a Model Uses a Tool?
- **Mục tiêu:** thấy mô hình không chạy gì cả. Nó viết ra một đoạn JSON, chương trình của mình mới là thứ chạy.
- **Nội dung:** danh sách công cụ nằm trong prompt dưới dạng chữ; mô hình viết lời gọi, mình tách ra, chạy, đưa kết quả vào hội thoại; khi nào nó gọi thừa hoặc quên gọi.
- **Code:** in nguyên văn chuỗi token của một lượt gọi máy tính bỏ túi; phép nhân nhiều chữ số có và không có công cụ.
- **Liên kết:** 7.6 (chat template), 7.9 (JSON).

#### 8.2 The Agent Loop in Sixty Lines
- **Mục tiêu:** từ một lần gọi công cụ thành một vòng lặp biết tự quyết bước tiếp theo.
- **Nội dung:** vòng lặp gọi, chạy, đọc kết quả; điều kiện dừng; lỗi trả về cho mô hình thay vì làm sập chương trình; khi nào chỉ cần một chuỗi bước cố định là đủ.
- **Code:** agent với ba công cụ chung, thử việc 500 căn nhà lần đầu; in toàn bộ quá trình, kể cả lần hỏng.
- **Liên kết:** 8.1, 7.3 (hội thoại dài dần).

#### 8.3 Evaluating an Agent
- **Mục tiêu:** biết agent làm được việc bao nhiêu phần trăm số lần, trước khi sửa nó.
- **Nội dung:** 12 việc có đáp án tính được bằng code; chạy mỗi việc nhiều lần vì kết quả thay đổi; chấm kết quả cuối và chấm quá trình; các kiểu hỏng; khoảng tin cậy.
- **Code:** bộ chấm và bảng điểm dùng cho mọi bài sau; so Qwen3.5 2B với 4B; đọc nhật ký để phân loại lỗi. Lỗi đáng kể nhất đã gặp khi thử: không chạy bản gốc mà vẫn báo một con số cho nó.
- **Liên kết:** 2.11, 7.8. Đặt sớm để 8.4–8.6 có thước đo.

#### 8.4 Designing Tools for a Small Model
- **Mục tiêu:** cùng mô hình, chỉ sửa công cụ, điểm thay đổi bao nhiêu.
- **Nội dung:** tên và mô tả; ít tham số; kết quả ngắn; thông báo lỗi nói cách sửa; nhiều công cụ quá thì chọn nhầm.
- **Code:** sửa từng thứ một rồi chấm lại bằng 8.3, kể cả thay đổi không giúp gì.
- **Liên kết:** 8.3.

#### 8.5 Planning, or Just the Next Step?
- **Mục tiêu:** xem lập kế hoạch trước có giúp mô hình nhỏ không.
- **Nội dung:** đi từng bước (ReAct), viết kế hoạch rồi làm, bắt mỗi con số trong câu trả lời phải có trong kết quả công cụ; chuỗi bước cố định do mình viết làm mốc so.
- **Code:** bốn cách trên cùng bộ việc, so điểm, số token và thời gian.
- **Liên kết:** 8.2, 8.3, 7.8 (nghĩ từng bước).

#### 8.6 Memory for an Agent
- **Mục tiêu:** agent nhớ được kết quả gốc để so với kết quả mới, cả khi hội thoại đã dài hay đã sang phiên khác.
- **Nội dung:** ngữ cảnh là bộ nhớ ngắn hạn và nó đầy dần; cắt bớt, tóm tắt, ghi ra file; tìm lại ghi chú bằng cách của 6.9; ghi nhớ sai thì sai mãi.
- **Code:** việc cần số từ bước đầu; so ba cách giữ ngữ cảnh; file ghi chú đọc lại ở phiên sau.
- **Liên kết:** 6.4 (RNN cũng quên), 6.9, 7.3.

#### 8.7 Serving Tools over MCP *(bài phụ)*
- **Mục tiêu:** cho công cụ của blog dùng được từ chương trình khác.
- **Nội dung:** MCP giải quyết chuyện gì; xem từng tin nhắn đi qua lại. Viết theo [bản đặc tả 2026-07-28](https://blog.modelcontextprotocol.io/posts/2026-07-28/), bản này bỏ bước bắt tay và phiên làm việc.
- **Code:** máy chủ MCP nhỏ phục vụ `tim_bai` và `doc_code`, nối vào agent của 8.2.
- **Liên kết:** 8.1, 8.4.

#### 8.8 When a Web Page Tells the Agent What to Do
- **Mục tiêu:** hiểu prompt injection và vì sao dặn dò trong prompt không đủ.
- **Nội dung:** kết quả công cụ cũng là chữ nên mô hình có thể làm theo; chặn bằng quyền hạn thay vì bằng lời; tách bước đọc với bước được phép ghi; hỏi lại người trước việc không quay lại được.
- **Code:** thử trên agent của chính mình, với một bài blog giả có câu lệnh vô hại cài sẵn (bắt nó ghi thêm một dòng vào file nháp); đo tỷ lệ dính trước và sau từng lớp chặn. Mọi thứ nằm trong thư mục tạm, không có mạng.
- **Liên kết:** 8.2, 8.4.

#### 8.9 An Agent That Reruns This Blog
- **Mục tiêu:** ráp mọi phần lại, làm việc đã hẹn ở Bài 0, và khép series.
- **Nội dung:** việc 500 căn nhà từ đầu tới cuối; vài việc khác trên các bài cũ; so với chính mình tự chạy; việc nào nó làm được, việc nào không, tốn bao lâu.
- **Code:** toàn bộ agent trong repo, nhật ký đầy đủ của một lần chạy đúng và một lần hỏng.
- **Liên kết:** Bài 0, 2.1, và cả chương 8.

## 5. Việc cần sửa trong repo khi áp dụng cấu trúc này

1. `config/series.ts`: 8 chương, tên và mô tả cả `vi` lẫn `en`.
2. `velite.config.ts`: `chapter: optionalInt(1, 5)` → `optionalInt(1, 8)`. Trong `scripts/generate-pages-config.ts`, đổi `max: 5` của trường chapter, rồi chạy `npm run cms:sync`.
3. **Bài 0 (`lo-trinh-series-ml-den-agent`):** viết lại mục "Năm chương", sơ đồ mermaid và đoạn "Lịch đăng" (đang nói bài tiếp theo là gradient descent); cập nhật `updated`. Đây là sửa nội dung bài đã đăng, cần bạn duyệt.
4. **Bài 1 (`ml-la-gi-hoi-quy-tuyen-tinh`):** đổi `chapter: 1 → 2`, `order: 1`. Tiền tố "Bài 1." / "Part 1." trong tiêu đề sẽ lệch số; đề xuất bỏ tiền tố, vì trang series đã hiện thứ tự. Slug giữ nguyên nên link cũ không hỏng.
5. **Bản nháp gradient descent:** `chapter: 2`, `order: 3`; thay đoạn giải thích đạo hàm bằng link sang 1.4.
6. `config/tags.ts`: thêm tag `linear-algebra`, `calculus`, `probability`, `statistics`, `classification`, `ensemble`, `unsupervised`, `interpretability` (mỗi bài tối đa 4 tag).
7. Trong khi chương 1 chưa có bài, trang series sẽ hiện "Not written yet." cho chương đó. Không cần xử lý gì thêm.

## 6. Thứ tự viết tiếp theo (từ 24/12/2026)

Chương 1 đã xong. Năm bài tiếp theo hoàn chỉnh phần hồi quy của chương 2:

| Thứ tự viết | Bài | order khi đăng | Ghi chú |
| --- | --- | --- | --- |
| 1 | 2.4 Stochastic and Mini-Batch Gradient Descent | 13 | Đã đăng. |
| 2 | 2.2 Linear Regression with Many Features: The Normal Equation | 11 | Nháp, ngày đăng 26/12/2026. 2.3 đã chuyển sang order 12. Khi đăng, gắn link tới bài này ở đoạn "Giới hạn" của bài ma trận (vi và en). |
| 3 | 2.5 Overfitting: Train, Validation, and Test Sets | 14 | Nháp, ngày đăng 27/12/2026. Đa thức bậc 0–15 trên 20 căn nhà. |
| 4 | 2.6 Cross-Validation and Regression Metrics | 15 | Nháp, ngày đăng 28/12/2026. California Housing và scikit-learn: 200 khu để học, 20.440 khu làm dữ liệu mới. Ví dụ rò rỉ là chọn cột từ 5.000 cột ngẫu nhiên, vì chuẩn hóa trước khi chia không đổi điểm của hồi quy tuyến tính. |
| 5 | 2.7 Regularization: Ridge, Lasso, and Elastic Net | 16 | Nháp, ngày đăng 30/12/2026. Dùng lại đa thức bậc 15 của 2.5, chọn mức phạt bằng k-fold của 2.6. |

Phần phân loại, hai bài phụ, chương 3 và chương 4 cũng đã viết xong cả hai ngôn ngữ, đang để nháp:

| Bài | slug | order | Ngày đăng | Dữ liệu |
| --- | --- | --- | --- | --- |
| 2.8 Logistic regression | `logistic-regression` | 17 | 01/01/2027 | 200 căn nhà, có vượt ngân sách 4 tỷ không |
| 2.9 Cross-entropy loss | `cross-entropy-loss` | 18 | 02/01/2027 | năm căn nhà của 2.8 |
| 2.10 Softmax regression | `softmax-regression` | 19 | 04/01/2027 | chữ số 8 × 8 của scikit-learn |
| 2.11 Classification metrics | `classification-metrics` | 20 | 05/01/2027 | Adult (OpenML) |
| 2.A kNN (`note`) | `k-nearest-neighbors` | 21 | 07/01/2027 | California Housing |
| 2.B Naive Bayes (`note`) | `naive-bayes` | 22 | 08/01/2027 | SMS Spam Collection (UCI), đã bỏ tin trùng |
| 3.1 Decision trees | `decision-trees` | 23 | 10/01/2027 | Adult |
| 3.2 Bagging | `bagging` | 24 | 11/01/2027 | California Housing |
| 3.3 Random forests | `random-forests` | 25 | 13/01/2027 | California Housing, Adult |
| 3.4 AdaBoost | `adaboost` | 26 | 14/01/2027 | hai vầng trăng |
| 3.5 Gradient boosting | `gradient-boosting` | 27 | 16/01/2027 | 20 căn nhà, California Housing |
| 3.6 XGBoost | `xgboost` | 28 | 17/01/2027 | sáu người, rồi Adult |
| 3.7 LightGBM và CatBoost | `lightgbm-and-catboost` | 29 | 19/01/2027 | một triệu số ngẫu nhiên, Adult |
| 3.8 SHAP | `shap` | 30 | 20/01/2027 | California Housing, Adult |
| 4.1 K-means | `k-means-clustering` | 31 | 22/01/2027 | 300 điểm tự sinh, ảnh `china.jpg` |
| 4.2 PCA | `principal-component-analysis` | 32 | 23/01/2027 | chữ số 8 × 8, California Housing |
| 4.3 Gaussian mixture (`note`) | `gaussian-mixture-models` | 33 | 25/01/2027 | Old Faithful |
| 4.4 Dự án dữ liệu bảng | `end-to-end-tabular-project` | 34 | 27/01/2027 | Bank Marketing (UCI) |

Chương 5 và chương 6 cũng đã viết xong cả hai ngôn ngữ, đang để nháp:

| Bài | slug | order | Ngày đăng | Dữ liệu |
| --- | --- | --- | --- | --- |
| 5.1 Mạng nơ-ron đầu tiên | `first-neural-network` | 35 | 29/01/2027 | XOR, hai vầng trăng |
| 5.2 Backpropagation | `backpropagation` | 36 | 30/01/2027 | chữ số 8 × 8 |
| 5.3 Vòng lặp train PyTorch | `pytorch-training-loop` | 37 | 01/02/2027 | FashionMNIST |
| 5.4 Momentum và Adam | `momentum-and-adam` | 38 | 02/02/2027 | FashionMNIST |
| 5.5 Vanishing gradient, khởi tạo | `vanishing-gradients-and-initialization` | 39 | 04/02/2027 | FashionMNIST |
| 5.6 Batch norm, layer norm (`note`) | `batch-and-layer-normalization` | 40 | 05/02/2027 | FashionMNIST |
| 5.7 Dropout, weight decay | `dropout-and-weight-decay` | 41 | 07/02/2027 | FashionMNIST |
| 5.8 Tích chập | `convolution` | 42 | 08/02/2027 | ảnh `china.jpg`, chữ số 8 × 8 |
| 5.9 CNN | `convolutional-neural-networks` | 43 | 10/02/2027 | FashionMNIST |
| 5.10 Residual connection (`note`) | `residual-connections` | 44 | 11/02/2027 | FashionMNIST |
| 5.11 Transfer learning | `transfer-learning` | 45 | 13/02/2027 | EuroSAT |
| 6.1 Tokenization, BPE | `tokenization-and-bpe` | 46 | 14/02/2027 | Wikipedia (VI và EN dùng văn bản khác nhau) |
| 6.2 Word embedding | `word-embeddings` | 47 | 16/02/2027 | Wikipedia tiếng Việt, text8 |
| 6.3 Mô hình ngôn ngữ | `neural-language-models` | 48 | 17/02/2027 | Truyện Kiều |
| 6.4 RNN, LSTM | `recurrent-neural-networks` | 49 | 19/02/2027 | dãy số tự sinh, Truyện Kiều |
| 6.5 Attention | `attention` | 50 | 20/02/2027 | ba vector tự đặt, danh bạ tự sinh |
| 6.6 Transformer | `transformer` | 51 | 22/02/2027 | Truyện Kiều |
| 6.7 GPT nhỏ | `tiny-gpt` | 52 | 23/02/2027 | Truyện Kiều |
| 6.8 BERT | `bert-and-contextual-embeddings` | 53 | 25/02/2027 | câu Wikipedia có chữ "đá" / "bank" |
| 6.9 Tìm kiếm theo nghĩa | `semantic-search` | 54 | 26/02/2027 | các bài của blog này, 20 câu hỏi tự viết |

Số trong 6.9 đo trên các bài của series tại lúc viết (53 bài). Sửa bài cũ thì số có thể nhích, không cần chạy lại.

Các bài nháp có link tới nhau, nên đăng theo đúng thứ tự `order`. 

### Chương 7 và chương 8

Chương 7 đã viết xong cả hai ngôn ngữ, đang để nháp. Bài tiếp theo là 8.1, order 66. Ngày đăng giữ nhịp của chương 5 và 6.

| Bài | slug | order | Ngày đăng | Dữ liệu |
| --- | --- | --- | --- | --- |
| 7.1 Mô hình Base biết gì | `what-a-base-model-knows` | 55 | 28/02/2027 | Truyện Kiều, đoạn văn của blog |
| 7.2 Chọn token tiếp theo | `choosing-the-next-token` | 56 | 01/03/2027 | câu mở đầu tự viết |
| 7.3 KV cache (`note`) | `kv-cache` | 57 | 03/03/2027 | không cần dữ liệu |
| 7.4 Lượng tử hóa | `quantization` | 58 | 04/03/2027 | trọng số của Qwen3-0.6B, đoạn văn của blog |
| 7.5 LoRA | `lora-fine-tuning` | 59 | 06/03/2027 | Truyện Kiều |
| 7.6 Từ Base thành trợ lý | `from-base-model-to-assistant` | 60 | 07/03/2027 | Aya (phần tiếng Việt; EN dùng phần tiếng Anh) |
| 7.7 Dạy gieo vần bằng phần thưởng | `reinforcement-learning-from-rewards` | 61 | 09/03/2027 | Truyện Kiều |
| 7.8 Prompting | `prompting` | 62 | 10/03/2027 | Belebele, 32 bài toán đố tự sinh |
| 7.9 Đầu ra có cấu trúc (`note`) | `structured-output` | 63 | 12/03/2027 | tin rao nhà tự viết |
| 7.10 RAG | `retrieval-augmented-generation` | 64 | 13/03/2027 | 53 bài của blog, bộ câu hỏi mới có đáp án |
| 7.11 Fine-tune hay RAG | `fine-tuning-or-retrieval` | 65 | 15/03/2027 | như 7.10 |
| 8.1 Gọi công cụ | `tool-calling` | 66 | 16/03/2027 | phép tính tự sinh |
| 8.2 Vòng lặp agent | `agent-loop` | 67 | 18/03/2027 | các bài của blog |
| 8.3 Đánh giá agent | `evaluating-agents` | 68 | 19/03/2027 | 12 việc tự viết, có đáp án |
| 8.4 Thiết kế công cụ | `designing-tools` | 69 | 21/03/2027 | bộ việc của 8.3 |
| 8.5 Lập kế hoạch | `agent-planning` | 70 | 22/03/2027 | bộ việc của 8.3 |
| 8.6 Bộ nhớ | `agent-memory` | 71 | 24/03/2027 | bộ việc của 8.3, thêm việc nhiều phiên |
| 8.7 MCP (`note`) | `model-context-protocol` | 72 | 25/03/2027 | các bài của blog |
| 8.8 Prompt injection | `prompt-injection` | 73 | 27/03/2027 | bài blog giả, tự viết |
| 8.9 Agent chạy lại blog | `agent-that-reruns-this-blog` | 74 | 28/03/2027 | 2.1 và các bài cũ |

**Viết theo bốn đợt.** Mỗi đợt kết thúc bằng một thứ mà đợt sau dùng lại, nên không đảo thứ tự:

1. **7.1–7.4, bên trong mô hình.** Xong đợt này có: cách đo perplexity trên mỗi ký tự, KV cache, bản 4 bit.
2. **7.5–7.7, dạy thêm.** Xong có: lớp LoRA và cách train dùng lại ở 7.11.
3. **7.8–7.11, đem ra dùng.** Xong có: bộ câu hỏi về blog, cách chấm, RAG.
4. **8.1–8.9, agent.** Viết 8.3 (bộ chấm) trước khi đo bất cứ thứ gì ở 8.4–8.6 và 8.8.

**Mỗi bài coi như xong khi** code trong bài chạy lại từ đầu ra đúng số đã in; có đủ bản VI và EN; có hình thẻ trong
`tools/figures/build.py`; `npm run typecheck` và `INCLUDE_DRAFTS=1 npm run build` rồi `npm run check:site` đều qua.

**Đã đo thử trên máy này** (Ryzen 7 PRO 250, 15 GB RAM, không GPU). Đây là số để lập kế hoạch, không phải số cho bài viết:

| Việc | Kết quả | Dùng cho |
| --- | --- | --- |
| Qwen3-0.6B sinh chữ (transformers, bfloat16) | khoảng 12 token/giây | 7.1–7.11 |
| 96 token, có và không có KV cache | 8,3 giây và 19,2 giây | 7.3 |
| Hỏi bản Base "Gradient descent là gì?" | nó viết thêm một loạt câu hỏi | 7.1, 7.6 |
| Perplexity mỗi ký tự ở phần cuối Truyện Kiều | 4,50 (GPT nhỏ của 6.7: 4,89) | 7.1, 7.5 |
| Bản Base đọc tiếp Kiều từ ba chỗ | không thuộc, chỉ lặp lại câu vừa đọc | 7.5 vẫn chấm được trên 300 câu cuối |
| LoRA hạng 8, mỗi bước 4 × 128 token | 3–4 giây một bước | 7.5: khoảng 15 phút; 7.6: khoảng 25 phút cho 1.000 cặp |
| Thưởng nhịp và vần cho GPT nhỏ train đủ 3.000 bước, KL 0,01, 40 bước | đúng tám tiếng 37% lên 87%, vừa đủ tiếng vừa vần 3% lên 13%, perplexity 4,89 lên 5,66 | 7.7 |
| Như trên, bỏ KL | tám tiếng 73%, vần 20%, perplexity 6,27, tiếng có thật 94% xuống 87% | 7.7 |
| Như trên, KL 0,05 | tám tiếng 70%, vần 5%, perplexity 5,07 | 7.7 |
| Qwen3.5-4B bản 4 bit (llama.cpp) | khoảng 16 token/giây, file 2,7 GB | chương 8 |
| Việc 500 căn nhà, hai lượt, bản 4B | một lượt đúng (4,20 xuống 4,13 tỷ), một lượt không chạy bản gốc rồi bịa số của nó; gần 2 phút một lượt | 8.2, 8.3, 8.6 |
| Cùng việc đó, bốn lượt, bản 2B | sai cả bốn: gọi công cụ đúng nhưng lần nào cũng bịa số gốc; khoảng 1 phút một lượt | 8.3, 8.4 |

**Chỗ còn rủi ro:**

- **7.7:** phải bắt đầu từ GPT train đủ 3.000 bước và thưởng nhịp với vần riêng. Từ bản train 900 bước, chỉ thưởng vần khi đã đủ tám tiếng, thì vần không nhúc nhích. Phải dùng KV cache của 7.3, không thì quá chậm.
- **7.8:** 12 token/giây thì trăm câu có nghĩ từng bước mất cả giờ. Dùng bản 4 bit qua llama.cpp và chạy nhiều câu cùng lúc; chốt cỡ bộ câu hỏi sau khi đo.
- **7.11:** mô hình 0,6 tỉ tham số fine-tune trên 53 bài nhiều khả năng học giọng văn mà không nhớ số liệu. Nếu đúng vậy thì đó là kết quả của bài, không cần chỉnh cho đẹp.
- **8.3–8.6:** 12 việc × 3 lượt, mỗi lượt 2 phút, chạy hai lượt song song thì mỗi lần chấm vẫn mất khoảng 35 phút. Chỉ chấm lại những việc mà thay đổi có thể chạm tới; bảng cuối bài thì chấm đủ.
- **8.7:** đặc tả và thư viện MCP đổi nhanh. Trước khi viết, đọc lại [đặc tả](https://modelcontextprotocol.io/specification/2026-07-28) và ghi rõ phiên bản đã dùng.

**Việc phải làm kèm:**

- Bài 0 bản tiếng Việt vẫn vẽ năm chương (mục 5, việc 3 còn treo). Nên sửa trước khi đăng 8.9, vì bài đó nhắc lại lời hẹn ở Bài 0.
- 12 việc cho agent và bài blog giả của 8.8 phải tự viết, đặt trong `data/`, rồi thêm dòng vào `data/README.md`.

Hình trên thẻ bài viết vẽ bằng `tools/figures/build.py`: mỗi bài một hàm, chạy script rồi commit file trong
`content/figures/`.
