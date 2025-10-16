
import { useState, useEffect } from 'react';

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || '';
const GOOGLE_MAPS_API_URL = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=drawing,places`;

let isApiLoaded = false;
let apiPromise: Promise<void> | null = null;

export const useGoogleMapsApi = () => {
  const [isLoaded, setIsLoaded] = useState(isApiLoaded);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (isApiLoaded) {
      setIsLoaded(true);
      return;
    }

    if (!apiPromise) {
      apiPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = GOOGLE_MAPS_API_URL;
        script.async = true;
        script.defer = true;
        script.onload = () => {
          isApiLoaded = true;
          resolve();
        };
        script.onerror = () => {
          reject(new Error('Failed to load Google Maps API'));
        };
        document.head.appendChild(script);
      });
    }
    
    apiPromise.then(() => {
        setIsLoaded(true);
    }).catch(err => {
        setError(err);
    });

  }, []);

  return { isLoaded, error };
};
