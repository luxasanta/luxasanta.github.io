
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Gift, Lock, Globe, X, Check, Play, Zap, Hammer } from 'lucide-react';
import { calculateCountdown, formatTimeInZone } from '../utils/timeUtils';
import { getChristmasJoke } from '../services/geminiService';
import { SFX_COUNTDOWN, SFX_TAKEOFF } from '../constants';

interface CountdownProps {
    onActivatePreview: () => void;
    onActivateLive: () => void;
    selectedTimezone: string;
    onUpdateTimezone: (tz: string) => void;
}

const COMMON_TIMEZONES = [
    "UTC",
    "America/New_York",
    "America/Los_Angeles",
    "America/Chicago",
    "Europe/London",
    "Europe/Paris",
    "Europe/Moscow",
    "Asia/Dubai",
    "Asia/Tokyo",
    "Asia/Sydney",
    "Pacific/Auckland",
    "Pacific/Kiritimati"
];

const Countdown: React.FC<CountdownProps> = ({ onActivatePreview, onActivateLive, selectedTimezone, onUpdateTimezone }) => {
  const [targetDateOverride, setTargetDateOverride] = useState<Date | undefined>(undefined);
  const [timeLeft, setTimeLeft] = useState(calculateCountdown(new Date(), targetDateOverride));
  const [joke, setJoke] = useState<string>('Loading a festive joke...');
  const [currentTimeStr, setCurrentTimeStr] = useState('');
  const [isDramaticMode, setIsDramaticMode] = useState(false);
  
  // Audio Refs
  const tickSoundRef = useRef<HTMLAudioElement | null>(null);
  const takeoffSoundRef = useRef<HTMLAudioElement | null>(null);

  // Modal States
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showTzModal, setShowTzModal] = useState(false);
  const [authCode, setAuthCode] = useState('');
  const [authError, setAuthError] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
      // Preload SFX
      tickSoundRef.current = new Audio(SFX_COUNTDOWN);
      takeoffSoundRef.current = new Audio(SFX_TAKEOFF);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const calculated = calculateCountdown(now, targetDateOverride);
      setTimeLeft(calculated);
      setCurrentTimeStr(formatTimeInZone(now, selectedTimezone));

      if (calculated.totalSeconds <= 10 && calculated.totalSeconds > 0) {
          setIsDramaticMode(true);
          if (tickSoundRef.current) {
              tickSoundRef.current.currentTime = 0;
              tickSoundRef.current.play().catch(() => {});
          }
      } else if (calculated.totalSeconds === 0 && isDramaticMode) {
          // Countdown finished
          if (takeoffSoundRef.current) {
              takeoffSoundRef.current.play().catch(() => {});
          }
          
          if (targetDateOverride) {
             setTimeout(() => {
                 setTargetDateOverride(undefined);
                 setIsDramaticMode(false);
                 // When simulation finishes countdown, we go to LIVE simulation mode
                 onActivateLive(); 
             }, 2000);
          }
      } else {
          setIsDramaticMode(false);
      }
    }, 1000);

    if (!joke || joke === 'Loading a festive joke...') {
        getChristmasJoke().then(setJoke);
    }

    return () => clearInterval(timer);
  }, [selectedTimezone, targetDateOverride, isDramaticMode, onActivateLive]);

  const handleAuthSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (authCode === 'HOHOHO2025') {
          setIsAuthenticated(true);
          setAuthError(false);
      } else {
          setAuthError(true);
          setTimeout(() => setAuthError(false), 2000);
      }
  };

  const handleSimulateCountdown = () => {
      const now = new Date();
      const future = new Date(now.getTime() + 11000); // 11 seconds for dramatic effect
      setTargetDateOverride(future);
      setShowAuthModal(false);
  };
  
  const handleOpenTestScript = () => {
      setShowAuthModal(false);
      onActivatePreview(); // Activates TestTracker
  };

  const resetAuth = () => {
      setShowAuthModal(false);
      setIsAuthenticated(false);
      setAuthCode('');
  };

  const boxVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.5, type: 'spring' as const }
    })
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen relative z-10 px-4 text-center">
      
      {/* Dramatic Final Countdown Overlay */}
      <AnimatePresence>
          {isDramaticMode && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden"
              >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-900/50 via-black to-black"></div>
                  
                  <motion.div
                    key={timeLeft.seconds}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: [1.5, 1], opacity: 1 }}
                    exit={{ scale: 2, opacity: 0 }}
                    transition={{ duration: 0.8, ease: "circOut" }}
                    className="relative z-10 flex flex-col items-center"
                  >
                      <h2 className="text-red-500 text-4xl font-bold tracking-[0.5em] uppercase mb-8 animate-pulse">Taking Off In</h2>
                      <span className="text-[15rem] md:text-[25rem] font-bold text-white leading-none festive-font drop-shadow-[0_0_50px_rgba(255,0,0,0.8)]">
                          {timeLeft.seconds}
                      </span>
                  </motion.div>
                  
                  {[...Array(20)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-2 h-2 bg-white rounded-full"
                        initial={{ 
                            x: "50%", 
                            y: "50%", 
                            scale: 0 
                        }}
                        animate={{ 
                            x: `${Math.random() * 100}%`, 
                            y: `${Math.random() * 100}%`, 
                            scale: [0, 1.5, 0],
                            opacity: [0, 1, 0] 
                        }}
                        transition={{ 
                            duration: 1, 
                            repeat: Infinity, 
                            repeatDelay: Math.random() * 0.5 
                        }}
                      />
                  ))}
              </motion.div>
          )}
      </AnimatePresence>

      {/* Controls */}
      <div className="absolute top-4 right-4 flex space-x-3">
          <button 
            onClick={() => setShowTzModal(true)}
            className="glass-panel p-2 rounded-full hover:bg-white/20 transition-colors text-sm flex items-center space-x-2 px-4"
          >
              <Globe className="w-4 h-4 text-blue-300" />
              <span className="hidden md:inline">{selectedTimezone}</span>
          </button>
          <button 
            onClick={() => setShowAuthModal(true)}
            className="glass-panel p-2 rounded-full hover:bg-white/20 transition-colors"
            title="Staff Access"
          >
              <Lock className="w-4 h-4 text-yellow-400" />
          </button>
      </div>

      {/* Main Content */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="mb-8 md:mb-12"
      >
        <h1 className="text-6xl md:text-8xl text-white drop-shadow-lg mb-4 font-bold tracking-wider festive-font">
          Santa Tracker
        </h1>
        <p className="text-xl text-blue-200 font-light tracking-widest uppercase mb-2">The journey begins soon</p>
        <div className="text-sm font-mono text-blue-300/60 bg-blue-950/30 inline-block px-4 py-1 rounded-full border border-blue-500/20">
             LOCAL TIME: {currentTimeStr}
        </div>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 mb-12 md:mb-16 w-full max-w-4xl">
        {[
          { label: 'Days', value: timeLeft.days },
          { label: 'Hours', value: timeLeft.hours },
          { label: 'Minutes', value: timeLeft.minutes },
          { label: 'Seconds', value: timeLeft.seconds },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            custom={i}
            initial="hidden"
            animate="visible"
            variants={boxVariants}
            className="glass-panel p-4 md:p-6 rounded-2xl shadow-2xl border-t border-white/20 flex flex-col items-center"
          >
            <span className="text-4xl md:text-7xl font-bold text-red-500 festive-font drop-shadow-md">
              {String(item.value).padStart(2, '0')}
            </span>
            <span className="text-xs md:text-sm text-gray-300 uppercase tracking-wider mt-2">{item.label}</span>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 1 }}
        className="glass-panel max-w-lg w-full p-6 md:p-8 rounded-xl border border-amber-400/30 relative overflow-hidden group"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-green-500 to-red-500" />
        <div className="flex items-center justify-center mb-4">
            <Star className="text-amber-400 w-6 h-6 mr-2 animate-pulse" />
            <h2 className="text-2xl font-bold text-amber-400 festive-font">Daily Festive Joke</h2>
            <Star className="text-amber-400 w-6 h-6 ml-2 animate-pulse" />
        </div>
        <p className="text-lg text-white italic leading-relaxed font-serif">
          "{joke}"
        </p>
        <div className="mt-4 flex justify-center">
             <Gift className="text-red-400 w-8 h-8 group-hover:rotate-12 transition-transform" />
        </div>
      </motion.div>

      {/* Auth Modal */}
      <AnimatePresence>
        {showAuthModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-slate-900 border border-white/20 p-8 rounded-2xl w-full max-w-md shadow-2xl"
                >
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-white festive-font">Staff Access Only</h3>
                        <button onClick={resetAuth}><X className="w-5 h-5 text-gray-400 hover:text-white" /></button>
                    </div>
                    
                    {!isAuthenticated ? (
                        <form onSubmit={handleAuthSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs text-gray-400 uppercase mb-2">Access Code</label>
                                <input 
                                    type="password" 
                                    value={authCode}
                                    onChange={(e) => setAuthCode(e.target.value)}
                                    className={`w-full bg-black/30 border ${authError ? 'border-red-500' : 'border-white/20'} rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-400 transition-colors`}
                                    placeholder="Enter code..."
                                    autoFocus
                                />
                                {authError && <p className="text-red-500 text-xs mt-2">Access Denied: Incorrect Code</p>}
                            </div>
                            <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
                                <Lock className="w-4 h-4" /> Authenticate
                            </button>
                        </form>
                    ) : (
                        <div className="space-y-4">
                            <div className="bg-green-900/30 border border-green-500/20 p-3 rounded-lg flex items-center gap-2 text-green-400 text-sm mb-4">
                                <Check className="w-4 h-4" /> Access Granted
                            </div>
                            <h4 className="text-xs text-gray-500 uppercase mb-2 font-bold">Simulation Tools</h4>
                            
                            <button 
                                onClick={handleSimulateCountdown}
                                className="w-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2 border border-amber-500/30"
                            >
                                <Play className="w-4 h-4" /> Simulate Live Tracking (Main Script)
                            </button>

                            <button 
                                onClick={handleOpenTestScript}
                                className="w-full bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2 border border-purple-500/30"
                            >
                                <Hammer className="w-4 h-4" /> Open Route Builder (Test Script)
                            </button>
                            
                            <p className="text-xs text-gray-500 pt-4 text-center">
                                "Simulate Live" initiates the countdown to 0 and starts the main tracking sequence.
                            </p>
                        </div>
                    )}
                </motion.div>
            </div>
        )}
      </AnimatePresence>

      {/* Timezone Modal */}
      <AnimatePresence>
        {showTzModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-slate-900 border border-white/20 p-8 rounded-2xl w-full max-w-md shadow-2xl max-h-[80vh] flex flex-col"
                >
                     <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-white festive-font">Select Timezone</h3>
                        <button onClick={() => setShowTzModal(false)}><X className="w-5 h-5 text-gray-400 hover:text-white" /></button>
                    </div>
                    <div className="overflow-y-auto pr-2 custom-scrollbar">
                        <div className="grid gap-2">
                            {COMMON_TIMEZONES.map(tz => (
                                <button
                                    key={tz}
                                    onClick={() => {
                                        onUpdateTimezone(tz);
                                        setShowTzModal(false);
                                    }}
                                    className={`w-full text-left px-4 py-3 rounded-lg flex justify-between items-center ${selectedTimezone === tz ? 'bg-red-500/20 border-red-500/50 border' : 'bg-white/5 hover:bg-white/10 border border-transparent'}`}
                                >
                                    <span className="text-gray-200">{tz}</span>
                                    {selectedTimezone === tz && <Check className="w-4 h-4 text-red-400" />}
                                </button>
                            ))}
                             <button
                                    onClick={() => {
                                        const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
                                        onUpdateTimezone(local);
                                        setShowTzModal(false);
                                    }}
                                    className={`w-full text-left px-4 py-3 rounded-lg flex justify-between items-center mt-4 border border-white/20 hover:bg-white/10`}
                                >
                                    <span className="text-blue-300">Use System Default</span>
                                </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Countdown;
