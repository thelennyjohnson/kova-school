# Acceptance Tests — MVP 1

## Entry and onboarding
- [ ] Guest can start without entering personal information.
- [ ] Guest can choose Personal Learning, School Learning or Exam Preparation.
- [ ] Personal Learning allows subject selection and KOVA recommendation option.
- [ ] School Learning asks country, level/class/year, subjects and curriculum.
- [ ] Exam Preparation supports sample WAEC, NECO and JAMB flows.
- [ ] Language selector changes interface language.
- [ ] Arabic switches layout direction to RTL.
- [ ] School contact link opens email to hibytemojo@gmail.com.

## Placement and tracks
- [ ] Placement quiz displays progress and scores deterministically.
- [ ] Results show strengths, gaps and recommended starting module.
- [ ] User can create more than one learning track.
- [ ] Homepage displays tracks and progress.
- [ ] Homepage shows daily task, upcoming tests and report card.
- [ ] Progress persists locally after refresh.

## Learning module
- [ ] Module displays verified fixture YouTube embed.
- [ ] Find another video changes to a different resource for the same topic.
- [ ] Optional 1–5 rating works.
- [ ] Reading Resources tab displays notes/articles/PDF links.
- [ ] Community note submission enters pending moderation.
- [ ] User cannot publish an unmoderated resource.

## Quiz and AI practice
- [ ] Each module quiz has five questions.
- [ ] 4/5 passes; 3/5 fails.
- [ ] Failed attempt displays feedback and retry.
- [ ] Passing unlocks next module.
- [ ] Higher-level question can require working/photo.
- [ ] Photo preview and privacy reminder appear before submission.
- [ ] AI can explain an incorrect answer.
- [ ] AI can explain differently and generate a similar practice question.
- [ ] AI-generated mathematical answer is validated before being marked correct.
- [ ] Unclear handwriting is flagged for student confirmation.

## Hybrid AI
- [ ] Firebase AI Logic is imported and invoked at runtime.
- [ ] On-device mode is attempted on a supported environment.
- [ ] Actual inference source is displayed from SDK metadata.
- [ ] Cloud fallback works when configured and local inference is unavailable.
- [ ] Unsupported-device state is honest and useful.
- [ ] No fake inference source labels.
- [ ] AI failure does not break deterministic quizzes or cached lessons.

## Offline
- [ ] App shell loads after initial caching.
- [ ] Cached lesson text opens offline.
- [ ] Cached quiz can be completed offline.
- [ ] Local score/progress updates offline.
- [ ] UI explains that YouTube/cloud AI/community sync need connectivity.

## Privacy and safety
- [ ] Guest mode requests no identifying data.
- [ ] No public child profile.
- [ ] No direct messaging.
- [ ] No public photo sharing.
- [ ] Image privacy notice appears.
- [ ] Cloud image processing is disclosed.
- [ ] Child cloud sync remains disabled until guardian consent workflow exists.
- [ ] Privacy and safety pages are accessible.

## Quality
- [ ] Mobile layout tested at narrow viewport.
- [ ] Desktop layout tested.
- [ ] Keyboard navigation works for primary flows.
- [ ] Loading, empty, error and success states exist.
- [ ] No broken links or fabricated YouTube IDs.
- [ ] README setup instructions work from a clean clone.
- [ ] Production build succeeds.
