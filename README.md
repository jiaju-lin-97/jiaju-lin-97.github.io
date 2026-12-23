<!-- Updated 2026-12-23 against commit 02ffd02 -->
# Jiaju Lin’s personal homepage

This repository hosts the personal site at https://jiaju-lin-97.github.io/.

Preview the site with `python3 -m http.server 8747 --bind 127.0.0.1` and open http://127.0.0.1:8747/.

## Structure
- `index.html`: Main homepage with the scroll-driven Conway’s Game of Life portrait, persistent highlights pre-show, unified **Projects & Tech Blogs**, **Selected Publications**, and **Background**.
- `blog.html`: Tech Blogs index linking to interactive reports and technical essays.
- `reports/`: Standalone technical blogs and interactive reports (`2026-12-13-learning-tracking-blog/` and `llm-emotional-decisions.html`).
- `life.css`, `life-core.js`, `life-render.js`, `life.js`: Styling and scroll-synchronized Conway’s Game of Life renderer (`portrait.jpg` uses a centered square crop).
- `Jiaju_Lin_CV.pdf`: Public CV linked from the site header, hero, and background section.
