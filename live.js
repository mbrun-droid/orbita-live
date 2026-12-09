const API_ISS_URL = 'https://api.wheretheiss.at/v1/satellites/25544';
const FETCH_INTERVAL = 3000; // Requête API toutes les 3 secondes (respecte la limite de l'API)

const statusBox = document.getElementById('iss-status');
const telemetryGrid = document.getElementById('iss-telemetry');
const latEl = document.getElementById('iss-lat');
const lonEl = document.getElementById('iss-lon');
const altEl = document.getElementById('iss-alt');
const velEl = document.getElementById('iss-vel');
const visEl = document.getElementById('iss-vis');
const updatedEl = document.getElementById('iss-updated');
const mapElement = document.getElementById('iss-map');

// Initialisation de la carte Leaflet calibrée pour le trackpad Mac
const map = L.map('iss-map', {
  scrollWheelZoom: true,
  wheelDebounceTime: 40,
  wheelPxPerZoomLevel: 120,
  zoomSnap: 0.25,
  zoomDelta: 0.5
}).setView([20, 0], 2);

// Empêche le pincement Safari de zoomer la page quand le curseur est sur la carte
mapElement.addEventListener('gesturestart', (e) => e.preventDefault());
mapElement.addEventListener('gesturechange', (e) => e.preventDefault());

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  maxZoom: 18
}).addTo(map);

// Marqueur lumineux personnalisé
const issIcon = L.divIcon({
  className: 'iss-custom-icon',
  html: '<div class="iss-dot-wrapper"><span class="iss-dot-pulse"></span><span class="iss-dot-core"></span></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const issMarker = L.marker([0, 0], { icon: issIcon }).addTo(map);

// Traînée orbitale lumineuse
const issTrail = L.polyline([], {
  color: '#38bdf8',
  weight: 2.5,
  opacity: 0.65
}).addTo(map);

let trailPoints = [];
let firstLoad = true;

// Variables pour l'interpolation fluide (60 FPS)
let currentPos = null;
let startPos = null;
let targetPos = null;
let animStartTime = 0;

function animaPosizione(timestamp) {
  if (startPos && targetPos) {
    const elapsed = timestamp - animStartTime;
    const progress = Math.min(elapsed / FETCH_INTERVAL, 1);

    const lat = startPos[0] + (targetPos[0] - startPos[0]) * progress;
    const lon = startPos[1] + (targetPos[1] - startPos[1]) * progress;

    currentPos = [lat, lon];
    issMarker.setLatLng(currentPos);
  }
  requestAnimationFrame(animaPosizione);
}

requestAnimationFrame(animaPosizione);

async function aggiornaISS() {
  try {
    const risposta = await fetch(API_ISS_URL);

    if (!risposta.ok) {
      throw new Error(`Risposta HTTP ${risposta.status}`);
    }

    const dati = await risposta.json();

    const latNum = dati.latitude;
    const lonNum = dati.longitude;
    const alt = dati.altitude.toFixed(1);
    const vel = Math.round(dati.velocity).toLocaleString('it-IT');
    const vis = dati.visibility === 'daylight' ? 'Alla luce del Sole' : 'In ombra (eclissi)';
    const ora = new Date(dati.timestamp * 1000).toLocaleTimeString('it-IT');

    latEl.textContent = `${latNum.toFixed(4)}°`;
    lonEl.textContent = `${lonNum.toFixed(4)}°`;
    altEl.textContent = `${alt} km`;
    velEl.textContent = `${vel} km/h`;
    visEl.textContent = vis;
    updatedEl.textContent = ora;

    issMarker.bindPopup(`<strong>ISS (Zarya)</strong><br>Altitudine: ${alt} km<br>Velocità: ${vel} km/h`);

    if (firstLoad) {
      currentPos = [latNum, lonNum];
      startPos = [latNum, lonNum];
      targetPos = [latNum, lonNum];
      issMarker.setLatLng(currentPos);
      trailPoints.push(currentPos);
      issTrail.setLatLngs(trailPoints);
      map.setView(currentPos, 3);
      firstLoad = false;
    } else {
      const crossingAntimeridian = Math.abs(lonNum - currentPos[1]) > 180;

      if (crossingAntimeridian) {
        currentPos = [latNum, lonNum];
        startPos = [latNum, lonNum];
        targetPos = [latNum, lonNum];
        trailPoints = [currentPos];
      } else {
        startPos = [...currentPos];
        targetPos = [latNum, lonNum];
        animStartTime = performance.now();
        trailPoints.push([latNum, lonNum]);
        if (trailPoints.length > 80) {
          trailPoints.shift();
        }
      }
      issTrail.setLatLngs(trailPoints);
    }

    statusBox.hidden = true;
    statusBox.classList.remove('is-error');
    telemetryGrid.hidden = false;

  } catch (errore) {
    statusBox.hidden = false;
    statusBox.classList.add('is-error');
    statusBox.innerHTML = '<p><strong>Servizio di tracciamento non disponibile.</strong> Impossibile recuperare la posizione della ISS al momento. Il resto del sito rimane consultabile.</p>';
    console.error('Errore API ISS:', errore);
  }
}

aggiornaISS();
setInterval(aggiornaISS, FETCH_INTERVAL);
// Reflet spéculaire Liquid Glass réactif au curseur
document.querySelectorAll('.glass-interactive').forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    card.style.setProperty('--my', `${event.clientY - rect.top}px`);
  });
});