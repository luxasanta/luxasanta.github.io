
import React, { useEffect, useState, useRef } from 'react';
import L from 'leaflet';
import { SantaState, RouteStop } from '../types.ts';
import { getSantaPosition } from '../utils/timeUtils.ts';
import { ROUTE_STOPS } from '../constants.ts';
import { Play, Pause, RotateCcw, MapPin, Settings, Trash2 } from 'lucide-react';

const TestTracker: React.FC = () => {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<L.Map | null>(null);
    const markerRef = useRef<L.Marker | null>(null);
    const polylineRef = useRef<L.Polyline | null>(null);

    const [customStops, setCustomStops] = useState<RouteStop[]>([]);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speedMultiplier, setSpeedMultiplier] = useState(2000); // Faster default for testing
    const [simulationTime, setSimulationTime] = useState<number>(0);
    const [santaState, setSantaState] = useState<SantaState | null>(null);
    
    // Initial fake date for simulation base: Dec 24th 10:00 UTC
    const BASE_DATE = new Date('2024-12-24T10:00:00Z').getTime();

    // Initialize Map
    useEffect(() => {
        const initTimer = setTimeout(() => {
            if (!mapContainerRef.current || mapRef.current) return;

            try {
                const map = L.map(mapContainerRef.current, {
                    zoomControl: true,
                    attributionControl: false,
                    minZoom: 2,
                    maxBounds: [[-90, -Infinity], [90, Infinity]], 
                    maxBoundsViscosity: 1.0
                }).setView([20, 0], 2);

                L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
                    attribution: '&copy; OpenStreetMap',
                    subdomains: 'abcd',
                    maxZoom: 19
                }).addTo(map);
                
                // Night overlay
                L.rectangle([[-90, -500], [90, 500]], {
                    color: "#000",
                    weight: 0,
                    fillOpacity: 0.3
                }).addTo(map);

                mapRef.current = map;

                // Click handler to add stops
                map.on('click', (e: L.LeafletMouseEvent) => {
                    const newStop: RouteStop = {
                        id: `stop-${Date.now()}`,
                        name: `Custom Stop ${customStops.length + 1}`,
                        region: 'Test Region',
                        lat: e.latlng.lat,
                        lng: e.latlng.lng,
                        arrivalUTC: new Date(
                            (customStops.length > 0 
                                ? new Date(customStops[customStops.length - 1].arrivalUTC).getTime() 
                                : BASE_DATE) + 3600000
                        ).toISOString(),
                        population: 50000,
                        presentsDelivered: (customStops.length + 1) * 1000000
                    };
                    
                    setCustomStops(prev => [...prev, newStop]);
                });

                // --- Magic Marker CSS ---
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
                  @keyframes particleFade {
                    0% { transform: translate(0, 0) scale(1); opacity: 0.8; }
                    100% { transform: translate(-20px, 10px) scale(0); opacity: 0; }
                  }
                `;
                document.head.appendChild(style);

                const sparkleHtml = `
                    <div class="santa-sleigh-icon">🛷</div>
                    <div class="magic-trail">
                        ${Array.from({length: 3}).map(() => 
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

                // --- AUTO LOAD DEFAULTS & START ---
                setCustomStops(ROUTE_STOPS);
                setSimulationTime(BASE_DATE - 60000); // Start 1 min before
                setIsPlaying(true);
                
                map.invalidateSize();

            } catch (e) {
                console.error("Test Map Init Failed", e);
            }
        }, 100);

        return () => {
            clearTimeout(initTimer);
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
            // style removal skipped for simplicity
        };
    }, []); 

    // Update markers on map when customStops change
    useEffect(() => {
        if (!mapRef.current) return;

        if (polylineRef.current) polylineRef.current.remove();
        
        // Clear existing stop markers
        mapRef.current.eachLayer(layer => {
            if (layer instanceof L.CircleMarker) {
                mapRef.current?.removeLayer(layer);
            }
        });
        
        if (customStops.length > 0) {
            const latlngs = customStops.map(s => [s.lat, s.lng] as [number, number]);
            latlngs.unshift([90, 0]);
            
            polylineRef.current = L.polyline(latlngs, { color: 'red', weight: 2, dashArray: '5, 10' }).addTo(mapRef.current);
            
             customStops.forEach((stop, idx) => {
                L.circleMarker([stop.lat, stop.lng], { radius: 6, color: '#fbbf24', fillColor: '#000', fillOpacity: 1 })
                 .bindPopup(`<b>Stop ${idx + 1}:</b> ${stop.name}`)
                 .addTo(mapRef.current!);
            });
        }
    }, [customStops]);


    // Animation Loop
    useEffect(() => {
        if (!isPlaying || customStops.length === 0) return;

        let animationFrameId: number;
        let lastTick = Date.now();

        const animate = () => {
            try {
                const now = Date.now();
                const delta = now - lastTick;
                lastTick = now;

                setSimulationTime(prev => {
                    const newTime = prev + (delta * speedMultiplier);
                    const simDate = new Date(newTime);
                    
                    const state = getSantaPosition(simDate, customStops);
                    setSantaState(state);

                    if (mapRef.current && markerRef.current) {
                         const { lat, lng } = state.currentLocation;
                         if (!isNaN(lat) && !isNaN(lng) && isFinite(lat) && isFinite(lng)) {
                             const safeLat = Math.max(-90, Math.min(90, lat));
                             const safeLng = ((lng + 180) % 360 + 360) % 360 - 180;
                             
                             markerRef.current.setLatLng([safeLat, safeLng]);
                             // Use panTo for smoother tracking in test mode too
                             mapRef.current.panTo([safeLat, safeLng], { animate: true, duration: 0.5 });
                         }
                    }
                    
                    return newTime;
                });
            } catch (e) {
                console.error("Sim Loop Error", e);
            }

            animationFrameId = requestAnimationFrame(animate);
        };

        animationFrameId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animationFrameId);
    }, [isPlaying, customStops, speedMultiplier]);

    const handleReset = () => {
        setIsPlaying(false);
        setSimulationTime(BASE_DATE - 60000);
        setCustomStops([]); 
        if (mapRef.current) {
             mapRef.current.eachLayer((layer) => {
                 if (layer instanceof L.Polyline || layer instanceof L.CircleMarker) {
                     mapRef.current?.removeLayer(layer);
                 }
             });
             markerRef.current?.setLatLng([90,0]);
        }
        setSantaState(null);
    };

    return (
        <div className="fixed inset-0 z-40 bg-slate-900">
             {/* FIX: relative z-0 to trap Leaflet z-indices */}
            <div ref={mapContainerRef} className="w-full h-full relative z-0" />

            <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 w-full max-w-2xl px-4 z-[1000]">
                <div className="glass-panel p-6 rounded-2xl shadow-2xl border border-white/10 bg-slate-900/80 backdrop-blur-md">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-yellow-400">
                            <Settings className="w-5 h-5" />
                            <h3 className="font-bold uppercase tracking-wider">Route Builder</h3>
                        </div>
                        <div className="text-xs text-gray-400 font-mono bg-black/30 px-2 py-1 rounded border border-white/10">
                            SIM TIME: {new Date(simulationTime).toUTCString().split(' ')[4]}
                        </div>
                    </div>

                    {customStops.length === 0 ? (
                        <div className="text-center py-8 border-2 border-dashed border-white/10 rounded-xl bg-white/5 mb-4">
                            <MapPin className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                            <p className="text-gray-300">Click map to add stops or hit Play to load defaults</p>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center gap-4 mb-6">
                            <button 
                                onClick={() => setIsPlaying(!isPlaying)}
                                className={`p-4 rounded-full transition-all transform hover:scale-105 shadow-lg ${isPlaying ? 'bg-yellow-500 text-black' : 'bg-green-600 text-white hover:bg-green-500'}`}
                            >
                                {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
                            </button>
                            <button 
                                onClick={handleReset}
                                className="p-4 rounded-full bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white transition-all transform hover:scale-105 border border-red-500/30"
                            >
                                <Trash2 className="w-6 h-6" />
                            </button>
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-xs text-gray-400 uppercase font-bold flex justify-between">
                            <span>Simulation Speed</span>
                            <span className="text-yellow-400">{speedMultiplier}x</span>
                        </label>
                        <input 
                            type="range" 
                            min="100" 
                            max="5000" 
                            step="100"
                            value={speedMultiplier} 
                            onChange={(e) => setSpeedMultiplier(Number(e.target.value))}
                            className="w-full accent-yellow-400 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>
                    
                    <div className="mt-4 text-xs text-center text-gray-500 flex justify-center gap-4">
                        <span>{customStops.length} Stops</span>
                        <span>•</span>
                        <span className={santaState?.status === 'FLYING' ? 'text-green-400' : 'text-gray-400'}>
                            {santaState ? santaState.status : 'IDLE'}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TestTracker;
