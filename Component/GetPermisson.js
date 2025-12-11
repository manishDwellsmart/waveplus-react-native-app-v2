import { Platform, Alert } from 'react-native';
import { request, openSettings, RESULTS } from 'react-native-permissions';
import messaging from '@react-native-firebase/messaging';
import { PermissionsAndroid } from 'react-native';


export default async function GetPermission() {
  try {
    if (Platform.OS === 'android') {
        const result = await request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
        if (result !== RESULTS.GRANTED) {
          Alert.alert(
            'Permission Required',
            'Allow Storage Permission For Download PDF',
            [
              {
                text: 'Open Settings',
                onPress: () => openSettings(),
              },
              {
                text: 'OK',
              },
            ]
          );
          return 'denied';
        } else {
          return 'granted';
        }
    } else if (Platform.OS === 'ios' || Platform.OS === 'macos') 
    {
      try {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        return 'granted';
      } else {
        Alert.alert(
          'Permission Required',
          'Allow Storage Permission For Download Statements',
          [
            {
              text: 'Open Settings',
              onPress: () => openSettings(),
            },
            {
              text: 'OK',
            },
          ]
        );
        return 'denied';
      }
      
    } catch (error) {
      console.log("err during ios permission...", error);
      
    }
      
    }
  } catch (err) {
    Alert.alert('Error', err);
    return 'Error while checking permissions';
  }
}


