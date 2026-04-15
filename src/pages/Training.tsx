import React, { useState, useEffect, useRef } from 'react';
import { Play, Clock, Flame, ChevronRight, ArrowLeft, CheckCircle2, Pause, RotateCcw, SkipForward } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface Workout {
  id: number;
  title: string;
  duration: string;
  level: string;
  calories: string;
  image: string;
  exercises: string[];
}

const workouts: Workout[] = [
  {
    id: 1,
    title: 'Fuerza Explosiva',
    duration: '45 min',
    level: 'Intermedio',
    calories: '450 kcal',
    image: 'powerlifting',
    exercises: ['Sentadillas con salto', 'Flexiones explosivas', 'Burpees', 'Mountain Climbers']
  },
  {
    id: 2,
    title: 'HIIT Cardio Quemagrasa',
    duration: '30 min',
    level: 'Avanzado',
    calories: '600 kcal',
    image: 'sprint',
    exercises: ['Sprints', 'Jumping Jacks', 'Plancha dinámica', 'Zancadas alternas']
  },
  {
    id: 3,
    title: 'Core & Estabilidad',
    duration: '20 min',
    level: 'Principiante',
    calories: '200 kcal',
    image: 'abs',
    exercises: ['Plancha frontal', 'Bicho muerto', 'Puente de glúteo', 'Superman']
  },
  {
    id: 4,
    title: 'Yoga Flow Mañanero',
    duration: '25 min',
    level: 'Todos',
    calories: '150 kcal',
    image: 'yoga-pose',
    exercises: ['Saludo al sol', 'Guerrero I', 'Perro boca abajo', 'Cobra']
  },
  {
    id: 5,
    title: 'Poder Tren Superior',
    duration: '50 min',
    level: 'Intermedio',
    calories: '400 kcal',
    image: 'bodybuilder',
    exercises: ['Dominadas', 'Press militar', 'Fondos en paralelas', 'Remo con mancuerna']
  },
  {
    id: 6,
    title: 'Movilidad Articular',
    duration: '15 min',
    level: 'Principiante',
    calories: '80 kcal',
    image: 'stretching',
    exercises: ['Rotación de cadera', 'Gato-Camello', 'Apertura de pecho', 'Círculos de hombros']
  }
];

const EXERCISE_DURATION = 45; // seconds

const Training: React.FC = () => {
  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(null);
  const [isStarted, setIsStarted] = useState(false);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(EXERCISE_DURATION);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isStarted && !isPaused && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleNextExercise();
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isStarted, isPaused, timeLeft]);

  const handleStartWorkout = (workout: Workout) => {
    setActiveWorkout(workout);
    setIsStarted(true);
    setCurrentExerciseIndex(0);
    setTimeLeft(EXERCISE_DURATION);
    setIsPaused(false);
  };

  const handleNextExercise = () => {
    if (activeWorkout && currentExerciseIndex < activeWorkout.exercises.length - 1) {
      setCurrentExerciseIndex(prev => prev + 1);
      setTimeLeft(EXERCISE_DURATION);
      setIsPaused(false);
    } else {
      // Workout finished
      setIsStarted(false);
      setActiveWorkout(null);
      alert('¡Entrenamiento completado! ¡Buen trabajo!');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const togglePause = () => setIsPaused(!isPaused);
  const restartExercise = () => setTimeLeft(EXERCISE_DURATION);

  if (isStarted && activeWorkout) {
    const progress = ((EXERCISE_DURATION - timeLeft) / EXERCISE_DURATION) * 100;

    return (
      <div className="h-full flex flex-col animate-in slide-in-from-right duration-500">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsStarted(false)}
              className="p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-2xl font-bold">{activeWorkout.title}</h2>
              <p className="text-sm text-gray-400">Ejercicio {currentExerciseIndex + 1} de {activeWorkout.exercises.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-brand-primary/10 px-4 py-2 rounded-xl border border-brand-primary/20">
            <Flame className="w-4 h-4 text-brand-primary" />
            <span className="text-sm font-bold text-brand-primary">{activeWorkout.calories}</span>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center gap-8">
          <div className="w-full max-w-3xl aspect-video rounded-[2.5rem] bg-brand-accent border border-white/10 flex items-center justify-center relative overflow-hidden shadow-2xl shadow-brand-primary/5">
            <AnimatePresence mode="wait">
              <motion.img 
                key={currentExerciseIndex}
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 0.4, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5 }}
                src={`https://picsum.photos/seed/${activeWorkout.image}-${currentExerciseIndex}/1200/675`} 
                alt="Exercise" 
                className="absolute inset-0 w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </AnimatePresence>
            
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"></div>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-12">
              <motion.div
                key={currentExerciseIndex}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="mb-8"
              >
                <h3 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter mb-2 drop-shadow-2xl">
                  {activeWorkout.exercises[currentExerciseIndex]}
                </h3>
                <div className="h-1.5 w-24 bg-brand-primary mx-auto rounded-full shadow-[0_0_15px_rgba(204,255,0,0.5)]"></div>
              </motion.div>

              <div className="relative flex items-center justify-center">
                {/* Circular Progress (SVG) */}
                <svg className="w-48 h-48 -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-white/10"
                  />
                  <motion.circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={553}
                    initial={{ strokeDashoffset: 553 }}
                    animate={{ strokeDashoffset: 553 - (553 * progress) / 100 }}
                    className="text-brand-primary"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-mono font-black text-white tracking-tighter">
                    {formatTime(timeLeft)}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mt-1">Segundos</span>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full max-w-md flex flex-col gap-4">
            <div className="flex gap-4">
              <button 
                onClick={restartExercise}
                className="flex-1 bg-white/5 border border-white/10 p-4 rounded-2xl hover:bg-white/10 transition-all flex items-center justify-center"
                title="Reiniciar ejercicio"
              >
                <RotateCcw className="w-6 h-6" />
              </button>
              <button 
                onClick={togglePause}
                className="flex-[2] bg-white text-black font-black p-4 rounded-2xl text-xl hover:bg-gray-200 transition-all flex items-center justify-center gap-3"
              >
                {isPaused ? <><Play className="w-6 h-6 fill-current" /> Continuar</> : <><Pause className="w-6 h-6 fill-current" /> Pausar</>}
              </button>
              <button 
                onClick={handleNextExercise}
                className="flex-1 bg-white/5 border border-white/10 p-4 rounded-2xl hover:bg-white/10 transition-all flex items-center justify-center"
                title="Saltar ejercicio"
              >
                <SkipForward className="w-6 h-6" />
              </button>
            </div>

            <button 
              onClick={handleNextExercise}
              className="w-full bg-brand-primary text-black font-black py-5 rounded-2xl text-xl hover:bg-brand-primary/90 transition-all active:scale-95 flex items-center justify-center gap-3 shadow-lg shadow-brand-primary/20"
            >
              {currentExerciseIndex < activeWorkout.exercises.length - 1 ? (
                <>Siguiente Ejercicio <ChevronRight className="w-6 h-6" /></>
              ) : (
                <>Finalizar Entrenamiento <CheckCircle2 className="w-6 h-6" /></>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Entrenamiento</h1>
          <p className="text-gray-400 mt-1">Explora rutinas personalizadas y sigue tu progreso.</p>
        </div>
        <div className="flex items-center gap-3">
          <div 
            onClick={() => alert('¡Increíble!\nLlevas 12 días seguidos entrenando. ¡No rompas la racha!')}
            className="bg-brand-accent border border-white/10 px-4 py-2 rounded-xl flex items-center gap-2 cursor-pointer hover:bg-white/5 transition-all"
          >
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="text-sm font-bold">12 Días de racha</span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {workouts.map((workout) => (
          <div 
            key={workout.id} 
            className="glass-card overflow-hidden group flex flex-col"
          >
            <div className="h-48 overflow-hidden relative">
              <img 
                src={`https://picsum.photos/seed/${workout.image}/400/300`} 
                alt={workout.title} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold border border-white/10">
                {workout.level}
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <h3 className="font-bold text-lg mb-2">{workout.title}</h3>
              <div className="flex items-center gap-4 text-xs text-gray-400 mb-6">
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {workout.duration}
                </div>
                <div className="flex items-center gap-1">
                  <Flame className="w-3 h-3" />
                  {workout.calories}
                </div>
              </div>
              <button 
                onClick={() => handleStartWorkout(workout)}
                className="mt-auto w-full bg-white/5 border border-white/10 hover:bg-brand-primary hover:text-black hover:border-brand-primary transition-all py-3 rounded-xl font-bold flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                Empezar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Training;
