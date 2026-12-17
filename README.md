<!-- Updated 2026-12-17 against commit 7a8b045 -->
# Jiaju Lin’s research homepage

This repository hosts the personal site at https://jiaju-lin-97.github.io/.

Preview the site with `python3 -m http.server 8747 --bind 127.0.0.1` and open http://127.0.0.1:8747/.

Edit the research narrative in `index.html` and the opening copy in `life.js`. Replace `portrait.jpg` to update the photograph. The renderer uses a centered square crop.

`life.css` controls the layout. `life-core.js` computes Conway’s Game of Life, `life-render.js` draws the portrait and cells, and `life.js` synchronizes them with scrolling.
