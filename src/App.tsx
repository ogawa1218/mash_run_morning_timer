import { useEffect } from 'react';
import { useTimer } from './hooks/useTimer';
import { PhaseVisualizer } from './components/PhaseVisualizer';
import { playWakeSound, playTransitionSound, speak } from './utils/sound';
import { Play, RotateCcw } from 'lucide-react';

function App() {
  const { phase, timeLeft, startWake, reset, formatTime } = useTimer({
    wakeDuration: 10, // Short for demo
    prepDuration: 300 // 5 min
  });

  // Sound effects
  useEffect(() => {
    if (phase === 'WAKE') playWakeSound();
    if (phase === 'PREP') playTransitionSound();
    if (phase === 'RUN') {
      playTransitionSound();
      speak('いってらっしゃい');
    }
  }, [phase]);

  // Countdown Voice Effect
  useEffect(() => {
    if (phase === 'PREP') {
      if (timeLeft > 0 && timeLeft <= 5) {
        speak(timeLeft.toString());
      }
    }
  }, [phase, timeLeft]);

  // Pre-load voices (Chrome sometimes needs this)
  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-relax-orange-50 flex flex-col items-center justify-center p-6 transition-colors duration-1000">
      <div className="w-full max-w-md bg-white/60 backdrop-blur-xl rounded-[2.5rem] shadow-2xl p-8 min-h-[500px] flex flex-col justify-between border border-white/50">

        {/* Header */}
        <div className="text-center pt-4">
          <h1 className="text-lg font-medium text-warm-gray-400 uppercase tracking-widest">おめざめランニング</h1>
        </div>

        {/* Main Visual */}
        <div className="flex-1 flex justify-center items-center">
          <PhaseVisualizer phase={phase} timeLeft={timeLeft} formatTime={formatTime} />
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-6 pb-6">
          {phase === 'IDLE' ? (
            <button
              onClick={startWake}
              className="group relative flex items-center gap-3 px-8 py-4 bg-relax-orange-500 hover:bg-relax-orange-600 text-white rounded-full transition-all hover:scale-105 hover:shadow-lg active:scale-95"
            >
              <Play className="w-6 h-6 fill-current" />
              <span className="text-xl font-medium">スタート</span>
            </button>
          ) : (
            <button
              onClick={reset}
              className="p-4 rounded-full bg-warm-gray-100 text-warm-gray-500 hover:bg-warm-gray-200 hover:text-warm-gray-700 transition-all"
              aria-label="Reset Header"
            >
              <RotateCcw className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
