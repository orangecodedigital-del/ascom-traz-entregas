import * as Location from 'expo-location';
import { Alert } from 'react-native';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationResult {
  coords: Coordinates;
  address?: string;
}

export const gpsService = {
  async getCurrentLocation(): Promise<LocationResult | null> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permissão de Localização',
          'Precisamos de acesso à sua localização para calcular rotas.'
        );
        return null;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      return {
        coords: {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        },
      };
    } catch (error) {
      console.error('Location error:', error);
      Alert.alert('Erro', 'Erro ao obter localização.');
      return null;
    }
  },

  async getAddressFromCoords(coords: Coordinates): Promise<string> {
    try {
      const result = await Location.reverseGeocodeAsync(coords);
      
      if (result.length > 0) {
        const address = result[0];
        return `${address.street || ''} ${address.streetNumber || ''}, ${address.district || ''}, ${address.city || ''}`.trim();
      }
      
      return 'Endereço não encontrado';
    } catch (error) {
      console.error('Reverse geocode error:', error);
      return 'Erro ao obter endereço';
    }
  },

  async getCoordsFromAddress(address: string): Promise<Coordinates | null> {
    try {
      const result = await Location.geocodeAsync(address);
      
      if (result.length > 0) {
        return {
          latitude: result[0].latitude,
          longitude: result[0].longitude,
        };
      }
      
      return null;
    } catch (error) {
      console.error('Geocode error:', error);
      return null;
    }
  },

  calculateDistance(coords1: Coordinates, coords2: Coordinates): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(coords2.latitude - coords1.latitude);
    const dLon = this.toRadians(coords2.longitude - coords1.longitude);
    
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(coords1.latitude)) * 
      Math.cos(this.toRadians(coords2.latitude)) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return distance;
  },

  toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  },

  estimateDeliveryTime(distanceKm: number, vehicleType: string): number {
    const speeds = {
      foot: 5, // km/h
      bicycle: 15, // km/h
      motorcycle: 40, // km/h
      car: 30, // km/h (considering traffic)
    };

    const speed = speeds[vehicleType as keyof typeof speeds] || 30;
    const timeInHours = distanceKm / speed;
    return Math.ceil(timeInHours * 60); // Convert to minutes
  },
};