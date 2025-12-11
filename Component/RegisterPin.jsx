import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Keyboard,
  Modal,
  Image,
  Platform
} from 'react-native';
import { responsiveScreenHeight, responsiveScreenWidth, responsiveFontSize } from 'react-native-responsive-dimensions';
import { useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome';
import ReactNativeBiometrics from 'react-native-biometrics';
import { post, putInSharedPref } from './ApiService';
import { updateBalance } from './Redux-toolkit-reducer/updateBalance';
import getEnvVars from '../config/env.js';
import faceid from '../Images/face2.png';

export default function Register_Pin() {
  const [pin, setPin] = useState(['', '', '', '']);
  const [Cpin, setCPin] = useState(['', '', '', '']);
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [isFaceID, setIsFaceID] = useState(false);

  const themeColor = getEnvVars().THEMECOLOR;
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

    if (value.length === 1 && index < 3) refs[index + 1].current.focus();
    else if (index === 3 && value.length === 1) Keyboard.dismiss();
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
      setLoading(false);
      return;
    }

    try {
      await putInSharedPref('mPin', enteredPin);
      const response = await post('/userservice/userfullview');
      if (response) {
        dispatch(updateBalance(response.data.entityObject.customer.accountId.accountBalance));
        setModalVisible(true);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'An error occurred while saving the PIN, please restart the app');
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

      const { success } = await rnBiometrics.simplePrompt({ promptMessage: 'Scan your Biometric' });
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
    try {
      const response = await post('/userservice/userfullview');
      if (response) {
        dispatch(updateBalance(response.data.entityObject.customer.accountId.accountBalance));
        setModalVisible(false);
        navigation.replace('BottomNavigator', { responseData: response.data });
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'An error occurred while fetching user data, please try again');
    }
  };

  return (
    <SafeAreaView style={styles.mainDiv}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />

      <View style={styles.topView}>
        <View style={styles.mainUIview}>
          <Icon name="lock" size={responsiveScreenHeight(7)} color={themeColor} />
          <Text style={styles.headText}>Set your lock</Text>
          <Text style={styles.setPinText}>Set your Lock to secure your app.</Text>
        </View>

        <View style={styles.pinView}>
          <Text style={{ color: 'black' }}>Enter PIN</Text>
          <View style={styles.pinCollView}>
            <View style={styles.inputView}>
              {pin.map((v, i) => (
                <TextInput
                  key={i}
                  ref={pinRefs[i]}
                  style={styles.textInput}
                  keyboardType="numeric"
                  secureTextEntry
                  maxLength={1}
                  value={v}
                  onChangeText={t => handlePinChange(i, t, pin, setPin, pinRefs)}
                  autoFocus={i === 0}
                />
              ))}
            </View>
          </View>

          <Text style={{ color: 'black', marginTop: 10 }}>Re-enter PIN</Text>
          <View style={styles.pinCollView}>
            <View style={styles.inputView}>
              {Cpin.map((v, i) => (
                <TextInput
                  key={i}
                  ref={CpinRefs[i]}
                  style={styles.textInput}
                  keyboardType="numeric"
                  secureTextEntry
                  maxLength={1}
                  value={v}
                  onChangeText={t => handlePinChange(i, t, Cpin, setCPin, CpinRefs)}
                />
              ))}
            </View>
          </View>

          {err && <Text style={styles.errorText}>{err}</Text>}

          <TouchableOpacity style={styles.btnView} onPress={handlePinSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Set PIN</Text>}
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal */}
      <Modal animationType="slide" transparent visible={modalVisible}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Enable {isFaceID ? 'Face ID' : 'Biometric'}?</Text>
            <TouchableOpacity onPress={handleFingerprintRegister} style={styles.biometricBtn}>
              {isFaceID ? (
                <Image source={faceid} style={styles.faceImage} />
              ) : (
                <Icon name="fingerprint" size={responsiveScreenHeight(5)} color={themeColor} />
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={navigateToNextPage} style={styles.skipBtn}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mainDiv: { flex: 1, backgroundColor: 'white', alignItems: 'center' },
  topView: { width: responsiveScreenWidth(100), marginTop: 20, alignItems: 'center' },
  mainUIview: { width: responsiveScreenWidth(75), alignItems: 'center' },
  headText: { color: '#007AFF', fontWeight: 'bold', fontSize: responsiveFontSize(3.5), marginTop: 20 },
  setPinText: { color: 'gray', letterSpacing: 1, textAlign: 'center', marginVertical: 20 },
  pinView: { width: '100%', alignItems: 'center', paddingVertical: 20 },
  pinCollView: { borderWidth: 0.5, borderColor: '#007AFF', borderRadius: 5, marginTop: 10, width: '90%' },
  inputView: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: Platform.OS === 'ios' ? 15 : 10 },
  textInput: { borderBottomWidth: 1, borderColor: 'gray', textAlign: 'center', width: responsiveScreenWidth(8), fontSize: 20, color: 'black' },
  btnView: { width: responsiveScreenWidth(80), backgroundColor: '#007AFF', borderRadius: 50, alignItems: 'center', paddingVertical: 10, marginTop: 20 },
  btnText: { fontWeight: 'bold', fontSize: 22, color: 'white' },
  errorText: { color: 'red', fontSize: 12, marginTop: 10 },
  modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { backgroundColor: 'white', borderRadius: 20, padding: 20, alignItems: 'center', width: '80%' },
  modalTitle: { fontSize: responsiveFontSize(2.5), fontWeight: 'bold', marginBottom: 20 },
  biometricBtn: { marginBottom: 20 },
  faceImage: { width: 90, height: 90 },
  skipBtn: { paddingVertical: 5 },
  skipText: { fontSize: 17, fontWeight: 'bold', color: 'gray' }
});
