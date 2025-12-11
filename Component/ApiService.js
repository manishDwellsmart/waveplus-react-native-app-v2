import axios from 'axios';
import * as Keychain from 'react-native-keychain';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setAuthKey } from './AuthService';
import getEnvVars from '../config/env.js';

const envVars = getEnvVars();
const apiUrl = envVars.API_URL;

const keyName = envVars.AUTH_KEY;
const refreshTokenKey = envVars.REFRESH_TOKEN_KEY;

const ApiService = axios.create({
  baseURL: apiUrl,
  timeout: 30000, // 30 seconds timeout to prevent hanging requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// Get auth token from Keychain
export async function getAuthToken() {
  try {
    const credentials = await Keychain.getGenericPassword({
      service: 'com.waveplus.auth',
    });
    if (credentials) {
      return credentials.password;
    }
    return null;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
}
export async function putInSharedPref(key, value) {
  try {
    if (key === refreshTokenKey || key === 'mPin' || key === 'fingerprintRegistered') {
      await Keychain.setGenericPassword(key, JSON.stringify(value), {
        service: `com.waveplus.${key}`,
      });
    } else {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    }
  } catch (error) {
    console.error('Error storing data:', error);
  }
}

export async function getFromSharedPref(key) {
  try {
    let value = null;
    if (key === refreshTokenKey || key === 'mPin' || key === 'fingerprintRegistered') {
      const credentials = await Keychain.getGenericPassword({
        service: `com.waveplus.${key}`,
      });
      if (credentials) {
        value = credentials.password;
      }
    } else {
      value = await AsyncStorage.getItem(key);
    }

    if (value === null || value === undefined) {
      return null;
    }

    try {
      const parsed = JSON.parse(value);
      return parsed;
    } catch (parseError) {
      console.warn(`Failed to parse value for key "${key}":`, value);
      // Return the raw value if it's a string (might be already parsed)
      return value;
    }
  } catch (error) {
    console.error(`Error retrieving data for key "${key}":`, error);
    return null;
  }
}

export async function removeFromSharedPref(key) {
  try {
    if (key === refreshTokenKey || key === 'mPin' || key === 'fingerprintRegistered' || key === 'authKey') {
      await Keychain.resetGenericPassword({
        service: key === 'authKey' ? 'com.waveplus.auth' : `com.waveplus.${key}`,
      });
    } else {
      await AsyncStorage.removeItem(key);
    }
  } catch (error) {
    console.error('Error removing data:', error);
  }
}
ApiService.interceptors.request.use(
  async config => {
    const authKey = await getAuthToken();
    if (authKey) {
      config.headers.Authorization = `Bearer ${authKey}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  },
);
export async function post(endPoint, params) {
  try {
    const response = await ApiService.post(endPoint, params);
    if (response.data.authKey) {
      await setAuthKey(response.data.authKey);
    }
    if (response.data.refreshToken) {
      await putInSharedPref(refreshTokenKey, response.data.refreshToken);
    }
    return response;
  } catch (error) {
    throw error;
  }
}
export async function get(endPoint, params) {
  try {
    const response = await ApiService.get(endPoint, params);
    if (response.data.authKey) {
      await setAuthKey(response.data.authKey);
    }
    return response;
  } catch (error) {
    throw error;
  }
}

export default ApiService;
