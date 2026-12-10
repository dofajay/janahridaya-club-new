import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  deleteDoc,
  onSnapshot,
  type Firestore,
} from 'firebase/firestore';

export const GH_REPO = 'dofajay/janahridaya-club';
export const DEFAULT_APK_URL = `https://github.com/${GH_REPO}/releases/latest/download/Janahridaya-Club.apk`;
export const CURRENT_APP_VERSION_CODE = 4;
export const CURRENT_APP_VERSION_NAME = '4.0';

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAY-xPQ9RZW7gNL2R1iDMZ4wBFFX15ZR38',
  authDomain: 'janahridaya-club.firebaseapp.com',
  projectId: 'janahridaya-club',
  storageBucket: 'janahridaya-club.firebasestorage.app',
  messagingSenderId: '1026746615793',
  appId: '1:1026746615793:web:cc06f3f25dccf82e586650',
};

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

export function getFirebase() {
  try {
    if (!appInstance) {
      appInstance = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
      authInstance = getAuth(appInstance);
      dbInstance = getFirestore(appInstance);
    }
    return { app: appInstance, auth: authInstance, db: dbInstance };
  } catch {
    return { app: null, auth: null, db: null };
  }
}

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  const { auth } = getFirebase();
  if (!auth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(auth, cb);
}

export async function loginAdmin(email: string, password: string): Promise<User> {
  const { auth } = getFirebase();
  if (!auth) throw new Error('Firebase Auth unavailable');
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function logoutAdmin(): Promise<void> {
  const { auth } = getFirebase();
  if (!auth) return;
  await signOut(auth);
}

export function subscribeCollection<T extends { id: string }>(
  colName: string,
  onData: (rows: T[]) => void
): () => void {
  const { db } = getFirebase();
  if (!db) return () => {};
  try {
    return onSnapshot(
      collection(db, colName),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as T);
        onData(list);
      },
      () => {
        // Ignore network/permission snapshot errors gracefully so localStorage cache works offline
      }
    );
  } catch {
    return () => {};
  }
}

export function subscribeSettingsDoc(onData: (data: Record<string, unknown>) => void): () => void {
  const { db } = getFirebase();
  if (!db) return () => {};
  try {
    return onSnapshot(
      doc(db, 'settings', 'club_info'),
      (snap) => {
        if (snap.exists()) {
          onData(snap.data() as Record<string, unknown>);
        }
      },
      () => {}
    );
  } catch {
    return () => {};
  }
}

export async function upsertRemoteDoc(
  colName: string,
  id: string | undefined,
  payload: Record<string, unknown>
): Promise<string | null> {
  const { db } = getFirebase();
  if (!db) return null;
  try {
    if (id && !id.startsWith('local-') && !id.startsWith('seed-')) {
      await setDoc(doc(db, colName, id), payload, { merge: true });
      return id;
    }
    const ref = await addDoc(collection(db, colName), payload);
    return ref.id;
  } catch {
    return null;
  }
}

export async function deleteRemoteDoc(colName: string, id: string): Promise<void> {
  const { db } = getFirebase();
  if (!db || id.startsWith('local-') || id.startsWith('seed-')) return;
  try {
    await deleteDoc(doc(db, colName, id));
  } catch {
    // Non-blocking fallback
  }
}

export async function saveRemoteSettings(updates: Record<string, unknown>): Promise<void> {
  const { db } = getFirebase();
  if (!db) return;
  try {
    await setDoc(doc(db, 'settings', 'club_info'), updates, { merge: true });
  } catch {
    // Non-blocking fallback
  }
}

export function compressImageFile(file: File, maxW = 900, quality = 0.76): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('സാധുവായ ചിത്രം (JPG, PNG, WEBP) തിരഞ്ഞെടുക്കുക'));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error('ചിത്രത്തിന്റെ വലിപ്പം 8 MB-യിൽ കുറവായിരിക്കണം'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ഫയൽ വായിക്കാൻ സാധിച്ചില്ല'));
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => reject(new Error('ചിത്രം ലോഡ് ചെയ്യാൻ സാധിച്ചില്ല'));
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxW) {
          h = Math.round((h * maxW) / w);
          w = maxW;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas error'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(ev.target?.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export function extractYouTubeId(url: string): string {
  const m = String(url || '').match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return m ? m[1] : '';
}
