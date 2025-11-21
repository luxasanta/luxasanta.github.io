import React, { useState, useEffect } from 'react';
import { Music, Volume2, VolumeX, Pause } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MusicPlayerProps {
    audioRef: React.MutableRefObject<HTMLAudioElement | null>;
    hasEntered: boolean;
}

const MusicPlayer: React.FC<MusicPlayerProps> = ({ audioRef, hasEntered }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Sync local state with actual audio state on mount/entry
  useEffect(() => {
      if (hasEntered && audioRef.current) {
          setIsPlaying(!audioRef.current.paused);
          setIsMuted(audioRef.current.muted);
          
          // Add listeners to sync state if audio stops externally
          const audio = audioRef.current;
          const onPlay = () => setIsPlaying(true);
          const onPause = () => setIsPlaying(false);
          
          audio.addEventListener('play', onPlay);
          audio.addEventListener('pause', onPause);
          
          return () => {
              audio.removeEventListener('play', onPlay);
              audio.removeEventListener('pause', onPause);
          };
      }
  }, [hasEntered, audioRef]);

  const togglePlay = () => {
      if (audioRef.current) {
          if (isPlaying) {
              audioRef.current.pause();
          } else {
              audioRef.current.play().catch(e => console.error("Play failed:", e));
          }
      }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (audioRef.current) {
        const newMuted = !isMuted;
        audioRef.current.muted = newMuted;
        setIsMuted(newMuted);
    }
  };

  if (!hasEntered) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-6 right-6 z-[60] flex flex-col items-end space-y-2"
    >
      <AnimatePresence>
        {isPlaying && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="glass-panel px-4 py-2 rounded-xl flex items-center space-x-2 mb-2"
          >
            <div className="flex space-x-1 h-3 items-end">
               {[1,2,3,4].map(i => (
                 <motion.div 
                   key={i}
                   animate={{ height: [4, 12, 4] }}
                   transition={{ repeat: Infinity, duration: 0.5 + i * 0.1 }}
                   className="w-1 bg-red-400 rounded-full"
                 />
               ))}
            </div>
            <span className="text-xs font-medium text-red-200">Christmas is Coming</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center space-x-2">
        <button 
            onClick={togglePlay}
            className="glass-panel p-3 rounded-full hover:bg-white/10 transition-all group border border-white/20 shadow-lg shadow-red-900/20 bg-slate-900/50 backdrop-blur-md"
            title={isPlaying ? "Pause Music" : "Play Music"}
        >
            {isPlaying ? (
                 <Pause className="w-6 h-6 text-red-400 group-hover:text-red-300" />
            ) : (
                 <Music className="w-6 h-6 text-red-400 group-hover:text-red-300" />
            )}
        </button>

        {isPlaying && (
            <button 
                onClick={toggleMute}
                className="glass-panel p-3 rounded-full hover:bg-white/10 transition-all border border-white/20 bg-slate-900/50 backdrop-blur-md"
            >
                {isMuted ? <VolumeX className="w-5 h-5 text-gray-400" /> : <Volume2 className="w-5 h-5 text-white" />}
            </button>
        )}
      </div>
    </motion.div>
  );
};

export default MusicPlayer;