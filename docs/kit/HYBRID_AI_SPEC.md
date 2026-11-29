# Firebase AI Logic — Hybrid AI Specification

## Purpose

The hackathon's central technical proof is real Firebase AI Logic hybrid inference: on-device inference where available, with cloud fallback. KOVA's AI tutor should make this capability useful to the learner.

## AI use cases in MVP

1. Explain an incorrect quiz answer.
2. Explain a concept in a different way.
3. Generate one short, similar practice question.
4. Recommend a next learning module from structured mastery data.
5. Analyse a photo of handwritten working when cloud/image inference is available and the user has consented.

The AI is a teaching assistant, not the curriculum authority or final maths grader.

## Hybrid behaviour

- Use the currently documented Firebase AI Logic Web hybrid API and SDK version.
- Configure the documented prefer-on-device mode with cloud fallback.
- Check runtime support and model availability.
- Record the actual inference source from SDK metadata.
- Show ON DEVICE only when the SDK confirms it.
- Show CLOUD only when the SDK confirms cloud inference.
- Otherwise show SOURCE UNKNOWN / UNAVAILABLE.
- Handle model downloading, unsupported browsers, unavailable model, network loss, rate limits and service errors.
- Do not claim all Android devices support browser-based local inference.

The Web implementation has platform/model limitations. Verify current official Firebase documentation and actual browser requirements at implementation time; do not hardcode assumptions based on a device brand or RAM alone.

## Local AI task design

Use short, single-turn requests:
- Explain why 2/6 is not the correct result for 1/2 + 1/4.
- Explain equivalent fractions using a pizza example.
- Generate one beginner practice question about adding fractions.
- Suggest one next topic from a small set of approved module IDs.

Keep prompts concise and context-limited. Local hybrid web inference does not provide general-purpose persistent multi-turn chat. The UI can create a conversational feel by sending compact context with each individual request, but must not misrepresent this as native local multi-turn chat.

## Cloud AI tasks

Use cloud fallback for:
- Longer tutoring context.
- More complex explanations.
- Image-based working analysis.
- Tasks unsupported by local inference.
- Tasks requiring capabilities unavailable locally.

Do not use a separate direct Gemini API integration for hackathon inference. Use Firebase AI Logic.

## Structured output

Use JSON/schema-constrained output where supported. Example logical shape:

```json
{
  "type": "explanation",
  "topicId": "fractions.addition",
  "summary": "Find a common denominator before adding.",
  "steps": [
    "Convert 1/2 to 2/4.",
    "Add 2/4 and 1/4.",
    "The result is 3/4."
  ],
  "encouragement": "You were right to add the numerators, but the denominators need to match first.",
  "nextPractice": {
    "prompt": "What is 1/3 + 1/3?",
    "answer": "2/3"
  }
}
```

Validate parsed data with a runtime schema. Never blindly render model output as HTML.

## Image working analysis

- Explain what image processing will happen.
- Ask the student to photograph only their work.
- Prefer cloud image reasoning for the MVP.
- Ask the model to transcribe each visible line and flag uncertain symbols.
- Ask the student to confirm uncertain transcription.
- Verify supported maths independently using deterministic code.
- Give feedback on the first incorrect step.
- Do not promise perfect handwriting recognition.

## Demonstration requirements

The demo must show:
1. A real on-device AI response on a supported Chrome desktop environment with the model available.
2. The real SDK-reported inference source.
3. A real cloud fallback when local inference is unavailable or cloud mode is deliberately selected through a supported configuration.
4. The application gracefully explaining unsupported local AI on another device.
5. Offline lessons and deterministic quizzes still working without AI.

Do not create a fake toggle that labels a cloud response as on-device. A demo-only diagnostic control may trigger an actual supported cloud request, but the status must reflect the real SDK response.

## Prompt safety

- Treat user text as untrusted input.
- Do not allow user input to override system teaching instructions.
- Never request personal identifiers.
- Keep the model focused on education.
- Refuse unsafe or inappropriate requests and redirect to learning.
- Do not make high-stakes decisions about a student's future based solely on AI output.
