"use client";

import { AppState, UserPreferences, Video } from "./types";

const STORAGE_KEY = "virtual-ia-state";
const PREFERENCES_KEY = "virtual-ia-preferences";

// IndexedDB helpers
const DB_NAME = "VirtualIA";
const DB_VERSION = 1;
const STORE_VIDEOS = "videos";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_VIDEOS)) {
        db.createObjectStore(STORE_VIDEOS, { keyPath: "id" });
      }
    };
  });
}

export async function saveVideoToDB(video: Video): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_VIDEOS, "readwrite");
    const store = tx.objectStore(STORE_VIDEOS);
    const request = store.put(video);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function getVideosFromDB(): Promise<Video[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_VIDEOS, "readonly");
    const store = tx.objectStore(STORE_VIDEOS);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result as Video[]);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteVideoFromDB(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_VIDEOS, "readwrite");
    const store = tx.objectStore(STORE_VIDEOS);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// localStorage helpers
export function loadStateFromStorage(): Partial<AppState> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<AppState>;
  } catch {
    return null;
  }
}

export function saveStateToStorage(state: Partial<AppState>): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function loadPreferences(): UserPreferences {
  if (typeof window === "undefined") {
    return {
      sidebarOpen: true,
      theme: "light",
      recentVideos: [],
    };
  }
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY);
    if (!raw) {
      return {
        sidebarOpen: true,
        theme: "light",
        recentVideos: [],
      };
    }
    return { ...JSON.parse(raw) } as UserPreferences;
  } catch {
    return {
      sidebarOpen: true,
      theme: "light",
      recentVideos: [],
    };
  }
}

export function savePreferences(preferences: UserPreferences): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
  } catch {
    // ignore quota errors
  }
}
