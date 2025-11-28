/**
 * Génère un fingerprint unique pour identifier le visiteur
 * Basé sur les caractéristiques du navigateur et de l'appareil
 */

interface FingerprintData {
  userAgent: string;
  language: string;
  platform: string;
  screenResolution: string;
  timezone: string;
  cookieEnabled: boolean;
  doNotTrack: string | null;
  plugins: string[];
  canvas?: string;
}

export const generateFingerprint = async (): Promise<string> => {
  const data: FingerprintData = {
    userAgent: navigator.userAgent,
    language: navigator.language,
    platform: navigator.platform,
    screenResolution: `${screen.width}x${screen.height}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    cookieEnabled: navigator.cookieEnabled,
    doNotTrack: navigator.doNotTrack,
    plugins: Array.from(navigator.plugins).map(p => p.name).sort(),
  };

  // Canvas fingerprinting (optionnel, respectueux de la vie privée)
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillText('MesaaS fingerprint', 2, 2);
      data.canvas = canvas.toDataURL().slice(-50); // Seulement les derniers caractères
    }
  } catch (e) {
    // Canvas bloqué, ignorer
  }

  // Créer hash simple
  const fingerprint = await simpleHash(JSON.stringify(data));
  
  return fingerprint;
};

/**
 * Hash simple basé sur l'algorithme djb2
 */
const simpleHash = async (str: string): Promise<string> => {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
  }
  
  // Convertir en string hexadécimal
  return Math.abs(hash).toString(16);
};

/**
 * Récupère ou génère un ID visiteur persistant
 */
export const getOrCreateVisitorId = async (): Promise<string> => {
  const STORAGE_KEY = 'mesaas_visitor_id';
  
  // Essayer de récupérer depuis localStorage
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return stored;
    }
  } catch (e) {
    // localStorage non disponible
  }

  // Générer nouveau fingerprint
  const fingerprint = await generateFingerprint();
  const visitorId = `visitor_${fingerprint}_${Date.now()}`;

  // Stocker si possible
  try {
    localStorage.setItem(STORAGE_KEY, visitorId);
  } catch (e) {
    // Ignorer si localStorage non disponible
  }

  return visitorId;
};

/**
 * Nettoie les données visiteur (RGPD)
 */
export const clearVisitorData = (): void => {
  try {
    localStorage.removeItem('mesaas_visitor_id');
    localStorage.removeItem('mesaas_session_token');
    localStorage.removeItem('mesaas_conversations');
    sessionStorage.clear();
  } catch (e) {
    // Ignorer les erreurs
  }
};
