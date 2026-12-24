# Kế hoạch bài viết: series From Machine Learning to AI Agents

Tài liệu nội bộ (không xuất ra site). Tiêu đề bài ghi bằng tiếng Anh theo `WRITING_STYLE.md`;
nếu bài viết bằng tiếng Việt thì dùng làm `englishTitle`.

## 1. Hiện trạng (cập nhật 24/12/2026)

Mọi bài đã đăng đều có bản tiếng Anh và tiếng Việt.

| Chương | Bài đã đăng | order |
| --- | --- | --- |
| 1 | Bài 0 (lộ trình), 1.1–1.9 | 0–9 |
| 2 | 2.1 hồi quy tuyến tính, 2.3 gradient descent, 2.4 SGD và mini-batch | 10, 12, 13 |

Bài đã viết, còn để nháp (`draft: true`): 2.2 phương trình chuẩn, 2.5 overfitting, 2.6 cross-validation. Bài mẫu không
đăng: `mau-trinh-bay`, `mau-du-an`.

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
| 5 | Deep learning | giữ như cũ, chi tiết hóa sau |
| 6 | Representing language | giữ như cũ |
| 7 | Large language models | giữ như cũ |
| 8 | AI Agents | giữ như cũ |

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
- **Code:** tự cài K-means; nén màu ảnh `docs/design-review/references/study.webp` (ảnh đầu trang cũ của blog, thu về rộng 1152 px) xuống 4, 8, 16 màu.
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
- **Code:** một notebook hoặc repo riêng; có thể đăng thêm ở trang Dự án khi bật cờ `projects`.

### Chương 5–8 (giữ như cũ, chi tiết hóa sau)

- **5. Deep learning:** từ softmax regression (2.10) thêm một lớp ẩn thành MLP; backpropagation (1.4, chain rule); các optimizer SGD, momentum, Adam (2.4); khởi tạo trọng số, dropout, batch norm; CNN.
- **6. Representing language:** embedding (1.1 cosine, 4.2), attention, Transformer.
- **7. Large language models:** pretraining (cross-entropy trên token, 2.9), fine-tuning, prompting, RAG.
- **8. AI Agents:** gọi công cụ, lập kế hoạch, bộ nhớ, đánh giá agent.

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
| 5 | 2.7 Regularization: Ridge, Lasso, and Elastic Net | 16 | Dùng lại đa thức bậc 15 của 2.5, chọn mức phạt bằng k-fold của 2.6. |

Sau đó là phần phân loại 2.8–2.11 (order 17–20), rồi chương 3 và chương 4. Bài phụ 2.A (kNN) và
2.B (Naive Bayes) viết dạng `note`, đăng xen kẽ khi cần nghỉ giữa các bài dài.

Ảnh thu nhỏ của mỗi bài (896 × 358, WebP) nằm ở `public/images/thumbnails/posts/<slug tiếng Anh>.webp`, tạo bằng
codex với các ảnh cũ làm mẫu phong cách. Hình có đường cong hay quỹ đạo thì nên tính ra trước rồi đưa codex làm khung.
