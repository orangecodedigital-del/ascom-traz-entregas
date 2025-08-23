import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import { Alert, Platform } from 'react-native';

export const permissionsService = {
  async requestLocationPermission() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permissão de Localização',
          'O app precisa de acesso à sua localização para calcular rotas e mostrar entregadores próximos.',
          [{ text: 'OK' }]
        );
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Location permission error:', error);
      return false;
    }
  },

  async requestCameraPermission() {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permissão de Câmera',
          'O app precisa de acesso à câmera para tirar fotos de perfil e documentos.',
          [{ text: 'OK' }]
        );
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Camera permission error:', error);
      return false;
    }
  },

  async requestMediaLibraryPermission() {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permissão de Galeria',
          'O app precisa de acesso à sua galeria para selecionar fotos.',
          [{ text: 'OK' }]
        );
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Media library permission error:', error);
      return false;
    }
  },

  async requestNotificationPermission() {
    try {
      if (Platform.OS === 'web') {
        return true;
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        Alert.alert(
          'Permissão de Notificações',
          'O app precisa de permissão para enviar notificações sobre novas corridas e atualizações.',
          [{ text: 'OK' }]
        );
        return false;
      }

      return true;
    } catch (error) {
      console.error('Notification permission error:', error);
      return false;
    }
  },

  async requestAllPermissions() {
    const results = await Promise.all([
      this.requestLocationPermission(),
      this.requestCameraPermission(),
      this.requestMediaLibraryPermission(),
      this.requestNotificationPermission(),
    ]);

    return results.every(result => result === true);
  },
};

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});