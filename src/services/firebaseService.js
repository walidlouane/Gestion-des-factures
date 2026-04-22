import { getApps, initializeApp } from "firebase/app";
import { createUserWithEmailAndPassword, getAuth, signOut } from "firebase/auth";
import {
  get,
  getDatabase,
  push,
  ref,
  remove,
  set,
  update
} from "firebase/database";

const databaseURL =
  process.env.REACT_APP_FIREBASE_DATABASE_URL ||
  "https://front-4db90-default-rtdb.firebaseio.com";

const firebaseConfig = {
  apiKey: "AIzaSyAVoeIY2wOkFBmDxEf2BLXJBEVu-JBY1Ao",
  authDomain: "front-4db90.firebaseapp.com",
  projectId: "front-4db90",
  databaseURL,
  storageBucket: "front-4db90.firebasestorage.app",
  messagingSenderId: "1056059624181",
  appId: "1:1056059624181:web:0f53d143a6b9f8976b53bc",
  measurementId: "G-TQ7KVSEE14"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app, databaseURL);

const getSecondaryAuth = () => {
  const secondaryAppName = 'admin-create-user-app';
  const existingSecondary = getApps().find((firebaseApp) => firebaseApp.name === secondaryAppName);
  const secondaryApp = existingSecondary || initializeApp(firebaseConfig, secondaryAppName);
  return getAuth(secondaryApp);
};

const withTimeout = async (promise, timeoutMs = 10000) => {
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error("Firebase ne repond pas (timeout)."));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timeoutId);
  }
};

let dbHealthChecked = false;

const ensureRealtimeDatabaseReady = async () => {
  if (dbHealthChecked) {
    return;
  }

  const controller = new AbortController();
  const abortId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${databaseURL}/.json`, {
      method: "GET",
      signal: controller.signal
    });

    if (response.status === 404) {
      throw new Error(
        "Realtime Database introuvable (404). Creez une instance dans Firebase Console > Build > Realtime Database."
      );
    }

    dbHealthChecked = true;
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error("Verification Firebase timeout. Verifiez la connexion internet et l URL databaseURL.");
    }
    throw error;
  } finally {
    clearTimeout(abortId);
  }
};

const mapSnapshotToArray = (snapshot) => {
  if (!snapshot.exists()) {
    return [];
  }

  const value = snapshot.val();
  return Object.entries(value).map(([id, item]) => ({ id, ...item }));
};

export const firebaseService = {
  startUserSession: async ({ uid, email }) => {
    await ensureRealtimeDatabaseReady();
    const sessionsRef = ref(db, `sessions/${uid}`);
    const newRef = push(sessionsRef);
    await withTimeout(
      set(newRef, {
        email,
        status: 'active',
        started_at: new Date().toISOString(),
        last_seen: new Date().toISOString(),
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown'
      })
    );
    return newRef.key;
  },

  touchUserSession: async ({ uid, sessionId }) => {
    if (!uid || !sessionId) {
      return;
    }
    await ensureRealtimeDatabaseReady();
    await withTimeout(
      update(ref(db, `sessions/${uid}/${sessionId}`), {
        last_seen: new Date().toISOString()
      })
    );
  },

  endUserSession: async ({ uid, sessionId, reason = 'logout' }) => {
    if (!uid || !sessionId) {
      return;
    }
    await ensureRealtimeDatabaseReady();
    await withTimeout(
      update(ref(db, `sessions/${uid}/${sessionId}`), {
        status: 'ended',
        ended_at: new Date().toISOString(),
        reason
      })
    );
  },

  createUserAccountWithProfile: async ({ email, password, role = 'user', active = true }) => {
    await ensureRealtimeDatabaseReady();

    if (!email || !password) {
      throw new Error('Email et mot de passe sont obligatoires.');
    }

    const secondaryAuth = getSecondaryAuth();
    const credential = await withTimeout(createUserWithEmailAndPassword(secondaryAuth, email, password));
    const uid = credential.user.uid;

    await withTimeout(
      set(ref(db, `users/${uid}`), {
        email,
        role,
        active,
        created_at: new Date().toISOString()
      })
    );

    await signOut(secondaryAuth);
    return uid;
  },

  getUsers: async () => {
    await ensureRealtimeDatabaseReady();
    const snapshot = await withTimeout(get(ref(db, "users")));
    return mapSnapshotToArray(snapshot);
  },

  createUserProfile: async ({ uid, email, role = 'user', active = true }) => {
    await ensureRealtimeDatabaseReady();
    if (!uid || !email) {
      throw new Error('UID et email sont obligatoires pour creer un profil utilisateur.');
    }

    const profileRef = ref(db, `users/${uid}`);
    const snapshot = await withTimeout(get(profileRef));
    if (snapshot.exists()) {
      throw new Error('Ce profil utilisateur existe deja.');
    }

    await withTimeout(
      set(profileRef, {
        email,
        role,
        active,
        created_at: new Date().toISOString()
      })
    );
  },

  updateUserProfile: async (uid, payload) => {
    await ensureRealtimeDatabaseReady();
    await withTimeout(update(ref(db, `users/${uid}`), payload));
  },

  deleteUserProfile: async (uid) => {
    await ensureRealtimeDatabaseReady();
    await withTimeout(remove(ref(db, `users/${uid}`)));
  },

  getUserProfile: async (uid) => {
    await ensureRealtimeDatabaseReady();
    const snapshot = await withTimeout(get(ref(db, `users/${uid}`)));
    return snapshot.exists() ? snapshot.val() : null;
  },

  ensureUserProfile: async ({ uid, email }) => {
    await ensureRealtimeDatabaseReady();
    const profileRef = ref(db, `users/${uid}`);
    const snapshot = await withTimeout(get(profileRef));

    if (!snapshot.exists()) {
      await withTimeout(
        set(profileRef, {
          email,
          role: 'user',
          created_at: new Date().toISOString()
        })
      );
      return { email, role: 'user' };
    }

    return snapshot.val();
  },

  getUserRole: async (uid) => {
    const profile = await firebaseService.getUserProfile(uid);
    return profile?.role || 'user';
  },

  getClients: async () => {
    await ensureRealtimeDatabaseReady();
    const snapshot = await withTimeout(get(ref(db, "clients")));
    return mapSnapshotToArray(snapshot);
  },

  createClient: async (client) => {
    await ensureRealtimeDatabaseReady();
    const clientsRef = ref(db, "clients");
    const newRef = push(clientsRef);
    await withTimeout(
      set(newRef, {
        ...client,
        created_at: new Date().toISOString()
      })
    );
    return newRef.key;
  },

  updateClient: async (id, client) => {
    await ensureRealtimeDatabaseReady();
    await withTimeout(update(ref(db, `clients/${id}`), client));
  },

  deleteClient: async (id) => {
    await ensureRealtimeDatabaseReady();
    await withTimeout(remove(ref(db, `clients/${id}`)));
  },

  getInvoices: async () => {
    await ensureRealtimeDatabaseReady();
    const snapshot = await withTimeout(get(ref(db, "factures")));
    return mapSnapshotToArray(snapshot);
  },

  createInvoice: async (invoice) => {
    await ensureRealtimeDatabaseReady();
    const invoicesRef = ref(db, "factures");
    const newRef = push(invoicesRef);
    await withTimeout(set(newRef, invoice));
    return newRef.key;
  },

  updateInvoice: async (id, invoice) => {
    await ensureRealtimeDatabaseReady();
    await withTimeout(update(ref(db, `factures/${id}`), invoice));
  },

  updateInvoiceStatus: async (id, statut) => {
    await ensureRealtimeDatabaseReady();
    await withTimeout(
      update(ref(db, `factures/${id}`), {
        statut,
        status_updated_at: new Date().toISOString()
      })
    );
  },

  validateInvoiceByAdmin: async (id, adminEmail) => {
    await ensureRealtimeDatabaseReady();
    await withTimeout(
      update(ref(db, `factures/${id}`), {
        validated_by_admin: true,
        statut: 'Payee',
        validated_by: adminEmail,
        validated_at: new Date().toISOString()
      })
    );
  }
};

export default app;