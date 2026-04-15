import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Dumbbell, 
  Users, 
  MapPin, 
  MessageSquare, 
  User,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { cn } from '../lib/utils';
import { auth } from '../firebase';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Dumbbell, label: 'Entrenamiento', path: '/training' },
  { icon: Users, label: 'Comunidad', path: '/community' },
  { icon: MapPin, label: 'Explorar', path: '/map' },
  { icon: MessageSquare, label: 'AI Coach', path: '/chat' },
  { icon: User, label: 'Perfil', path: '/profile' },
];

const Sidebar: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await auth.signOut();
      navigate('/');
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <aside className="w-20 lg:w-64 bg-brand-accent border-r border-white/10 flex flex-col transition-all duration-300">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-brand-primary rounded-xl flex items-center justify-center shrink-0">
          <Dumbbell className="text-black w-6 h-6" />
        </div>
        <span className="text-xl font-display font-bold hidden lg:block tracking-tight">
          FIT<span className="text-brand-primary">NOVA</span>
        </span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "flex items-center gap-4 px-3 py-3 rounded-xl transition-all duration-200 group",
              isActive 
                ? "bg-brand-primary text-black" 
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <item.icon className="w-6 h-6 shrink-0" />
            <span className="font-medium hidden lg:block">{item.label}</span>
            {/* Tooltip for mobile/collapsed */}
            <div className="lg:hidden absolute left-20 bg-brand-accent border border-white/10 px-2 py-1 rounded text-xs invisible group-hover:visible whitespace-nowrap z-50">
              {item.label}
            </div>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-4 px-3 py-3 rounded-xl text-gray-400 hover:bg-red-500/10 hover:text-red-500 transition-all duration-200 group"
        >
          <LogOut className="w-6 h-6 shrink-0" />
          <span className="font-medium hidden lg:block">Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
