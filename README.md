# HumanOS v2

An interactive 3D teaching atlas built for the browser. No build step, API keys or network services are required at runtime. Models, fonts and scripts are local. Further reading links open external websites.

## Live

- GitHub Pages: https://buildwahab.github.io/HumanOS/
- Vercel: https://humanos-pi.vercel.app/

## Run locally

Requires Node.js 24 or later.

```
npm start
```

Then open http://localhost:8080. Pass a port as the first argument (`npm start -- 3000`) or set `PORT`. Any static HTTP server can serve `dist` instead.

Run `npm test` to verify the meshes, animation, isolation, lessons, landmarks and section surfaces.

## Explore

Drag to rotate, scroll or pinch to zoom, and shift-drag or move two fingers together to pan. Fit frames the full body. Use / to search, Space to pause and R to reset. Select a system by name or use the eye controls to combine layers.

Choose a structure to open its notes and bookmark it on this device. Isolate it for a close view and select any landmark pins to read their descriptions. Separate organs moves selected organs away from their anatomical positions. Reassemble restores the normal layout. Section moves a clipping plane in coronal, sagittal or axial orientation.

## Learn

- Kids, Student and Clinical adjust the description and quiz bank. Clinical adds terminology and spatial relationships. Each five-question round includes explanations and a review.
- Open the heart study notes to follow blood through the heart and lungs.
- Simulations lets you change heart rate, stroke volume, respiratory rate and tidal volume. The display shows how to calculate cardiac output and minute ventilation. The inputs are illustrative and independent.
- Help and study notes link to OpenStax Anatomy and Physiology and resources from the US National Institutes of Health.

## Limits

The 51 structures and groups represent selected anatomy. This original geometric illustration simplifies proportions, branching, muscle groups, internal cavities and soft-tissue motion. Some structures are omitted. Sections intersect modeled surfaces and fill selected closed solids. They cannot reproduce patient imaging. Traces, rates and flow pulses are teaching aids. HumanOS has not been clinically validated and is unsuitable for diagnosis or procedural planning.

## Implementation

- src/sculpt.py builds the implicit surfaces with NumPy, SciPy and VTK. Run it without arguments for the skull and internal organs and with the body argument for the outer surface. Indexed binary meshes are included.
- dist/anatomy.js builds the other meshes and shaders at runtime. Model units are centimeters with Y up, positive X toward anatomical left and positive Z anterior.
- dist/sections.js makes section surfaces with nested boundaries for cavities. dist/software.js implements a depth-buffered CPU fallback for browsers without WebGL 2.
- dist/atlas.js, dist/landmarks.js, dist/study.js, dist/testbank.js and dist/route.js supply the teaching material. dist/main.js manages the camera and interface.
- Three.js, DM Sans and Fraunces have license files in dist.
- Run npm test (or node src/verify.mjs) with Node.js 24 or later from the project root to check geometry, isolation, animation, sections and lesson coverage.

## Deploy

dist is a self-contained static site. The workflow in .github/workflows/deploy.yml runs the verifier on every push and pull request, then publishes dist to GitHub Pages when main changes. Set Settings → Pages → Source to GitHub Actions once before the first deploy.

The site makes no analytics, cookie or third-party requests. For a stricter deployment, serve it with a Content-Security-Policy and the usual security headers.

## License

The HumanOS source code is released under the MIT License. See LICENSE. Third-party assets in dist keep their own licenses: Three.js (MIT), DM Sans (OFL) and Fraunces (OFL). Their license files are included in dist.
