import { useEffect, useState } from 'react';
const { View, Image, StatusBar, Text, Pressable, Linking, Platform, Alert, StyleSheet } = require('react-native');
import { getFromSharedPref, removeFromSharedPref } from './ApiService';

import Waveplus from '../Images/Waveplus.png';
import DeviceInfo from 'react-native-device-info';
import firestore from '@react-native-firebase/firestore';
import messaging from '@react-native-firebase/messaging';
import { responsiveFontSize, responsiveScreenHeight, responsiveScreenWidth } from 'react-native-responsive-dimensions';
import getEnvVars from '../config/env';
import UpdateImage from '../Images/updateImage.jpg';
import * as Animatable from 'react-native-animatable';
import { NotificationManager } from '../utils/NotificationManager';
import { useTheme } from '../utils/ThemeContext';

const themeColor = getEnvVars().THEMECOLOR;

const Splace = ({ navigation }) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    checkInitialNotification();
    getVerion();
  }, [navigation]);

  const checkInitialNotification = async () => {
    try {
      const remoteMessage = await messaging().getInitialNotification();
      if (remoteMessage?.notification) {
        console.log('App opened from notification click (quit state):', remoteMessage);
        await NotificationManager.saveNotification(remoteMessage.notification, remoteMessage.messageId);
        await NotificationManager.setPendingNavigation(true);
      }
    } catch (error) {
      console.log('Error checking initial notification:', error);
    }
  };

  const getVerion = async () => {
    const currentVersion = await DeviceInfo.getVersion();
    console.log("Current vesrion is...", currentVersion)
    if (Platform.OS === 'android') {
      const firestoreVersion = await firestore().collection('versions').get();
      if (currentVersion < firestoreVersion.docs[0]._data.version) {
        setUpdateAvailable(true);
        navigation.replace(LoginPage)
      } else {
        getPin();
      }
    } else if (Platform.OS === 'ios') {
      const firestoreIosVersion = await firestore()
        .collection('versions')
        .get();

      if (currentVersion < firestoreIosVersion.docs[0]._data.iosVersion) {
        setUpdateAvailable(true);
        navigation.replace(LoginPage)
      } else {
        getPin();
      }
    }

    async function getPin() {
      const userPin = await getFromSharedPref('mPin');
      const timer = setTimeout(() => {
        navigation.replace(userPin ? 'Login_Pin' : 'LoginPage');
      }, 3000);

      return () => clearTimeout(timer);
    }
  };

  const openPlayStore = async () => {
    const packageName = 'com.dwellsmart';
    const url = `market://details?id=${packageName}`;
    removeFromSharedPref('authKey');
    removeFromSharedPref('mPin');
    removeFromSharedPref('fingerprintRegistered');
    await Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Alert.alert(
          'Error',
          'unable to open playstore, update the app manually',
        );
        console.error(`Cannot open Play Store URL: ${url}`);
      }
    });
  };

  const openAppStore = async () => {
    const appId = '6473162557';
    const url = `itms-apps://apps.apple.com/app/id${appId}`;
    removeFromSharedPref('authKey');
    removeFromSharedPref('mPin');
    removeFromSharedPref('fingerprintRegistered');
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          'Error',
          'Unable to open the App Store, please update the app manually.'
        );
        console.error(`Cannot open App Store URL: ${url}`);
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'An error occurred while trying to open the App Store.'
      );
      console.error('Error opening App Store URL:', error);
    }
  };

  return (
    <>
      {updateAvailable ? (
        <View style={styles.updateMainView}>
          <Image source={UpdateImage} style={styles.image} />
          <Text style={styles.timeToUpdateText}>Time To Update!</Text>
          <Text style={styles.pleaseUpdateText}>Please update our app</Text>
          {Platform.OS === 'android' ? (
            <Pressable onPress={openPlayStore} style={styles.btnView}>
              <Text style={styles.btnText}>Update App</Text>
            </Pressable>
          ) :
            <Pressable onPress={openAppStore} style={styles.btnView}>
              <Text style={styles.btnText}>Update App</Text>
            </Pressable>
          }
        </View>
      ) : (
        <View style={styles.splashMain}>
          <StatusBar backgroundColor={theme.background} barStyle={theme.statusBarStyle} />
          <Animatable.View
            animation={{
              0: {
                opacity: 0,
                translateY: -50,
                scale: 0.5,
              },
              0.6: {
                opacity: 1,
                translateY: 10,
                scale: 1.05,
              },
              1: {
                opacity: 1,
                translateY: 0,
                scale: 1,
              },
            }}
            duration={1200}
            easing="ease-out-back"
            style={{ width: '100%' }}>
            <Animatable.View
              animation={{
                0: { scale: 1 },
                0.5: { scale: 1.08 },
                1: { scale: 1 },
              }}
              iterationCount="infinite"
              duration={2500}
              delay={1200}
              easing="ease-in-out"
              style={styles.logoContainer}>
              <Image source={Waveplus} style={styles.logoImage} resizeMode="contain" />
            </Animatable.View>
          </Animatable.View>
        </View>
      )}
    </>
  );
};

export default Splace;

const createStyles = (theme) => StyleSheet.create({
  updateMainView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.background,
  },
  image: {
    height: responsiveScreenHeight(40),
    width: responsiveScreenWidth(80),
    objectFit: 'cover',
    marginBottom: 30,
  },
  timeToUpdateText: {
    fontSize: responsiveFontSize(3),
    fontWeight: '700',
    letterSpacing: 1,
    color: theme.primaryText,
  },
  pleaseUpdateText: {
    color: theme.secondaryText,
    marginBottom: 20,
    marginTop: 5,
    letterSpacing: 0.7,
  },
  btnView: {
    backgroundColor: themeColor,
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 50,
    alignSelf: 'center',
  },
  btnText: {
    color: 'white',
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
  },
  splashMain: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.background,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: responsiveScreenWidth(85),
    height: responsiveScreenHeight(8),
  },
});
