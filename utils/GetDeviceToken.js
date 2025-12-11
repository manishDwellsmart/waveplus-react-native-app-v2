import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';


export const GetDeviceToken = async () => {
    try {
        await messaging().registerDeviceForRemoteMessages();
        const token = await messaging().getToken();
        console.log("✅ Device Token Retrieved: ", token);
        await AsyncStorage.setItem('deviceToken', token);
        return token;
    } catch (err) {
        console.error("❌ Error getting device token:", err);
        console.error("Error details:", err.message);
        return null;
    }

}
