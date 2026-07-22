import { create } from 'zustand';
import { User, GoogleAuthProvider, signInWithPopup, linkWithPopup, signInWithCredential } from 'firebase/auth';
import { auth, googleProvider, db, doc, getDoc, setDoc, onAuthStateChanged, sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink, signInAnonymously } from './firebase';

interface AuthState {
  user: User | null;
  ficaStatus: 'NOT_STARTED' | 'PENDING' | 'APPROVED';
  accessToken: string | null;
  isInitializing: boolean;
  isGuest: boolean;
  showAuthModal: boolean;
  showUpgradeModal: boolean;
  login: () => Promise<void>;
  sendMagicLink: (email: string) => Promise<void>;
  checkMagicLink: () => Promise<void>;
  logout: () => Promise<void>;
  setFicaStatus: (status: 'NOT_STARTED' | 'PENDING' | 'APPROVED') => void;
  initialize: () => void;
  continueAsGuest: () => Promise<void>;
  setShowAuthModal: (show: boolean) => void;
  setShowUpgradeModal: (show: boolean) => void;
}

const handleUserDoc = async (user: User) => {
  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);
  
  let ficaStatus: 'NOT_STARTED' | 'PENDING' | 'APPROVED' = 'NOT_STARTED';
  
  if (userSnap.exists()) {
    ficaStatus = userSnap.data().ficaStatus || 'NOT_STARTED';
  } else {
    await setDoc(userRef, {
      email: user.email,
      displayName: user.displayName || user.email?.split('@')[0] || 'User',
      photoURL: user.photoURL,
      ficaStatus: 'NOT_STARTED',
      createdAt: new Date().toISOString()
    });
  }
  return ficaStatus;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  ficaStatus: 'NOT_STARTED',
  accessToken: null,
  isInitializing: true,
  isGuest: false,
  showAuthModal: false,
  showUpgradeModal: false,
  
  continueAsGuest: async () => {
    try {
      const result = await signInAnonymously(auth);
      const user = result.user;
      set({ user, isGuest: true, showAuthModal: false });
    } catch (error) {
      console.error("Anonymous login failed", error);
    }
  },
  setShowAuthModal: (show) => set({ showAuthModal: show }),
  setShowUpgradeModal: (show) => set({ showUpgradeModal: show }),


  login: async () => {
    try {
      const currentUser = auth.currentUser;
      let result;
      if (currentUser && currentUser.isAnonymous) {
        try {
          result = await linkWithPopup(currentUser, googleProvider);
        } catch (error: any) {
          if (error.code === 'auth/credential-already-in-use') {
            const credential = GoogleAuthProvider.credentialFromError(error);
            if (credential) {
              result = await signInWithCredential(auth, credential);
            } else {
              result = await signInWithPopup(auth, googleProvider);
            }
          } else {
            throw error;
          }
        }
      } else {
        result = await signInWithPopup(auth, googleProvider);
      }
      const credential = GoogleAuthProvider.credentialFromResult(result);

      const token = credential?.accessToken || null;
      
      const user = result.user;
      const ficaStatus = await handleUserDoc(user);
      
      set({ user, accessToken: token, ficaStatus, showAuthModal: false, isGuest: false });
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
        console.log('Login popup closed by user');
        return;
      }
      console.error("Login failed", error);
    }
  },
  sendMagicLink: async (email: string) => {
    const actionCodeSettings = {
      url: window.location.origin + '/?magic=true',
      handleCodeInApp: true,
    };
    await sendSignInLinkToEmail(auth, email, actionCodeSettings);
    window.localStorage.setItem('emailForSignIn', email);
  },
  checkMagicLink: async () => {
    if (isSignInWithEmailLink(auth, window.location.href)) {
      let email = window.localStorage.getItem('emailForSignIn');
      if (!email) {
        email = window.prompt('Please provide your email for confirmation');
      }
      if (email) {
        try {
          const result = await signInWithEmailLink(auth, email, window.location.href);
          window.localStorage.removeItem('emailForSignIn');
          const user = result.user;
          const ficaStatus = await handleUserDoc(user);
          set({ user, ficaStatus, showAuthModal: false, isGuest: false });
        } catch (error: any) {
          console.error("Error signing in with email link", error);
          if (error.code === 'auth/operation-not-allowed') {
            alert('Email Link auth is not enabled in Firebase. Please use Google Sign In.');
          } else {
            alert('Failed to sign in with email link. The link may have expired.');
          }
        }
      }
    }
  },
  logout: async () => {
    await auth.signOut();
    set({ user: null, accessToken: null, ficaStatus: 'NOT_STARTED', isGuest: false });
  },
  setFicaStatus: (status) => set({ ficaStatus: status }),
  initialize: () => {
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        if (user.isAnonymous) {
          set({ user, isGuest: true, ficaStatus: 'NOT_STARTED', isInitializing: false });
        } else {
          try {
            const userRef = doc(db, 'users', user.uid);
            const userSnap = await getDoc(userRef);
            let ficaStatus: 'NOT_STARTED' | 'PENDING' | 'APPROVED' = 'NOT_STARTED';
            if (userSnap.exists()) {
              ficaStatus = userSnap.data().ficaStatus || 'NOT_STARTED';
            }
            set({ user, isGuest: false, ficaStatus, isInitializing: false });
          } catch (e) {
            console.error("Failed to load user profile:", e);
            set({ user, isGuest: false, ficaStatus: 'NOT_STARTED', isInitializing: false });
          }
        }
      } else {
        set({ user: null, isInitializing: false, accessToken: null, ficaStatus: 'NOT_STARTED', isGuest: false });
      }
    });
  }
}));
