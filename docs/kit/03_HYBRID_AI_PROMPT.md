# PROMPT 3 — REAL FIREBASE AI LOGIC HYBRID INFERENCE

Read `CLAUDE.md`, `docs/HYBRID_AI_SPEC.md`, `docs/TECHNICAL_ARCHITECTURE.md` and `docs/PRIVACY_CHILD_SAFETY.md`.

Implement the hackathon's core technical differentiator: Firebase AI Logic hybrid inference.

## Hard requirements
- Use the official Firebase AI Logic Web SDK and currently documented hybrid API.
- Use the documented mode that prefers on-device inference and allows cloud fallback.
- Do not call Gemini through a separate direct API.
- Do not simulate inference.
- Check runtime capability/model availability.
- Capture actual inference source metadata returned by Firebase AI Logic.
- Display actual source for each AI request.
- Handle unsupported browser, model unavailable, offline, cloud failure and rate-limit states.

## AI features
1. Explain incorrect answer.
2. Explain more simply.
3. Give a worked example.
4. Generate one similar practice question.
5. Recommend next module from approved curriculum IDs.
6. Analyse uploaded working image where supported, with explicit disclosure and consent.

## Prompt design
Use short, focused prompts for local tasks. Use structured output and runtime schema validation. Do not send personal identity information. Treat student input as untrusted. Keep the model in a teaching role.

## Mathematics safety
- AI can transcribe/explain.
- Deterministic code/math engine verifies supported mathematics.
- If handwriting symbols are uncertain, ask the student to confirm.
- Never tell the learner a result is verified if no deterministic validation occurred.

## Demo diagnostics
Add a compact AI status panel:
- Local capability status.
- Current network state.
- Last request's actual inference source.
- Last task and status.
- Fallback/error message.

Provide a real method to demonstrate cloud fallback. It must cause an actual cloud request and reflect actual SDK metadata. Do not add a toggle that merely changes the label.

## Documentation
Record SDK version, Firebase setup, required browser/device conditions and known limitations in `docs/HYBRID_AI_SPEC.md`. Verify against current official Firebase docs at implementation time.

## Tests
Mock SDK boundaries for unit tests, but separately verify a real request against a configured Firebase project and compatible demo device. Clearly distinguish mocked tests from real integration tests.
