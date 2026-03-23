import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import PrayTimes from 'praytimes';
import { Compass } from 'lucide-react';
import { SpeakButton } from './SpeakButton';

export const PrayerTimesView = () => {
  const [prayerTimes, setPrayerTimes] = useState<any>(null);
  const [qiblaDirection, setQiblaDirection] = useState<number | null>(null);
  const [deviceAlpha, setDeviceAlpha] = useState(0);
  const [loading, setLoading] = useState(true);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        const prayTimes = new PrayTimes();
        prayTimes.setMethod('ISNA');
        setPrayerTimes(prayTimes.getTimes(new Date(), [latitude, longitude], 0));
        
        // Qibla calculation
        const phi = latitude * Math.PI / 180;
        const lambda = longitude * Math.PI / 180;
        const phiMecca = 21.4225 * Math.PI / 180;
        const lambdaMecca = 39.8262 * Math.PI / 180;
        
        const y = Math.sin(lambdaMecca - lambda);
        const x = Math.cos(phi) * Math.tan(phiMecca) - Math.sin(phi) * Math.cos(lambdaMecca - lambda);
        const qibla = Math.atan2(y, x) * 180 / Math.PI;
        setQiblaDirection((qibla + 360) % 360);
        setLoading(false);
      }, () => {
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.alpha !== null) {
        setDeviceAlpha(event.alpha);
      }
    };

    window.addEventListener('deviceorientation', handleOrientation);

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

  const requestPermission = async () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      const response = await (DeviceOrientationEvent as any).requestPermission();
      if (response === 'granted') {
        setPermissionGranted(true);
      }
    } else {
      setPermissionGranted(true);
    }
  };

  if (loading) return <div className="p-4 text-center">Loading...</div>;

  const filteredPrayerTimes = prayerTimes 
    ? Object.entries(prayerTimes).filter(
        ([name]) => !['imsak', 'sunset', 'midnight'].includes(name.toLowerCase())
      )
    : [];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-3xl mx-auto p-4 pb-8"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Prayer Times & Qibla</h2>
        <SpeakButton text="Prayer Times and Qibla Direction" />
      </div>
      <p className="text-gray-500 dark:text-gray-400 mb-4">{currentTime.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      
      {filteredPrayerTimes.length > 0 && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mb-8">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Prayer Times</h3>
          <div className="grid grid-cols-2 gap-4">
            {filteredPrayerTimes.map(([name, time]) => (
              <div key={name} className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <span className="capitalize text-gray-600 dark:text-gray-300">{name}</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{time as string}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {qiblaDirection !== null && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 w-full">Qibla Direction</h3>
          {typeof (DeviceOrientationEvent as any).requestPermission === 'function' && !permissionGranted && (
            <button 
              onClick={requestPermission}
              className="mb-4 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
            >
              Enable Compass Tracking
            </button>
          )}
          <div className="relative w-40 h-40 rounded-full border-4 border-gray-200 dark:border-gray-700 flex items-center justify-center">
            <Compass 
              className="w-24 h-24 text-emerald-600 dark:text-emerald-400" 
              style={{ transform: `rotate(${permissionGranted ? qiblaDirection - deviceAlpha : qiblaDirection}deg)` }} 
            />
            <div className="absolute top-2 text-xs font-bold text-gray-400">N</div>
          </div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">
            Qibla: <span className="font-bold text-emerald-600 dark:text-emerald-400">{qiblaDirection.toFixed(2)}°</span>
          </p>
        </div>
      )}
    </motion.div>
  );
};
