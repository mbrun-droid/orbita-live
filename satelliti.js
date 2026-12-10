const satStatus = document.getElementById('sat-status');
const satEmpty = document.getElementById('sat-empty');
const satGrid = document.getElementById('sat-grid');
const satCount = document.getElementById('sat-count');
const selectMissione = document.getElementById('filtro-missione');
const inputRicerca = document.getElementById('filtro-ricerca');
const btnReset = document.getElementById('btn-reset-filtri');
const orbitButtons = document.querySelectorAll('.pill-btn[data-orbita]');

let tuttiSatelliti = [];
let orbitaSelezionata = 'TUTTE';
let caricamentoFallito = false;

async function caricaSatelliti() {
  try {
    const client = getSupabaseClient();

    const { data, error } = await client
      .from('satelliti')
      .select('*, orbite (codice, nome, altitudine_km)')
      .order('anno_lancio', { ascending: true });

    if (error) {
      throw error;
    }

    tuttiSatelliti = data || [];
    popolaSelectMissioni(tuttiSatelliti);

    satStatus.hidden = true;
    satStatus.classList.remove('is-error');
    applicaFiltri();
  } catch (errore) {
    caricamentoFallito = true;
    satGrid.hidden = true;
    satEmpty.hidden = true;
    satStatus.hidden = false;
    satStatus.classList.add('is-error');
    satStatus.innerHTML =
      '<p><strong>Impossibile caricare il catalogo dal database.</strong> Verifica la connessione o la configurazione di Supabase in <code>database.js</code>.</p>';
    satCount.textContent = 'Errore di caricamento dati.';
    console.error('Errore Supabase satelliti:', errore);
  }
}

function popolaSelectMissioni(elenco) {
  const missioni = [...new Set(elenco.map((item) => item.missione))].sort();
  missioni.forEach((missione) => {
    const option = document.createElement('option');
    option.value = missione;
    option.textContent = missione;
    selectMissione.appendChild(option);
  });
}

function applicaFiltri() {
  if (caricamentoFallito) return;

  const missione = selectMissione.value;
  const testo = inputRicerca.value.trim().toLowerCase();

  const filtrati = tuttiSatelliti.filter((sat) => {
    const codiceOrbita = sat.orbite ? sat.orbite.codice : '';
    const okOrbita = orbitaSelezionata === 'TUTTE' || codiceOrbita === orbitaSelezionata;
    const okMissione = missione === 'TUTTE' || sat.missione === missione;
    const okTesto =
      !testo ||
      sat.nome.toLowerCase().includes(testo) ||
      sat.agenzia.toLowerCase().includes(testo) ||
      sat.descrizione.toLowerCase().includes(testo);

    return okOrbita && okMissione && okTesto;
  });

  satCount.textContent = `Visualizzati ${filtrati.length} di ${tuttiSatelliti.length} satelliti`;

  if (filtrati.length === 0) {
    satGrid.hidden = true;
    satEmpty.hidden = false;
    return;
  }

  satEmpty.hidden = true;
  satGrid.hidden = false;
  renderSatelliti(filtrati);
}

function renderSatelliti(elenco) {
  satGrid.innerHTML = elenco
    .map((sat, idx) => {
      const codice = sat.orbite ? sat.orbite.codice : 'N/D';
      const indexLabel = String(idx + 1).padStart(2, '0');
      const altitudine = Number(sat.altitudine_media_km).toLocaleString('it-IT');

      return `
        <article class="sat-card glass-surface glass-interactive">
          <div class="sat-media" data-fallback="► ${escapeHtml(codice)} // ${escapeHtml(sat.anno_lancio)}">
            ${
              sat.immagine
                ? `<img src="${escapeHtml(sat.immagine)}" alt="${escapeHtml(sat.immagine_alt || sat.nome)}" loading="lazy">`
                : ''
            }
            <span class="sat-badge glass-surface">${escapeHtml(codice)}</span>
          </div>

          <div class="sat-body">
            <div class="card-meta">
              <span class="telemetry-label">► ${escapeHtml(sat.missione)}</span>
              <span class="card-index">${indexLabel}</span>
            </div>

            <h3>${escapeHtml(sat.nome)}</h3>
            <p class="sat-desc">${escapeHtml(sat.descrizione)}</p>

            <dl class="sat-specs">
              <div>
                <dt>Agenzia</dt>
                <dd>${escapeHtml(sat.agenzia)}</dd>
              </div>
              <div>
                <dt>Lancio</dt>
                <dd>${escapeHtml(sat.anno_lancio)}</dd>
              </div>
              <div>
                <dt>Altitudine</dt>
                <dd>${altitudine} km</dd>
              </div>
              <div>
                <dt>Stato</dt>
                <dd>${escapeHtml(sat.stato)}</dd>
              </div>
            </dl>

            <p class="sat-credit">
              Fonte immagine: ${escapeHtml(sat.fonte_immagine || 'N/D')} (${escapeHtml(sat.licenza_immagine || 'N/D')})
            </p>
          </div>
        </article>
      `;
    })
    .join('');

  satGrid.querySelectorAll('.sat-media').forEach((box) => {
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

  attivaEffettoVetro(satGrid);
}

orbitButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    orbitaSelezionata = btn.dataset.orbita;
    orbitButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    applicaFiltri();
  });
});

selectMissione.addEventListener('change', applicaFiltri);
inputRicerca.addEventListener('input', applicaFiltri);

btnReset.addEventListener('click', () => {
  orbitaSelezionata = 'TUTTE';
  orbitButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.orbita === 'TUTTE')));
  selectMissione.value = 'TUTTE';
  inputRicerca.value = '';
  applicaFiltri();
});

attivaEffettoVetro();
caricaSatelliti();