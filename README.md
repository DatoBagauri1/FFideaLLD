# MotionCare · Digital Workshop

BTU Ideathon case: car service customers no longer enter the workshop. They book, follow the repair, approve extra work and pay from their phone, while the team and the manager see the same visit live.

| Folder | What is inside |
| --- | --- |
| [`website/`](website) | The web platform for customers, the workshop and the manager: Django, HTMX, Georgian and English. Live at [motioncare-uax3.onrender.com](https://motioncare-uax3.onrender.com) |
| [`app/`](app) | The mobile app prototype: Expo and React Native, with simulated data |
| [`assets/videos/`](assets/videos) | Screen recordings of the website. Start with [the full walkthrough](assets/videos/motioncare_full_workflow.mp4) (2:38) |
| [`assets/presentation/`](assets/presentation) | The pitch deck in Georgian, in two versions (see below) |

### Presentation versions

| Version | Slides | Files |
| --- | --- | --- |
| **v4 · MotionCare Lifecycle** (use this one) | 13: hook, crisis, solution, the 2.5-minute demo video (embedded, with sound), mobile app, finance, pilot, four team slides, then QR codes for the repository and the live website. All text is editable. | [PDF](assets/presentation/MotionCare_Lifecycle_v4.pdf) · [PowerPoint](assets/presentation/MotionCare_Lifecycle_v4.pptx) · [speaker text](assets/presentation/MotionCare_Lifecycle_v4_speaker_notes.md) |
| v1 · full | 15, with the journey map, vehicle flow, architecture, KPI dashboard, demo video and rollout plan | [PDF](assets/presentation/MotionCare_Digital_Workshop_v1_full.pdf) · [PowerPoint](assets/presentation/MotionCare_Digital_Workshop_v1_full.pptx) |

Each project runs on its own. Setup steps are in [website/README.md](website/README.md) and [app/README.md](app/README.md).

Hosting covers the website only. On Vercel, set **Root Directory** to `website`. Render reads [`render.yaml`](render.yaml), which already points there.
