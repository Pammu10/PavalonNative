

import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import storage from '@/lib/storage';

// --- API URL Configuration ---
let API_HOST: string;

if (Platform.OS === 'web') {
  // On web, the server is likely running on the same host, but a different port.
  // window.location.hostname will correctly resolve to 'localhost' or a domain name.
  // Check for window object to ensure this runs only on the client-side, avoiding SSR errors.
  if (typeof window !== 'undefined') {
    API_HOST = window.location.hostname;
  } else {
    // Provide a fallback for SSR or other non-browser environments.
    // 'localhost' is a reasonable default for development.
    API_HOST = 'localhost';
  }
} else {
  // For native development, we need the IP of the machine running Metro.
  // 'Constants.expoConfig.hostUri' provides the full URI to the development server (e.g., "192.168.1.100:8081").
  // This is the most reliable method for getting the host IP in development with Expo.
  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri?.split(':')[0];

  if (!host) {
    // Fallback for older Expo versions or specific environments.
      // This will likely fail on physical devices if hostUri is unavailable.
    console.warn("[apiClient] hostUri not found in Constants.expoConfig, falling back to 10.0.2.2. This may fail on physical devices.");
    API_HOST = '192.168.3.27';
  } else {
    API_HOST = host;
  }
}

// The server is expected to be running on port 3001.
export const API_URL = `http://${API_HOST}:3001`;

console.log(`[apiClient] Using API URL: ${API_URL}`);

// Define a custom error for server startup issues
export class ServerStartupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ServerStartupError';
  }
}

const apiClient = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  async (config) => {
    // Use the cross-platform storage utility to get the token.
    const token = await storage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle specific network errors
apiClient.interceptors.response.use(
  (response) => response, // Pass through successful responses
  (error) => {
    // Check for network errors (server is down or starting up) which lack a `response` object
    if (axios.isAxiosError(error) && !error.response) {
      return Promise.reject(new ServerStartupError("The server seems to be starting up. This may take a minute. Please wait and try your action again shortly."));
    }
    // For other errors, just let the calling function handle them.
    return Promise.reject(error);
  }
);


export default apiClient;