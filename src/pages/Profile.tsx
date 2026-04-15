import React, { useState, useEffect, useRef } from 'react';
import { Settings, Edit2, Award, MapPin, X, Save, Camera, Image as ImageIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { auth, db, handleFirestoreError, OperationType, doc, onSnapshot, updateDoc } from '../firebase';

interface UserProfile {
  displayName: string;
  email: string;
  photoURL: string;
  bannerURL?: string;
  bio?: string;
  location?: string;
  level: number;
  stats: {
    weight: number;
    height: number;
    bodyFat: number;
  };
  createdAt: any;
}

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [selectedAchievement, setSelectedAchievement] = useState<any>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(124);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const [editData, setEditData] = useState({
    displayName: '',
    photoURL: '',
    bannerURL: '',
    bio: '',
    location: '',
    weight: 0,
    height: 0,
    bodyFat: 0
  });

  useEffect(() => {
    if (!auth.currentUser) return;

    const path = `users/${auth.currentUser.uid}`;
    const unsubscribe = onSnapshot(doc(db, path), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as UserProfile;
        setProfile(data);
        setEditData({
          displayName: data.displayName || '',
          photoURL: data.photoURL || '',
          bannerURL: data.bannerURL || '',
          bio: data.bio || '',
          location: data.location || 'Madrid, ES',
          weight: data.stats?.weight || 0,
          height: data.stats?.height || 0,
          bodyFat: data.stats?.bodyFat || 0
        });
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });

    return () => unsubscribe();
  }, []);

  const handleSaveProfile = async () => {
    if (!auth.currentUser) return;
    const path = `users/${auth.currentUser.uid}`;
    try {
      await updateDoc(doc(db, path), {
        displayName: editData.displayName,
        photoURL: editData.photoURL,
        bannerURL: editData.bannerURL,
        bio: editData.bio,
        location: editData.location,
        stats: {
          weight: Number(editData.weight),
          height: Number(editData.height),
          bodyFat: Number(editData.bodyFat)
        }
      });
      setIsEditModalOpen(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'photo' | 'banner') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        if (type === 'photo') {
          setEditData(prev => ({ ...prev, photoURL: result }));
        } else {
          setEditData(prev => ({ ...prev, bannerURL: result }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFollow = () => {
    setIsFollowing(!isFollowing);
    setFollowersCount(prev => isFollowing ? prev - 1 : prev + 1);
    alert(isFollowing ? 'Has dejado de seguir a este atleta.' : '¡Ahora sigues a este atleta!');
  };

  const handleShare = async () => {
    const shareData = {
      title: 'Perfil de FitNova',
      text: `¡Mira el perfil de ${userData.displayName} en FitNova!`,
      url: window.location.href
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert('¡Enlace de perfil copiado al portapapeles!');
      }
    } catch (err) {
      console.error('Error al compartir:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  const userData = profile || {
    displayName: auth.currentUser?.displayName || 'Usuario',
    photoURL: auth.currentUser?.photoURL || '',
    bannerURL: '',
    bio: 'Sin descripción.',
    location: 'Madrid, ES',
    level: 1,
    stats: { weight: 0, height: 0, bodyFat: 0 }
  };

  return (
    <div className="animate-in fade-in duration-700">
      <div className="glass-card overflow-hidden">
        <div className="h-48 relative overflow-hidden group">
          <img 
            src={userData.bannerURL || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=2000"} 
            alt="Banner"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          
          <button 
            onClick={() => setIsEditModalOpen(true)}
            className="absolute top-4 right-14 p-2 bg-black/50 backdrop-blur-md rounded-full border border-white/10 hover:bg-black/70 transition-all"
            title="Editar Banner"
          >
            <ImageIcon className="w-5 h-5" />
          </button>

          <button 
            onClick={() => setIsSettingsModalOpen(true)}
            className="absolute top-4 right-4 p-2 bg-black/50 backdrop-blur-md rounded-full border border-white/10 hover:bg-black/70 transition-all"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
        <div className="px-8 pb-8">
          <div className="relative -mt-16 mb-6">
            <img 
              src={userData.photoURL || "https://picsum.photos/seed/alex/200/200"} 
              alt="Profile" 
              className="w-32 h-32 rounded-3xl object-cover border-4 border-black shadow-2xl"
              referrerPolicy="no-referrer"
            />
            <button 
              onClick={() => setIsEditModalOpen(true)}
              className="absolute bottom-0 right-0 p-2 bg-brand-primary text-black rounded-xl border-4 border-black hover:scale-110 transition-transform"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold">{userData.displayName}</h1>
              <p className="text-gray-300 mt-2 max-w-lg">{userData.bio || 'Sin descripción.'}</p>
              <div className="flex items-center gap-4 mt-4 text-gray-400 text-sm">
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" /> {userData.location || 'Madrid, ES'}
                </span>
                <span>Nivel {userData.level}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={handleFollow}
                className={cn(
                  "font-bold px-8 py-2 rounded-2xl transition-all active:scale-95",
                  isFollowing 
                    ? "bg-white/10 text-white border border-white/20 hover:bg-white/20" 
                    : "bg-brand-primary text-black hover:bg-brand-primary/90"
                )}
              >
                {isFollowing ? 'Siguiendo' : 'Seguir'}
              </button>
              <button 
                onClick={handleShare}
                className="bg-white/5 border border-white/10 text-white font-bold px-8 py-2 rounded-2xl hover:bg-white/10 transition-all active:scale-95"
              >
                Compartir
              </button>
              <div 
                onClick={() => alert('Lista de Seguidores:\nPróximamente podrás ver quién te sigue.')}
                className="text-center px-6 py-2 bg-white/5 rounded-2xl border border-white/10 cursor-pointer hover:bg-white/10 transition-all"
              >
                <p className="text-xl font-bold">{followersCount}</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest">Seguidores</p>
              </div>
              <div 
                onClick={() => alert('Lista de Siguiendo:\nPróximamente podrás ver a quién sigues.')}
                className="text-center px-6 py-2 bg-white/5 rounded-2xl border border-white/10 cursor-pointer hover:bg-white/10 transition-all"
              >
                <p className="text-xl font-bold">86</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest">Siguiendo</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="glass-card p-6">
            <h3 className="font-bold mb-4">Logros Recientes</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { name: 'Guerrero HIIT', description: 'Completaste 10 sesiones de HIIT de alta intensidad.', date: '12 Mar 2024' },
                { name: 'Madrugador', description: 'Entrenaste antes de las 7:00 AM por 5 días seguidos.', date: '05 Abr 2024' },
                { name: 'Racha 7 Días', description: 'Mantuviste tu actividad física durante una semana completa.', date: 'Hoy' },
                { name: 'Poder Puro', description: 'Levantaste más de 100kg en press de banca.', date: '28 Feb 2024' },
              ].map((achievement, i) => (
                <div 
                  key={i} 
                  onClick={() => setSelectedAchievement(achievement)}
                  className="flex flex-col items-center gap-2 p-4 bg-white/5 rounded-2xl border border-white/10 group cursor-pointer hover:border-brand-primary/50 transition-all"
                >
                  <div className="w-12 h-12 rounded-full bg-brand-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Award className="w-6 h-6 text-brand-primary" />
                  </div>
                  <p className="text-[10px] font-bold text-center uppercase">{achievement.name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">Estadísticas Vitales</h3>
          <div className="space-y-4">
            {[
              { label: 'Peso', value: `${userData.stats?.weight || 0} kg` },
              { label: 'Altura', value: `${userData.stats?.height || 0} cm` },
              { label: 'Grasa Corporal', value: `${userData.stats?.bodyFat || 0}%` },
              { label: 'Masa Muscular', value: '64 kg' },
            ].map((stat, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                <span className="text-sm text-gray-400">{stat.label}</span>
                <span className="font-bold">{stat.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="glass-card w-full max-w-lg p-8 relative animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setIsEditModalOpen(false)}
              className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold mb-6">Editar Perfil</h2>
            
            <div className="space-y-4">
              <div className="flex gap-4 mb-6">
                <div className="flex-1">
                  <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Foto de Perfil</label>
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-white/5 border border-white/10 shrink-0">
                      <img 
                        src={editData.photoURL || "https://picsum.photos/seed/alex/200/200"} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button 
                      onClick={() => photoInputRef.current?.click()}
                      className="flex-1 bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold py-2 rounded-lg transition-all flex items-center justify-center gap-2"
                    >
                      <Camera className="w-4 h-4" />
                      Subir Foto
                    </button>
                    <input 
                      type="file" 
                      ref={photoInputRef}
                      onChange={(e) => handleFileChange(e, 'photo')}
                      className="hidden" 
                      accept="image/*"
                    />
                  </div>
                </div>
                <div className="flex-1">
                  <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Banner</label>
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-white/5 border border-white/10 shrink-0">
                      <img 
                        src={editData.bannerURL || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=2000"} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button 
                      onClick={() => bannerInputRef.current?.click()}
                      className="flex-1 bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold py-2 rounded-lg transition-all flex items-center justify-center gap-2"
                    >
                      <ImageIcon className="w-4 h-4" />
                      Subir Banner
                    </button>
                    <input 
                      type="file" 
                      ref={bannerInputRef}
                      onChange={(e) => handleFileChange(e, 'banner')}
                      className="hidden" 
                      accept="image/*"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Nombre</label>
                  <input 
                    type="text" 
                    value={editData.displayName}
                    onChange={(e) => setEditData({...editData, displayName: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-brand-primary/50"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Ubicación</label>
                  <input 
                    type="text" 
                    value={editData.location}
                    onChange={(e) => setEditData({...editData, location: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-brand-primary/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">URL Foto Perfil (Opcional)</label>
                  <input 
                    type="text" 
                    value={editData.photoURL}
                    onChange={(e) => setEditData({...editData, photoURL: e.target.value})}
                    placeholder="https://..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-brand-primary/50"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">URL Banner (Opcional)</label>
                  <input 
                    type="text" 
                    value={editData.bannerURL}
                    onChange={(e) => setEditData({...editData, bannerURL: e.target.value})}
                    placeholder="https://..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-brand-primary/50"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Descripción / Bio</label>
                <textarea 
                  value={editData.bio}
                  onChange={(e) => setEditData({...editData, bio: e.target.value})}
                  rows={3}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-brand-primary/50 resize-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Peso (kg)</label>
                  <input 
                    type="number" 
                    value={editData.weight}
                    onChange={(e) => setEditData({...editData, weight: Number(e.target.value)})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-brand-primary/50"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Altura (cm)</label>
                  <input 
                    type="number" 
                    value={editData.height}
                    onChange={(e) => setEditData({...editData, height: Number(e.target.value)})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-brand-primary/50"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">% Grasa</label>
                  <input 
                    type="number" 
                    value={editData.bodyFat}
                    onChange={(e) => setEditData({...editData, bodyFat: Number(e.target.value)})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-brand-primary/50"
                  />
                </div>
              </div>
            </div>

            <button 
              onClick={handleSaveProfile}
              className="w-full bg-brand-primary text-black font-bold py-4 rounded-2xl mt-8 flex items-center justify-center gap-2 hover:bg-brand-primary/90 transition-all active:scale-95"
            >
              <Save className="w-5 h-5" />
              Guardar Cambios
            </button>
          </div>
        </div>
      )}
      {/* Achievement Detail Modal */}
      {selectedAchievement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="glass-card w-full max-w-sm p-8 text-center relative animate-in zoom-in-95 duration-300">
            <button 
              onClick={() => setSelectedAchievement(null)}
              className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-20 h-20 bg-brand-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Award className="w-10 h-10 text-brand-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-2">{selectedAchievement.name}</h2>
            <p className="text-brand-primary text-xs font-bold uppercase tracking-widest mb-4">Logro Desbloqueado</p>
            <p className="text-gray-300 text-sm mb-6">{selectedAchievement.description}</p>
            <div className="bg-white/5 rounded-xl p-3 border border-white/10">
              <p className="text-[10px] text-gray-500 uppercase tracking-widest">Obtenido el</p>
              <p className="font-bold">{selectedAchievement.date}</p>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="glass-card w-full max-w-md p-8 relative animate-in zoom-in-95 duration-300">
            <button 
              onClick={() => setIsSettingsModalOpen(false)}
              className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold mb-6">Configuración</h2>
            
            <div className="space-y-2">
              {[
                { label: 'Notificaciones', desc: 'Gestionar alertas y recordatorios' },
                { label: 'Privacidad', desc: 'Quién puede ver tu actividad' },
                { label: 'Seguridad', desc: 'Cambiar contraseña y accesos' },
                { label: 'Idioma', desc: 'Español (España)' },
                { label: 'Ayuda y Soporte', desc: 'Contactar con el equipo' },
              ].map((item, i) => (
                <button 
                  key={i}
                  onClick={() => alert(`Ajustes de ${item.label}:\nEsta función estará disponible en la próxima actualización.`)}
                  className="w-full flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-all text-left group"
                >
                  <div>
                    <p className="font-bold text-sm">{item.label}</p>
                    <p className="text-[10px] text-gray-500">{item.desc}</p>
                  </div>
                  <Settings className="w-4 h-4 text-gray-500 group-hover:text-brand-primary transition-colors" />
                </button>
              ))}
            </div>

            <button 
              onClick={() => auth.signOut()}
              className="w-full bg-red-500/10 text-red-500 font-bold py-4 rounded-2xl mt-8 hover:bg-red-500/20 transition-all"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
