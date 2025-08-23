import { useState, useEffect } from 'react';
import { gpsService, Coordinates, LocationResult } from '@/lib/gps';

export function useLocation() {
  const [location, setLocation] = useState<LocationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getCurrentLocation = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await gpsService.getCurrentLocation();
      setLocation(result);
      return result;
    } catch (err) {
      setError('Erro ao obter localização');
      console.error('Location hook error:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getAddressFromCoords = async (coords: Coordinates) => {
    try {
      const address = await gpsService.getAddressFromCoords(coords);
      return address;
    } catch (err) {
      console.error('Address from coords error:', err);
      return 'Endereço não encontrado';
    }
  };

  return {
    location,
    loading,
    error,
    getCurrentLocation,
    getAddressFromCoords,
  };
}