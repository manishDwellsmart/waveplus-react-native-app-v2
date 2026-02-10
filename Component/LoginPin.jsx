import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, Keyboard, StatusBar, Platform, Dimensions,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { updateBalance } from './Redux-toolkit-reducer/updateBalance';
import getEnvVars from '../config/env.js';
import { responsiveFontSize, responsiveScreenHeight, responsiveScreenWidth } from 'react-native-responsive-dimensions';
import { post, getFromSharedPref, removeFromSharedPref } from './ApiService';
import { NotificationManager } from '../utils/NotificationManager';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faKey, faFingerprint } from '@fortawesome/free-solid-svg-icons';
import * as Animatable from 'react-native-animatable';
import ReactNativeBiometrics, { FaceID, TouchID, Biometrics } from 'react-native-biometrics';
import LinearGradient from 'react-native-linear-gradient';
import faceid from '../Images/face2.png';
import { Image } from 'react-native';
import { useTheme } from '../utils/ThemeContext';

const THEMECOLOR = '#F47A26';
const THEMECOLOR_SECONDARY = '#939597';
const THEMECOLOR_VARIANT1 = '#F9A76A';
const THEMECOLOR_VARIANT2 = '#D66A1F';

const themeColor = getEnvVars().THEMECOLOR;
const refreshTokenKey = getEnvVars().REFRESH_TOKEN_KEY;
const authKey = getEnvVars().AUTH_KEY;

const { width, height } = Dimensions.get('window');
const isSmallDevice = width < 375;
const isTablet = width >= 768;

export default function Login_Pin() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const dispatch = useDispatch();
  const [pin, setPin] = useState(['', '', '', '']);
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showBiometric, setShowBiometric] = useState(false);
  const [biometryType, setBiometryType] = useState(null);
  const inputRefs = [useRef(), useRef(), useRef(), useRef()];
  const navigation = useNavigation();


  useEffect(() => {
    const checkBiometricAvailability = async () => {
      try {
        const rnBiometrics = new ReactNativeBiometrics();
        const { available, biometryType } = await rnBiometrics.isSensorAvailable();

        console.log('Biometric available:', available, 'Type:', biometryType);

        if (available) {
          setShowBiometric(true);
          setBiometryType(biometryType);
          const fingerprintRegistered = await getFromSharedPref('fingerprintRegistered');
          if (fingerprintRegistered) {
            setTimeout(() => handleFingerprintLogin(), 500);
          }
        }
      } catch (error) {
        console.error('Biometric check error:', error);
      }
    };

    checkBiometricAvailability();
  }, []);

  const handleFingerprintLogin = async () => {
    try {
      const rnBiometrics = new ReactNativeBiometrics();
      const result = await rnBiometrics.simplePrompt({ promptMessage: 'Unlock WavePlus' });

      if (!result.success) {
        setLoading(false);
        return;
      }

      setLoading(true);
      await authenticateAndFetchUser();
    } catch (error) {
      console.error('Fingerprint login error:', error);
      setLoading(false);
    }
  };

  const handlePinSubmit = async () => {
    try {
      const savedPin = await getFromSharedPref('mPin');
      const completePin = pin.join('');

      if (savedPin !== completePin) {
        setErr('Incorrect PIN. Please try again.');
        setPin(['', '', '', '']);
        inputRefs[0].current?.focus();
        setLoading(false);
        return;
      }

      setLoading(true);
      await authenticateAndFetchUser();
    } catch (error) {
      console.error('PIN login error:', error);
      setLoading(false);
    }
  };

  const authenticateAndFetchUser = async () => {
    try {
      const refreshToken = await getFromSharedPref(refreshTokenKey);

      await post('/authenticate/refreshToken', { refreshToken });
      const response = await post('/userservice/userfullview');

      dispatch(
        updateBalance(response.data.entityObject.customer.accountId.accountBalance),
      );

      const shouldGoToNotification = await NotificationManager.getPendingNavigation();

      navigation.replace('BottomNavigator', {
        responseData: response.data,
        navigateToNotification: shouldGoToNotification
      });
    } catch (error) {
      handleSessionExpired();
    } finally {
      setLoading(false);
    }
  };

  const handleSessionExpired = () => {
    Alert.alert('Session Expired', 'Please login again to continue.', [
      { text: 'OK', onPress: () => { } }
    ]);
    removeFromSharedPref(authKey);
    removeFromSharedPref(refreshTokenKey);
    navigation.replace('LoginPage');
  };

  const handlePinChange = async (index, value) => {
    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);
    setErr(null);

    if (value.length === 1 && index < 3) {
      if (inputRefs[index + 1] && inputRefs[index + 1].current) {
        inputRefs[index + 1].current.focus();
      }
    } else if (index === 3 && value.length === 1) {
      Keyboard.dismiss();
    }
  };

  useEffect(() => {
    const isAllDigitsEntered = pin.every(digit => digit.length === 1);
    if (isAllDigitsEntered) {
      handlePinSubmit();
    }
  }, [pin]);

  const handleBackspace = (inputArray, setInputArray, inputRefs) => {
    for (let i = inputArray.length - 1; i >= 0; i--) {
      if (i === 0 || inputArray[i] !== '') {
        const newInputArray = [...inputArray];
        newInputArray[i] = '';
        setInputArray(newInputArray);

        if (inputRefs[i] && inputRefs[i].current) {
          inputRefs[i].current.focus();
        }
        break;
      }
    }
  };

  const forgotPin = async () => {
    Alert.alert(
      'Forgot PIN?',
      'You will be logged out and need to login again with your credentials.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          style: 'destructive',
          onPress: async () => {
            await removeFromSharedPref('mPin');
            await removeFromSharedPref(refreshTokenKey);
            await removeFromSharedPref('authKey');
            await removeFromSharedPref('fingerprintRegistered');
            navigation.replace('LoginPage');
          }
        }
      ]
    );
  };

  return (
    <View style={styles.main}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />
      {loading ? (
        <View style={styles.loadingView}>
          <ActivityIndicator color={THEMECOLOR} size="large" />
          <Text style={styles.loadingText}>Authenticating...</Text>
        </View>
      ) : (
        <LinearGradient
          colors={[THEMECOLOR, THEMECOLOR_VARIANT1, THEMECOLOR_VARIANT2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.linearGradient}>

          {/* Header Section */}
          <Animatable.View
            animation={'fadeInDown'}
            duration={1000}
            style={styles.headerSection}>
            <View style={styles.iconContainer}>
              <FontAwesomeIcon
                color={THEMECOLOR}
                size={isTablet ? 50 : isSmallDevice ? 25 : 35}
                icon={faKey}
              />
            </View>
            <Text style={styles.welcomeText}>Welcome Back</Text>
            <Text style={styles.subtitleText}>Enter your PIN to continue</Text>
          </Animatable.View>

          {/* Form Container */}
          <View style={styles.formContainer}>
            {/* PIN Input Section */}
            <Animatable.View
              animation={'fadeInUp'}
              duration={1000}
              delay={200}
              style={styles.pinSection}>
              <View style={styles.pinInputContainer}>
                {pin.map((digit, index) => (
                  <View key={index} style={styles.pinInputWrapper}>
                    <TextInput
                      ref={inputRefs[index]}
                      style={[
                        styles.pinInput,
                        digit !== '' && styles.pinInputFilled,
                        err && styles.pinInputError
                      ]}
                      value={digit}
                      onChangeText={value => handlePinChange(index, value)}
                      onKeyPress={({ nativeEvent }) => {
                        if (nativeEvent.key === 'Backspace') {
                          handleBackspace(pin, setPin, inputRefs);
                        }
                      }}
                      maxLength={1}
                      keyboardType="number-pad"
                      secureTextEntry={true}
                    />
                    {digit !== '' && <View style={styles.pinDot} />}
                  </View>
                ))}
              </View>

              {err && (
                <Animatable.View animation={'shake'} duration={500}>
                  <View style={styles.errorContainer}>
                    <Text style={styles.errorText}> {err}</Text>
                  </View>
                </Animatable.View>
              )}

              {/* Forgot PIN */}
              <TouchableOpacity
                onPress={forgotPin}
                activeOpacity={0.7}
                style={styles.forgotButton}>
                <Text style={styles.forgotText}>Forgot PIN?</Text>
              </TouchableOpacity>
            </Animatable.View>

            {/* Biometric Button */}
            {showBiometric && (
              <Animatable.View
                animation={'fadeIn'}
                duration={1000}
                delay={400}
                style={styles.biometricSection}>
                <TouchableOpacity
                  style={styles.biometricButton}
                  onPress={handleFingerprintLogin}
                  activeOpacity={0.7}>
                  <LinearGradient
                    colors={[THEMECOLOR, THEMECOLOR_VARIANT1]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.biometricGradient}>
                    {/* {biometryType === FaceID ? (
                      <Image source={faceid} style={{ width: isTablet ? 28 : 24, height: isTablet ? 28 : 24, tintColor: '#ffffff' }} />
                    ) : (
                      <FontAwesomeIcon
                        color="#ffffff"
                        size={isTablet ? 28 : 24}
                        icon={faFingerprint}
                      />
                    )} */}
                    {/* <Text style={styles.biometricText}>
                      Use {biometryType === FaceID ? 'Face ID' : biometryType === TouchID ? 'Touch ID' : 'Biometric'}
                    </Text> */}
                  </LinearGradient>
                </TouchableOpacity>
              </Animatable.View>
            )}
          </View>
        </LinearGradient>
      )}
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  main: {
    flex: 1,
    backgroundColor: THEMECOLOR,
  },
  loadingView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.background,
  },
  loadingText: {
    marginTop: 16,
    color: THEMECOLOR,
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
  },
  linearGradient: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? responsiveScreenHeight(8) : responsiveScreenHeight(10),
  },
  headerSection: {
    alignItems: 'center',
    paddingHorizontal: responsiveScreenWidth(6),
    marginBottom: isTablet ? responsiveScreenHeight(5) : responsiveScreenHeight(4),
  },
  iconContainer: {
    width: isTablet ? 100 : isSmallDevice ? 50 : 70,
    height: isTablet ? 100 : isSmallDevice ? 50 : 70,
    borderRadius: isTablet ? 60 : isSmallDevice ? 40 : 50,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: isTablet ? 30 : 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  welcomeText: {
    fontSize: isTablet ? responsiveFontSize(4) : responsiveFontSize(3.5),
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  subtitleText: {
    fontSize: isTablet ? responsiveFontSize(2.2) : responsiveFontSize(2),
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    paddingHorizontal: responsiveScreenWidth(5),
  },
  formContainer: {
    flex: 1,
    backgroundColor: theme.isDark ? '#1a1a1a' : theme.cardBackground,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: isTablet ? responsiveScreenWidth(15) : responsiveScreenWidth(6),
    paddingTop: isTablet ? 70 : 60,
    paddingBottom: 40,
    ...Platform.select({
      ios: {
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: theme.isDark ? 0.3 : 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  pinSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  pinInputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: isTablet ? 400 : 280,
    marginBottom: 20,
  },
  pinInputWrapper: {
    position: 'relative',
    width: isTablet ? 80 : isSmallDevice ? 50 : 60,
    height: isTablet ? 80 : isSmallDevice ? 50 : 60,
  },
  pinInput: {
    width: '100%',
    height: '100%',
    borderWidth: 2,
    borderColor: theme.isDark ? '#333333' : theme.border,
    borderRadius: isTablet ? 20 : 16,
    textAlign: 'center',
    fontSize: isTablet ? 28 : 24,
    fontWeight: 'bold',
    color: 'transparent',
    backgroundColor: theme.isDark ? '#2a2a2a' : theme.inputBackground,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme.isDark ? 0.2 : 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  pinInputFilled: {
    borderColor: THEMECOLOR,
    borderWidth: 2,
    backgroundColor: theme.cardBackground,
    ...Platform.select({
      ios: {
        shadowColor: THEMECOLOR,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  pinInputError: {
    borderColor: '#ef4444',
    borderWidth: 2,
  },
  pinDot: {
    position: 'absolute',
    width: isTablet ? 18 : 14,
    height: isTablet ? 18 : 14,
    borderRadius: isTablet ? 9 : 7,
    backgroundColor: THEMECOLOR,
    top: '50%',
    left: '50%',
    marginTop: isTablet ? -9 : -7,
    marginLeft: isTablet ? -9 : -7,
  },
  errorContainer: {
    backgroundColor: '#fef2f2',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
    marginBottom: 15,
    maxWidth: isTablet ? 400 : '100%',
  },
  errorText: {
    color: '#dc2626',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
  },
  forgotButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  forgotText: {
    color: THEMECOLOR,
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
  },
  // biometricSection: {
  //   alignItems: 'center',
  //   marginTop: isTablet ? 30 : 20,
  // },
  // biometricButton: {
  //   borderRadius: 16,
  //   overflow: 'hidden',
  //   width: isTablet ? responsiveScreenWidth(50) : '100%',
  //   maxWidth: isTablet ? 400 : 320,
  //   height: isTablet ? 60 : 50,
  //   ...Platform.select({
  //     ios: {
  //       shadowColor: THEMECOLOR,
  //       shadowOffset: { width: 0, height: 4 },
  //       shadowOpacity: 0.3,
  //       shadowRadius: 8,
  //     },
  //     android: {
  //       elevation: 6,
  //     },
  //   }),
  // },
  // biometricGradient: {
  //   flex: 1,
  //   height: '100%',
  //   flexDirection: 'row',
  //   alignItems: 'center',
  //   justifyContent: 'center',
  // },
  // biometricText: {
  //   marginLeft: 12,
  //   color: '#ffffff',
  //   fontSize: isTablet ? responsiveFontSize(2.2) : responsiveFontSize(2),
  //   fontWeight: '700',
  //   letterSpacing: 0.5,
  // },
});