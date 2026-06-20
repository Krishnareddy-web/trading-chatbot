import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInWithPopup
} from 'firebase/auth';
import { auth, db, googleProvider } from '../firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import WalletLoader from '../WalletLoader';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sign up with Email and Password
  const signup = async (email, password, username) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    try {
      // Save user profile to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        username: username,
        email: email,
        createdAt: new Date().toISOString()
      });
    } catch (err) {
      console.warn("Could not save to Firestore (might be blocked by adblocker), but signup succeeded:", err);
    }
    
    return userCredential;
  };

  // Log in with Email and Password
  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  // Log out
  const logout = () => {
    return signOut(auth);
  };

  // Sign in with Google
  const loginWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Run Firestore check in the background so it doesn't block the UI
    (async () => {
      try {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            username: user.displayName || 'Google User',
            email: user.email,
            createdAt: new Date().toISOString()
          });
        }
      } catch (err) {
        console.warn("Could not connect to Firestore, but Google login succeeded:", err);
      }
    })();
    
    return result;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Set user immediately for instant UI update
        setCurrentUser(user);
        setLoading(false);
        
        // Fetch additional user data from Firestore in the background
        try {
          const userRef = doc(db, 'users', user.uid);
          const userSnap = await getDoc(userRef);
          
          if (userSnap.exists()) {
            setCurrentUser(prev => ({ ...prev, ...userSnap.data() }));
          }
        } catch (err) {
          console.error("Error fetching user data:", err);
        }
      } else {
        setCurrentUser(null);
        setLoading(false);
      }
    });

    // Add a fallback timeout just in case Firebase takes too long
    const fallbackTimer = setTimeout(() => {
       setLoading(false);
    }, 5000);

    return () => {
        unsubscribe();
        clearTimeout(fallbackTimer);
    };
  }, []);

  const value = {
    currentUser,
    signup,
    login,
    logout,
    loginWithGoogle
  };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
          <div className="flex h-screen bg-[#050505] items-center justify-center">
              <WalletLoader />
          </div>
      ) : children}
    </AuthContext.Provider>
  );
};
