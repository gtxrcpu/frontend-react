/**
 * API Configuration
 */

import { Platform } from 'react-native';

// Get your local IP address for physical device testing
// Run: ipconfig (Windows) or ifconfig (Mac/Linux) to find your IP
const LOCAL_IP = '192.168.1.2'; // Your computer's IP address

// Change this to your backend URL
// For local development:
// - Web: http://localhost:3000/api
// - Android Emulator: http://10.0.2.2:3000/api
// - iOS Simulator: http://localhost:3000/api
// - Physical Device: http://YOUR_IP_ADDRESS:3000/api
export const API_BASE_URL = __DEV__
    ? Platform.select({
          web: 'http://localhost:3000/api', // Web Browser
          android: 'http://10.0.2.2:3000/api', // Android Emulator
          ios: 'http://localhost:3000/api', // iOS Simulator
          default: `http://${LOCAL_IP}:3000/api`, // Physical Device
      })!
    : 'https://your-production-api.com/api';

// Timeout for API requests (in milliseconds)
export const API_TIMEOUT = 30000; // Increased to 30 seconds for slow connections

// Retry configuration
export const MAX_RETRIES = 3;
export const RETRY_DELAY = 1000;
