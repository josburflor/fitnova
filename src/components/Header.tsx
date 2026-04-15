import React, { useState, useEffect } from 'react';
import { Search, Bell } from 'lucide-react';
import { auth, db, doc, onSnapshot } from '../firebase';

const Header: React.FC = () => {
  const [userData, setUserData] = useState({
    displayName: auth.currentUser?.displayName || 'Atleta',
    photoURL: auth.currentUser?.photoURL || '',
    level: 1
  });

  useEffect(() => {
    if (!auth.currentUser) return;

    const unsubscribe = onSnapshot(doc(db, 'users', auth.currentUser.uid), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData({
          displayName: data.displayName || 'Atleta',
          photoURL: data.photoURL || '',
          level: data.level || 1
        });
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <header className="h-20 border-b border-white/10 bg-black/50 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Buscar entrenamientos, amigos..." 
            className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:border-brand-primary/50 transition-colors"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-all relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-brand-primary rounded-full border-2 border-black"></span>
        </button>
        
        <div className="flex items-center gap-3 pl-4 border-l border-white/10">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium">{userData.displayName}</p>
            <p className="text-xs text-gray-400">Nivel {userData.level} • Pro</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-primary to-green-400 p-0.5">
            <img 
              src={userData.photoURL || "https://picsum.photos/seed/alex/100/100"} 
              alt="Avatar" 
              className="w-full h-full rounded-full object-cover border-2 border-black"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
