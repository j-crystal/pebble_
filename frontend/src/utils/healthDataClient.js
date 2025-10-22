// Lightweight client for sharing health data between input pages and dashboard

// 사용자별 스토리지 키 생성
function getUserStorageKey(baseKey) {
  const currentUser = JSON.parse(localStorage.getItem('helthapp_current_user') || 'null');
  const userId = currentUser?.id || currentUser?.email || 'anonymous';
  return `${baseKey}_${userId}`;
}

const BASE_STORAGE_KEY = 'pebble_health_data';

export function readHealthData() {
  try {
    const storageKey = getUserStorageKey(BASE_STORAGE_KEY);
    const raw = localStorage.getItem(storageKey);
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch (e) {
    console.error('Failed to read health data from storage', e);
    return {};
  }
}

export function writeHealthData(partial) {
  try {
    const prev = readHealthData();
    const next = { ...prev, ...partial };
    const storageKey = getUserStorageKey(BASE_STORAGE_KEY);
    localStorage.setItem(storageKey, JSON.stringify(next));
    // Notify listeners (e.g., Home dashboard)
    window.dispatchEvent(new CustomEvent('healthDataUpdated', { detail: next }));
    return next;
  } catch (e) {
    console.error('Failed to write health data to storage', e);
  }
}

export const HEALTH_DATA_EVENT = 'healthDataUpdated';
export const GOALS_UPDATED_EVENT = 'goalsUpdated';
export const PROFILE_UPDATED_EVENT = 'profileUpdated';

// Recent activity event for dashboard timeline
export const HEALTH_ACTIVITY_EVENT = 'healthActivityAdded';

const BASE_RECENT_KEY = 'pebble_health_recent';

export function readRecentActivities() {
  try {
    const storageKey = getUserStorageKey(BASE_RECENT_KEY);
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    return JSON.parse(raw) || [];
  } catch (e) {
    console.error('Failed to read recent activities', e);
    return [];
  }
}

export function addRecentActivity(activity) {
  try {
    const payload = {
      id: Date.now(),
      type: activity?.type || 'misc',
      value: activity?.value || '',
      time: activity?.time || new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    };
    const list = readRecentActivities();
    const next = [payload, ...list].slice(0, 20);
    const storageKey = getUserStorageKey(BASE_RECENT_KEY);
    localStorage.setItem(storageKey, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(HEALTH_ACTIVITY_EVENT, { detail: payload }));
  } catch (e) {
    console.error('Failed to dispatch/store health activity', e);
  }
}

const BASE_GOALS_KEY = 'pebble_health_goals';

export function readGoals() {
  try {
    const storageKey = getUserStorageKey(BASE_GOALS_KEY);
    const raw = localStorage.getItem(storageKey);
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch (e) {
    console.error('Failed to read goals', e);
    return {};
  }
}

export function writeGoals(partial) {
  try {
    const prev = readGoals();
    const next = { ...prev, ...partial };
    const storageKey = getUserStorageKey(BASE_GOALS_KEY);
    localStorage.setItem(storageKey, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(GOALS_UPDATED_EVENT, { detail: next }));
    return next;
  } catch (e) {
    console.error('Failed to write goals', e);
  }
}

// Baseline health profile (initial setup)
const BASE_PROFILE_KEY = 'pebble_health_profile';

export function readProfile() {
  try {
    const storageKey = getUserStorageKey(BASE_PROFILE_KEY);
    const raw = localStorage.getItem(storageKey);
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch (e) {
    console.error('Failed to read profile', e);
    return {};
  }
}

export function writeProfile(profile) {
  try {
    const storageKey = getUserStorageKey(BASE_PROFILE_KEY);
    localStorage.setItem(storageKey, JSON.stringify(profile));
    window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT, { detail: profile }));
    return profile;
  } catch (e) {
    console.error('Failed to write profile', e);
  }
}


