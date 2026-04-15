import React, { useState } from 'react';
import { 
  MapPin, 
  Search, 
  Filter, 
  Navigation, 
  Star, 
  Clock, 
  Phone,
  Globe,
  ChevronRight,
  X
} from 'lucide-react';
import { cn } from '../lib/utils';

const locations = [
  { 
    id: 1, 
    name: 'Iron Gym Madrid', 
    type: 'Gimnasio', 
    rating: 4.8, 
    reviews: 124, 
    distance: '0.8 km', 
    status: 'Abierto',
    img: 'gym1',
    coords: { top: 25, left: 35 }
  },
  { 
    id: 2, 
    name: 'Parque del Retiro (Zona Calistenia)', 
    type: 'Parque', 
    rating: 4.9, 
    reviews: 850, 
    distance: '1.2 km', 
    status: 'Abierto 24h',
    img: 'park',
    coords: { top: 45, left: 55 }
  },
  { 
    id: 3, 
    name: 'CrossFit Box Central', 
    type: 'Gimnasio', 
    rating: 4.7, 
    reviews: 56, 
    distance: '2.5 km', 
    status: 'Cierra pronto',
    img: 'crossfit',
    coords: { top: 65, left: 45 }
  },
  { 
    id: 4, 
    name: 'Maratón Solidaria Madrid', 
    type: 'Evento', 
    rating: 5.0, 
    reviews: 1200, 
    distance: '3.1 km', 
    status: 'Próximamente',
    img: 'marathon',
    coords: { top: 35, left: 75 }
  },
  { 
    id: 5, 
    name: 'Yoga al Aire Libre', 
    type: 'Evento', 
    rating: 4.6, 
    reviews: 32, 
    distance: '1.5 km', 
    status: 'Mañana 10:00',
    img: 'yoga',
    coords: { top: 55, left: 25 }
  },
];

const MapPage: React.FC = () => {
  const [selectedLocation, setSelectedLocation] = useState<typeof locations[0] | null>(null);
  const [activeFilter, setActiveFilter] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMapLoading, setIsMapLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsMapLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleMyLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          alert('¡Ubicación obtenida con éxito! Centrando mapa en tu posición...');
        },
        (error) => {
          console.error("Error getting location:", error);
          alert('No se pudo obtener tu ubicación. Por favor, asegúrate de dar permisos al navegador.');
        }
      );
    } else {
      alert('La geolocalización no está soportada en tu navegador.');
    }
  };

  const filteredLocations = locations.filter(loc => {
    const matchesFilter = activeFilter === 'Todos' || 
                         (activeFilter === 'Gimnasios' && loc.type === 'Gimnasio') ||
                         (activeFilter === 'Parques' && loc.type === 'Parque') ||
                         (activeFilter === 'Eventos' && loc.type === 'Evento');
    
    const matchesSearch = loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         loc.type.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Explorar</h1>
          <p className="text-gray-400 mt-1">Encuentra los mejores lugares para entrenar cerca de ti.</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleMyLocation}
            className="bg-brand-primary text-black px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-primary/90 transition-colors"
          >
            <Navigation className="w-4 h-4" />
            Mi Ubicación
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        {/* Sidebar / List */}
        <div className="w-full lg:w-80 flex flex-col gap-4 overflow-y-auto pr-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Buscar lugares..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-sm focus:outline-none focus:border-brand-primary/50"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {['Todos', 'Gimnasios', 'Parques', 'Eventos'].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all",
                  activeFilter === filter 
                    ? "bg-brand-primary text-black" 
                    : "bg-white/5 border border-white/10 text-gray-400 hover:text-white"
                )}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredLocations.length > 0 ? (
              filteredLocations.map((loc) => (
                <div 
                  key={loc.id}
                  onClick={() => setSelectedLocation(loc)}
                  className={cn(
                    "glass-card p-4 cursor-pointer transition-all hover:border-brand-primary/30 group",
                    selectedLocation?.id === loc.id && "border-brand-primary/50 bg-brand-primary/5"
                  )}
                >
                  <div className="flex gap-4">
                    <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0">
                      <img 
                        src={`https://picsum.photos/seed/${loc.img}/100/100`} 
                        alt={loc.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-brand-primary uppercase tracking-wider">{loc.type}</span>
                        <span className="text-[10px] text-gray-400">{loc.distance}</span>
                      </div>
                      <h4 className="font-bold text-sm truncate mt-0.5">{loc.name}</h4>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                        <span className="text-xs font-medium">{loc.rating}</span>
                        <span className="text-[10px] text-gray-500">({loc.reviews})</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 text-sm">No se encontraron lugares.</p>
              </div>
            )}
          </div>
        </div>

        {/* Map Area */}
        <div className="flex-1 relative glass-card overflow-hidden min-h-[400px]">
          {isMapLoading && (
            <div className="absolute inset-0 z-50 bg-brand-accent flex flex-col items-center justify-center gap-4">
              <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm font-bold text-brand-primary animate-pulse uppercase tracking-widest">Cargando Mapa...</p>
            </div>
          )}
          
          {/* Mock Map Background */}
          <div className="absolute inset-0 bg-[#1a1a1a]">
            {/* Using a high-quality dark map texture/image */}
            <img 
              src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&q=80&w=2000" 
              alt="Map Background" 
              className="w-full h-full object-cover opacity-40 grayscale contrast-125"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/40"></div>
            
            {/* Grid Overlay for technical look */}
            <div className="absolute inset-0 opacity-10" style={{ 
              backgroundImage: 'linear-gradient(#CCFF00 1px, transparent 1px), linear-gradient(90deg, #CCFF00 1px, transparent 1px)', 
              backgroundSize: '40px 40px' 
            }}></div>
            
            {/* Mock Markers */}
            {filteredLocations.map((loc) => (
              <div 
                key={loc.id}
                className="absolute cursor-pointer group z-10"
                style={{ 
                  top: `${loc.coords.top}%`, 
                  left: `${loc.coords.left}%` 
                }}
                onClick={() => setSelectedLocation(loc)}
              >
                <div className={cn(
                  "relative flex items-center justify-center transition-all duration-500",
                  selectedLocation?.id === loc.id ? "scale-110" : "hover:scale-110"
                )}>
                  {/* Pulse Effect for selected */}
                  {selectedLocation?.id === loc.id && (
                    <div className="absolute inset-0 bg-brand-primary/40 rounded-full animate-ping"></div>
                  )}
                  
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300",
                    selectedLocation?.id === loc.id 
                      ? "bg-brand-primary border-white shadow-[0_0_20px_rgba(204,255,0,0.6)]" 
                      : "bg-brand-accent border-brand-primary/50"
                  )}>
                    <MapPin className={cn("w-5 h-5", selectedLocation?.id === loc.id ? "text-black" : "text-brand-primary")} />
                  </div>
                </div>
                
                <div className={cn(
                  "absolute top-full mt-3 left-1/2 -translate-x-1/2 bg-black/90 backdrop-blur-md px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap border border-white/10 transition-all duration-300",
                  selectedLocation?.id === loc.id ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 group-hover:opacity-100 group-hover:translate-y-0"
                )}>
                  <div className="flex items-center gap-2">
                    <span className="text-brand-primary">{loc.rating} ★</span>
                    {loc.name}
                  </div>
                </div>
              </div>
            ))}

            {/* User Location Marker */}
            {userLocation && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                <div className="relative flex items-center justify-center">
                  <div className="absolute inset-0 bg-blue-500/40 rounded-full animate-ping scale-150"></div>
                  <div className="w-6 h-6 bg-blue-500 border-2 border-white rounded-full shadow-[0_0_15px_rgba(59,130,246,0.8)]"></div>
                </div>
              </div>
            )}
          </div>

          {/* Location Details Overlay */}
          {selectedLocation && (
            <div className="absolute bottom-6 left-6 right-6 lg:left-auto lg:right-6 lg:w-96 animate-in slide-in-from-bottom-4 duration-300">
              <div className="bg-brand-accent/90 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl">
                <button 
                  onClick={() => setSelectedLocation(null)}
                  className="absolute top-4 right-4 p-1 rounded-full hover:bg-white/10 text-gray-400"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex gap-4 mb-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                    <img 
                      src={`https://picsum.photos/seed/${selectedLocation.img}/200/200`} 
                      alt={selectedLocation.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-brand-primary uppercase tracking-widest">{selectedLocation.type}</span>
                    <h3 className="text-xl font-bold mt-1">{selectedLocation.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm font-bold">{selectedLocation.rating}</span>
                      </div>
                      <span className="text-xs text-gray-400">({selectedLocation.reviews} reseñas)</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <Clock className="w-4 h-4 text-brand-primary" />
                    <span>{selectedLocation.status}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <Navigation className="w-4 h-4 text-brand-primary" />
                    <span>{selectedLocation.distance}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={() => alert(`Iniciando navegación a ${selectedLocation.name}...`)}
                    className="flex-1 bg-brand-primary text-black font-bold py-3 rounded-xl hover:bg-brand-primary/90 transition-colors"
                  >
                    Cómo llegar
                  </button>
                  <button 
                    onClick={() => alert('Llamando al establecimiento...')}
                    className="p-3 bg-white/5 border border-white/10 rounded-xl text-white hover:bg-white/10 transition-colors"
                  >
                    <Phone className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => alert('Abriendo sitio web...')}
                    className="p-3 bg-white/5 border border-white/10 rounded-xl text-white hover:bg-white/10 transition-colors"
                  >
                    <Globe className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MapPage;
