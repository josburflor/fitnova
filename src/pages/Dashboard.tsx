import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, 
  Flame, 
  Clock, 
  Target,
  Play,
  ArrowUpRight,
  Calendar
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { auth, db, doc, onSnapshot } from '../firebase';

const data = [
  { name: 'Lun', calories: 2100 },
  { name: 'Mar', calories: 1800 },
  { name: 'Mie', calories: 2400 },
  { name: 'Jue', calories: 2000 },
  { name: 'Vie', calories: 2800 },
  { name: 'Sab', calories: 1500 },
  { name: 'Dom', calories: 1200 },
];

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState(auth.currentUser?.displayName?.split(' ')[0] || 'Atleta');
  
  useEffect(() => {
    if (!auth.currentUser) return;
    const unsubscribe = onSnapshot(doc(db, 'users', auth.currentUser.uid), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.displayName) {
          setUserName(data.displayName.split(' ')[0]);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">¡Hola, {userName}! 👋</h1>
          <p className="text-gray-400 mt-1">Hoy es un gran día para superar tus límites.</p>
        </div>
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-2">
          <Calendar className="text-brand-primary w-5 h-5" />
          <span className="text-sm font-medium">
            {new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Flame, label: 'Calorías', value: '1,240', unit: 'kcal', color: 'text-orange-500', bg: 'bg-orange-500/10', detail: 'Has quemado un 15% más que ayer.' },
          { icon: Clock, label: 'Tiempo', value: '45', unit: 'min', color: 'text-blue-500', bg: 'bg-blue-500/10', detail: 'Tu sesión promedio es de 38 minutos.' },
          { icon: Target, label: 'Pasos', value: '8,432', unit: 'pasos', color: 'text-brand-primary', bg: 'bg-brand-primary/10', detail: '¡Casi llegas a tu meta de 10,000!' },
          { icon: TrendingUp, label: 'Progreso', value: '+12%', unit: 'semanal', color: 'text-green-500', bg: 'bg-green-500/10', detail: 'Tu fuerza ha aumentado notablemente.' },
        ].map((stat, i) => (
          <div 
            key={i} 
            onClick={() => alert(`${stat.label}: ${stat.value} ${stat.unit}\n${stat.detail}`)}
            className="glass-card p-5 flex items-center gap-4 cursor-pointer hover:bg-white/5 transition-all"
          >
            <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">{stat.label}</p>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-bold">{stat.value}</span>
                <span className="text-xs text-gray-500">{stat.unit}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Chart */}
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold">Actividad Semanal</h3>
            <select className="bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-xs focus:outline-none">
              <option>Esta semana</option>
              <option>Mes pasado</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorCal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#CCFF00" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#CCFF00" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 12 }}
                  dy={10}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ color: '#CCFF00' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="calories" 
                  stroke="#CCFF00" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorCal)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Next Workouts */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold">Próximos Retos</h3>
            <button 
              onClick={() => navigate('/training')}
              className="text-brand-primary text-xs font-semibold hover:underline"
            >
              Ver todos
            </button>
          </div>
          <div className="space-y-4">
            {[
              { title: 'HIIT Cuerpo Completo', time: '18:00', duration: '45 min', difficulty: 'Intermedio', img: 'fitness' },
              { title: 'Flujo de Yoga', time: 'Mañana, 08:00', duration: '30 min', difficulty: 'Principiante', img: 'yoga' },
              { title: 'Poder de Piernas', time: 'Jueves, 17:30', duration: '60 min', difficulty: 'Avanzado', img: 'gym' },
            ].map((workout, i) => (
              <div 
                key={i} 
                className="group cursor-pointer"
                onClick={() => navigate('/training')}
              >
                <div className="flex gap-4 p-3 rounded-xl hover:bg-white/5 transition-all">
                  <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0">
                    <img 
                      src={`https://picsum.photos/seed/${workout.img}/100/100`} 
                      alt={workout.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate">{workout.title}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                      <Clock className="w-3 h-3" />
                      <span>{workout.time} • {workout.duration}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-gray-300">
                        {workout.difficulty}
                      </span>
                      <Play className="w-4 h-4 text-brand-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
