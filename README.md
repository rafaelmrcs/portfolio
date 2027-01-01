# Concept 06 — The Cinematic Exhibition

With Node 22, run `npm ci` once, then `node preview.cjs` and open [the local tour](http://127.0.0.1:4175/). Restart the preview after edits to regenerate pages and images. Both local views forward contact submissions to the live API at www.workwithraf.fyi. Valid submissions send real inquiries. The form offers an email draft if delivery fails.

## Sharing and search

The build creates a page at `/work/<slug>` for each project, along with a social preview, structured data, and a sitemap entry. By default the slug comes from the label. Set a project's optional `slug` field to keep its existing URL when renaming it. Use lowercase letters, digits and hyphens. The copy button always uses the public domain, including in local preview.

After publication, submit `https://www.workwithraf.fyi/sitemap.xml` in Google Search Console. Edit the source files rather than the generated files in `dist/`.

## Editing the tour

Each entry in projects.json is one exhibit. Duplicate an entry, give it a unique alphanumeric id, then supply a photo and preview under assets. Keep the photo subject near the center for the initial portrait crop. The order of the array controls numbering and the next exhibit. A preview can be a screenshot or a project cover. Describe it in alt. Only include verified contributions in work and verified results in details.Outcome. The complete details object appears in the case study. Featured projects and categories appear in the Index filters.

Edit assets/profile.json for skills, process, services, testimonials and form options. The study, library, guestbook and contact sections follow the work and can be opened directly from Index. The writing samples remain hidden. The original portfolio is independent and changes there do not automatically sync.

## Hosting

Use the folder containing api/contact.js as the Vercel project root. The build settings in vercel.json run `node build.js` and serve `dist/`. The contact function uses the resend dependency. Set RESEND_API_KEY and TO_EMAIL on Vercel and set FROM_EMAIL to a sender authorized for your domain. Test a real submission after deployment.

## Media

The entrance uses [Andre Moura’s museum footage](https://www.pexels.com/video/modern-art-museum-exhibit-with-empty-hallway-35251011/) under the [Pexels license](https://www.pexels.com/license/). The three prints are composited into tracked positions. Later exhibits use the last museum view with a digital pan and zoom. No museum or photographer endorsement is implied. See the adjacent cinematic-gallery project for the frame preparation scripts. The player selects one compressed film set per visit and retains a small decoded window for reverse movement.

The photographs are illustrative. [Unsplash license](https://unsplash.com/license/). Exhibit photo sources in presentation order follow.

1. [Photo 1](https://images.unsplash.com/photo-1692910122874-01a2336edee7)
2. [Mother and Kids Reading a Book](https://www.pexels.com/photo/mother-and-kids-reading-a-book-5951842/) from Pexels.
3. [Photo 3](https://images.unsplash.com/photo-1558494949-ef010cbdcc31)
4. [Photo 4](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b)
5. [Photo 5](https://images.unsplash.com/photo-1578575437130-527eed3abbec)
6. [Photo 6](https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d)
7. [Photo 7](https://images.unsplash.com/photo-1564013799919-ab600027ffc6)
8. [Photo 8](https://images.unsplash.com/photo-1486406146926-c627a92ad1ab)
9. [Photo 9](https://images.unsplash.com/photo-1554224155-6726b3ff858f)
10. [Photo 10](https://images.unsplash.com/photo-1504148455328-c376907d081c)
11. [Photo 11](https://images.unsplash.com/photo-1500530855697-b586d89ba3ee)
12. [Photo 12](https://images.unsplash.com/photo-1485846234645-a62644f84728)

The study, books, pen and desk images are reused from the heritage-estate project. See its README for the image credits. The portrait, website previews, project information and résumé come from the local portfolio projects.

## One-page view

Open [the one-page portfolio](http://127.0.0.1:4175/?view=portfolio) or use the header switch. The default route fades into the exhibition. The one-page view loads the same projects.json and assets/profile.json without loading the film or initializing the camera. Use ?view=portfolio#work to link directly to the project grid.

## Résumé and featured work

Use #resume to open the résumé card directly in the exhibition. Its experience and education text comes from the resume field in assets/profile.json. Update that field when replacing assets/resume.pdf. The archive photo comes from the same library image set as the study.

Set featured to true on a project in projects.json to include its photograph in the one-page featured viewer. The grid and list share the same category filters.
