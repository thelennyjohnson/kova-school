# Privacy, Child Safety and Data Protection Requirements

This is a product-design checklist, not legal advice or a certification of compliance. Before public launch, obtain review from a Nigerian data-protection professional and qualified child-safeguarding adviser.

## Design posture

KOVA is intended for learners who may be children, including underserved and out-of-school young people. Treat child safety as a core product requirement.

For the initial Nigerian product, design conservatively for users under 18. Applicable legal definitions, consent rules and exceptions must be confirmed by counsel.

## Entry modes

### Guest learning
- No account required.
- Do not request full name, email, phone number, date of birth or precise location.
- Store progress locally on the device.
- No public profile, direct messaging or community posting.
- Explain that device-local progress may be lost if browser data is cleared.

Guest mode does not remove privacy obligations. Avoid unnecessary analytics, tracking and third-party disclosures.

### Google sign-in
- Google is the only planned identity provider.
- Optional, not required to access education.
- Authentication does not itself establish parental consent.
- For child cloud accounts, do not enable synchronization until a verified guardian-consent process is implemented and reviewed.
- Adult accounts may sync their own progress.

### Parent/guardian
- Guardian-managed child accounts require a real consent and verification design.
- Do not rely on a checkbox alone as proof of verified consent.
- Provide a clear explanation of what data is collected, why, where it is stored, which processors receive it and how long it is retained.
- Provide a way to withdraw consent and request access/deletion, subject to legal requirements.
- Avoid collecting identity documents in MVP.

## Data minimization

Do not collect by default:
- Precise GPS/location.
- School address.
- Student phone number.
- Government ID.
- Face images.
- Contacts.
- Advertising identifiers.
- Sensitive family or socioeconomic details.

A future scholarship programme may need additional eligibility checks, but that is outside MVP and must have a separate lawful basis, safeguards and consent process.

## AI data handling

- Send only the educational context necessary for the task.
- Never include a student's name, email, school identity or contact details in AI prompts.
- Explain when cloud AI processes content.
- Do not claim prompts or images are never retained unless the actual provider terms and configuration establish that.
- Do not use learner prompts, photos or work for unrelated model training or marketing.
- Document Firebase/Google processing roles and applicable terms before production.

## Handwritten work photos

Before capture, show: "Photograph only your working. Do not include your face, name, school ID, address or other personal information."

- Preview before submission.
- Request explicit action before cloud analysis.
- Remove EXIF metadata, including GPS, where possible.
- Use authenticated, restricted uploads if stored remotely.
- Do not make photos public.
- Do not put photos in community notes.
- Delete temporary images after processing unless the learner explicitly saves them.
- If the image is unclear, ask the learner to confirm the transcription.
- Avoid long-lived storage and define a retention schedule.

## Community and safeguarding

MVP:
- No direct messages.
- No public child profiles.
- No unmoderated file uploads.
- Contributions are pending review before publication.
- Use nickname/anonymous attribution for children.
- Provide report and moderation actions.
- Do not display email addresses or contact details.
- Do not create adult-to-child private communication channels.

A later community release requires moderation operations, reporting escalation, trained safeguarding contacts and clear response procedures.

## Advertising and rewards

- No behavioural advertising.
- No sale of learner data.
- Do not reward time-on-app or repeated low-value activity.
- Any future stipends or scholarships need transparent eligibility, fraud prevention, guardian safeguards for minors and trusted delivery partners.
- Do not include payment/reward functionality in MVP 1.

## Transparency and user rights

Create accessible pages:
- Privacy Notice.
- Child Safety.
- AI Use and Image Analysis.
- Terms of Use.
- Contact.

Provide account/data deletion and access request pathways for accounts once cloud accounts are enabled.

Do not claim "fully NDPA compliant" without a documented assessment and legal review.
