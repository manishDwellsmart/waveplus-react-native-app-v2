import { useEffect, useState } from 'react';
const {
  View,
  Image,
  StatusBar,
  Text,
  Pressable,
  Linking,
  Platform,
  Alert,
  StyleSheet,
} = require('react-native');
import { getFromSharedPref, removeFromSharedPref } from './ApiService';

import WavePlusLogo from '../Images/waveplus_svg.svg';
import DeviceInfo from 'react-native-device-info';
import firestore from '@react-native-firebase/firestore';
import {
  responsiveFontSize,
  responsiveScreenHeight,
  responsiveScreenWidth,
} from 'react-native-responsive-dimensions';
import getEnvVars from '../config/env';
import UpdateImage from '../Images/updateImage.jpg';
import * as Animatable from 'react-native-animatable';

const themeColor = getEnvVars().THEMECOLOR;

const Splace = ({ navigation }) => {
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    getVerion();
  }, [navigation]);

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
    //  Alert.alert("data removed")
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
          <StatusBar backgroundColor={'white'} barStyle={'dark-content'} />
          <Animatable.View
            animation={'bounceIn'}
            duration={2000}
            style={{ width: '100%' }}>
            <WavePlusLogo />
          </Animatable.View>
        </View>
      )}
    </>
  );
};

export default Splace;

const styles = StyleSheet.create({
  updateMainView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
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
    color: 'black',
  },
  pleaseUpdateText: {
    color: 'gray',
    marginBottom: 20,
    marginTop: 5,
    letterSpacing: 0.7,
    color: 'gray',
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
    backgroundColor: 'white',
  },
});
