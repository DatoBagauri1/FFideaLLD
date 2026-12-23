# MotionCare · Digital Workshop

BTU Ideathon case: car service customers no longer enter the workshop. They book, follow the repair, approve extra work and pay from their phone, while the team and the manager see the same visit live.

| Folder | What is inside |
| --- | --- |
| [`website/`](website) | The web platform for customers, the workshop and the manager: Django, HTMX, Georgian and English |
| [`app/`](app) | The mobile app prototype: Expo and React Native, with simulated data |
| [`assets/videos/`](assets/videos) | Screen recordings. The website: start with [the full walkthrough](assets/videos/motioncare_full_workflow.mp4) (2:38). The app: [the customer flow with repair history](assets/videos/motioncare_app_userflow.mp4) (2:20) |
| [`assets/presentation/`](assets/presentation) | The pitch deck in Georgian, as [PDF](assets/presentation/MotionCare_Digital_Workshop.pdf) and [PowerPoint](assets/presentation/MotionCare_Digital_Workshop.pptx) with speaker notes and the demo video |

Each project runs on its own. Setup steps are in [website/README.md](website/README.md) and [app/README.md](app/README.md).

Hosting covers the website only. On Vercel, set **Root Directory** to `website`. Render reads [`render.yaml`](render.yaml), which already points there.
