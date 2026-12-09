const API_ISS_URL = 'https://api.wheretheiss.at/v1/satellites/25544';

const statusBox = document.getElementById('iss-status');
const telemetryGrid = document.getElementById('iss-telemetry');
const latEl = document.getElementById('iss-lat');
const lonEl = document.getElementById('iss-lon');
const altEl = document.getElementById('iss-alt');
const velEl = document.getElementById('iss-vel');
const visEl = document.getElementById('iss-vis');
const updatedEl = document.getElementById('iss-updated');

// Initialisation de la carte Leaflet
const map = L.map('iss-map', {
  scrollWheelZoom: false
}).setView([20, 0], 2);

L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  maxZoom: 12
}).addTo(map);

const issMarker = L.circleMarker([0, 0], {
  radius: 9,
  color: '#38bdf8',
  fillColor: '#38bdf8',
  fillOpacity: 0.85,
  weight: 2
}).addTo(map);

let firstLoad = true;

async function aggiornaISS() {
  try {
    const risposta = await fetch(API_ISS_URL);

    if (!risposta.ok) {
      throw new Error(`Risposta HTTP ${risposta.status}`);
    }

    const dati = await risposta.json();

    const lat = dati.latitude.toFixed(4);
    const lon = dati.longitude.toFixed(4);
    const alt = dati.altitude.toFixed(1);
    const vel = Math.round(dati.velocity).toLocaleString('it-IT');
    const vis = dati.visibility === 'daylight' ? 'Alla luce del Sole' : 'In ombra (eclissi)';
    const ora = new Date(dati.timestamp * 1000).toLocaleTimeString('it-IT');

    latEl.textContent = `${lat}°`;
    lonEl.textContent = `${lon}°`;
    altEl.textContent = `${alt} km`;
    velEl.textContent = `${vel} km/h`;
    visEl.textContent = vis;
    updatedEl.textContent = ora;

    issMarker.setLatLng([dati.latitude, dati.longitude]);
    issMarker.bindPopup(`<strong>ISS (Zarya)</strong><br>Altitudine: ${alt} km<br>Velocità: ${vel} km/h`);

    if (firstLoad) {
      map.setView([dati.latitude, dati.longitude], 3);
      firstLoad = false;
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
setInterval(aggiornaISS, 5000);