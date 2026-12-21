# SparkInfinity

Project page for *SparkInfinity: Large-Scale Synthesis of Cross-Embodiment Robotic Dexterous Manipulation Data from Human Visuo-Tactile Demonstrations*.

[English](https://xianova-robotics.github.io/SparkInfinity-website/en/) · [简体中文](https://xianova-robotics.github.io/SparkInfinity-website/zh/)

## Structure

- `index.html` selects Chinese for a Chinese browser locale and English otherwise. Share the language-specific links for a fixed language.
- `en/index.html` and `zh/index.html` are independent static documents. Keep section IDs and task order consistent. Each report uses its own PDF page numbers.
- `assets/site.css` and `assets/site.js` provide shared layout, previews, playback and language switching.
- `assets/tasks/` holds the posters, short previews and full videos. Each film's four start times are in seconds in its `data-times` attribute.
- `assets/demo/`, `robots/`, `figures/`, `replay/` and `papers/` hold the demonstration, robot renders, paper figures, hardware frames and reports. Lato fonts and their license are in `assets/fonts/`.

## Preview and deployment

Open either language's HTML file directly or serve the repository with a static server that supports HTTP byte ranges for video seeking. For example, run `npx --yes http-server . -p 8080 -c-1` and visit `http://localhost:8080/zh/` or `http://localhost:8080/en/`.

GitHub Pages serves the root of `main`. The site has no build step. Keep links relative to support the project subdirectory. Verify both language pages, PDF links and video chapters after changes.
