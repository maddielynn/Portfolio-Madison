# Portfolio asset guide

## Images
Put project images inside the `data` folder. Use a simple name such as `project-a-01.jpg` or `project-a-02.jpg`.

Open `data/projects.js` and add an image entry to the project's `content` sequence:

```js
{ type: "image", src: "/data/project-a-01.jpg", grid: "B" }
```

Use `grid: "A"` for the smaller centered media width and `grid: "B"` for the larger width. Images keep their natural portrait, landscape, square or wide proportions. Image entries in the sequence supply the homepage thumbnails.

To add a video to a project page, add a video entry to `content`:

```js
{
  type: "video",
  src: "/data/project-a-01.mp4",
  grid: "B",
  poster: "/data/project-a-poster.jpg",
  autoplay: true,
  loop: true,
  muted: true,
  homepagePreview: true
}
```

The project page player includes native controls and loads its metadata when needed. Set `homepagePreview: true` to show that project video looping silently in its homepage tile.

## Add a project
Add a new object to `window.portfolioProjects` in `data/projects.js`:

```js
{
  id: "project-a",
  title: "Project A",
  description: "Your description",
  content: [
    { type: "image", src: "/data/project-a-01.jpg", grid: "B" },
    { type: "text", source: "description" },
    { type: "image", src: "/data/project-a-02.jpg", grid: "A" },
  ]
}
```

Keep the `id` unique. Change the title and description in their fields. Reorder `content` to control the editorial sequence. A text entry can use `source: "description"` or a custom `content` string. Set image `grid` to `"A"` or `"B"`.

## About and contact
Edit `data/about.js` to change the About page story. Add image or text entries to `content` in display order; `aboutText` is the editable long-form placeholder.

Edit `data/contact.js` to add your real email, Instagram, LinkedIn or CV path. Empty fields are omitted from the page. The CV value can be a path such as `/data/my-cv.pdf`.

## Logo
Replace `data/your-name-logo.png` in `index.html` with the filename of your real PNG logo.

## Fonts
Add font files inside `data/fonts`. Declare them in `fonts.css` with `@font-face`, then set `--ui-font` in `fonts.css`.

## Custom cursor
The fallback is a small black CSS cross. To use a PNG cursor, set `--cursor-png` in `style.css` to `/data/your-cursor.png`.
