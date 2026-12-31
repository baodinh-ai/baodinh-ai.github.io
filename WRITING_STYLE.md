# Writing style for baodinhai.cv

This file is the source of truth for any copy on the site: interface text, page intros, series and
post metadata, and new posts. Read it before writing or editing content, whether you are a person
or an agent.

## What the site is

A personal engineering journal. Bao writes about what he studies, reads, builds, and tries out.
It is not a course, a portfolio, a résumé, or a personal brand. The site should read like a
blog someone keeps because they enjoy the work.

## Who is writing

Bao Dinh is a computer science student and AI engineer based in Vietnam. He works on applied AI
systems and is interested in machine learning, deep learning, AI agents, mathematics, and
computer science.

Only state what is true and already known. **Never invent** achievements, credentials,
publications, employers, projects, personal anecdotes, results, or career goals. If a sentence
needs a fact you don't have, leave the sentence out or ask.

## Voice

- First person, plain American English ("toward", "color", "behavior").
- Understated. Say what something is; don't sell it.
- Technically precise. Use the established term (least squares, backpropagation, retrieval-augmented
  generation) and define it once if the reader may not know it.
- Curious and reflective where it fits, without forcing a conclusion or a lesson.
- Mature: neither a beginner apologizing for writing nor an expert lecturing.
- Vary sentence length. Not every sentence needs to be short.

## Banned patterns

Phrases:

- "In today's rapidly evolving world…", "In the ever-evolving landscape of AI…"
- "passionate about leveraging…", "unlocking the potential of…", "empowering others…"
- "bridging the gap between theory and practice", "where curiosity meets innovation"
- "join me on a journey", "demystifying…", "one line of code at a time", "turning ideas into impact"
- "the ultimate guide", "everything you need to know"

Rhetorical habits:

- Forced contrasts: "It's not just X, it's Y." / "Not X, but Y."
- Groups of three abstract nouns or adjectives.
- Rhetorical questions that the next sentence answers anyway.
- Inspirational closing lines, or a paragraph that repeats what was just said.
- Throat-clearing intros before getting to the subject.
- Heavy use of em dashes. One per paragraph at most; prefer a period or a comma.
- Storytelling where a direct explanation would be shorter.

Performative humility:

- "I'm just someone trying to learn", "I don't claim to have all the answers",
  "I'm still figuring everything out", "when I finally build something worth sharing".
  The author doesn't need to justify writing.

## Prefer specifics

| Weak | Better |
| --- | --- |
| I'm passionate about leveraging AI to solve real-world problems. | I work on applied AI systems. |
| Join me as I explore the fascinating world of machine learning. | Let's start with linear regression. |
| Bridging the gap between theory and practice. | I implemented the model in NumPy to see how it learns. |
| A comprehensive teaching series with runnable code in every post. | An ongoing series on the foundations of modern AI. |
| Learning CS and AI by building things, then writing them up clearly. | Notes from my desk. |
| No posts match these filters. Try removing some filters! | No matching posts. |

If a sentence can be removed without losing information or personality, remove it.

## Post titles

The title is the name of the topic, the way a textbook would list it. Someone scanning the
series should know what they'll learn from the title alone.

- Name the technique and stop there: "Residual Connection", "Batch Normalization", "KV Cache". No
  hook, no question, no result, no metaphor.
- Technique names stay in English in Vietnamese posts too: "Gradient Descent", not "hạ gradient".
  Maths terms every Vietnamese student already knows stay in Vietnamese: "Đạo hàm và Gradient",
  "Ma trận và phép nhân ma trận", "định lý Bayes".
- A post that covers several techniques names all of them: "AdaGrad, RMSProp và Adam".
- Don't promise more than the post holds. If a post only covers BatchNorm and LayerNorm, the title
  says so.
- The story, the numbers and the dataset go in the description and the opening paragraph.

Chapters use Roman numerals ("Chapter IV"), in the interface and in the text of a post. Posts are
numbered 1, 2, 3 within their chapter; the site adds that number, so leave it out of the title. The one
exception is the opening post, "Bài 0", which counts as number 0 of chapter I. Descriptions (max 200 characters) state the
question or task of the post and how it's approached, using numbers from the post itself.
Don't write a summary that could fit any post.

## Vietnamese posts

The whole site exists in English (`/en/`) and Vietnamese (`/vi/`). A Vietnamese post without a
translation is still listed on the English pages with an "In Vietnamese" note, so give it `englishTitle` and `englishDescription` in
the frontmatter, written from the actual content. Don't machine-translate a whole post and
publish it as finished; a translation is a new post (`content/posts/en/`, with `translationOf`).

## Interface copy

- Sentence case for labels and buttons ("Recent writing", "Clear filters", "All posts").
- Keep conventional capitalization for proper and technical names: Machine Learning, AI Agents,
  NumPy, Python, Transformer.
- Short and literal. Don't explain obvious behavior (how sorting or filters work).
- No promotional calls to action ("Start your journey", "Discover more").
- Standard terms: Home, Writing, About, Topics, All, Post type, Tutorial, Recent writing,
  Featured series, All posts, Explore the series, Previous post, Next post, Contents,
  Clear filters, No matching posts., Contact, Source code.
- Page titles: "Writing — Bao Dinh", "About — Bao Dinh"; home is
  "Bao Dinh — Notes on AI and Engineering".
- Dates: "Nov 17, 2026".

Vietnamese interface text follows the same rules: short, "mình" and "bạn", dates like
"17 tháng 11, 2026". Its home title is "Bao Dinh — Ghi chép về AI và kỹ thuật".

UI strings live in `i18n/en.json` and `i18n/vi.json` (same keys in both); series text in `config/series.ts`; topic labels in
`config/tags.ts`; the About page in `content/pages/about.en.mdx` and `about.vi.mdx`.

## Review checklist

Before publishing, read the page as a first-time visitor and check each paragraph:

1. Would a real person write this sentence this way?
2. Does it tell the reader something? If not, cut it.
3. Is it polished or promotional for its own sake?
4. Does it read like a personal blog rather than a landing page?
5. Is every claim about the author true and already known?
6. Any banned phrase or pattern from the lists above?
7. Are technical terms correct, and does the meaning of existing technical content stay intact?
8. Does the text still fit the layout (hero, buttons, mobile)?
