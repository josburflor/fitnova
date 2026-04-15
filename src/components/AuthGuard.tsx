import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { auth, db, signInWithGoogle, handleFirestoreError, OperationType, onAuthStateChanged, doc, getDoc, setDoc, serverTimestamp } from '../firebase';
import { Dumbbell, Chrome } from 'lucide-react';

interface AuthGuardProps {
  children: React.ReactNode;
}

const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Sync user profile to Firestore
        const userRef = doc(db, 'users', firebaseUser.uid);
        try {
          const userDoc = await getDoc(userRef);
          if (!userDoc.exists()) {
            await setDoc(userRef, {
              uid: firebaseUser.uid,
              displayName: firebaseUser.displayName,
              email: firebaseUser.email,
              photoURL: firebaseUser.photoURL,
              level: 1,
              stats: {
                weight: 0,
                height: 0,
                bodyFat: 0
              },
              createdAt: serverTimestamp()
            });
          }
        } catch (error) {
          // We don't want to block the app if profile sync fails (e.g. during setup)
          // but we should log it
          console.error("Error syncing user profile:", error);
        }
      }
      setUser(firebaseUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-screen bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-brand-primary rounded-2xl flex items-center justify-center animate-pulse">
            <Dumbbell className="text-black w-8 h-8" />
          </div>
          <p className="text-gray-400 font-medium animate-pulse">Cargando FitNova...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-screen bg-black flex items-center justify-center p-6">
        <div className="max-w-md w-full glass-card p-8 text-center relative overflow-hidden">
          {/* Background Glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-brand-primary/10 rounded-full blur-3xl -mt-32"></div>
          
          <div className="w-20 h-20 bg-brand-primary rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(204,255,0,0.3)]">
            <Dumbbell className="text-black w-10 h-10" />
          </div>
          
          <h1 className="text-4xl font-display font-bold mb-2 tracking-tight">
            FIT<span className="text-brand-primary">NOVA</span>
          </h1>
          <p className="text-gray-400 mb-8">Tu nueva experiencia fitness comienza aquí.</p>
          
          <button 
            onClick={signInWithGoogle}
            className="w-full bg-white text-black font-bold py-4 rounded-2xl flex items-center justify-center gap-3 hover:bg-gray-100 transition-all active:scale-95"
          >
            <Chrome className="w-5 h-5" />
            Continuar con Google
          </button>
          
          <p className="text-[10px] text-gray-500 mt-8">
            Al continuar, aceptas nuestros Términos de Servicio y Política de Privacidad.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AuthGuard;
