import React, { useState, useEffect, useRef } from 'react';
import Snowfall from './components/Snowfall.tsx';
import Countdown from './components/Countdown.tsx';
import Tracker from './components/Tracker.tsx';
import TestTracker from './components/TestTracker.tsx';
import MusicPlayer from './components/MusicPlayer.tsx';
import Entrance from './components/Entrance.tsx';
import Notifications from './components/Notifications.tsx';
import { AppMode } from './types.ts';
import { getAppMode, getCurrentTime } from './utils/timeUtils.ts';
import { motion, AnimatePresence } from 'framer-motion';
import { MUSIC_URL } from './constants.ts';

const App: React.FC = () => {
  const [hasEntered, setHasEntered] = useState(false);
  const [mode, setMode] = useState<AppMode>(AppMode.COUNTDOWN);
  const [debugOverride, setDebugOverride] = useState<boolean>(false);
  const [liveSimulation, setLiveSimulation] = useState<boolean>(false);
  const [selectedTimezone, setSelectedTimezone] = useState<string>(Intl.DateTimeFormat().resolvedOptions().timeZone);
  
  // Audio ref managed at App level to ensure persistence and autoplay compliance
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const checkMode = () => {
      if (liveSimulation) {
        setMode(AppMode.TRACKING);
      } else if (debugOverride) {
        setMode(AppMode.TRACKING);
      } else {
        setMode(getAppMode(getCurrentTime()));
      }
    };

    checkMode();
    const interval = setInterval(checkMode, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [debugOverride, liveSimulation]);

  const handleEnterSite = () => {
      // Initialize audio on first user interaction (Enter Click)
      if (!audioRef.current) {
          audioRef.current = new Audio(MUSIC_URL);
          audioRef.current.loop = true;
          audioRef.current.volume = 0.3;
      }
      
      // Play immediately to satisfy browser autoplay policies
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
          playPromise.catch(error => {
              console.warn("Auto-play was prevented by the browser:", error);
              // UI will still show "Play" button in MusicPlayer to retry
          });
      }

      setHasEntered(true);
  };

  const handleActivateLiveSimulation = () => {
    setLiveSimulation(true);
    setDebugOverride(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-blue-950 text-white relative overflow-hidden font-sans">
      
      <AnimatePresence>
          {!hasEntered && (
              <motion.div
                  key="entrance"
                  exit={{ opacity: 0, y: -50 }}
                  transition={{ duration: 0.8 }}
                  className="absolute inset-0 z-[60]"
              >
                  <Entrance onEnter={handleEnterSite} />
              </motion.div>
          )}
      </AnimatePresence>
      
      <Snowfall />
      {/* Pass audioRef to MusicPlayer so it can control the global audio instance */}
      <MusicPlayer audioRef={audioRef} hasEntered={hasEntered} />
      
      {hasEntered && <Notifications />}
      
      <AnimatePresence mode="wait">
        {hasEntered && (
             (mode === AppMode.COUNTDOWN || mode === AppMode.POST_FLIGHT) ? (
              <motion.div
                key="countdown"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
                className="w-full"
              >
                <Countdown 
                    onActivatePreview={() => setDebugOverride(true)} 
                    onActivateLive={handleActivateLiveSimulation}
                    selectedTimezone={selectedTimezone}
                    onUpdateTimezone={setSelectedTimezone}
                />
              </motion.div>
            ) : (
              <motion.div
                key="tracker"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
                className="w-full h-screen absolute inset-0"
              >
                {debugOverride && !liveSimulation ? (
                    <TestTracker />
                ) : (
                    <>
                        <Tracker 
                            isLiveSimulation={liveSimulation}
                        />
                        {liveSimulation && (
                            <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-600/80 border border-red-400 text-white px-6 py-2 rounded-full text-xs font-bold tracking-widest uppercase z-50 backdrop-blur-md shadow-[0_0_20px_rgba(255,0,0,0.5)] animate-pulse pointer-events-none">
                                Simulating Live Tracking
                            </div>
                        )}
                    </>
                )}
              </motion.div>
            )
        )}
      </AnimatePresence>

      {hasEntered && (
        <footer 
            className="fixed bottom-2 left-0 w-full text-center text-xs text-gray-500 z-50 p-2 select-none cursor-default hover:text-gray-400 transition-colors pointer-events-none"
        >
            Crafted by Luxa, merry christmas! :)
        </footer>
      )}
    </div>
  );
};

export default App;