# My 3D Printed Life

The site at https://my-3d-printedlife.com. Cloudflare publishes the `public` folder each time a change is committed here.

- `public/index.html`: home page
- `public/ball-marker/`: the ball marker maker
- `public/site.js`: Instagram link and Kit form number
- `public/assets/`: fonts and pictures
- `wrangler.jsonc`: tells Cloudflare which folder to publish

To add a page, make a new folder in `public` with an `index.html` inside. `public/coffee/index.html` becomes `/coffee/`.
