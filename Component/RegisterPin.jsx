import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator,
  StatusBar, Keyboard, Modal, Image, Platform, Dimensions,
} from 'react-native';
import {
  responsiveScreenHeight, responsiveScreenWidth, responsiveFontSize,
} from 'react-native-responsive-dimensions';
import { useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faLock, faFingerprint } from '@fortawesome/free-solid-svg-icons';
import * as Animatable from 'react-native-animatable';
import ReactNativeBiometrics from 'react-native-biometrics';
import { post, putInSharedPref } from './ApiService';
import { updateBalance } from './Redux-toolkit-reducer/updateBalance';
import getEnvVars from '../config/env.js';
import LinearGradient from 'react-native-linear-gradient';
import faceid from '../Images/face2.png';
import { useTheme } from '../utils/ThemeContext';

const THEMECOLOR = '#F47A26';
const THEMECOLOR_SECONDARY = '#939597';
const THEMECOLOR_VARIANT1 = '#F9A76A';
const THEMECOLOR_VARIANT2 = '#D66A1F';

const themeColor = getEnvVars().THEMECOLOR;
const { width, height } = Dimensions.get('window');
const isSmallDevice = width < 375;
const isTablet = width >= 768;

export default function Register_Pin() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [pin, setPin] = useState(['', '', '', '']);
  const [Cpin, setCPin] = useState(['', '', '', '']);
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [isFaceID, setIsFaceID] = useState(false);
  const [userData, setUserData] = useState(null);

  const dispatch = useDispatch();
  const navigation = useNavigation();

  const pinRefs = [useRef(), useRef(), useRef(), useRef()];
  const CpinRefs = [useRef(), useRef(), useRef(), useRef()];

  useEffect(() => {
    setIsFaceID(Platform.OS === 'ios');
  }, []);

  const handlePinChange = (index, value, pinArray, setPinArray, refs) => {
    const newPin = [...pinArray];
    newPin[index] = value;
    setPinArray(newPin);
    setErr(null);

    if (value.length === 1 && index < 3) {
      refs[index + 1].current.focus();
    } else if (index === 3 && value.length === 1) {
      Keyboard.dismiss();
    }
  };

  const handleBackspace = (index, pinArray, setPinArray, refs) => {
    if (index > 0 && pinArray[index] === '') {
      const newPin = [...pinArray];
      newPin[index - 1] = '';
      setPinArray(newPin);
      refs[index - 1].current.focus();
    }
  };

  const handlePinSubmit = async () => {
    setLoading(true);
    const enteredPin = pin.join('');
    const confirmedPin = Cpin.join('');

    if (enteredPin.length !== 4 || confirmedPin.length !== 4) {
      setErr('4 digit PINs are required.');
      setLoading(false);
      return;
    }

    if (enteredPin !== confirmedPin) {
      setErr('PINs do not match');
      setPin(['', '', '', '']);
      setCPin(['', '', '', '']);
      setLoading(false);
      // Focus on the first input field after clearing
      setTimeout(() => {
        pinRefs[0].current?.focus();
      }, 100);
      return;
    }

    try {
      await putInSharedPref('mPin', enteredPin);
      const response = await post('/userservice/userfullview');
      if (response) {
        setUserData(response.data);
        dispatch(
          updateBalance(
            response.data.entityObject.customer.accountId.accountBalance
          )
        );
        setModalVisible(true);
      }
    } catch (error) {
      console.error(error);
      Alert.alert(
        'Error',
        'An error occurred while saving the PIN, please restart the app'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFingerprintRegister = async () => {
    setLoading(true);
    try {
      const rnBiometrics = new ReactNativeBiometrics();
      const { available } = await rnBiometrics.isSensorAvailable();

      if (!available) {
        Alert.alert('Biometric sensor not available or not enabled');
        navigateToNextPage();
        return;
      }

      const { success } = await rnBiometrics.simplePrompt({
        promptMessage: 'Scan your Biometric',
      });
      if (success) {
        Alert.alert('Biometric Enabled Successfully');
        await putInSharedPref('fingerprintRegistered', true);
      } else {
        Alert.alert('Enable Biometric failed');
      }
      navigateToNextPage();
    } catch {
      Alert.alert('Biometric check failed');
      navigateToNextPage();
    } finally {
      setLoading(false);
    }
  };

  const navigateToNextPage = async () => {
    setLoading(true);
    try {
      if (userData) {
        navigation.replace('BottomNavigator', { responseData: userData });
        setModalVisible(false);
        return;
      }

      const response = await post('/userservice/userfullview');
      if (response) {
        dispatch(
          updateBalance(
            response.data.entityObject.customer.accountId.accountBalance
          )
        );
        setModalVisible(false);
        navigation.replace('BottomNavigator', { responseData: response.data });
      }
    } catch (error) {
      console.error(error);
      Alert.alert(
        'Error',
        'An error occurred while fetching user data, please try again'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.main}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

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
              icon={faLock}
            />
          </View>
          <Text style={styles.welcomeText}>Set Your PIN</Text>
        </Animatable.View>

        {/* Form Container */}
        <View style={styles.formContainer}>
          <Animatable.View
            animation={'fadeInUp'}
            duration={1000}
            delay={200}
            style={styles.pinSection}>
            {/* Enter PIN */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Enter PIN</Text>
              <View style={styles.pinInputContainer}>
                {pin.map((digit, index) => (
                  <View key={index} style={styles.pinInputWrapper}>
                    <TextInput
                      ref={pinRefs[index]}
                      style={[
                        styles.pinInput,
                        digit !== '' && styles.pinInputFilled,
                        err && styles.pinInputError,
                      ]}
                      value={digit}
                      onChangeText={value =>
                        handlePinChange(index, value, pin, setPin, pinRefs)
                      }
                      onKeyPress={({ nativeEvent }) => {
                        if (nativeEvent.key === 'Backspace') {
                          handleBackspace(index, pin, setPin, pinRefs);
                        }
                      }}
                      maxLength={1}
                      keyboardType="number-pad"
                      secureTextEntry={true}
                      autoFocus={index === 0}
                    />
                    {digit !== '' && <View style={styles.pinDot} />}
                  </View>
                ))}
              </View>
            </View>

            {/* Re-enter PIN */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Re-enter PIN</Text>
              <View style={styles.pinInputContainer}>
                {Cpin.map((digit, index) => (
                  <View key={index} style={styles.pinInputWrapper}>
                    <TextInput
                      ref={CpinRefs[index]}
                      style={[
                        styles.pinInput,
                        digit !== '' && styles.pinInputFilled,
                        err && styles.pinInputError,
                      ]}
                      value={digit}
                      onChangeText={value =>
                        handlePinChange(index, value, Cpin, setCPin, CpinRefs)
                      }
                      onKeyPress={({ nativeEvent }) => {
                        if (nativeEvent.key === 'Backspace') {
                          handleBackspace(index, Cpin, setCPin, CpinRefs);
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
            </View>

            {/* Error Message */}
            {err && (
              <Animatable.View animation={'shake'} duration={500}>
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{err}</Text>
                </View>
              </Animatable.View>
            )}

            {/* Submit Button */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handlePinSubmit}
              disabled={loading}
              style={styles.submitButton}>
              <LinearGradient
                colors={[THEMECOLOR, THEMECOLOR_VARIANT1]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.buttonGradient}>
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.submitButtonText}>Set PIN</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animatable.View>
        </View>
      </LinearGradient>

      {/* Biometric Modal */}
      <Modal
        animationType="fade"
        transparent
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <Animatable.View
            animation={'zoomIn'}
            duration={400}
            style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Enable {isFaceID ? 'Face ID' : 'Biometric'}?
            </Text>
            <Text style={styles.modalSubtitle}>
              Quick and secure access to your account
            </Text>

            <TouchableOpacity
              onPress={handleFingerprintRegister}
              disabled={loading}
              style={styles.biometricButton}
              activeOpacity={0.8}>
              {loading ? (
                <ActivityIndicator color={THEMECOLOR} size="large" />
              ) : isFaceID ? (
                <Image source={faceid} style={[styles.faceImage, { tintColor: THEMECOLOR }]} />
              ) : (
                <FontAwesomeIcon
                  name="fingerprint"
                  size={isTablet ? 80 : 70}
                  color={THEMECOLOR}
                  icon={faFingerprint}
                />
              )}
            </TouchableOpacity>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={handleFingerprintRegister}
                disabled={loading}
                style={styles.enableButton}
                activeOpacity={0.8}>
                <LinearGradient
                  colors={[THEMECOLOR, THEMECOLOR_VARIANT1]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.enableGradient}>
                  <Text style={styles.enableButtonText}>Enable</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={navigateToNextPage}
                disabled={loading}
                style={styles.skipButton}
                activeOpacity={0.7}>
                {loading ? (
                  <ActivityIndicator color={THEMECOLOR} size="large" />
                ) : (
                  <Text style={styles.skipText}>Skip for now</Text>
                )}
              </TouchableOpacity>
            </View>
          </Animatable.View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  main: {
    flex: 1,
    backgroundColor: THEMECOLOR,
  },
  linearGradient: {
    flex: 1,
    paddingTop:
      Platform.OS === 'ios'
        ? responsiveScreenHeight(8)
        : responsiveScreenHeight(10),
  },
  headerSection: {
    alignItems: 'center',
    paddingHorizontal: responsiveScreenWidth(6),
    marginBottom: isTablet ? responsiveScreenHeight(5) : responsiveScreenHeight(3),
  },
  iconContainer: {
    width: isTablet ? 100 : isSmallDevice ? 50 : 70,
    height: isTablet ? 100 : isSmallDevice ? 50 : 70,
    borderRadius: isTablet ? 60 : isSmallDevice ? 40 : 50,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: isTablet ? 30 : 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  welcomeText: {
    fontSize: isTablet ? responsiveFontSize(4) : responsiveFontSize(3),
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 5,
    letterSpacing: 0.5,
  },
  formContainer: {
    flex: 1,
    backgroundColor: theme.isDark ? '#1a1a1a' : theme.cardBackground,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: isTablet
      ? responsiveScreenWidth(15)
      : responsiveScreenWidth(6),
    paddingTop: isTablet ? 40 : 30,
    paddingBottom: 30,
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
  },
  inputGroup: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: responsiveFontSize(1.6),
    fontWeight: '600',
    color: THEMECOLOR_SECONDARY,
    marginBottom: 10,
    alignSelf: 'flex-start',
    marginLeft: isTablet ? '10%' : '5%',
  },
  pinInputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: isTablet ? 400 : 280,
  },
  pinInputWrapper: {
    position: 'relative',
    width: isTablet ? 80 : isSmallDevice ? 50 : 50,
    height: isTablet ? 70 : isSmallDevice ? 40 : 50,
  },
  pinInput: {
    width: '100%',
    height: '100%',
    borderWidth: 2,
    borderColor: theme.isDark ? '#333333' : theme.border,
    borderRadius: isTablet ? 20 : 16,
    textAlign: 'center',
    fontSize: isTablet ? 25 : 22,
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
    width: isTablet ? 14 : 10,
    height: isTablet ? 14 : 10,
    borderRadius: isTablet ? 9 : 7,
    backgroundColor: THEMECOLOR,
    top: '50%',
    left: '50%',
    marginTop: isTablet ? -9 : -5,
    marginLeft: isTablet ? -9 : -5,
  },
  errorContainer: {
    backgroundColor: '#fef2f2',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
    marginBottom: 20,
    maxWidth: isTablet ? 400 : '100%',
  },
  errorText: {
    color: '#dc2626',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
  },
  submitButton: {
    borderRadius: 16,
    overflow: 'hidden',
    width: '100%',
    maxWidth: isTablet ? 400 : 320,
    marginTop: 10,
    height: 50,
    ...Platform.select({
      ios: {
        shadowColor: THEMECOLOR,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  buttonGradient: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: isTablet ? responsiveFontSize(2.2) : responsiveFontSize(2),
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 15,
  },
  modalContent: {
    backgroundColor: theme.cardBackground,
    borderRadius: 24,
    padding: isTablet ? 32 : 22,
    alignItems: 'center',
    width: '100%',
    maxWidth: isTablet ? 500 : 360,
    ...Platform.select({
      ios: {
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
      },
      android: {
        elevation: 15,
      },
    }),
  },
  modalTitle: {
    fontSize: isTablet ? responsiveFontSize(3) : responsiveFontSize(2.5),
    fontWeight: '700',
    color: theme.primaryText,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: responsiveFontSize(1.8),
    color: theme.secondaryText,
    textAlign: 'center',
    marginBottom: 20,
  },
  biometricButton: {
    padding: 15,
    borderRadius: 20,
    backgroundColor: theme.inputBackground,
    marginBottom: 25,
    width: isTablet ? 130 : 110,
    height: isTablet ? 130 : 110,
    justifyContent: 'center',
    alignItems: 'center',
  },
  faceImage: {
    tintColor: THEMECOLOR,
    width: isTablet ? 100 : 80,
    height: isTablet ? 100 : 80,
  },
  modalButtons: {
    width: '100%',
    gap: 15,
  },
  enableButton: {
    borderRadius: 16,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: THEMECOLOR,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  enableGradient: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  enableButtonText: {
    color: '#ffffff',
    fontSize: responsiveFontSize(2),
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  skipButton: {
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: theme.inputBackground,
    borderRadius: 16,
  },
  skipText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: theme.secondaryText,
  },
});