# KOVA localization research (30 November 2026)

## Gemini language capability
Firebase AI Logic documents that its general-use Gemini models can understand and respond in more than 100 languages, explicitly including English (`en`), Arabic (`ar`), Hausa (`ha`), Igbo (`ig`), and Yoruba (`yo`). This documents text input/output capability; it is not a fluency, educational accuracy, or child-safety guarantee. KOVA's current on-device language declaration is English-only, so local-language generative AI must be routed to cloud unless separately verified.

Source: [Firebase AI Logic supported models and languages](https://firebase.google.com/docs/ai-logic/models)

## Nigerian-language quality caveat
A 2025 AfricaNLP paper evaluated older Gemini 1.5 Pro with GPT-4o and Claude 3.5 Haiku on Yoruba, Igbo, and Hausa WAEC/NECO document questions. The abstract reports English accuracy above 90% for GPT-4o and African-language performance below 40% across the evaluated systems; native-language prompting helped most models but none approached the human baseline. This is not a direct evaluation of KOVA's current text-only Gemini configuration, but it is evidence to use AI translations as drafts and run native-speaker checks before presenting them as verified educational content.

Source: [Challenging Multimodal LLMs with African Standardized Exams](https://aclanthology.org/2025.africanlp-1.22/)

AfroBench evaluates LLMs across 64 African languages and 15 tasks. Its abstract reports substantial gaps between high-resource languages such as English and African languages, with performance varying by language and available monolingual data.

Source: [AfroBench: How Good are Large Language Models on African Languages?](https://aclanthology.org/2025.findings-acl.976/)

## YouTube search behavior
YouTube Data API `search.list` accepts `relevanceLanguage`, generally an ISO 639-1 code, with `zh-Hans` / `zh-Hant` for Chinese. This prioritizes results relevant to a language; results in other languages may still appear if highly relevant.

Source: [YouTube Data API search.list](https://developers.google.com/youtube/v3/docs/search/list)

## Implementation implications
Keep answer keys, stable question IDs, mathematical values, and grading code canonical. Generate stored translations for question/lesson wording, validate shape and invariants in code, and seek native-language review. Include locale in YouTube query construction and cache keys; do not assume the language relevance parameter guarantees video language.
