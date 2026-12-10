const orbiteStatus = document.getElementById('orbite-status');
const orbiteGrid = document.getElementById('orbite-grid');
const galleryShell = document.getElementById('gallery-shell');
const galleryWrapper = document.getElementById('gallery-wrapper');
const scrubber = document.getElementById('gallery-scrubber');
const scrubberDots = document.getElementById('scrubber-dots');
const scrubberThumb = document.getElementById('scrubber-thumb');

async function caricaOrbiteEGalleria() {
  try {
    const client = getSupabaseClient();

    const [orbiteRes, satellitiRes] = await Promise.all([
      client.from('orbite').select('*').order('id', { ascending: true }),
      client
        .from('satelliti')
        .select('nome, missione, anno_lancio, immagine, immagine_alt, fonte_immagine, licenza_immagine, orbita_id, orbite (codice)')
        .order('anno_lancio', { ascending: true })
    ]);

    if (orbiteRes.error) throw orbiteRes.error;
    if (satellitiRes.error) throw satellitiRes.error;

    const orbite = orbiteRes.data || [];
    const satelliti = satellitiRes.data || [];

    renderOrbite(orbite, satelliti);
    renderGalleria(orbite, satelliti);

    orbiteStatus.hidden = true;
    orbiteStatus.classList.remove('is-error');
    orbiteGrid.hidden = false;
    galleryShell.hidden = false;

    inizializzaSwiperECursore();
  } catch (errore) {
    orbiteGrid.hidden = true;
    galleryShell.hidden = true;
    orbiteStatus.hidden = false;
    orbiteStatus.classList.add('is-error');
    orbiteStatus.innerHTML =
      '<p><strong>Impossibile caricare le orbite dal database.</strong> Verifica la connessione o i parametri Supabase in <code>database.js</code>.</p>';
    console.error('Errore Supabase orbite:', errore);
  }
}

function renderOrbite(orbite, satelliti) {
  orbiteGrid.innerHTML = orbite
    .map((orbita, idx) => {
      const indexLabel = String(idx + 1).padStart(2, '0');
      const satCollegati = satelliti.filter((sat) => sat.orbita_id === orbita.id);

      return `
        <article class="orbit-card glass-surface glass-interactive">
          <div class="orbit-media" data-fallback="► FASCIA ${escapeHtml(orbita.codice)}">
            ${
              orbita.immagine
                ? `<img src="${escapeHtml(orbita.immagine)}" alt="${escapeHtml(orbita.immagine_alt || orbita.nome)}" loading="lazy">`
                : ''
            }
            <span class="sat-badge glass-surface">${escapeHtml(orbita.codice)}</span>
          </div>

          <div class="orbit-body">
            <div class="card-meta">
              <span class="telemetry-label">► FASCIA ${escapeHtml(orbita.codice)}</span>
              <span class="card-index">${indexLabel}</span>
            </div>

            <h3>${escapeHtml(orbita.nome)}</h3>
            <p class="sat-desc">${escapeHtml(orbita.descrizione)}</p>

            <dl class="orbit-specs">
              <div>
                <dt>Altitudine</dt>
                <dd>${escapeHtml(orbita.altitudine_km)}</dd>
              </div>
              <div>
                <dt>Periodo orbitale</dt>
                <dd>${escapeHtml(orbita.periodo_orbitale)}</dd>
              </div>
              <div class="spec-wide">
                <dt>Utilizzo principale</dt>
                <dd>${escapeHtml(orbita.utilizzo_principale)}</dd>
              </div>
              <div class="spec-wide">
                <dt>Satelliti in catalogo (${satCollegati.length})</dt>
                <dd>${satCollegati.map((s) => escapeHtml(s.nome)).join(' · ') || 'Nessuno'}</dd>
              </div>
            </dl>

            <p class="sat-credit">
              Fonte immagine: ${escapeHtml(orbita.fonte_immagine || 'N/D')} (${escapeHtml(orbita.licenza_immagine || 'N/D')})
            </p>
          </div>
        </article>
      `;
    })
    .join('');

  attivaPlaceholderImmagini(orbiteGrid, '.orbit-media');
  attivaEffettoVetro(orbiteGrid);
}

function renderGalleria(orbite, satelliti) {
  const vociGalleria = [
    ...orbite.map((o) => ({
      etichetta: `FASCIA ${o.codice}`,
      titolo: o.nome,
      sottotitolo: o.altitudine_km,
      immagine: o.immagine,
      alt: o.immagine_alt || o.nome,
      fonte: o.fonte_immagine,
      licenza: o.licenza_immagine
    })),
    ...satelliti.map((s) => ({
      etichetta: `${s.orbite ? s.orbite.codice : 'ORBITA'} // ${s.anno_lancio}`,
      titolo: s.nome,
      sottotitolo: s.missione,
      immagine: s.immagine,
      alt: s.immagine_alt || s.nome,
      fonte: s.fonte_immagine,
      licenza: s.licenza_immagine
    }))
  ];

  galleryWrapper.innerHTML = vociGalleria
    .map(
      (voce) => `
        <div class="swiper-slide">
          <figure class="slide-figure">
            <div class="slide-media" data-fallback="► ${escapeHtml(voce.etichetta)}">
              ${
                voce.immagine
                  ? `<img src="${escapeHtml(voce.immagine)}" alt="${escapeHtml(voce.alt)}" loading="lazy">`
                  : ''
              }
            </div>
            <figcaption class="slide-caption glass-surface">
              <div class="slide-caption-top">
                <span class="telemetry-label">► ${escapeHtml(voce.etichetta)}</span>
                <span class="card-index">${escapeHtml(voce.sottotitolo)}</span>
              </div>
              <h3>${escapeHtml(voce.titolo)}</h3>
              <p class="sat-credit">
                Fonte: ${escapeHtml(voce.fonte || 'N/D')} · Licenza: ${escapeHtml(voce.licenza || 'N/D')}
              </p>
            </figcaption>
          </figure>
        </div>
      `
    )
    .join('');

  attivaPlaceholderImmagini(galleryWrapper, '.slide-media');
}

function attivaPlaceholderImmagini(container, selector) {
  container.querySelectorAll(selector).forEach((box) => {
    const img = box.querySelector('img');
    if (!img) {
      box.classList.add('is-placeholder');
      return;
    }
    img.addEventListener('error', () => {
      img.remove();
      box.classList.add('is-placeholder');
    });
  });
}

function inizializzaSwiperECursore() {
  const swiper = new Swiper('.space-swiper', {
    slidesPerView: 1,
    spaceBetween: 20,
    loop: false,
    grabCursor: true,
    keyboard: {
      enabled: true
    },
    breakpoints: {
      960: {
        slidesPerView: 2,
        spaceBetween: 24
      }
    }
  });

  let dotElements = [];
  let isDragging = false;
  let lastIndex = 0;

  function getTotalStops() {
    return Math.max(1, swiper.snapGrid.length);
  }

  function buildDots() {
    const count = getTotalStops();
    scrubberDots.innerHTML = '';
    dotElements = [];

    for (let i = 0; i < count; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'scrubber-dot';
      scrubberDots.appendChild(dot);
      dotElements.push(dot);
    }

    scrubber.setAttribute('aria-valuemax', String(count));
    syncToIndex(swiper.activeIndex);
  }

  function getGeometry() {
    const scrubberRect = scrubber.getBoundingClientRect();
    const thumbWidth = scrubberThumb.offsetWidth || 34;
    const centers = dotElements.map((dot) => {
      const rect = dot.getBoundingClientRect();
      return rect.left - scrubberRect.left + rect.width / 2;
    });
    return { scrubberRect, thumbWidth, centers };
  }

  function setThumbCenter(centerX, thumbWidth) {
    scrubberThumb.style.setProperty('--thumb-x', `${centerX - thumbWidth / 2}px`);
  }

  function updateActiveState(index) {
    dotElements.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === index);
    });
    scrubber.setAttribute('aria-valuenow', String(index + 1));
  }

  function syncToIndex(index) {
    const count = dotElements.length;
    if (!count) return;
    const clamped = Math.max(0, Math.min(count - 1, index));
    lastIndex = clamped;
    updateActiveState(clamped);

    const { centers, thumbWidth } = getGeometry();
    if (centers[clamped] !== undefined) {
      setThumbCenter(centers[clamped], thumbWidth);
    }
  }

  // Résistance magnétique virtuelle autour de chaque point
  function handleDrag(clientX) {
    const { scrubberRect, thumbWidth, centers } = getGeometry();
    const count = centers.length;
    if (count <= 1) return;

    const first = centers[0];
    const last = centers[count - 1];
    const step = (last - first) / (count - 1);

    const localX = Math.max(first, Math.min(last, clientX - scrubberRect.left));
    const rawIndex = (localX - first) / step;
    const nearest = Math.round(rawIndex);
    const delta = rawIndex - nearest;

    // Courbe non linéaire : retenue forte sur le cran, relâchement au milieu
    const magneticOffset = Math.sign(delta) * 0.5 * Math.pow(Math.abs(delta) * 2, 2.4);
    const visualCenter = first + (nearest + magneticOffset) * step;

    setThumbCenter(visualCenter, thumbWidth);

    if (nearest !== lastIndex) {
      lastIndex = nearest;
      updateActiveState(nearest);
      swiper.slideTo(nearest, 320);
    }
  }

  scrubber.addEventListener('pointerdown', (event) => {
    isDragging = true;
    scrubber.classList.add('is-dragging');
    scrubber.setPointerCapture(event.pointerId);
    handleDrag(event.clientX);
  });

  scrubber.addEventListener('pointermove', (event) => {
    if (!isDragging) return;
    handleDrag(event.clientX);
  });

  function endDrag() {
    if (!isDragging) return;
    isDragging = false;
    scrubber.classList.remove('is-dragging');
    syncToIndex(lastIndex);
  }

  scrubber.addEventListener('pointerup', endDrag);
  scrubber.addEventListener('pointercancel', endDrag);

  // Accessibilité clavier directement sur la barre (sans double déclenchement Swiper)
  scrubber.addEventListener('keydown', (event) => {
    const maxIndex = getTotalStops() - 1;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      event.stopPropagation();
      swiper.slideTo(Math.min(maxIndex, swiper.activeIndex + 1));
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      event.stopPropagation();
      swiper.slideTo(Math.max(0, swiper.activeIndex - 1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      event.stopPropagation();
      swiper.slideTo(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      event.stopPropagation();
      swiper.slideTo(maxIndex);
    }
  });

  swiper.on('slideChange', () => {
    if (!isDragging) {
      syncToIndex(swiper.activeIndex);
    }
  });

  swiper.on('snapGridLengthChange', () => {
    buildDots();
  });

  window.addEventListener('resize', () => {
    if (!isDragging) {
      syncToIndex(swiper.activeIndex);
    }
  });

  requestAnimationFrame(buildDots);
}

attivaEffettoVetro();
caricaOrbiteEGalleria();