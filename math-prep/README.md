# MathPrep

## Run the site

Use Node.js 24 or later. From the project folder run `node server.mjs` and open http://localhost:3000. No packages are required. The practice bank, marking guides, and device-local progress work without an AI account. The bank contains original practice drills with number variants, not official past papers or exhaustive syllabus coverage.

## Deploy to a custom domain

1. Extract the project and push the contents of the `math-prep` folder into your own Git repository. The repository root should contain `server.mjs` and `public/`.
2. On [Render](https://render.com/docs/web-services), create a **Web Service** from that repository and select the Node runtime. Set `NODE_VERSION` to `24.22.3`, use `node --check server.mjs` as the build command, and use `node server.mjs` as the start command. Render supplies `PORT`. The app serves its own frontend and API.
3. Test the generated `onrender.com` address, then add your domain in the service’s **Settings → Custom Domains**. Enter the DNS records Render displays at your domain registrar. Verify the domain in Render and wait for HTTPS to become active. See [Render’s custom-domain guide](https://render.com/docs/custom-domains).
4. Open the public domain on desktop and mobile. Verify course switching, Daily Practice, the marking guide, and at least one source-paper link.

The ZIP includes the app, question indexes, and the browser PDF renderer. Past-paper pages load on demand from the indexed source archive. An internet connection is needed when there is no local copy of the PDF.

The practice site can launch publicly with the AI key unset. The marking guides are still available. To offer AI grading publicly, add authentication and rate limits first, then set the API key as a hosting secret. Progress stays in each user's browser and is specific to the site address.

## Enable the answer checker

1. Create a key in the OpenAI API dashboard and enable API billing for your project.
2. Set `OPENAI_API_KEY` in your server's secret manager or in a local `.env` file. For a local file, put `OPENAI_API_KEY=your_key_here` on its own line. Keep the key and the file out of Git and browser code.
3. Restart the server. With a local file use `node --env-file=.env server.mjs`. When the host injects the secret into the environment, use `node server.mjs`.
4. Open Answer checker. Select a practice question and try a clear photo of a worked solution. Compare the estimated marks and advice against the marking guide. Verify correct, partially correct, and unreadable samples before using it with students.

The endpoint `POST /api/grade` sends the selected question's server-side rubric and the student's submission to the OpenAI Responses API. It defaults to `gpt-4.1-mini`. Use `OPENAI_MODEL` to choose another model that supports images and structured outputs. Marks are computed on the server from the individual criteria. The app does not save student photos and sets the provider's response storage option to false. Check the provider's retention terms separately.

The included server is set up for a private preview. Before enabling uploads for a class, add sign-in and per-student usage limits, and check your school's requirements for sending student work to an external provider. Tell students to leave names and student numbers out of photos.

Chapter and section structure lives in `public/curriculum.mjs`. AA HL follows the supplied textbook contents. The other tracks use the five IB topic headings for the syllabus first assessed in 2021, with site-specific practice sections. The separately published 2029 revision is outside this mapping.

To add questions, edit `public/drills.mjs` or `public/bank.mjs`, then assign the exercise title to a section in `public/curriculum.mjs`. Each question has a prompt and a one-point rubric entry per mark. The practice views and checker use the same bank.

## Past papers and Ultra Challenge

Past papers links to English-language source documents and matched markschemes in the archive. Question numbers, marks, and topic tags form a reference index. Topic tags are inferred from extracted text and scan results, with reviewed tags for November 2025 AA HL TZ1. Open an indexed question to see its original paper page or a checked rewrite. Some questions also have an optional extracted transcript. The viewer renders source PDF pages in the browser so mathematical notation and diagrams are preserved. The source PDF remains available as a separate link. Daily Practice cycles through original questions and selected past-paper questions.

For offline access, place copies of the indexed PDFs in the project’s `archive` folder, or set `MATHPREP_ARCHIVE_DIR` to an existing archive directory. Name each PDF after the source document slug. The browser viewer uses Node.js alone. Python and PyMuPDF are only needed for callers of the legacy PNG endpoint.

Every unit has original Ultra Challenge exercises with worked marking guides. The same progress and answer checker flows support those exercises.
