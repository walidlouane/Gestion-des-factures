import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { auth } from '../services/firebaseService';
import { firebaseService } from '../services/firebaseService';

const AuthContext = createContext(null);
const SESSION_TIMEOUT_MINUTES = Number(process.env.REACT_APP_SESSION_TIMEOUT_MINUTES || 30);
const INACTIVITY_TIMEOUT_MS = SESSION_TIMEOUT_MINUTES * 60 * 1000;

const buildSessionUser = async (user) => {
  const profile = await firebaseService.getUserProfile(user.uid);
  return {
    uid: user.uid,
    email: user.email,
    role: profile?.role || 'user',
    active: profile?.active ?? true
  };
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionId, setSessionId] = useState(null);
  const inactivityTimerRef = useRef(null);
  const sessionRef = useRef({ uid: null, sessionId: null });

  const clearInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = null;
    }
  }, []);

  const endTrackedSession = useCallback(async (reason = 'logout') => {
    const trackedUid = sessionRef.current.uid;
    const trackedSessionId = sessionRef.current.sessionId;
    if (trackedUid && trackedSessionId) {
      try {
        await firebaseService.endUserSession({ uid: trackedUid, sessionId: trackedSessionId, reason });
      } catch {
        // no-op
      }
    }
    sessionRef.current = { uid: null, sessionId: null };
    setSessionId(null);
  }, []);

  const forceLogout = useCallback(async (reason = 'logout') => {
    clearInactivityTimer();
    await endTrackedSession(reason);
    await signOut(auth);
  }, [clearInactivityTimer, endTrackedSession]);

  useEffect(() => {
    // Keep auth only for the browser session: closing the browser requires login again.
    setPersistence(auth, browserSessionPersistence).catch(() => {
      // no-op
    });
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const sessionUser = await buildSessionUser(user);
          if (sessionUser.active === false) {
            await forceLogout('account_disabled');
            setCurrentUser(null);
            setLoading(false);
            return;
          }

          setCurrentUser(sessionUser);

          if (!sessionRef.current.sessionId) {
            const createdSessionId = await firebaseService.startUserSession({
              uid: sessionUser.uid,
              email: sessionUser.email
            });
            sessionRef.current = { uid: sessionUser.uid, sessionId: createdSessionId };
            setSessionId(createdSessionId);
          }
        } catch {
          setCurrentUser({ uid: user.uid, email: user.email, role: 'user', active: true });
        }
      } else {
        await endTrackedSession('signout');
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [endTrackedSession, forceLogout]);

  useEffect(() => {
    if (!currentUser?.uid || !sessionId) {
      clearInactivityTimer();
      return undefined;
    }

    const registerActivity = async () => {
      clearInactivityTimer();
      inactivityTimerRef.current = setTimeout(() => {
        forceLogout('inactive_timeout');
      }, INACTIVITY_TIMEOUT_MS);

      try {
        await firebaseService.touchUserSession({ uid: currentUser.uid, sessionId });
      } catch {
        // no-op
      }
    };

    const events = ['click', 'keydown', 'mousemove', 'scroll', 'touchstart'];
    events.forEach((eventName) => window.addEventListener(eventName, registerActivity));
    registerActivity();

    return () => {
      events.forEach((eventName) => window.removeEventListener(eventName, registerActivity));
      clearInactivityTimer();
    };
  }, [clearInactivityTimer, currentUser?.uid, forceLogout, sessionId]);

  const login = async (email, password) => {
    await setPersistence(auth, browserSessionPersistence);
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return buildSessionUser(credential.user);
  };

  const register = async (email, password) => {
    await setPersistence(auth, browserSessionPersistence);
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await firebaseService.ensureUserProfile({ uid: credential.user.uid, email: credential.user.email });
    return buildSessionUser(credential.user);
  };

  const logout = useCallback(async () => {
    await forceLogout('manual_logout');
  }, [forceLogout]);

  const value = useMemo(
    () => ({
      currentUser,
      loading,
      login,
      register,
      logout
    }),
    [currentUser, loading, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
};
