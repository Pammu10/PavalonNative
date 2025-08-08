import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const storage = {
  getItem: async (key: string): Promise<string | null> => {
    if (Platform.OS === 'web') {
      try {
        return Promise.resolve(localStorage.getItem(key));
      } catch (e) {
        console.error('localStorage.getItem failed', e);
        return Promise.resolve(null);
      }
    }
    return AsyncStorage.getItem(key);
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (Platform.OS === 'web') {
      try {
        return Promise.resolve(localStorage.setItem(key, value));
      } catch (e) {
        console.error('localStorage.setItem failed', e);
        return Promise.resolve();
      }
    }
    return AsyncStorage.setItem(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    if (Platform.OS === 'web') {
      try {
        return Promise.resolve(localStorage.removeItem(key));
      } catch (e) {
        console.error('localStorage.removeItem failed', e);
        return Promise.resolve();
      }
    }
    return AsyncStorage.removeItem(key);
  },
};

export default storage;
