# Dữ liệu cho các bài viết

Các file nhỏ mà code trong bài đọc trực tiếp. Mỗi thư mục mang slug tiếng Anh của bài dùng nó đầu tiên. Thư mục này nằm ngoài `public/` nên không được đưa lên site; bài viết link tới file trên GitHub.

Đừng sinh lại hay sửa các file này: kết quả in trong bài tính từ đúng nội dung ở đây.

| File | Nội dung | Nguồn |
|---|---|---|
| `bert-and-contextual-embeddings/da.txt` | 3.648 câu dài 41–159 ký tự, mỗi câu có đúng một chữ "đá" | [Wikipedia tiếng Việt](https://vi.wikipedia.org/), bản tháng 11/2023 trong bộ [wikimedia/wikipedia](https://huggingface.co/datasets/wikimedia/wikipedia) |
| `bert-and-contextual-embeddings/bank.txt` | 1.383 đoạn 29 từ, chữ "bank" ở giữa | [text8](https://mattmahoney.net/dc/textdata.html), trích từ [Wikipedia tiếng Anh](https://en.wikipedia.org/) năm 2006 |
| `semantic-search/blog.vi.tsv`, `blog.en.tsv` | Các đoạn văn của 53 bài trong series, đã bỏ code và công thức. Bốn cột: slug, chương, tựa bài, đoạn văn | Blog này, chụp lại tháng 12/2026 |
| `semantic-search/cau_hoi.tsv`, `questions.tsv` | 20 câu hỏi, cùng thứ tự ở hai ngôn ngữ. Hai cột: slug các bài trả lời được, câu hỏi | Tự viết |
| `neural-language-models/kieu.txt` | Truyện Kiều, mỗi dòng một câu, đã bỏ số dòng. Dùng chung cho các bài về RNN, Transformer và GPT nhỏ | [duyet/truyenkieu-word2vec](https://github.com/duyet/truyenkieu-word2vec) |
| `from-base-model-to-assistant/hoi_dap.jsonl`, `questions.jsonl` | 540 cặp hỏi đáp ngắn mỗi ngôn ngữ do người viết; 500 cặp đầu để học, 40 cặp cuối để thử | [CohereLabs/aya_dataset](https://huggingface.co/datasets/CohereLabs/aya_dataset), giấy phép Apache 2.0 |
| `prompting/doc_hieu.jsonl`, `reading.jsonl` | 150 câu đọc hiểu bốn lựa chọn, cùng câu hỏi ở hai ngôn ngữ | [facebook/belebele](https://huggingface.co/datasets/facebook/belebele), giấy phép CC BY-SA 4.0 |
| `structured-output/tin_rao.jsonl`, `listings.jsonl` | 20 tin rao nhà kèm đáp án: diện tích, số phòng ngủ, giá | Tự viết, không phải tin thật |
| `retrieval-augmented-generation/hoi_dap.tsv`, `questions.tsv` | 30 câu hỏi về blog, 24 câu trả lời được và 6 câu không. Ba cột: slug bài có đáp án, câu hỏi, các đáp án chấp nhận được | Tự viết |
| `fine-tuning-or-retrieval/bai_moi.txt`, `new_post.txt` | Phần chữ của bài semantic search, không nằm trong các đoạn ở `semantic-search/` | Blog này |

Hai file trích từ Wikipedia (`da.txt`, `bank.txt`) được chia sẻ theo giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Tác giả là cộng đồng đóng góp của Wikipedia; phần thay đổi là chọn và cắt câu.
