
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Rocket, CheckCircle2, Map, Radio } from 'lucide-react';

interface LaunchCutsceneProps {
  onComplete: () => void;
}

const LaunchCutscene: React.FC<LaunchCutsceneProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    // Timing sequence for the cutscene
    const timer1 = setTimeout(() => setStep(1), 1000); // Loading Gifts
    const timer2 = setTimeout(() => setStep(2), 4000); // Systems Check
    const timer3 = setTimeout(() => setStep(3), 7000); // Launch
    const timer4 = setTimeout(() => onComplete(), 10000); // End

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[2000] bg-black flex flex-col items-center justify-center text-white overflow-hidden">
      
      {/* Background Grid Animation */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
      </div>

      {/* Step 1: Loading Sleigh */}
      {step === 1 && (
        <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center"
        >
             <h2 className="text-3xl font-bold text-blue-400 mb-8 tracking-widest uppercase festive-font">North Pole Logistics</h2>
             <div className="w-64 h-2 bg-gray-800 rounded-full overflow-hidden mb-4">
                <motion.div 
                    className="h-full bg-blue-500"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 2.5, ease: "easeInOut" }}
                />
             </div>
             <p className="text-xs font-mono text-blue-200">Loading Presents... 100%</p>
             <div className="mt-8 flex gap-4">
                 {[1,2,3,4,5,6,7,8,9].map(i => (
                     <motion.div 
                        key={i}
                        initial={{ y: -50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="w-4 h-4 bg-red-500 rounded shadow-[0_0_10px_rgba(239,68,68,0.5)]"
                     />
                 ))}
             </div>
        </motion.div>
      )}

      {/* Step 2: Systems Check */}
      {step === 2 && (
        <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             className="w-full max-w-md"
        >
            <h2 className="text-3xl font-bold text-green-400 mb-8 text-center tracking-widest uppercase festive-font">Final Systems Check</h2>
            <div className="space-y-4">
                {[
                    { label: "Navigation Satellites", icon: <Map className="w-5 h-5 text-green-400" /> },
                    { label: "Reindeer Bio-Telemetry", icon: <Radio className="w-5 h-5 text-green-400" /> },
                    { label: "Anti-Gravity Skis", icon: <Rocket className="w-5 h-5 text-green-400" /> },
                ].map((item, i) => (
                    <motion.div 
                        key={i}
                        initial={{ x: -50, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: i * 0.3 }}
                        className="flex items-center justify-between bg-white/5 p-4 rounded-lg border border-white/10"
                    >
                        <div className="flex items-center gap-3">
                            {item.icon}
                            <span className="font-mono text-sm">{item.label}</span>
                        </div>
                        <div className="flex items-center text-green-400 font-bold text-xs tracking-widest uppercase gap-2">
                            ONLINE <CheckCircle2 className="w-4 h-4" />
                        </div>
                    </motion.div>
                ))}
            </div>
        </motion.div>
      )}

      {/* Step 3: Launch */}
      {step === 3 && (
         <motion.div 
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1.5, opacity: 1 }}
            className="relative"
         >
             <div className="absolute inset-0 bg-red-500 blur-[100px] opacity-30 animate-pulse"></div>
             <h1 className="text-8xl font-black italic text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.8)] tracking-tighter">
                 TAKEOFF!
             </h1>
         </motion.div>
      )}

    </div>
  );
};

export default LaunchCutscene;
