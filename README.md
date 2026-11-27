# Portfolio asset guide

## Images
Put project images inside the `data` folder. Use a simple name such as `project-a-01.jpg` or `project-a-02.jpg`.

Open `data/projects.js` and add the image path to the project's `images` array:

```js
// ADD / REPLACE PROJECT IMAGES HERE
images: [
  "/data/project-a-01.jpg",
  "/data/project-a-02.jpg",
]
```

Do not change the homepage layout file. Project images will retain their natural portrait, landscape, square or wide proportions.

## Add a project
Add a new object to `window.portfolioProjects` in `data/projects.js`:

```js
{
  id: "project-a",
  title: "Project A",
  description: "Your description",
  images: ["/data/project-a-01.jpg"]
}
```

Keep the `id` unique. Change the title in `title` and the description in `description`; do not copy it elsewhere.

## Logo
Replace `data/your-name-logo.png` in `index.html` with the filename of your real PNG logo.

## Fonts
Add font files inside `data/fonts`. Declare them in `fonts.css` with `@font-face`, then set `--ui-font` in `fonts.css`.

## Custom cursor
The fallback is a small black CSS cross. To use a PNG cursor, set `--cursor-png` in `style.css` to `/data/your-cursor.png`.
