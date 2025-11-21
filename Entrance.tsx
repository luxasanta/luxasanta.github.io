import React from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';

interface EntranceProps {
  onEnter: () => void;
}

const Entrance: React.FC<EntranceProps> = ({ onEnter }) => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 text-white">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        className="text-center relative"
      >
        <div className="absolute -top-20 left-1/2 transform -translate-x-1/2 w-64 h-64 bg-blue-500/20 blur-3xl rounded-full pointer-events-none"></div>
        
        <h1 className="text-6xl md:text-8xl font-bold festive-font text-red-500 mb-4 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]">
          North Pole
        </h1>
        <h2 className="text-4xl md:text-6xl font-bold festive-font text-white mb-12">
          Command Center
        </h2>

        <motion.button
          whileHover={{ scale: 1.05, backgroundColor: 'rgba(255, 255, 255, 0.15)' }}
          whileTap={{ scale: 0.95 }}
          onClick={onEnter}
          className="group relative px-12 py-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-2xl font-bold tracking-widest uppercase hover:border-red-400 transition-all duration-300 shadow-[0_0_30px_rgba(255,255,255,0.1)] hover:shadow-[0_0_50px_rgba(239,68,68,0.4)]"
        >
          <span className="flex items-center gap-4">
            <Play className="w-6 h-6 fill-current text-red-500 group-hover:text-white transition-colors" />
            Enter Site
          </span>
          <div className="absolute inset-0 rounded-full border-2 border-white/20 animate-ping opacity-20"></div>
        </motion.button>
        
        <p className="mt-8 text-blue-200/60 font-mono text-sm tracking-[0.2em]">
          SATELLITE LINK ESTABLISHED
        </p>
      </motion.div>
    </div>
  );
};

export default Entrance;