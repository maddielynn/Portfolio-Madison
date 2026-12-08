const stage = document.getElementById('stage');
const world = document.getElementById('world');
const projectOverlay = document.getElementById('projectOverlay');
const projectClose = document.getElementById('projectClose');
const projectScroller = document.getElementById('projectScroller');
const projectPage = document.getElementById('projectPage');
const siteHeader = document.getElementById('siteHeader');
const hoverTitle = document.getElementById('hoverTitle');
const customCursor = document.getElementById('customCursor');
const siteLoader = document.getElementById('siteLoader');
const siteLoaderProgress = document.getElementById('siteLoaderProgress');
const siteLoaderTrack = siteLoader?.querySelector('.site-loader-track');
const hoverTitleText = document.createElement('span');
hoverTitle.appendChild(hoverTitleText);

let loaderSafetyTimer;

function updateSiteLoaderProgress(ready, total) {
  if (!siteLoaderProgress || !siteLoaderTrack) return;
  const progress = total ? Math.min(100, Math.round((ready / total) * 100)) : 100;
  siteLoaderProgress.style.width = `${progress}%`;
  siteLoaderTrack.setAttribute('aria-valuenow', String(progress));
}

function hideSiteLoader() {
  if (!siteLoader || siteLoader.classList.contains('is-hidden')) return;
  updateSiteLoaderProgress(1, 1);
  siteLoader.classList.add('is-hidden');
  siteLoader.setAttribute('aria-hidden', 'true');
  document.body.setAttribute('aria-busy', 'false');
  window.clearTimeout(loaderSafetyTimer);
}

document.body.setAttribute('aria-busy', 'true');
loaderSafetyTimer = window.setTimeout(hideSiteLoader, 15000);
window.addEventListener('load', () => window.setTimeout(hideSiteLoader, 2500), { once: true });

const scriptPath = new URL(document.currentScript.src, window.location.href).pathname;
const siteBasePath = scriptPath.slice(0, scriptPath.lastIndexOf('/') + 1);

function resolveSitePath(path) {
  if (!path || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(path)) return path;
  return `${siteBasePath}${path.replace(/^\/+/, '')}`;
}

function getHomepageThumbnailPath(path) {
  return path.replace('/data/optimized/', '/data/optimized/thumbs/');
}

// Central project data loaded from data/projects.js
const projects = window.portfolioProjects || [];

const state = {
  projectOpen: false,
  pointerInside: false,
  pointerX: 0,
  pointerY: 0,
  hasNavigated: false,
  targetWorldX: 0,
  targetWorldY: 0,
  worldX: 0,
  worldY: 0,
  rafId: null,
};

const HEADER_SCROLL_THRESHOLD = 8;
let previousHeaderScrollTop = 0;
let headerScrollDirection = null;
let headerScrollDistance = 0;

// The virtual canvas adds viewport-relative breathing room around measured image bounds.
const NAVIGATION_PADDING = 0.1;
const MIN_NAVIGATION_RANGE = 0.18;
const INFINITE_PAN_SPEED = 1.15;
const INFINITE_TILE_GAP = 24;
const HOVER_MAX_SCALE = 3.4;
let compositionScale = 1;
let compositionCanvas = { width: 0, height: 0 };
let infiniteTile = { width: 0, height: 0 };
let initialRestY = 0;
let baseLayoutResolved = false;
let infiniteCopiesCreated = false;
let lastAnimationTime = 0;
const infiniteCopyNodes = [];

// HOMEPAGE IMAGE SYSTEM
// Every slot can use projectId + imageIndex.
// Several slots with the same projectId open the same project page.
// imageIndex 0, 1, 2... refers to the project's images array in data/projects.js.
const itemPositions = [
  // Deliberately staggered on both axes for an organic spread with balanced spacing.
  { id: 'img-1', x: 387, y: 329, width: 205, height: 145, projectId: 'blickwechsel', imageIndex: 0 },
  { id: 'img-2', x: 682, y: 246, width: 150, height: 205, projectId: 'london', imageIndex: 0 },
  { id: 'img-3', x: 1008, y: 366, width: 220, height: 150, projectId: 'illustration', imageIndex: 0 },
  { id: 'img-4', x: 1372, y: 283, width: 155, height: 155, projectId: 'paintings', imageIndex: 0 },
  { id: 'img-6', x: 1620, y: 430, width: 150, height: 205, projectId: 'london', imageIndex: 1 },
  { id: 'img-7', x: 323, y: 541, width: 215, height: 145, projectId: 'dekonstruktion', imageIndex: 0 },
  { id: 'img-8', x: 617, y: 476, width: 150, height: 205, projectId: 'paris-photography', imageIndex: 0 },
  { id: 'img-25', x: 999, y: 564, width: 205, height: 145, projectId: 'prepress', imageIndex: 0 },
  { id: 'img-10', x: 1326, y: 495, width: 150, height: 205, projectId: 'paris', imageIndex: 0 },
  { id: 'img-12', x: 1592, y: 628, width: 155, height: 155, projectId: 'paintings', imageIndex: 1 },
  { id: 'img-13', x: 461, y: 766, width: 220, height: 150, projectId: 'paris-photography', imageIndex: 1 },
  { id: 'img-14', x: 755, y: 688, width: 150, height: 205, projectId: 'illustration', imageIndex: 1 },
  { id: 'img-15', x: 1096, y: 803, width: 205, height: 145, projectId: 'paris', imageIndex: 1 },
  { id: 'img-16', x: 1399, y: 739, width: 205, height: 145, projectId: 'paris-photography', imageIndex: 2 },
  { id: 'img-17', x: 1620, y: 858, width: 150, height: 205, projectId: 'london', imageIndex: 2, homepageVideo: true },
  { id: 'img-18', x: 355, y: 1019, width: 205, height: 145, projectId: 'illustration', imageIndex: 2 },
  { id: 'img-19', x: 663, y: 909, width: 150, height: 205, projectId: 'paris-photography', imageIndex: 3 },
  { id: 'img-20', x: 971, y: 1074, width: 220, height: 145, projectId: 'paintings', imageIndex: 2 },
  { id: 'img-26', x: 847, y: 982, width: 205, height: 145, projectId: 'blickwechsel fotografie', imageIndex: 0 },
  { id: 'img-27', x: 912, y: 739, width: 205, height: 145, projectId: 'fonts', imageIndex: 0, homepageVideo: true },
  { id: 'img-22', x: 1275, y: 950, width: 205, height: 145, projectId: 'dekonstruktion', imageIndex: 1 },
  { id: 'img-24', x: 1574, y: 1084, width: 210, height: 145, projectId: 'illustration', imageIndex: 3 },
];

const items = itemPositions;
const homepageVideoObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const video = entry.target.querySelector('video');
      if (!video) return;

      if (entry.target.classList.contains('infinite-copy') && !state.hasNavigated) {
        video.pause();
        return;
      }

      if (entry.isIntersecting) {
        if (!video.hasAttribute('src')) {
          video.src = video.dataset.source;
          video.load();
        }
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, { root: stage, rootMargin: '120px' })
  : null;

function renderItems() {
  world.innerHTML = '';
  const assetItemCount = items.filter((item) => projects.some((project) => project.id === item.projectId)).length;
  let readyAssetCount = 0;
  updateSiteLoaderProgress(0, assetItemCount);

  const finishAssetLayout = () => {
    readyAssetCount += 1;
    updateSiteLoaderProgress(readyAssetCount, assetItemCount);
    if (readyAssetCount === assetItemCount) {
      resolveBaseCollisions();
      updateWorldGeometry();
      baseLayoutResolved = true;
      createInfiniteCopies();
      window.requestAnimationFrame(() => window.requestAnimationFrame(hideSiteLoader));
    }
  };

  items.forEach((item) => {
    const project = projects.find((entry) => entry.id === item.projectId);
    if (!project) return;
    let assetLayoutSettled = false;
    const settleAssetLayout = () => {
      if (assetLayoutSettled) return;
      assetLayoutSettled = true;
      finishAssetLayout();
    };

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

    const projectImages = getProjectImages(project);
    const source = projectImages[item.imageIndex] || projectImages[0];
    const homepageVideo = item.homepageVideo
      ? (project.content || []).find((entry) => entry.type === 'video' && entry.homepagePreview)
      : null;
    const applyNaturalSize = (naturalWidth, naturalHeight) => {
      const ratio = naturalWidth && naturalHeight
        ? naturalWidth / naturalHeight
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

    if (homepageVideo) {
      const video = document.createElement('video');
      video.dataset.source = resolveSitePath(homepageVideo.src);
      const poster = homepageVideo.poster || source;
      const posterPath = poster ? resolveSitePath(getHomepageThumbnailPath(poster)) : '';
      if (posterPath) video.poster = posterPath;
      video.autoplay = false;
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.preload = 'none';
      video.setAttribute('aria-hidden', 'true');
      video.addEventListener('loadedmetadata', () => {
        applyNaturalSize(video.videoWidth, video.videoHeight);
        if (baseLayoutResolved) resolveBaseCollisions();
        updateWorldGeometry();
      }, { once: true });
      node.appendChild(video);

      if (posterPath) {
        const posterImage = new Image();
        posterImage.addEventListener('load', () => {
          applyNaturalSize(posterImage.naturalWidth, posterImage.naturalHeight);
          updateWorldGeometry();
          settleAssetLayout();
        }, { once: true });
        posterImage.addEventListener('error', settleAssetLayout, { once: true });
        posterImage.src = posterPath;
      } else {
        settleAssetLayout();
      }

      if (homepageVideoObserver) {
        homepageVideoObserver.observe(node);
      } else {
        video.src = video.dataset.source;
        video.autoplay = true;
        video.preload = 'metadata';
        video.load();
      }
    } else if (source) {
      const image = document.createElement('img');
      image.src = resolveSitePath(getHomepageThumbnailPath(source));
      image.alt = '';
      image.draggable = false;

      image.addEventListener('load', () => {
        applyNaturalSize(image.naturalWidth, image.naturalHeight);
        updateWorldGeometry();
        settleAssetLayout();
      }, { once: true });
      image.addEventListener('error', settleAssetLayout, { once: true });
      node.appendChild(image);

      if (image.complete) {
        if (image.naturalWidth) applyNaturalSize(image.naturalWidth, image.naturalHeight);
        settleAssetLayout();
      }
    } else {
      settleAssetLayout();
    }

    node.setAttribute('aria-label', `${project.title} öffnen`);

    bindHomepageItemInteractions(node, project);
    world.appendChild(node);
  });

  updateWorldGeometry();
  if (assetItemCount === 0) hideSiteLoader();
}

function measureImageBounds() {
  // Natural image sizes are written back to each item after its image loads.
  const visibleItems = itemPositions.filter((item) => itemNodes.has(item.id));
  if (!visibleItems.length) return { minX: 0, minY: 0, maxX: stage.clientWidth, maxY: stage.clientHeight };

  return visibleItems.reduce((bounds, item) => ({
    minX: Math.min(bounds.minX, item.x),
    minY: Math.min(bounds.minY, item.y),
    maxX: Math.max(bounds.maxX, item.x + item.width),
    maxY: Math.max(bounds.maxY, item.y + item.height),
  }), {
    minX: Infinity,
    minY: Infinity,
    maxX: -Infinity,
    maxY: -Infinity,
  });
}

function updateWorldGeometry() {
  const viewportWidth = stage.clientWidth;
  const viewportHeight = stage.clientHeight;
  if (!viewportWidth || !viewportHeight) return;

  const imageBounds = measureImageBounds();
  // Scale the established composition down on smaller screens without changing its layout.
  compositionScale = Math.max(.48, Math.min(1, viewportWidth / 1440, viewportHeight / 900));
  const paddingX = (viewportWidth * NAVIGATION_PADDING) / compositionScale;
  const imageWidth = imageBounds.maxX - imageBounds.minX;
  const imageHeight = imageBounds.maxY - imageBounds.minY;
  const headerHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 80;
  const headerClearance = headerHeight + 28;
  const paddingTop = Math.max(viewportHeight * NAVIGATION_PADDING, headerClearance + 24) / compositionScale;
  const minimumCanvasHeight = viewportHeight * (1 + MIN_NAVIGATION_RANGE) / compositionScale;
  const paddingBottom = Math.max(
    (viewportHeight * NAVIGATION_PADDING) / compositionScale,
    minimumCanvasHeight - imageHeight - paddingTop,
  );
  compositionCanvas = {
    width: imageWidth + paddingX * 2,
    height: imageHeight + paddingTop + paddingBottom,
  };
  infiniteTile = {
    width: imageWidth + INFINITE_TILE_GAP,
    height: imageHeight + INFINITE_TILE_GAP,
  };

  world.style.width = `${compositionCanvas.width}px`;
  world.style.height = `${compositionCanvas.height}px`;

  itemPositions.forEach((item) => {
    const node = itemNodes.get(item.id);
    if (!node) return;
    node.style.left = `${item.x - imageBounds.minX + paddingX}px`;
    node.style.top = `${item.y - imageBounds.minY + paddingTop}px`;
  });

  const verticalOverflow = Math.max(0, compositionCanvas.height * compositionScale - viewportHeight);
  initialRestY = Math.max(-verticalOverflow, Math.min(0, headerClearance - paddingTop * compositionScale));
  if (infiniteCopiesCreated) ensureInfiniteCopies();
  syncInfiniteCopies();
}

function bindHomepageItemInteractions(node, project) {
  node.addEventListener('pointerenter', (event) => {
    hoverTitleText.textContent = project.title;
    hoverTitle.classList.add('is-visible');
    updateCursor(event);
  });

  node.addEventListener('pointermove', updateCursor);

  node.addEventListener('pointerleave', () => {
    hoverTitle.classList.remove('is-visible');
  });

  node.addEventListener('click', () => openProject(project.id));
}

function createInfiniteCopies() {
  if (infiniteCopiesCreated) return;
  infiniteCopiesCreated = true;
  ensureInfiniteCopies();
}

function ensureInfiniteCopies() {
  const tileWidth = infiniteTile.width * compositionScale;
  const tileHeight = infiniteTile.height * compositionScale;
  if (!tileWidth || !tileHeight) return;

  const maxTileX = Math.max(1, Math.ceil(stage.clientWidth / tileWidth) + 1);
  const maxTileY = Math.max(1, Math.ceil(stage.clientHeight / tileHeight) + 1);

  for (let tileY = 0; tileY <= maxTileY; tileY += 1) {
    for (let tileX = 0; tileX <= maxTileX; tileX += 1) {
      if (tileX === 0 && tileY === 0) continue;

      itemPositions.forEach((item) => {
        const original = itemNodes.get(item.id);
        const project = projects.find((entry) => entry.id === item.projectId);
        if (!original || !project) return;
        const tileKey = `${item.id}:${tileX}:${tileY}`;
        if (infiniteCopyNodes.some((copy) => copy.dataset.tileKey === tileKey)) return;

        const copy = original.cloneNode(true);
        copy.dataset.id = `${item.id}-tile-${tileX}-${tileY}`;
        copy.dataset.baseId = item.id;
        copy.dataset.tileX = String(tileX);
        copy.dataset.tileY = String(tileY);
        copy.dataset.tileKey = tileKey;
        copy.classList.add('infinite-copy');
        copy.tabIndex = -1;
        copy.setAttribute('aria-hidden', 'true');
        copy.style.transform = 'translate3d(0, 0, 0) scale(1)';
        copy.style.zIndex = '1';
        bindHomepageItemInteractions(copy, project);

        const video = copy.querySelector('video');
        if (video) {
          video.pause();
          video.removeAttribute('src');
          video.preload = 'none';
          if (!homepageVideoObserver) {
            video.src = video.dataset.source;
            video.autoplay = true;
            video.preload = 'metadata';
            video.load();
          }
        }

        world.appendChild(copy);
        infiniteCopyNodes.push(copy);
        if (video && homepageVideoObserver) homepageVideoObserver.observe(copy);
      });
    }
  }

  syncInfiniteCopies();
}

function syncInfiniteCopies() {
  if (!infiniteCopiesCreated) return;

  infiniteCopyNodes.forEach((copy) => {
    const original = itemNodes.get(copy.dataset.baseId);
    if (!original) return;
    const tileX = Number(copy.dataset.tileX);
    const tileY = Number(copy.dataset.tileY);

    copy.style.left = `${parseFloat(original.style.left) + tileX * infiniteTile.width}px`;
    copy.style.top = `${parseFloat(original.style.top) + tileY * infiniteTile.height}px`;
    copy.style.width = original.style.width;
    copy.style.height = original.style.height;
  });
}

function getWorldBounds() {
  const viewportWidth = stage.clientWidth;
  const viewportHeight = stage.clientHeight;

  const overflowX = Math.max(0, compositionCanvas.width * compositionScale - viewportWidth);
  const overflowY = Math.max(0, compositionCanvas.height * compositionScale - viewportHeight);

  return {
    minX: -overflowX,
    maxX: 0,
    minY: -overflowY,
    maxY: 0,
    restX: -overflowX / 2,
    restY: initialRestY,
  };
}

function updateNavigationTarget(panStep) {
  const bounds = getWorldBounds();

  if (!state.pointerInside || state.projectOpen) {
    if (!state.hasNavigated) {
      state.targetWorldX = bounds.restX;
      state.targetWorldY = bounds.restY;
    }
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

  const deadZone = 0.12;
  if (Math.abs(influenceX) > deadZone || Math.abs(influenceY) > deadZone) {
    state.targetWorldX -= curvedX * INFINITE_PAN_SPEED * panStep;
    state.targetWorldY -= curvedY * INFINITE_PAN_SPEED * panStep;
    if (!state.hasNavigated) {
      state.hasNavigated = true;
      world.classList.add('is-infinite');
      infiniteCopyNodes.forEach((copy) => {
        const video = copy.querySelector('video');
        if (video && homepageVideoObserver) {
          homepageVideoObserver.unobserve(copy);
          homepageVideoObserver.observe(copy);
        }
      });
    }
  }
}

function wrapInfiniteCameraAxis(axis) {
  const period = (axis === 'x' ? infiniteTile.width : infiniteTile.height) * compositionScale;
  if (!period) return;

  const targetKey = axis === 'x' ? 'targetWorldX' : 'targetWorldY';
  const worldKey = axis === 'x' ? 'worldX' : 'worldY';

  while (state[targetKey] > 0) {
    state[targetKey] -= period;
    state[worldKey] -= period;
  }
  while (state[targetKey] <= -period) {
    state[targetKey] += period;
    state[worldKey] += period;
  }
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
  const maxScale = HOVER_MAX_SCALE;

  world.querySelectorAll('.item').forEach((node) => {
    const item = items.find((entry) => entry.id === (node.dataset.baseId || node.dataset.id));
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

function animate(timestamp) {
  const elapsed = lastAnimationTime ? Math.min(timestamp - lastAnimationTime, 50) : 1000 / 60;
  lastAnimationTime = timestamp;
  updateNavigationTarget(elapsed / (1000 / 60));

  wrapInfiniteCameraAxis('x');
  wrapInfiniteCameraAxis('y');

  state.worldX += (state.targetWorldX - state.worldX) * 0.052;
  state.worldY += (state.targetWorldY - state.worldY) * 0.052;

  world.style.transform = `translate3d(${state.worldX}px, ${state.worldY}px, 0) scale(${compositionScale})`;
  applyHoverScale();

  state.rafId = requestAnimationFrame(animate);
}

function renderProjectPage(project) {
  projectPage.innerHTML = '';
  projectPage.setAttribute('aria-label', project.title);
  projectPage.dataset.layout = project.layout || '';

  const title = document.createElement('h1');
  title.className = 'project-title grid-a';
  title.textContent = project.title;
  projectPage.appendChild(title);

  const sequence = document.createElement('div');
  sequence.className = `project-sequence${project.layout === 'font-sections' ? ' font-sections' : ''}`;

  (project.content || []).forEach((entry) => {
    if (entry.homepagePreview) return;

    if (entry.type === 'font-section' && entry.src) {
      const section = document.createElement('section');
      section.className = 'project-font-section';
      section.setAttribute('aria-label', entry.label || 'Font design');

      const label = document.createElement('h2');
      label.className = 'project-font-label';
      label.textContent = entry.label || '';

      const figure = document.createElement('figure');
      figure.className = 'project-font-artwork';

      const image = document.createElement('img');
      image.src = resolveSitePath(entry.src);
      image.alt = entry.label ? `${entry.label} typeface design` : '';
      image.loading = 'lazy';
      image.draggable = false;

      figure.appendChild(image);
      section.append(label, figure);
      sequence.appendChild(section);
      return;
    }

    if (entry.type === 'text') {
      const text = document.createElement('p');
      text.className = 'project-description grid-a';
      text.textContent = entry.source === 'description' ? project.description : entry.content;
      sequence.appendChild(text);
      return;
    }

    if (entry.type === 'image' && entry.src) {
      const figure = document.createElement('figure');
      figure.className = `project-image grid-${entry.grid === 'A' ? 'a' : 'b'}`;

      const image = document.createElement('img');
      image.src = resolveSitePath(entry.src);
      image.alt = entry.alt || '';
      image.loading = 'lazy';
      image.draggable = false;

      figure.appendChild(image);
      sequence.appendChild(figure);
      return;
    }

    if (entry.type === 'gallery' && Array.isArray(entry.images)) {
      const gallery = document.createElement('figure');
      gallery.className = 'project-gallery grid-b';
      const columns = Number(entry.columns) || 5;
      gallery.dataset.columns = String(columns);
      gallery.style.setProperty('--gallery-columns', String(columns));
      entry.images.forEach((src, index) => {
        const image = document.createElement('img');
        image.src = resolveSitePath(src);
        image.alt = `Paris trip photo ${index + 1}`;
        image.loading = 'lazy';
        image.draggable = false;
        gallery.appendChild(image);
      });
      sequence.appendChild(gallery);
      return;
    }

    if (entry.type === 'video' && entry.src) {
      const figure = document.createElement('figure');
      figure.className = `project-video grid-${entry.grid === 'A' ? 'a' : 'b'}`;

      const video = document.createElement('video');
      video.src = resolveSitePath(entry.src);
      video.controls = entry.controls !== false;
      video.autoplay = entry.autoplay !== false;
      video.loop = entry.loop !== false;
      video.playsInline = true;
      video.preload = 'metadata';
      video.muted = entry.muted !== false;
      if (entry.poster) video.poster = resolveSitePath(entry.poster);

      figure.appendChild(video);
      sequence.appendChild(figure);
    }
  });

  projectPage.appendChild(sequence);
}

function getProjectImages(project) {
  return (project.content || [])
    .flatMap((entry) => {
      if (entry.type === 'image' && entry.src) return [entry.src];
      if (entry.type === 'gallery' && Array.isArray(entry.images)) return entry.images;
      return [];
    });
}

function resetHeaderScroll() {
  previousHeaderScrollTop = 0;
  headerScrollDirection = null;
  headerScrollDistance = 0;
  siteHeader.classList.remove('is-hidden');
}

function updateHeaderOnScroll(scroller, pageOpenClass) {
  if (!document.body.classList.contains(pageOpenClass)) return;

  const scrollTop = scroller.scrollTop;
  if (scrollTop <= 0) {
    resetHeaderScroll();
    return;
  }

  const delta = scrollTop - previousHeaderScrollTop;
  previousHeaderScrollTop = scrollTop;
  if (Math.abs(delta) < 1) return;

  const direction = delta > 0 ? 'down' : 'up';
  if (direction !== headerScrollDirection) {
    headerScrollDirection = direction;
    headerScrollDistance = 0;
  }

  headerScrollDistance += Math.abs(delta);
  if (headerScrollDistance < HEADER_SCROLL_THRESHOLD) return;

  siteHeader.classList.toggle('is-hidden', direction === 'down');
  headerScrollDistance = 0;
}

function updateProjectHeaderOnScroll() {
  updateHeaderOnScroll(projectScroller, 'project-detail-open');
}

function updateAboutHeaderOnScroll() {
  updateHeaderOnScroll(aboutOverlay, 'about-page-open');
}

function openProject(projectId) {
  const project = projects.find((entry) => entry.id === projectId);
  if (!project) return;

  state.projectOpen = true;
  state.pointerInside = false;
  hoverTitle.classList.remove('is-visible');
  resetHeaderScroll();
  renderProjectPage(project);
  projectScroller.scrollTop = 0;
  projectOverlay.classList.add('is-open');
  projectOverlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('project-is-open');
  document.body.classList.add('project-detail-open');
  projectClose.focus({ preventScroll: true });
}

function closeProject() {
  if (!state.projectOpen) return;

  state.projectOpen = false;
  resetHeaderScroll();
  projectOverlay.classList.remove('is-open');
  projectOverlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('project-is-open');
  document.body.classList.remove('project-detail-open');
}

projectScroller.addEventListener('scroll', updateProjectHeaderOnScroll, { passive: true });

const aboutLink = document.getElementById('aboutLink');
const aboutOverlay = document.getElementById('aboutOverlay');
const contactLink = document.getElementById('contactLink');
aboutOverlay.addEventListener('scroll', updateAboutHeaderOnScroll, { passive: true });

function renderAboutPage() {
  const about = window.portfolioAbout || { content: [], aboutText: '', contactText: '' };
  const contact = window.portfolioContact || {};
  aboutOverlay.innerHTML = '';

  const story = document.createElement('div');
  story.className = 'about-story';

  (about.content || []).forEach((entry) => {
    if (entry.type === 'image' && entry.src) {
      const figure = document.createElement('figure');
      figure.className = 'about-visual grid-a';
      const image = document.createElement('img');
      image.src = resolveSitePath(entry.src);
      image.alt = entry.alt || '';
      image.loading = 'lazy';
      figure.appendChild(image);
      story.appendChild(figure);
      return;
    }

    if (entry.type === 'text') {
      const paragraph = document.createElement('p');
      paragraph.className = 'about-copy grid-a';
      paragraph.textContent = entry.source === 'aboutText' ? about.aboutText : (entry.content || '');
      story.appendChild(paragraph);
    }
  });

  const aboutLists = document.createElement('section');
  aboutLists.className = 'about-lists grid-a';
  aboutLists.setAttribute('aria-label', 'Languages and programs');
  [
    ['Languages', about.languages || []],
    ['Programs', about.programs || []],
  ].forEach(([title, entries]) => {
    const column = document.createElement('section');
    column.className = 'about-list-column';
    const heading = document.createElement('h2');
    heading.textContent = title;
    const list = document.createElement('ul');
    list.className = 'about-list';
    entries.forEach((entry) => {
      const item = document.createElement('li');
      item.textContent = entry;
      list.appendChild(item);
    });
    column.append(heading, list);
    aboutLists.appendChild(column);
  });
  story.appendChild(aboutLists);

  const contactSection = document.createElement('section');
  contactSection.className = 'about-contact grid-a';
  contactSection.id = 'contact';
  const contactIntro = document.createElement('p');
  contactIntro.className = 'about-copy';
  contactIntro.textContent = about.contactText || '';
  const contactList = document.createElement('ul');
  contactList.className = 'contact-list';

  const contactItems = [
    ['Instagram', contact.instagram, (value) => value],
    ['Email', contact.email, (value) => `mailto:${value}`],
    ['LinkedIn', contact.linkedin, (value) => value],
    ['CV', contact.cv, (value) => value],
  ];
  contactItems.forEach(([label, value, makeHref]) => {
    if (!value) return;
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.textContent = label;
    const href = makeHref(value);
    link.href = label === 'CV' ? resolveSitePath(href) : href;
    if (label === 'CV') link.target = '_blank';
    item.appendChild(link);
    contactList.appendChild(item);
  });

  contactSection.append(contactIntro, contactList);
  story.appendChild(contactSection);
  aboutOverlay.appendChild(story);
}

function scrollToContact() {
  const contactSection = document.getElementById('contact');
  if (!contactSection) return;
  contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function openAbout({ contact = false } = {}) {
  closeProject();
  state.projectOpen = false;
  state.pointerInside = false;
  hoverTitle.classList.remove('is-visible');
  resetHeaderScroll();
  aboutOverlay.classList.add('is-open');
  aboutOverlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('project-is-open');
  document.body.classList.add('about-page-open');
  if (contact) {
    requestAnimationFrame(() => requestAnimationFrame(scrollToContact));
  } else {
    aboutOverlay.scrollTop = 0;
  }
}

function closeAbout() {
  resetHeaderScroll();
  aboutOverlay.classList.remove('is-open');
  aboutOverlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('project-is-open');
  document.body.classList.remove('about-page-open');
}

renderAboutPage();

if (aboutLink) {
  aboutLink.href = resolveSitePath('about');
  aboutLink.addEventListener('click', (event) => {
    event.preventDefault();
    history.pushState({}, '', resolveSitePath('about'));
    openAbout();
  });
}

if (contactLink) {
  contactLink.href = resolveSitePath('about#contact');
  contactLink.addEventListener('click', (event) => {
    event.preventDefault();
    history.pushState({}, '', resolveSitePath('about#contact'));
    openAbout({ contact: true });
  });
}

projectClose.addEventListener('click', closeProject);

const projectsLink = document.getElementById('projectsLink');
if (projectsLink) {
  projectsLink.href = siteBasePath;
  projectsLink.addEventListener('click', (event) => {
    event.preventDefault();
    history.pushState({}, '', siteBasePath);
    closeProject();
    closeAbout();
  });
}

function syncPageToLocation() {
  const aboutPath = resolveSitePath('about').replace(/\/$/, '');
  const isAboutPage = window.location.pathname.replace(/\/$/, '') === aboutPath;
  if (isAboutPage) {
    openAbout({ contact: window.location.hash === '#contact' });
  } else {
    closeAbout();
  }
}

window.addEventListener('popstate', syncPageToLocation);
syncPageToLocation();

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeProject();
    if (aboutOverlay.classList.contains('is-open')) {
      history.pushState({}, '', siteBasePath);
    }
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

window.addEventListener('resize', updateWorldGeometry);

renderItems();
state.rafId = requestAnimationFrame(animate);
