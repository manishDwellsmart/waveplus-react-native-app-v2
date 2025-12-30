import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';


export const GetDeviceToken = async () => {
    try {
        await messaging().registerDeviceForRemoteMessages();
        const token = await messaging().getToken();
        if (token) {
            await AsyncStorage.setItem('deviceToken', token);
            console.log("✅ Device Token Retrieved: ", token);
            return token;
        }
        throw new Error('Failed to retrieve device token');
    } catch (err) {
        console.error("❌ Error getting device token:", err);
        console.error("Error details:", err.message);
        return null;
    }
};
