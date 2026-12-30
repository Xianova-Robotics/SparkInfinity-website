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
app.js               Interactive charts, galleries, diagrams and video controls
angles.js            217 samples of left J4 and thumb and index MCP angles in degrees
SparkInfinity.pdf    English technical report
assets/              Paper figures, logos, fonts and licenses
media/               Videos, posters and English captions

Media and data
--------------
The 90-second stable-lift film has chapter links at 14.2, 59 and 81 seconds.
The grasp clip compares two Sharpa Wave simulations at half speed.
The fruit-grid and fruit-source clips show fruit sorting. The grid preserves
the column order of Episode82-Grid. The cap, fridge, dish soap and test tube clips
align human, simulation and hardware footage by action phase for comparison.

The pencil-case layout map uses positions and orientations at frame 120
from layouts.csv. The sample clip combines the head and wrist cameras from
episode_a7_261109_fA9wUor_O4p.hdf5. The timeline aligns the frames with
o1-left-joints.csv and displays angles to one decimal place. The external
render is available at the 4-second keyframe.

See Tables 3 and 4 and Figure 8 for aggregate results, and Figure 9 and
Table 5 for individual examples.
