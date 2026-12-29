/**
 * Client-side demo authentication using Web Crypto SHA-256 salted hashes.
 *
 * IMPORTANT:
 * - This runs entirely in the browser (localStorage) for prototype demonstration.
 * - Production deployments must move authentication to a server with HTTPS,
 *   Argon2/bcrypt/scrypt hashing, HttpOnly session cookies, CSRF & rate limiting.
 */

const USERS_KEY = 'medshield_ai_users_v1';
const SESSION_KEY = 'medshield_ai_session_v1';

export const DEMO_ACCOUNT = {
  name: 'Demo Reviewer',
  email: 'demo@medshield.local',
  password: 'DemoUser123!',
  role: 'user'
};

function bytesToHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hashPassword(password, salt) {
  const input = `${salt}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return `sha256:${salt}:${bytesToHex(digest)}`;
  }
  // Minimal fallback only for non-secure test contexts where SubtleCrypto is absent
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv:${salt}:${(h >>> 0).toString(16)}`;
}

function generateSalt() {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint8Array(12);
    window.crypto.getRandomValues(arr);
    return bytesToHex(arr);
  }
  return Math.random().toString(36).slice(2, 14);
}

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors
  }
}

export async function ensureDemoUser() {
  const users = loadUsers();
  const exists = users.some((u) => u.email.toLowerCase() === DEMO_ACCOUNT.email);
  if (!exists) {
    const salt = generateSalt();
    const passwordHash = await hashPassword(DEMO_ACCOUNT.password, salt);
    users.push({
      userId: 'USR-DEMO-01',
      name: DEMO_ACCOUNT.name,
      email: DEMO_ACCOUNT.email,
      passwordHash,
      role: 'reviewer',
      createdAt: new Date().toISOString()
    });
    saveUsers(users);
  }
}

export function getActiveSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.email ? parsed : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function registerUser({ name, email, password }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPass = String(password || '');

  if (cleanName.length < 2) {
    return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (cleanPass.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters long.' };
  }

  const users = loadUsers();
  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { ok: false, error: 'An account with this email already exists. Please log in instead.' };
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(cleanPass, salt);
  const newUser = {
    userId: `USR-${Date.now().toString(36).toUpperCase()}`,
    name: cleanName,
    email: cleanEmail,
    passwordHash,
    role: 'user',
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  saveUsers(users);

  const session = {
    userId: newUser.userId,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    loggedInAt: new Date().toISOString()
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, session };
}

export async function loginUser({ email, password }) {
  await ensureDemoUser();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPass = String(password || '');

  if (!cleanEmail || !cleanPass) {
    return { ok: false, error: 'Please enter both your email address and password.' };
  }

  const users = loadUsers();
  const user = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!user) {
    return { ok: false, error: 'Invalid email address or password.' };
  }

  const [, salt] = String(user.passwordHash || '').split(':');
  if (!salt) {
    return { ok: false, error: 'Account record is invalid. Please create a new account.' };
  }

  const computed = await hashPassword(cleanPass, salt);
  if (computed !== user.passwordHash) {
    return { ok: false, error: 'Invalid email address or password.' };
  }

  const session = {
    userId: user.userId,
    name: user.name,
    email: user.email,
    role: user.role,
    loggedInAt: new Date().toISOString()
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, session };
}
