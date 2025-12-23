/**
 * @format
 */

import { AppRegistry, Platform } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

import messaging from '@react-native-firebase/messaging';
import { NotificationManager } from './utils/NotificationManager';

// Register background handler
messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('Message handled in the background!', remoteMessage);
    if (remoteMessage?.notification) {
        await NotificationManager.saveNotification(remoteMessage.notification, remoteMessage.messageId);
    }
});

// Register the app component with the same name as in `app.json` for all platforms
AppRegistry.registerComponent(appName, () => App);


