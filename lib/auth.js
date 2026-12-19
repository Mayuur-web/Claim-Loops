// Lightweight local demo account for the header.
// No server auth exists in this repo yet (Part 3 was not present), so the
// account is stored on this device only. Guest play never needs it.

const USER_STORAGE_KEY = 'claimloops_user_v1';

export function loadUser() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw);
    if (user && typeof user.name === 'string' && user.name.trim()) {
      return user;
    }
  } catch (err) {
    console.warn('Failed to load account:', err);
  }
  return null;
}

export function saveUser(name) {
  const user = { name: String(name || '').trim().slice(0, 24) };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } catch (err) {
      console.warn('Failed to save account:', err);
    }
  }
  return user;
}

export function clearUser() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch (err) {
    console.warn('Failed to clear account:', err);
  }
}
