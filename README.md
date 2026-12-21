# SparkInfinity

Project page for *SparkInfinity: Large-Scale Synthesis of Cross-Embodiment Robotic Dexterous Manipulation Data from Human Visuo-Tactile Demonstrations*.

[English](https://xianova-robotics.github.io/SparkInfinity-website/en/) · [简体中文](https://xianova-robotics.github.io/SparkInfinity-website/zh/)

## Structure

- `index.html` selects Chinese for a Chinese browser locale and English otherwise. Share the language-specific links for a fixed language.
- `en/index.html` and `zh/index.html` are independent static documents. Keep section IDs and task order consistent. Each report uses its own PDF page numbers.
- `assets/site.css` and `assets/site.js` provide the shared layout, video controls, task selector, results chart and citation copy button.
- `assets/overview.mp4` and `assets/overview.jpg` are the 15-second opening film and poster. The three synchronized columns show the original human camera orientation, simulation and robot execution.
- `assets/tasks/` contains the six original task videos and their posters. Each language page sets the playlist labels and video paths.
- `assets/demo/` contains the synchronized 3 × 3 comparison (`generalization.mp4` and its poster) and the head and wrist camera clips. Both languages share one video with localized HTML labels. The comparison, multi-view and task players load as they approach the viewport.
- `assets/figures/`, `assets/hands/` and `assets/results/` contain the architecture diagram, end-effector renders, comparison images and localized result tables. Keep the chart and CSV values consistent with the reports in `assets/papers/`.
- `assets/fonts/` contains Lato and its license.

## Preview and deployment

Serve the repository with a static server that supports HTTP byte ranges for video seeking. Run `npx --yes http-server . -p 8080 -c-1` and visit [Chinese](http://localhost:8080/zh/) or [English](http://localhost:8080/en/).

GitHub Pages serves the root of `main` without a build step. Keep links relative to support the project subdirectory. Check both languages on mobile and desktop, including the opening loop, task switching, synchronized views, report links and CSV downloads.
