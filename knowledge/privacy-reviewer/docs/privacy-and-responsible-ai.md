# Privacy and responsible AI checklist
**Sources:** https://www.nist.gov/privacy-framework · https://www.nist.gov/itl/ai-risk-management-framework · https://www.nist.gov/programs-projects/face-recognition-vendor-test-frvt · https://docs.opencv.org/4.13.0/d2/d99/tutorial_js_face_detection.html

- **Data minimization** (NIST Privacy Framework): collect and keep only what the purpose needs. PeekGuard needs *that* a peek happened, not *who*.
- **AI RMF (NIST AI 100-1):** map risks (false alarms, missed peeks, uneven performance), measure them (QA on samples, documented limits), and manage them (sensitivity setting, no repeat alerts, user control).
- **Demographic effects:** NIST FRVT testing has found that face algorithms can perform differently across demographic groups. Haar cascades are older and are not covered by FRVT, so treat performance as unverified and say so.
- **Detection ≠ recognition:** counting faces is far less invasive than identifying people. Never add recognition.
- **Synthetic test data:** use generated faces (StyleGAN, CC BY-NC 4.0) instead of photos of real people.
