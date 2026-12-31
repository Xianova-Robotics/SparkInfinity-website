SparkInfinity research project page
===================================

Preview
-------
This static site uses HTML, CSS and JavaScript. No build step is required.
For video seeking, serve this directory with an HTTP server that supports
byte ranges. For example, with Node.js installed, run

    npx --yes http-server . -a 127.0.0.1 -p 8000 -c-1

Open http://127.0.0.1:8000/ in a browser.

Files
-----
index.html           Page structure, project video, abstract and paper links
style.css            Typography, colors and responsive layout
story.css            Responsive layouts for the sections below the overview
app.js               Interactive charts, galleries, diagrams and video controls
angles.js            217 samples of left J4 and thumb and index MCP angles in degrees
SparkInfinity.pdf    English technical report
assets/              Paper figures, logos, fonts and licenses
media/               Videos, posters and bilingual subtitles
demo/                EP144 replay, poster and local Three.js distribution

Interactive overview
--------------------
On desktop, scroll down to center the camera and then change the robot,
the room and the bottle position in sequence. Scrolling up reverses the
changes. The sequence uses normal page scrolling and is skipped when
reduced motion is enabled.

Click or tap the robot, background or yogurt bottle to cycle through four
robots, four rooms and three bottle positions. Drag to orbit, pinch or hold
Shift while scrolling to zoom. The mouse wheel and vertical swipes scroll
the article. With the scene focused, press R, B or P to cycle, C for close-up,
Escape to reset the camera, Space to toggle playback, Home to restart or
the left and right arrow keys to step by 0.2 seconds.

The browser loads assets on demand. WebGL 2 and DecompressionStream are
required for interaction. Other browsers show a static frame. Reduced motion
starts the replay paused. Watch video opens the film with selectable Chinese and English subtitles.
The same film is visible directly below the interactive overview. The abstract
and system overview follow it. Figure 5 appears in the Method section.

EP144 uses recorded poses, with two additional layouts computed offline
using inverse kinematics. These are illustrative and have not been checked
for collisions or dynamics. The rooms are panoramas. Mesh and track files
in demo/assets use gzip inside .bin files. Serve them as binary files with
no Content-Encoding. Tracks store 919 frames at 30 Hz, with xyz and xyzw
per link, then the bottle and cap. Each Float32 channel is reinterpreted
as little-endian Uint32, differenced over time and grouped by byte before
compression. See demo/stage.js for the lossless decoder.

Media and data
--------------
The homepage uses media/sparkinfinity-project.mp4 (230.5 seconds, 1080p)
and its matching poster and WebVTT tracks. The original 90-second version
remains available in media/stable-lift.mp4.
The grasp clip compares two Sharpa Wave simulations at half speed.
The fruit-grid and fruit-source clips show fruit sorting. The grid preserves
the column order of Episode82-Grid. The cap, fridge, dish soap and test tube clips
align human, simulation and hardware footage by action phase for comparison.
The hardware section also pairs simulation and real footage of Tianji Marvin
loading the fridge (load-fridge.mp4), and kinematic replay and real footage
of two UR7e arms stacking blocks (stack-blocks.mp4). Each pair shares one
timeline and can be inspected one view at a time.

The pencil-case layout map uses positions and orientations at frame 120
from layouts.csv. The sample clip combines the head and wrist cameras from
episode_a7_261109_fA9wUor_O4p.hdf5. The timeline aligns the frames with
o1-left-joints.csv and displays angles to one decimal place. The external
render is available at the 4-second keyframe.

See Tables 3 and 4 and Figure 8 for aggregate results, and Figure 9 and
Table 5 for individual examples.
