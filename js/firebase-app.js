import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getAnalytics, isSupported } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-analytics.js";
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";
import {
  getDatabase,
  ref,
  set,
  get,
  child,
  onValue,
  push,
  update,
  remove,
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";
import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-storage.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const rtdb = getDatabase(app);
const storage = getStorage(app);

isSupported().then((ok) => {
  if (ok) {
    try {
      getAnalytics(app);
    } catch (_) {}
  }
});

/** Firestore: марки */
export async function listBrands() {
  const snap = await getDocs(query(collection(db, "brands"), orderBy("name")));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function upsertBrand(id, data) {
  await setDoc(doc(db, "brands", id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

export async function listModels(brandId) {
  const snap = await getDocs(collection(db, "brands", brandId, "models"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function upsertModel(brandId, modelId, data) {
  await setDoc(
    doc(db, "brands", brandId, "models", modelId),
    { ...data, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

/** Realtime Database: онлайн-статус / простой лог */
export function rtdbSet(path, value) {
  return set(ref(rtdb, path), value);
}

export function rtdbGet(path) {
  return get(child(ref(rtdb), path)).then((s) => (s.exists() ? s.val() : null));
}

export function rtdbListen(path, cb) {
  return onValue(ref(rtdb, path), (s) => cb(s.val()));
}

export async function seedIfEmpty(seedBrands) {
  const existing = await listBrands();
  if (existing.length > 0) return { seeded: false, count: existing.length };

  for (const b of seedBrands) {
    const { models, ...brand } = b;
    await upsertBrand(b.id, brand);
    for (const m of models || []) {
      await upsertModel(b.id, m.id, m);
    }
  }
  return { seeded: true, count: seedBrands.length };
}

export { app, db, rtdb, storage, collection, getDocs, onSnapshot };
