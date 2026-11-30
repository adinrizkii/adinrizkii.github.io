# adinrizkii.github.io

Personal portfolio of **Adin Wahyu Rizki**, Statistics undergraduate at Universitas Sebelas Maret. Business and data analytics, machine learning, and time-series forecasting.

**Live site:** https://adinrizkii.github.io

Plain HTML, CSS and JavaScript with no build step. It includes micro-interactions: magnetic buttons with ripple, 3D card tilt with spotlight, skeleton shimmer loading, a segmented control, and scroll reveal.

Features: project case-study pop-ups (with charts, prev/next and shareable links such as `#project-meta`), clickable skills that filter the projects using them, an "Inside the notebooks" chart strip, an optional "Moments" photo section, a reading progress bar and a back-to-top button.

## Update the content
| File | What to edit |
|---|---|
| `data.js` | Projects (incl. case-study text, charts and skills), work experience, activities & competitions, skills, certificates, photos (most updates happen here) |
| `index.html` | Hero text, education, contact |
| `style.css` | Two themes at the top: Burgundy (light: #5a1120 · #f3e6d3 · #c9a14a) and Forest (dark: #04100c · #163e44 · #e4f455) |
| `CV_Adin_Wahyu_Rizki.pdf` | One-page resume linked from the Resume buttons (replace the file to update it) |
| `img/projects/<project>/` | Charts shown in case studies, copied from each project repo's `reports/figures` |
| `img/photos/` | Your own photos for the Moments section (add them to `PHOTOS` in `data.js`) |
| `img/profile.webp`, `img/profile.png` | Profile photo (transparent background, 600 × 813 px) |

To publish a new project repo, set `status: "github"` and fill in `repo` with the link in `data.js`.
