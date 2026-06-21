import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';

/**
 * Génère un UUID v4
 */
export const generateId = (): string => {
  return uuidv4();
};

/**
 * Génère un nombre aléatoire entre min et max
 */
export const randomInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Génère une chaîne aléatoire de la longueur spécifiée
 */
export const randomString = (length: number, charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'): string => {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  return result;
};

/**
 * Génère un token sécurisé
 */
export const generateSecureToken = (length: number = 32): string => {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * Hash un mot de passe avec bcrypt
 */
export const hashPassword = async (password: string, rounds: number = 12): Promise<string> => {
  const salt = crypto.randomBytes(16).toString('hex');
  const iterations = Math.max(rounds * 10000, 100000);
  const hash = crypto.pbkdf2Sync(password, salt, iterations, 64, 'sha512').toString('hex');
  return `pbkdf2$${iterations}$${salt}$${hash}`;
};

/**
 * Vérifie un mot de passe avec bcrypt
 */
export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  const [algorithm, iterationValue, salt, storedHash] = hash.split('$');
  if (algorithm !== 'pbkdf2' || !iterationValue || !salt || !storedHash) {
    return false;
  }

  const iterations = Number(iterationValue);
  const candidate = crypto.pbkdf2Sync(password, salt, iterations, 64, 'sha512').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(candidate, 'hex'), Buffer.from(storedHash, 'hex'));
};

/**
 * Génère un code OTP à 6 chiffres
 */
export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Vérifie si un code OTP est valide (6 chiffres)
 */
export const isValidOTP = (otp: string): boolean => {
  return /^\d{6}$/.test(otp);
};

/**
 * Formate un numéro de téléphone nigérien
 */
export const formatPhoneNumber = (phone: string): string => {
  // Supprime tous les caractères non numériques
  const cleaned = phone.replace(/\D/g, '');
  
  // Ajoute l'indicatif du Niger si nécessaire
  if (cleaned.length === 8) {
    return `+227${cleaned}`;
  }
  
  if (cleaned.startsWith('227') && cleaned.length === 10) {
    return `+${cleaned}`;
  }
  
  if (cleaned.startsWith('+227') && cleaned.length === 11) {
    return cleaned;
  }
  
  return phone;
};

/**
 * Valide un email
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Valide un numéro de téléphone nigérien
 */
export const isValidNigerianPhone = (phone: string): boolean => {
  const cleaned = phone.replace(/\D/g, '');
  
  // Formats valides: 8 chiffres, 10 chiffres (227xxxxxxx), ou 11 chiffres (+227xxxxxxx)
  return (
    (cleaned.length === 8) ||
    (cleaned.length === 10 && cleaned.startsWith('227')) ||
    (cleaned.length === 11 && cleaned.startsWith('227'))
  );
};

/**
 * Formate une date en chaîne ISO
 */
export const formatDateISO = (date: Date): string => {
  return date.toISOString();
};

/**
 * Formate une date pour l'affichage
 */
export const formatDate = (date: Date | string, locale = 'fr-FR'): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Formate une date et heure pour l'affichage
 */
export const formatDateTime = (date: Date | string, locale = 'fr-FR'): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Calcule l'âge à partir d'une date de naissance
 */
export const calculateAge = (dateOfBirth: Date | string): number => {
  const birth = typeof dateOfBirth === 'string' ? new Date(dateOfBirth) : dateOfBirth;
  const today = new Date();
  
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
};

/**
 * Vérifie si une date est dans le passé
 */
export const isPastDate = (date: Date | string): boolean => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d < new Date();
};

/**
 * Vérifie si une date est dans le futur
 */
export const isFutureDate = (date: Date | string): boolean => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d > new Date();
};

/**
 * Ajoute des jours à une date
 */
export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

/**
 * Ajoute des heures à une date
 */
export const addHours = (date: Date, hours: number): Date => {
  const result = new Date(date);
  result.setHours(result.getHours() + hours);
  return result;
};

/**
 * Tronque une chaîne de caractères
 */
export const truncate = (str: string, maxLength: number, suffix = '...'): string => {
  if (str.length <= maxLength) {
    return str;
  }
  return str.substring(0, maxLength - suffix.length) + suffix;
};

/**
 * Met en majuscule la première lettre de chaque mot
 */
export const capitalizeWords = (str: string): string => {
  return str.replace(/\b\w/g, char => char.toUpperCase());
};

/**
 * Met en majuscule la première lettre
 */
export const capitalize = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Convertit une chaîne en slug
 */
export const slugify = (str: string): string => {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/**
 * Nettoie une chaîne de caractères pour éviter les injections XSS
 */
export const sanitizeString = (str: string): string => {
  return str
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

/**
 * Génère un hash SHA-256
 */
export const sha256 = (data: string): string => {
  return crypto.createHash('sha256').update(data).digest('hex');
};

/**
 * Génère un HMAC SHA-256
 */
export const hmacSha256 = (data: string, secret: string): string => {
  return crypto.createHmac('sha256', secret).update(data).digest('hex');
};

/**
 * Chiffre des données avec AES-256-GCM
 */
export const encrypt = (data: string, key: string): { encrypted: string; iv: string; tag: string } => {
  const iv = crypto.randomBytes(16);
  const normalizedKey = crypto.createHash('sha256').update(key).digest();
  const cipher = crypto.createCipheriv('aes-256-gcm', normalizedKey, iv);
  cipher.setAAD(Buffer.from('e-sante-niger', 'utf8'));
  
  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const tag = cipher.getAuthTag();
  
  return {
    encrypted,
    iv: iv.toString('hex'),
    tag: tag.toString('hex'),
  };
};

/**
 * Déchiffre des données avec AES-256-GCM
 */
export const decrypt = (encryptedData: { encrypted: string; iv: string; tag: string }, key: string): string => {
  const normalizedKey = crypto.createHash('sha256').update(key).digest();
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    normalizedKey,
    Buffer.from(encryptedData.iv, 'hex'),
  );
  decipher.setAAD(Buffer.from('e-sante-niger', 'utf8'));
  decipher.setAuthTag(Buffer.from(encryptedData.tag, 'hex'));
  
  let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
};

/**
 * Crée un délai
 */
export const sleep = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Retente une fonction avec un backoff exponentiel
 */
export const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000,
): Promise<T> => {
  let lastError: Error;
  
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (i === maxRetries) {
        throw lastError;
      }
      
      const delay = baseDelay * Math.pow(2, i);
      await sleep(delay);
    }
  }
  
  throw lastError!;
};

/**
 * Valide un NNI (Numéro National d'Identification) nigérien
 */
export const isValidNNI = (nni: string): boolean => {
  // Format: 9 chiffres
  return /^\d{9}$/.test(nni);
};

/**
 * Génère un numéro de prescription unique
 */
export const generatePrescriptionNumber = (): string => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  
  return `PRS-${year}${month}${day}-${random}`;
};

/**
 * Génère un ID de carte NFC unique
 */
export const generateNfcCardId = (): string => {
  const prefix = 'NFC';
  const timestamp = Date.now().toString(36);
  const random = randomString(8, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789');
  
  return `${prefix}-${timestamp}-${random}`;
};

/**
 * Calcule la distance entre deux coordonnées GPS (formule de Haversine)
 */
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number => {
  const R = 6371; // Rayon de la Terre en km
  
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  return R * c; // Distance en km
};

/**
 * Formate une taille de fichier en octets lisibles
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Octets';
  
  const k = 1024;
  const sizes = ['Octets', 'Ko', 'Mo', 'Go', 'To'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Vérifie si un fichier est une image
 */
export const isImageFile = (mimeType: string): boolean => {
  return mimeType.startsWith('image/');
};

/**
 * Vérifie si un fichier est un PDF
 */
export const isPdfFile = (mimeType: string): boolean => {
  return mimeType === 'application/pdf';
};

/**
 * Extrait l'extension d'un nom de fichier
 */
export const getFileExtension = (filename: string): string => {
  return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2).toLowerCase();
};

/**
 * Génère un nom de fichier unique
 */
export const generateUniqueFileName = (originalName: string): string => {
  const extension = getFileExtension(originalName);
  const timestamp = Date.now();
  const random = randomString(8);
  
  return `${timestamp}-${random}.${extension}`;
};
