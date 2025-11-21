
import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import L from 'leaflet';
import { SantaState } from '../types.ts';
import { getSantaPosition, getCurrentTime, formatDuration } from '../utils/timeUtils.ts';
import { SANTA_START_UTC_MONTH, SANTA_START_UTC_DAY, SANTA_START_UTC_HOUR, ROUTE_STOPS, STOP_DURATION } from '../constants.ts';
import { Navigation, Wind, Loader2, Gift, Gauge, Thermometer, Radar, ArrowUp, Clock } from 'lucide-react';
import LaunchCutscene from './LaunchCutscene';

interface TrackerProps {
    isLiveSimulation?: boolean;
}

const Tracker: React.FC<TrackerProps> = ({ isLiveSimulation }) => {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<L.Map | null>(null);
    const markerRef = useRef<L.Marker | null>(null);
    const polylineRef = useRef<L.Polyline | null>(null);
    
    const [santaState, setSantaState] = useState<SantaState & { timeToNextStop: number; timeToDepart: number; segmentProgress: number } | null>(null);
    const [displayedPresents, setDisplayedPresents] = useState<number>(0);
    const [mapReady, setMapReady] = useState(false);
    
    // Only show cutscene if we are in the first few minutes of the launch or simulating
    // For simplicity in this demo, we always show it on mount if it's the "Live" simulation or just starting.
    const [showCutscene, setShowCutscene] = useState(true);
    const [hasCutscenePlayed, setHasCutscenePlayed] = useState(false);
    
    // Simulated Telemetry
    const [speed, setSpeed] = useState(0);
    const [altitude, setAltitude] = useState(30000);
    const [temp, setTemp] = useState(-25);

    const mountTimeRef = useRef<number>(Date.now());

    const handleCutsceneComplete = () => {
        setShowCutscene(false);
        setHasCutscenePlayed(true);
        setMapReady(true);
    };

    // Initialize Map
    useEffect(() => {
        // Wait for cutscene to finish
        if (showCutscene && !hasCutscenePlayed) return;

        const resizeObserver = new ResizeObserver(() => {
             if (mapRef.current) {
                 mapRef.current.invalidateSize();
             }
        });

        if (mapContainerRef.current) {
            resizeObserver.observe(mapContainerRef.current);
        }

        const initTimer = setTimeout(() => {
            if (!mapContainerRef.current || mapRef.current) return;

            try {
                const map = L.map(mapContainerRef.current, {
                    zoomControl: false,
                    attributionControl: false,
                    scrollWheelZoom: true,
                    dragging: true,
                    worldCopyJump: false, 
                    minZoom: 2,
                    maxBounds: [[-90, -Infinity], [90, Infinity]], 
                    maxBoundsViscosity: 1.0
                }).setView([20, 0], 3);

                L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
                    attribution: '&copy; OpenStreetMap &copy; CARTO',
                    subdomains: 'abcd',
                    maxZoom: 19,
                    noWrap: false
                }).addTo(map);
                
                // Night overlay
                L.rectangle([[-90, -500], [90, 500]], {
                    color: "#001529",
                    weight: 0,
                    fillOpacity: 0.4
                }).addTo(map);

                mapRef.current = map;

                if (ROUTE_STOPS.length > 0) {
                     const latlngs = ROUTE_STOPS.map(s => [s.lat, s.lng] as [number, number]);
                     latlngs.unshift([90, 0]); 
                     
                     polylineRef.current = L.polyline(latlngs, { 
                         color: '#ef4444', 
                         weight: 2, 
                         dashArray: '5, 10', 
                         opacity: 0.6,
                         className: 'santa-route-line' 
                     }).addTo(map);
                     
                     ROUTE_STOPS.forEach((stop) => {
                        L.circleMarker([stop.lat, stop.lng], { radius: 3, color: '#fbbf24', fillColor: '#fbbf24', fillOpacity: 0.5, weight: 0 })
                         .addTo(mapRef.current!);
                    });
                }

                // Custom Markers Styles
                const style = document.createElement('style');
                style.innerHTML = `
                  .custom-santa-marker {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: none !important; 
                  }
                  .santa-sleigh-icon {
                    font-size: 2.5rem;
                    filter: drop-shadow(0 0 10px rgba(255, 0, 0, 0.5));
                    z-index: 20;
                    position: relative;
                  }
                  .magic-trail {
                    position: absolute;
                    width: 100%;
                    height: 100%;
                    pointer-events: none;
                  }
                  .magic-particle {
                    position: absolute;
                    background: radial-gradient(circle, #fff, transparent);
                    border-radius: 50%;
                    opacity: 0;
                    animation: particleFade 1s ease-out forwards;
                  }
                  .radar-sweep {
                    animation: radarSpin 4s linear infinite;
                    transform-origin: bottom right;
                  }
                  @keyframes radarSpin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                  }
                  .santa-route-line {
                      filter: drop-shadow(0 0 4px rgba(239, 68, 68, 0.5));
                  }
                  @keyframes particleFade {
                    0% { transform: translate(0, 0) scale(1); opacity: 0.8; }
                    100% { transform: translate(-20px, 10px) scale(0); opacity: 0; }
                  }
                `;
                document.head.appendChild(style);

                const sparkleHtml = `
                    <div class="santa-sleigh-icon">🛷</div>
                    <div class="magic-trail">
                        ${Array.from({length: 5}).map(() => 
                            `<div class="magic-particle" style="
                                width: ${Math.random() * 6 + 2}px; 
                                height: ${Math.random() * 6 + 2}px; 
                                top: ${Math.random() * 40}px; 
                                left: ${Math.random() * 40}px;
                                animation-delay: ${Math.random() * 0.5}s;
                            "></div>`
                        ).join('')}
                    </div>
                `;

                const santaIcon = L.divIcon({
                    className: 'custom-santa-marker',
                    html: sparkleHtml,
                    iconSize: [50, 50],
                    iconAnchor: [25, 25]
                });

                markerRef.current = L.marker([90, 0], { icon: santaIcon, zIndexOffset: 1000 }).addTo(map);

            } catch (e) {
                console.error("Map initialization failed", e);
            }
        }, 200);

        return () => {
            resizeObserver.disconnect();
            clearTimeout(initTimer);
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, [showCutscene, hasCutscenePlayed]);

    // Animation Loop
    useEffect(() => {
        if (!mapReady) return;

        let animationFrameId: number;

        const animate = () => {
            try {
                let now = getCurrentTime();

                if (isLiveSimulation) {
                    const elapsedSinceMount = Date.now() - mountTimeRef.current;
                    const currentYear = new Date().getUTCFullYear();
                    // Start exactly at 10:00 UTC (Kiribati)
                    const simulatedStart = new Date(Date.UTC(currentYear, SANTA_START_UTC_MONTH, SANTA_START_UTC_DAY, SANTA_START_UTC_HOUR, 0, 0));
                    now = new Date(simulatedStart.getTime() + elapsedSinceMount);
                }

                const newState = getSantaPosition(now);
                setSantaState(newState);
                
                // Smoothly animate numbers
                if (newState.presentsDelivered > 0) {
                    setDisplayedPresents(newState.presentsDelivered);
                }

                // Telemetry Simulation based on state
                if (newState.status === 'FLYING' || newState.status === 'TAKEOFF') {
                    setSpeed(prev => prev + (Math.random() - 0.5) * 10 + (1750 - prev) * 0.05); 
                    setAltitude(prev => prev + (Math.random() - 0.5) * 50 + (35000 - prev) * 0.01);
                    setTemp(-45 + Math.random() * 2);
                } else {
                    // Landed / Delivering
                    setSpeed(prev => Math.max(0, prev * 0.9)); 
                    setAltitude(prev => Math.max(0, prev * 0.9)); 
                    setTemp(-10 + Math.random() * 2); 
                }
                
                if (mapRef.current && markerRef.current) {
                    const { lat, lng } = newState.currentLocation;
                    
                    if (!isNaN(lat) && !isNaN(lng) && isFinite(lat) && isFinite(lng)) {
                        const safeLat = Math.max(-90, Math.min(90, lat));
                        const safeLng = ((lng + 180) % 360 + 360) % 360 - 180;

                        markerRef.current.setLatLng([safeLat, safeLng]);

                        const center = mapRef.current.getCenter();
                        const dist = Math.sqrt(Math.pow(center.lat - safeLat, 2) + Math.pow(center.lng - safeLng, 2));
                        
                        // Pan logic
                        if (dist > 90) {
                             mapRef.current.setView([safeLat, safeLng], mapRef.current.getZoom(), { animate: false });
                        } else {
                             mapRef.current.panTo([safeLat, safeLng], { animate: true, duration: 1.0, easeLinearity: 0.2 });
                        }
                    }
                }
            } catch (e) {
                console.error("Animation loop error", e);
            }

            animationFrameId = requestAnimationFrame(animate);
        };

        animationFrameId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animationFrameId);
    }, [isLiveSimulation, mapReady]);


    const bottomDashboardVariants = {
        visible: { opacity: 1, y: 0 },
        hidden: { opacity: 0, y: 100, transition: { duration: 0.5 } }
    };

    return (
        <div className="absolute inset-0 w-full h-full bg-slate-900 z-40">
            
            {showCutscene && <LaunchCutscene onComplete={handleCutsceneComplete} />}

            <div ref={mapContainerRef} className="w-full h-full bg-slate-900 relative z-0" style={{ minHeight: '100vh' }} />
            
            <div className="absolute inset-0 z-[1] pointer-events-none opacity-20 bg-[linear-gradient(rgba(0,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.1)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]" />

            <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden opacity-10">
                <div className="absolute top-1/2 left-1/2 w-[100vw] h-[100vw] -translate-x-1/2 -translate-y-1/2 rounded-full border border-green-500/30 radar-sweep [mask-image:conic-gradient(from_0deg,transparent_0deg,transparent_270deg,green_360deg)]" />
            </div>

            <AnimatePresence>
                {!mapReady && !showCutscene && (
                    <motion.div 
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 flex items-center justify-center bg-slate-900 z-[1001]"
                    >
                        <div className="flex flex-col items-center">
                            <Loader2 className="w-10 h-10 text-red-500 animate-spin mb-4" />
                            <h2 className="text-xl font-bold text-white festive-font">Establishing Satellite Uplink...</h2>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {santaState && mapReady && (
                    <>
                        {/* Top Bar - Presents Ticker */}
                        <motion.div
                            initial={{ y: -100 }}
                            animate={{ y: 0 }}
                            className="fixed top-0 left-0 right-0 z-[1000] flex justify-center pt-6 pointer-events-none"
                        >
                             <div className="glass-panel px-8 py-4 rounded-full shadow-[0_0_50px_rgba(220,38,38,0.4)] border border-red-500/30 flex items-center gap-6 backdrop-blur-xl bg-black/60">
                                <div className="flex flex-col items-end">
                                    <span className="text-xs text-red-300 uppercase tracking-widest font-bold mb-1">Gifts Delivered</span>
                                    <div className="text-5xl md:text-6xl font-bold text-white font-mono leading-none tabular-nums drop-shadow-lg flex gap-2">
                                        {displayedPresents.toLocaleString()}
                                    </div>
                                </div>
                                <div className="h-12 w-[1px] bg-white/20"></div>
                                <Gift className="w-10 h-10 text-red-500 animate-bounce" />
                             </div>
                        </motion.div>

                        {/* Next Destination */}
                        <motion.div 
                            initial={{ x: -100, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            className="fixed top-24 left-6 z-[1000] pointer-events-none hidden md:block"
                        >
                            <div className="glass-panel p-4 rounded-xl border-l-4 border-green-500 bg-slate-900/80 backdrop-blur-md max-w-xs shadow-lg">
                                <div className="flex items-center gap-2 text-green-400 mb-2">
                                    <Navigation className="w-4 h-4" />
                                    <span className="text-xs uppercase tracking-wider font-bold">Next Destination</span>
                                </div>
                                <div className="text-xl font-bold text-white truncate">
                                    {santaState.nextStop?.name || "Returning to North Pole"}
                                </div>
                                <div className="text-sm text-gray-300 mb-2">{santaState.nextStop?.region}</div>
                                {santaState.timeToNextStop > 0 && (
                                    <div className="text-3xl font-mono text-white mt-1">
                                        {formatDuration(santaState.timeToNextStop)}
                                    </div>
                                )}
                            </div>
                        </motion.div>

                        {/* Bottom Dashboard Cockpit */}
                        <motion.div 
                            variants={bottomDashboardVariants}
                            initial="hidden"
                            animate="visible"
                            exit="hidden"
                            className="fixed bottom-0 left-0 right-0 z-[1000] p-4 md:pb-6 md:px-8 pointer-events-none flex justify-center items-end"
                        >
                            <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-4">
                                
                                {/* Left Panel: Status */}
                                <div className="glass-panel p-6 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-white/10 flex flex-col justify-between h-44 pointer-events-auto transform hover:scale-[1.02] transition-transform shadow-2xl">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2 text-blue-400">
                                            <div className={`w-2 h-2 bg-blue-500 rounded-full ${santaState.status === 'FLYING' ? 'animate-ping' : ''}`}></div>
                                            <span className="text-xs uppercase tracking-widest font-bold">Mission Status</span>
                                        </div>
                                        <span className={`text-xs font-mono px-2 py-1 rounded border ${santaState.status === 'DELIVERING' ? 'bg-green-900/40 text-green-400 border-green-500/30' : 'bg-blue-900/40 text-blue-400 border-blue-500/30'}`}>
                                            {santaState.status}
                                        </span>
                                    </div>
                                    <div>
                                        <div className="text-xl font-bold text-white mb-1 leading-tight truncate">
                                            {santaState.status === 'DELIVERING' ? `Delivering to ${santaState.lastStop?.name}` : `En Route to ${santaState.nextStop?.name}`}
                                        </div>
                                        <div className="text-sm text-gray-400">
                                            {santaState.status === 'DELIVERING' 
                                                ? `Time Remaining: ${formatDuration(santaState.timeToDepart)}` 
                                                : `ETA: ${formatDuration(santaState.timeToNextStop)}`}
                                        </div>
                                    </div>
                                    <div className="mt-2">
                                        <div className="flex justify-between text-[10px] uppercase text-gray-500 font-bold mb-1">
                                            <span>Leg Progress</span>
                                            <span>{Math.round(santaState.segmentProgress)}%</span>
                                        </div>
                                        <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden border border-white/5 relative">
                                            <motion.div 
                                                className={`h-full absolute left-0 top-0 ${santaState.status === 'DELIVERING' ? 'bg-green-500' : 'bg-blue-500'}`}
                                                animate={{ width: `${Math.min(100, Math.max(0, santaState.segmentProgress))}%` }}
                                                transition={{ type: "tween", ease: "linear", duration: 1 }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Center Panel: Gauges */}
                                <div className="glass-panel p-4 rounded-2xl bg-black/80 backdrop-blur-xl border border-white/10 flex items-center justify-around h-44 pointer-events-auto shadow-2xl">
                                    <div className="flex flex-col items-center">
                                        <div className="relative w-20 h-20 flex items-center justify-center rounded-full border-4 border-gray-800/50 bg-gray-900/50 shadow-inner">
                                            <div className="absolute inset-0 rounded-full border-4 border-yellow-500 border-t-transparent rotate-45 transition-transform duration-1000" style={{ transform: `rotate(${speed * 0.1}deg)` }}></div>
                                            <Gauge className="w-8 h-8 text-yellow-500" />
                                        </div>
                                        <div className="text-xl font-bold text-white font-mono mt-2">{Math.round(speed)}</div>
                                        <div className="text-[10px] uppercase text-gray-500 font-bold">Airspeed</div>
                                    </div>

                                    <div className="flex flex-col items-center">
                                        <div className="relative w-20 h-20 flex items-center justify-center rounded-full border-4 border-gray-800/50 bg-gray-900/50 shadow-inner">
                                             <ArrowUp className="w-8 h-8 text-blue-500" />
                                        </div>
                                        <div className="text-xl font-bold text-white font-mono mt-2">{(altitude / 1000).toFixed(1)}k</div>
                                        <div className="text-[10px] uppercase text-gray-500 font-bold">Alt (ft)</div>
                                    </div>

                                    <div className="flex flex-col items-center">
                                        <div className="relative w-20 h-20 flex items-center justify-center rounded-full border-4 border-gray-800/50 bg-gray-900/50 shadow-inner">
                                            <Thermometer className="w-8 h-8 text-red-500" />
                                        </div>
                                        <div className="text-xl font-bold text-white font-mono mt-2">{temp.toFixed(0)}°C</div>
                                        <div className="text-[10px] uppercase text-gray-500 font-bold">Amb. Temp</div>
                                    </div>
                                </div>

                                {/* Right Panel: Weather/Clock */}
                                <div className="glass-panel p-6 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-white/10 hidden md:flex flex-col justify-between h-44 pointer-events-auto relative overflow-hidden shadow-2xl">
                                    <div className="absolute top-0 right-0 p-6 opacity-10">
                                        <Radar className="w-32 h-32 text-green-500 animate-spin-slow" />
                                    </div>
                                    <div className="flex items-center gap-2 text-green-400 z-10">
                                        <Wind className="w-4 h-4" />
                                        <span className="text-xs uppercase tracking-widest font-bold">Weather Radar</span>
                                    </div>
                                    <div className="z-10">
                                        <div className="flex items-center gap-2 text-lg font-bold text-white">
                                            <Clock className="w-4 h-4 text-gray-400" />
                                            {getCurrentTime().toLocaleTimeString([], {timeZone: 'UTC', hour: '2-digit', minute: '2-digit'})} UTC
                                        </div>
                                        <div className="text-xs text-gray-400 mt-1">Conditions: Clear for Flying</div>
                                        <div className="text-xs text-gray-400">Visibility: 100%</div>
                                    </div>
                                    <div className="flex gap-1 mt-2 z-10">
                                        {[1,2,3,4,5].map(i => (
                                            <div key={i} className={`h-2 flex-1 rounded-sm ${i < 5 ? 'bg-green-500' : 'bg-gray-700'}`} />
                                        ))}
                                    </div>
                                </div>

                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Tracker;
