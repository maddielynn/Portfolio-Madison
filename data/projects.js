// Central project data for the homepage and project pages.
// Project page content is an editorial sequence: reorder entries to change the page.
// Images and videos use grid "A" (smaller) or "B" (larger); images keep their natural ratio.
// Add { type: "text", source: "description" } wherever the project description should appear.
window.portfolioProjects = [
  {
    id: "muster",
    title: "Paris Project",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    content: [
      { type: "image", src: "/data/ParisProjekt.jpg", grid: "A" },
      { type: "image", src: "/data/ParisProjekt2.jpg", grid: "B" },
      { type: "text", source: "description" },
      { type: "image", src: "/data/Lindenmann_Madison_Oel_1.jpg", grid: "B" },
      { type: "image", src: "/data/Lindenmann_Madison_Oel_2.jpg", grid: "A" },
    ],
  },
  {
    id: "blickwechsel fotografie",
    title: "Oil destorts Borders",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur blandit tempus porttitor.",
    content: [
      { type: "image", src: "/data/Lindenmann_Madison_Oel_3.jpg", grid: "B" },
      { type: "image", src: "/data/Lindenmann_Madison_Oel_4.jpg", grid: "A" },
      { type: "text", source: "description" },
      { type: "image", src: "/data/Lindenmann_Madison_Oel_5.jpg", grid: "B" },
      { type: "image", src: "/data/Lindenmann_Madison_Oel_6.jpg", grid: "A" },
    ],
  },
  {
    id: "paintings",
    title: "Analog Instead of Digital",
    description: "Spending all day working on a computer makes painting an important balance for me. These paintings give me the opportunity to create intuitively and return to an analogue way of working. Painting has been part of my life for as long as I can remember and is a big part of my personality. It grounds me, allows me to experiment, and gives space to my impulsive side. I do not follow a specific briefing, but instead let the impulse of the brush guide me.  ",
    content: [
      { type: "image", src: "/data/Painting_01.jpg", grid: "B" },
      { type: "text", source: "description" },
      { type: "image", src: "/data/Painting_02.jpg", grid: "A" },
      { type: "image", src: "/data/Painting_03.jpg", grid: "B" },
      { type: "image", src: "/data/Painting_05.jpg", grid: "A" },
      { type: "image", src: "/data/Painting_08.jpg", grid: "A" },
    ],
  },
  {
    id: "paintings-2",
    title: "Selected Paintings",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur blandit tempus porttitor.",
    content: [
      { type: "image", src: "/data/Painting_05.jpg", grid: "B" },
      { type: "image", src: "/data/Lindenmann_Madison_Oel_4.jpg", grid: "A" },
      { type: "text", source: "description" },
      { type: "image", src: "/data/Lindenmann_Madison_Oel_5.jpg", grid: "B" },
      { type: "image", src: "/data/Lindenmann_Madison_Oel_6.jpg", grid: "A" },
    ],
  },
  {
    id: "london",
    title: "Just Around the Corner",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur blandit tempus porttitor.",
    content: [
      { type: "image", src: "/data/London_01.jpg", grid: "B" },
      { type: "text", source: "description" },
    ],
  },
  {
    id: "paris",
    title: "Liberté",
    description: "Nach 14 Tagen in Paris entstand diese Publikation rund um Street Art und den spannenden Kontrast zwischen historischen Fassaden und modernem Graffiti. Das Buch verbindet Eindrücke der Stadt mit einer interaktiven Ebene: In der Mitte befinden sich leere Wände, die mit beiliegenden Stickern selbst gestaltet und ergänzt werden können. So wird die Publikation nicht nur zum Rückblick auf die Reise, sondern auch zu einem kleinen kreativen Spielraum.",
    content: [
      { type: "image", src: "/data/Paris_01.jpg", grid: "B" },
      { type: "image", src: "/data/Paris_02.png", grid: "A" },
      { type: "text", source: "description" },
    ],
  },
  {
    id: "blickwechsel",
    title: "Wo ziehst du die Grenze?",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur blandit tempus porttitor.",
    content: [
      { type: "image", src: "/data/Grenze_01.png", grid: "B" },
      { type: "text", source: "description" },
    ],
  },
  {
    id: "illustration",
    title: "Graffiti Autos",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur blandit tempus porttitor.",
    content: [
      { type: "image", src: "/data/Illustration_01.png", grid: "A" },
      { type: "image", src: "/data/Illustration_02.png", grid: "B" },
      { type: "text", source: "description" },
      { type: "image", src: "/data/Illustration_03.png", grid: "B" },
      { type: "image", src: "/data/Illustration_04.png", grid: "A" },
    ],
  },
  {
    id: "prepress",
    title: "Prepress",
    description: "For this project, I had the opportunity to fully express my creativity and create a series of colourful postcards. I experimented with different colours, shapes and techniques. One of the most exciting aspects was learning screen printing and incorporating it directly into my designs.",
    content: [
      { type: "image", src: "/data/Prepress_02.png", grid: "A" },
      { type: "text", source: "description" },
      {
        type: "video",
        src: "/data/Prepres_01.mp4",
        grid: "B",
        poster: "/data/Prepress_02.png",
        controls: false,
        autoplay: true,
        loop: true,
        muted: true,
      },
    ],
  },
  {
    id: "fonts",
    title: "Fun with Fonts",
    description: "For this project, I had the opportunity to fully express my creativity and create a series of colourful postcards. I experimented with different colours, shapes and techniques. One of the most exciting aspects was learning screen printing and incorporating it directly into my designs.",
    content: [
      { type: "image", src: "/data/oilspill_01.png", grid: "A" },
      { type: "text", source: "description" },
      {
        type: "video",
        src: "/data/letterflow_01.mp4",
        grid: "B",
        poster: "/data/Prepress_02.png",
        controls: false,
        autoplay: true,
        loop: true,
        muted: true,
        homepagePreview: true,
      },
    ],
  },
];
