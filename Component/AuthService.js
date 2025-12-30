import axios from 'axios';
import * as Keychain from 'react-native-keychain';
import getEnvVars from '../config/env';

const envVars = getEnvVars();

const apiUrl = envVars.API_URL;
const isDebug = envVars.DEBUG;

const keyName = envVars.AUTH_KEY;
const AuthService = axios.create({
  baseURL: apiUrl,
  timeout: 30000, // 30 seconds timeout
});

export async function setAuthKey(authKey) {
  try {
    await Keychain.setGenericPassword(keyName, authKey, {
      service: 'com.waveplus.auth',
    });
  } catch (error) {
    console.log('Error setting auth key:', error);
  }
}

export async function getAuthKey() {
  try {
    const credentials = await Keychain.getGenericPassword({
      service: 'com.waveplus.auth',
    });
    if (credentials) {
      return credentials.password;
    }
    return null;
  } catch (error) {
    console.log('Error getting auth key:', error);
    return null;
  }
}

export const removeAuthenticationKey = async () => {
  try {
    await Keychain.resetGenericPassword({
      service: 'com.waveplus.auth',
    });
    console.log('Authentication key removed successfully.');
  } catch (error) {
    console.error('Error removing authentication key:', error);
  }
};


export async function login(username, passWord, deviceId) {
  try {
    const AuthKey = await AuthService.post('/authenticate', {
      username,
      passWord,
      deviceId
    });
    if (AuthKey) {
      return AuthKey.data;
    } else {
      throw new Error('Authentication failed');
    }
  } catch (error) {
    if (error.response?.status === 502) {
      return 'Bad Request';
    } else if (error.response?.status === 401) {
      return 'Invalid username and password';
    }
    return 'Login failed';
  }
}

export default AuthService;
