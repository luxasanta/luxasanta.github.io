import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Sparkles } from 'lucide-react';
import { SANTA_TIPS } from '../constants';

const Notifications: React.FC = () => {
  const [showTip, setShowTip] = useState(false);
  const [currentTip, setCurrentTip] = useState('');

  useEffect(() => {
    // Function to trigger notification
    const triggerNotification = () => {
      const randomTip = SANTA_TIPS[Math.floor(Math.random() * SANTA_TIPS.length)];
      setCurrentTip(randomTip);
      setShowTip(true);

      // Hide after 7 seconds
      setTimeout(() => {
        setShowTip(false);
      }, 7000);
    };

    // Set interval for 2 minutes (120,000 ms)
    const intervalId = setInterval(triggerNotification, 2 * 60 * 1000);
    
    // Initial trigger after 10 seconds for demo purposes
    const initialTimeout = setTimeout(triggerNotification, 10000);

    return () => {
      clearInterval(intervalId);
      clearTimeout(initialTimeout);
    };
  }, []);

  return (
    <div className="fixed top-24 right-4 z-[100] pointer-events-none max-w-sm w-full">
      <AnimatePresence>
        {showTip && (
          <motion.div
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 100 }}
            className="glass-panel p-4 rounded-xl border-l-4 border-red-500 shadow-2xl flex items-start gap-3 bg-slate-900/90 backdrop-blur-xl"
          >
            <div className="bg-red-500/20 p-2 rounded-full shrink-0">
              <Bell className="w-5 h-5 text-red-400 animate-pulse" />
            </div>
            <div>
              <h4 className="text-red-400 font-bold text-sm mb-1 flex items-center gap-2">
                <Sparkles className="w-3 h-3" /> Santa Tip
              </h4>
              <p className="text-white text-sm leading-relaxed">
                {currentTip}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Notifications;