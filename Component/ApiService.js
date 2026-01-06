import axios from 'axios';
import * as Keychain from 'react-native-keychain';
import { setAuthKey } from './AuthService';
import getEnvVars from '../config/env.js';

const envVars = getEnvVars();
const apiUrl = envVars.API_URL;

const keyName = envVars.AUTH_KEY;
const refreshTokenKey = envVars.REFRESH_TOKEN_KEY;

const ApiService = axios.create({
  baseURL: apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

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


export async function getFromSharedPref(key) {
  try {
    const credentials = await Keychain.getInternetCredentials(key);

    if (!credentials) {
      return false;
    }

    const value = credentials.password;
    if (value === null) {
      return false;
    }

    try {
      return JSON.parse(value);
    } catch (parseError) {
      console.warn(` Failed to parse value for key "${key}":`, value);
      return false;
    }
  } catch (error) {
    console.error('Error retrieving data:', error);
    return false;
  }
}


export async function putInSharedPref(key, value) {
  try {
    await Keychain.setInternetCredentials(key, key, JSON.stringify(value));
  } catch (error) {
    console.error('Error storing data:', error);
  }
}

export async function removeFromSharedPref(key) {
  try {
    await Keychain.resetInternetCredentials({ server: key });
  } catch (error) {
    console.error('Error removing data:', error);
  }
}

ApiService.interceptors.request.use(
  async config => {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: 'com.waveplus.auth',
      });
      if (credentials) {
        config.headers.Authorization = `Bearer ${credentials.password}`;
      }
    } catch (error) {
      console.error('Error getting auth key in interceptor:', error);
    }
    return config;
  },

  error => {
    return Promise.reject(error);
  },
);

export async function post(endPoint, params) {
  try {
    var response = await ApiService.post(endPoint, params);
    setAuthKey((await response).data.authKey);
    if (response.data.refreshToken) {
      putInSharedPref(refreshTokenKey, response.data.refreshToken);
    }
    return response;
  } catch (error) {
    throw error;
  }
}

export async function get(endPoint, params) {
  try {
    var response = ApiService.get(endPoint, params);
    setAuthKey((await response).data.authKey);
    return response;
  } catch (error) {
    throw error;
  }
}

export default ApiService;
