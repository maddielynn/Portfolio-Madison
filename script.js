const stage = document.getElementById('stage');
const world = document.getElementById('world');
const projectOverlay = document.getElementById('projectOverlay');
const projectClose = document.getElementById('projectClose');
const projectScroller = document.getElementById('projectScroller');
const projectPage = document.getElementById('projectPage');
const hoverTitle = document.getElementById('hoverTitle');
const customCursor = document.getElementById('customCursor');

// Central project data loaded from data/projects.js
const projects = window.portfolioProjects || [];

const state = {
  projectOpen: false,
  pointerInside: false,
  pointerX: 0,
  pointerY: 0,
  targetWorldX: 0,
  targetWorldY: 0,
  worldX: 0,
  worldY: 0,
  rafId: null,
};

const WORLD_WIDTH = 1800;
const WORLD_HEIGHT = 1180;

// HOMEPAGE IMAGE SYSTEM
// Every slot can use projectId + imageIndex.
// Several slots with the same projectId open the same project page.
// imageIndex 0, 1, 2... refers to the project's images array in data/projects.js.
const itemPositions = [
  // Upper band
  { id: 'img-1', x: 210, y: 175, width: 205, height: 145, projectId: 'blickwechsel', imageIndex: 0 },
  { id: 'img-2', x: 520, y: 95, width: 150, height: 205, projectId: 'london', imageIndex: 0 },
  { id: 'img-3', x: 800, y: 190, width: 220, height: 150, projectId: 'illustration', imageIndex: 0 },
  { id: 'img-4', x: 1120, y: 120, width: 155, height: 155, projectId: 'paintings', imageIndex: 0 },
  { id: 'img-5', x: 1450, y: 210, width: 210, height: 145, projectId: 'blickwechsel', imageIndex: 0 },

  // Upper-middle band
  { id: 'img-6', x: 110, y: 410, width: 150, height: 205, projectId: 'london', imageIndex: 0 },
  { id: 'img-7', x: 360, y: 360, width: 215, height: 145, projectId: 'muster', imageIndex: 2 },
  { id: 'img-8', x: 690, y: 430, width: 150, height: 205, projectId: 'paintings-2', imageIndex: 0 },
  { id: 'img-9', x: 1010, y: 390, width: 215, height: 150, projectId: 'blickwechsel', imageIndex: 0 },
  { id: 'img-10', x: 1320, y: 470, width: 150, height: 205, projectId: 'paris', imageIndex: 0 },
  { id: 'img-11', x: 1560, y: 350, width: 215, height: 145, projectId: 'london', imageIndex: 0 },

  // Lower-middle band
  { id: 'img-12', x: 220, y: 720, width: 155, height: 155, projectId: 'paintings', imageIndex: 1 },
  { id: 'img-13', x: 470, y: 660, width: 220, height: 150, projectId: 'muster', imageIndex: 1 },
  { id: 'img-14', x: 790, y: 760, width: 150, height: 205, projectId: 'illustration', imageIndex: 1 },
  { id: 'img-15', x: 1040, y: 680, width: 205, height: 145, projectId: 'paris', imageIndex: 0 },
  { id: 'img-16', x: 1340, y: 760, width: 205, height: 145, projectId: 'paintings-2', imageIndex: 1 },
  { id: 'img-17', x: 1580, y: 640, width: 150, height: 205, projectId: 'london', imageIndex: 0 },

  // Bottom band
  { id: 'img-18', x: 150, y: 1030, width: 205, height: 145, projectId: 'illustration', imageIndex: 2 },
  { id: 'img-19', x: 430, y: 970, width: 150, height: 205, projectId: 'muster', imageIndex: 2 },
  { id: 'img-20', x: 710, y: 1040, width: 220, height: 145, projectId: 'paintings', imageIndex: 2 },
  { id: 'img-21', x: 1000, y: 980, width: 150, height: 150, projectId: 'blickwechsel', imageIndex: 0 },
  { id: 'img-22', x: 850, y: 620, width: 205, height: 145, projectId: 'paris', imageIndex: 1 },
  { id: 'img-23', x: 1510, y: 950, width: 150, height: 205, projectId: 'london', imageIndex: 0 },
  { id: 'img-24', x: 1700, y: 1060, width: 210, height: 145, projectId: 'illustration', imageIndex: 3 },
];

const items = itemPositions;

function renderItems() {
  world.innerHTML = '';

  items.forEach((item) => {
    const project = projects.find((entry) => entry.id === item.projectId);
    if (!project) return;

    const node = document.createElement('button');
    node.type = 'button';
    node.className = 'item';
    node.dataset.id = item.id;
    node.dataset.projectId = project.id;
    itemNodes.set(item.id, node);

    node.style.left = `${item.x}px`;
    node.style.top = `${item.y}px`;

    const fallbackWidth = item.width * 0.76;
    const fallbackHeight = item.height * 0.76;
    item.width = fallbackWidth;
    item.height = fallbackHeight;
    node.style.width = `${fallbackWidth}px`;
    node.style.height = `${fallbackHeight}px`;

    const source = project.images[item.imageIndex] || project.images[0];
    if (source) {
      const image = document.createElement('img');
      image.src = source;
      image.alt = '';
      image.draggable = false;

      const applyNaturalSize = () => {
        const ratio = image.naturalWidth && image.naturalHeight
          ? image.naturalWidth / image.naturalHeight
          : item.width / item.height;

        const baseHeight = 140;
        const maxWidth = 190;
        let width = Math.min(maxWidth, baseHeight * ratio);
        let height = width / ratio;

        if (height > 170) {
          height = 170;
          width = height * ratio;
        }

        item.width = width;
        item.height = height;
        node.style.width = `${width}px`;
        node.style.height = `${height}px`;
      };

      image.addEventListener('load', applyNaturalSize, { once: true });
      node.appendChild(image);

      if (image.complete) applyNaturalSize();
    }

    node.setAttribute('aria-label', `${project.title} öffnen`);

    node.addEventListener('pointerenter', (event) => {
      hoverTitle.textContent = project.title;
      hoverTitle.classList.add('is-visible');
      updateCursor(event);
    });

    node.addEventListener('pointermove', updateCursor);

    node.addEventListener('pointerleave', () => {
      hoverTitle.classList.remove('is-visible');
    });

    node.addEventListener('click', () => openProject(project.id));
    world.appendChild(node);
  });
}

function getWorldBounds() {
  const viewportWidth = stage.clientWidth;
  const viewportHeight = stage.clientHeight;

  const overflowX = Math.max(0, WORLD_WIDTH - viewportWidth);
  const overflowY = Math.max(0, WORLD_HEIGHT - viewportHeight);

  return {
    minX: -overflowX,
    maxX: 0,
    minY: -overflowY,
    maxY: 0,
  };
}

function updateNavigationTarget() {
  const bounds = getWorldBounds();
  const restX = (bounds.minX + bounds.maxX) / 2;
  const restY = Math.min((bounds.minY + bounds.maxY) / 2 + 90, bounds.maxY);

  if (!state.pointerInside || state.projectOpen) {
    state.targetWorldX = restX;
    state.targetWorldY = restY;
    return;
  }

  const rect = stage.getBoundingClientRect();
  const normalizedX = (state.pointerX - rect.left) / rect.width;
  const normalizedY = (state.pointerY - rect.top) / rect.height;

  const influenceX = (normalizedX - 0.5) * 2;
  const influenceY = (normalizedY - 0.5) * 2;

  const curvedX = influenceX >= 0
    ? Math.pow(influenceX, 1.35)
    : -Math.pow(Math.abs(influenceX), 1.35);

  const curvedY = influenceY >= 0
    ? Math.pow(influenceY, 1.35)
    : -Math.pow(Math.abs(influenceY), 1.35);

  state.targetWorldX = restX - curvedX * (bounds.maxX - bounds.minX) * 0.72;
  state.targetWorldY = restY - curvedY * (bounds.maxY - bounds.minY);

  state.targetWorldX = Math.min(bounds.maxX, Math.max(bounds.minX, state.targetWorldX));
  state.targetWorldY = Math.min(bounds.maxY, Math.max(bounds.minY, state.targetWorldY));
}

function applyHoverScale() {
  if (!state.pointerInside || state.projectOpen) {
    world.querySelectorAll('.item').forEach((node) => {
      node.style.transform = 'translate3d(0, 0, 0) scale(1)';
      node.style.zIndex = '1';
    });
    return;
  }

  const radius = 420;
  const maxScale = 3.4;

  world.querySelectorAll('.item').forEach((node) => {
    const item = items.find((entry) => entry.id === node.dataset.id);
    if (!item) return;

    const itemRect = node.getBoundingClientRect();
    const centerX = itemRect.left + itemRect.width / 2;
    const centerY = itemRect.top + itemRect.height / 2;
    const distance = Math.hypot(state.pointerX - centerX, state.pointerY - centerY);

    if (distance >= radius) {
      node.style.transform = 'translate3d(0, 0, 0) scale(1)';
      node.style.zIndex = '1';
      return;
    }

    const normalized = 1 - distance / radius;
    const smooth = 1 - Math.pow(1 - normalized, 3);
    const scale = 1 + (maxScale - 1) * smooth;

    node.style.transform = `translate3d(0, 0, 0) scale(${scale})`;
    node.style.zIndex = String(Math.round(10 + normalized * 90));
  });
}

function animate() {
  updateNavigationTarget();

  state.worldX += (state.targetWorldX - state.worldX) * 0.052;
  state.worldY += (state.targetWorldY - state.worldY) * 0.052;

  world.style.transform = `translate3d(${state.worldX}px, ${state.worldY}px, 0)`;
  applyHoverScale();

  state.rafId = requestAnimationFrame(animate);
}

function renderProjectPage(project) {
  projectPage.innerHTML = '';

  const textGrid = document.createElement('section');
  textGrid.className = 'project-text-grid grid-a';
  textGrid.innerHTML = `
    <div style="grid-column: 1 / span 2">
      <p class="project-kicker">PROJECT</p>
      <h1 class="project-title">${project.title}</h1>
    </div>
    <p class="project-description" style="grid-column: 4 / span 2">${project.description}</p>
  `;
  projectPage.appendChild(textGrid);

  const sequence = document.createElement('div');
  sequence.className = 'project-sequence';

  project.images.forEach((source) => {
    const slide = document.createElement('section');
    slide.className = 'project-slide';

    const imageWrap = document.createElement('div');
    imageWrap.className = 'project-image-wrap';

    const image = document.createElement('img');
    image.src = source;
    image.alt = '';
    image.draggable = false;

    imageWrap.appendChild(image);
    slide.appendChild(imageWrap);
    sequence.appendChild(slide);
  });

  projectPage.appendChild(sequence);
}

function openProject(projectId) {
  const project = projects.find((entry) => entry.id === projectId);
  if (!project) return;

  state.projectOpen = true;
  state.pointerInside = false;
  hoverTitle.classList.remove('is-visible');
  renderProjectPage(project);
  projectScroller.scrollTop = 0;
  projectOverlay.classList.add('is-open');
  projectOverlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('project-is-open');
  projectClose.focus({ preventScroll: true });
}

function closeProject() {
  if (!state.projectOpen) return;

  state.projectOpen = false;
  projectOverlay.classList.remove('is-open');
  projectOverlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('project-is-open');
}

const aboutLink = document.getElementById('aboutLink');
const aboutOverlay = document.getElementById('aboutOverlay');
const aboutClose = document.getElementById('aboutClose');

function openAbout() {
  closeProject();
  state.projectOpen = false;
  state.pointerInside = false;
  hoverTitle.classList.remove('is-visible');
  aboutOverlay.classList.add('is-open');
  aboutOverlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('project-is-open');
  aboutClose.focus({ preventScroll: true });
}

function closeAbout() {
  aboutOverlay.classList.remove('is-open');
  aboutOverlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('project-is-open');
}

if (aboutLink) {
  aboutLink.addEventListener('click', (event) => {
    event.preventDefault();
    openAbout();
  });
}

if (aboutClose) {
  aboutClose.addEventListener('click', closeAbout);
}

projectClose.addEventListener('click', closeProject);

const projectsLink = document.getElementById('projectsLink');
if (projectsLink) {
  projectsLink.addEventListener('click', (event) => {
    event.preventDefault();
    closeProject();
    closeAbout();
  });
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeProject();
    closeAbout();
  }
});

const BASE_GAP = 24;
const itemNodes = new Map();

function rectsOverlap(a, b) {
  return !(
    a.x + a.width + BASE_GAP <= b.x ||
    b.x + b.width + BASE_GAP <= a.x ||
    a.y + a.height + BASE_GAP <= b.y ||
    b.y + b.height + BASE_GAP <= a.y
  );
}

function resolveBaseCollisions() {
  for (let pass = 0; pass < 30; pass += 1) {
    let changed = false;

    for (let i = 0; i < itemPositions.length; i += 1) {
      const a = itemPositions[i];

      for (let j = i + 1; j < itemPositions.length; j += 1) {
        const b = itemPositions[j];
        if (!rectsOverlap(a, b)) continue;

        const aCenterX = a.x + a.width / 2;
        const aCenterY = a.y + a.height / 2;
        const bCenterX = b.x + b.width / 2;
        const bCenterY = b.y + b.height / 2;

        const overlapX = (a.width + b.width) / 2 - Math.abs(aCenterX - bCenterX);
        const overlapY = (a.height + b.height) / 2 - Math.abs(aCenterY - bCenterY);

        if (overlapX < overlapY) {
          const direction = aCenterX <= bCenterX ? -1 : 1;
          const move = Math.ceil((overlapX + BASE_GAP) / 2);
          a.x += direction * move;
          b.x -= direction * move;
        } else {
          const direction = aCenterY <= bCenterY ? -1 : 1;
          const move = Math.ceil((overlapY + BASE_GAP) / 2);
          a.y += direction * move;
          b.y -= direction * move;
        }

        changed = true;
      }
    }

    if (!changed) break;
  }

  itemPositions.forEach((item) => {
    const node = itemNodes.get(item.id);
    if (!node) return;
    node.style.left = `${item.x}px`;
    node.style.top = `${item.y}px`;
  });
}

function updateCursor(event) {
  if (!customCursor || !hoverTitle) return;

  const cursorSize = 21;
  customCursor.style.transform = `translate3d(${event.clientX - cursorSize / 2}px, ${event.clientY - cursorSize / 2}px, 0)`;

  const labelWidth = hoverTitle.offsetWidth || 120;
  const labelHeight = hoverTitle.offsetHeight || 19;
  const gap = 18;

  let left = event.clientX + gap;
  let top = event.clientY + gap;

  if (left + labelWidth > window.innerWidth - 8) {
    left = event.clientX - gap - labelWidth;
  }

  if (top + labelHeight > window.innerHeight - 8) {
    top = event.clientY - gap - labelHeight;
  }

  hoverTitle.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  customCursor.classList.add('is-visible');
}

stage.addEventListener('pointerenter', (event) => {
  state.pointerInside = true;
  state.pointerX = event.clientX;
  state.pointerY = event.clientY;
  customCursor.classList.add('is-visible');
});

stage.addEventListener('pointermove', (event) => {
  if (state.projectOpen) return;
  state.pointerInside = true;
  state.pointerX = event.clientX;
  state.pointerY = event.clientY;
  updateCursor(event);
});

stage.addEventListener('pointerleave', () => {
  state.pointerInside = false;
  hoverTitle.classList.remove('is-visible');
});

renderItems();
state.rafId = requestAnimationFrame(animate);
