const SUPABASE_URL = 'https://qwnhhpqnobrzxmpxcdqo.supabase.co/rest/v1/';
const SUPABASE_ANON_KEY = 'sb_publishable_ONWhq-sNuEmA2GH8LmWaTQ_i3jMSHKk';

function getSupabaseClient() {
  if (
    SUPABASE_URL.includes('https://qwnhhpqnobrzxmpxcdqo.supabase.co/rest/v1/') ||
    SUPABASE_ANON_KEY.includes('sb_publishable_ONWhq-sNuEmA2GH8LmWaTQ_i3jMSHKk')
  ) {
    throw new Error('Configurazione Supabase mancante in database.js');
  }
  return window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

const db = window.supabase && !SUPABASE_URL.includes('https://qwnhhpqnobrzxmpxcdqo.supabase.co/rest/v1/')
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// Sécurisation du texte issu de la base de données
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Reflet spéculaire Liquid Glass réactif au curseur (fonctionne aussi sur les cartes dynamiques)
function attivaEffettoVetro(scope = document) {
  scope.querySelectorAll('.glass-interactive').forEach((card) => {
    if (card.dataset.glassBound === 'true') return;
    card.dataset.glassBound = 'true';
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });
}