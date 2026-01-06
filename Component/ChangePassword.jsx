import React, { useState, useRef, useEffect } from 'react';
import {
    Text, View, StyleSheet, TouchableOpacity, Keyboard, TextInput, KeyboardAvoidingView,
    Platform, ScrollView, StatusBar,
} from 'react-native';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import {
    responsiveHeight, responsiveWidth, responsiveFontSize, responsiveScreenWidth,
} from 'react-native-responsive-dimensions';
import LinearGradient from 'react-native-linear-gradient';
import getEnvVars from '../config/env.js';
import CustomModal from './CustomModal.jsx';
import EyeOpen from '../Images/eye-open.svg';
import EyeClose from '../Images/eye-close.svg';
import { useTheme } from '../utils/ThemeContext';

const THEMECOLOR = '#F47A26';
const THEMECOLOR_SECONDARY = '#939597';
const THEMECOLOR_VARIANT1 = '#F9A76A';
const THEMECOLOR_VARIANT2 = '#D66A1F';

const envVars = getEnvVars();
const apiUrl = envVars.API_URL;

function ChangePassword({ route }) {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const { responseData } = route.params;
    const [email, setEmail] = useState(responseData.emailId);
    const [isNewPasswordVisible, setIsNewPasswordVisible] = useState(false);
    const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
    const [userId, setuserId] = useState(responseData.userId);
    const [visible, setVisible] = useState(false);
    const navigation = useNavigation();

    const otpRefs = [
        useRef(null),
        useRef(null),
        useRef(null),
        useRef(null),
        useRef(null),
        useRef(null),
    ];

    const [newPassword, setNewPassword] = useState('');
    const [cPassword, setcPassword] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [err, setErr] = useState(null);
    const [newPasswordFocused, setNewPasswordFocused] = useState(false);
    const [cPasswordFocused, setCPasswordFocused] = useState(false);
    const [otpFocused, setOtpFocused] = useState([false, false, false, false, false, false]);
    const timeoutRef = useRef(null);

    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);


    const changePassword = async () => {
        console.log('change password called ');
        try {
            if (newPassword.length >= 6 && cPassword.length >= 6) {
                if (newPassword === cPassword) {
                    if (otp.some(digit => digit !== '')) {
                        setErr(null);
                        const headers = {
                            userId: userId,
                            otp: otp.join(''),
                            newPassword: newPassword,
                        };

                        console.log('header', headers);

                        const response = await axios.post(
                            apiUrl + '/authenticate/saveNewPassword',
                            {},
                            {
                                headers: headers,
                            },
                        );

                        if (response.data.message === 'Please! Enter Correct OTP!') {
                            setErr('Please Enter Correct OTP!');
                        } else if (response.data.message === 'Your Password has been changed!') {
                            Toast.show({
                                type: 'success',
                                text1: 'Success',
                                text2: 'Your Password successfully Changed',
                                visibilityTime: 2000,
                                autoHide: true,
                                topOffset: 20,
                                bottomOffset: 40,
                                position: 'top',
                                style: {
                                    backgroundColor: 'green',
                                    borderRadius: 8,
                                },
                                textStyle: {
                                    color: 'black',
                                },
                            });

                            timeoutRef.current = setTimeout(() => {
                                navigation.replace('LoginPage');
                            }, 2000);
                        } else {
                            setErr(response.data.message || 'An error occurred');
                        }
                    } else {
                        setErr('otp required!');
                    }
                } else {
                    setErr('password and confirm password do not match');
                }
            } else {
                setErr('password length should be at least 6 digits');
            }
        } catch (error) {
            console.error('Change Password Error:', error);
            if (error.response && error.response.data && error.response.data.message) {
                setErr(error.response.data.message);
            } else if (error.message) {
                setErr(error.message);
            } else {
                setErr('session expired, please try again');
            }
        }
    };

    const handleOtpChange = (index, value) => {
        if (index === 5 && value.length === 1) {
            Keyboard.dismiss();
        }
        const updatedOtp = [...otp];
        updatedOtp[index] = value;
        setOtp(updatedOtp);

        if (value !== '') {
            if (index < otpRefs.length - 1) {
                otpRefs[index + 1].current.focus();
            }
        }
    };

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

    const handlePassword = password => {
        {
            password.length > 0 ? setErr('') : setErr(err);
        }
        setNewPassword(password);
    };

    const handleCPassword = Cpassword => {
        {
            Cpassword.length > 0 ? setErr('') : setErr(err);
        }
        setcPassword(Cpassword);
    };

    const handleResendOTP = async () => {
        try {
            const header = {
                UserId: userId,
                EmailId: email,
            };
            const response = await axios.post(
                apiUrl + '/authenticate/forgotPassword',
                {},
                {
                    headers: header,
                },
            );
            if (response) {
                setVisible(true);
            }
        } catch (error) {
            console.error('Resend OTP error:', error);
            setErr('Failed to resend OTP. Please try again.');
        }
    };

    const closeModal = () => {
        setVisible(false);
    };

    const handleOtpFocus = (index, focused) => {
        const newOtpFocused = [...otpFocused];
        newOtpFocused[index] = focused;
        setOtpFocused(newOtpFocused);
    };

    return (
        <View style={styles.main}>
            <StatusBar
                barStyle="light-content"
                backgroundColor="transparent"
                translucent
            />
            <Toast />
            <CustomModal visible={visible} onClose={closeModal} />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'undefined'}
                style={styles.keyboardView}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled">
                    <LinearGradient
                        colors={[THEMECOLOR, THEMECOLOR_VARIANT1, THEMECOLOR_VARIANT2]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.linearGradient}>

                        {/* Header Section */}
                        <View style={styles.headerSection}>
                            <Text style={styles.title}>Change Password</Text>
                            <Text style={styles.description}>
                                Enter your new password and the OTP sent to your registered email
                            </Text>
                        </View>

                        {/* Form Section */}
                        <View style={styles.formContainer}>
                            {/* New Password Input */}
                            <View style={styles.inputWrapper}>
                                <Text style={styles.inputLabel}>New Password</Text>
                                <View style={[
                                    styles.inputContainer,
                                    newPasswordFocused && styles.inputContainerFocused,
                                    err && newPassword.length < 6 && styles.inputContainerError
                                ]}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Enter new password"
                                        value={newPassword}
                                        autoCapitalize="none"
                                        placeholderTextColor={THEMECOLOR_SECONDARY}
                                        secureTextEntry={!isNewPasswordVisible}
                                        cursorColor={THEMECOLOR}
                                        onChangeText={password => handlePassword(password)}
                                        onFocus={() => setNewPasswordFocused(true)}
                                        onBlur={() => setNewPasswordFocused(false)}
                                    />
                                    <TouchableOpacity
                                        onPress={() => setIsNewPasswordVisible(!isNewPasswordVisible)}
                                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                        activeOpacity={0.7}
                                        style={styles.eyeIcon}>
                                        {isNewPasswordVisible ? (
                                            <EyeOpen height={22} width={22} />
                                        ) : (
                                            <EyeClose height={22} width={22} />
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* Confirm Password Input */}
                            <View style={styles.inputWrapper}>
                                <Text style={styles.inputLabel}>Confirm Password</Text>
                                <View style={[
                                    styles.inputContainer,
                                    cPasswordFocused && styles.inputContainerFocused,
                                    err && cPassword.length < 6 && styles.inputContainerError
                                ]}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Confirm new password"
                                        value={cPassword}
                                        autoCapitalize="none"
                                        cursorColor={THEMECOLOR}
                                        secureTextEntry={!isConfirmPasswordVisible}
                                        placeholderTextColor={THEMECOLOR_SECONDARY}
                                        onChangeText={confirmPassword => handleCPassword(confirmPassword)}
                                        onFocus={() => setCPasswordFocused(true)}
                                        onBlur={() => setCPasswordFocused(false)}
                                    />
                                    <TouchableOpacity
                                        onPress={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}
                                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                        activeOpacity={0.7}
                                        style={styles.eyeIcon}>
                                        {isConfirmPasswordVisible ? (
                                            <EyeOpen height={22} width={22} />
                                        ) : (
                                            <EyeClose height={22} width={22} />
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* OTP Input Section */}
                            <View style={styles.otpWrapper}>
                                <Text style={styles.inputLabel}>Enter OTP</Text>
                                <View style={styles.otpContainer}>
                                    {otpRefs.map((ref, index) => (
                                        <View
                                            key={index}
                                            style={[
                                                styles.otpBox,
                                                otpFocused[index] && styles.otpBoxFocused,
                                                otp[index] !== '' && styles.otpBoxFilled
                                            ]}>
                                            <TextInput
                                                ref={ref}
                                                style={styles.otpInput}
                                                placeholder="0"
                                                value={otp[index]}
                                                maxLength={1}
                                                keyboardType="number-pad"
                                                cursorColor={THEMECOLOR}
                                                placeholderTextColor={THEMECOLOR_SECONDARY}
                                                onChangeText={getOtp => handleOtpChange(index, getOtp)}
                                                onFocus={() => handleOtpFocus(index, true)}
                                                onBlur={() => handleOtpFocus(index, false)}
                                                onKeyPress={event => {
                                                    if (event.nativeEvent.key === 'Backspace') {
                                                        handleBackspace(otp, setOtp, otpRefs);
                                                    }
                                                }}
                                            />
                                        </View>
                                    ))}
                                </View>
                            </View>

                            {/* Error Message */}
                            {err ? (
                                <View style={styles.errorContainer}>
                                    <Text style={styles.errorText}>{err}</Text>
                                </View>
                            ) : null}

                            {/* Resend OTP */}
                            <TouchableOpacity
                                activeOpacity={0.7}
                                style={styles.resendButton}
                                onPress={handleResendOTP}>
                                <Text style={styles.resendText}>Resend OTP?</Text>
                            </TouchableOpacity>

                            {/* Submit Button */}
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={changePassword}
                                style={styles.submitButton}>
                                <LinearGradient
                                    colors={[THEMECOLOR, THEMECOLOR_VARIANT1]}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.buttonGradient}>
                                    <Text style={styles.submitButtonText}>SUBMIT</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </LinearGradient>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const createStyles = (theme) => StyleSheet.create({
    main: {
        flex: 1,
        backgroundColor: THEMECOLOR,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    linearGradient: {
        flex: 1,
        minHeight: responsiveHeight(100),
        paddingTop: Platform.OS === 'ios' ? 60 : 60,
    },
    headerSection: {
        alignItems: 'center',
        paddingHorizontal: 24,
        marginBottom: 40,
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        color: '#ffffff',
        marginBottom: 12,
        letterSpacing: 0.5,
    },
    description: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.9)',
        textAlign: 'center',
        paddingHorizontal: 20,
        lineHeight: 22,
    },
    formContainer: {
        flex: 1,
        backgroundColor: theme.isDark ? '#1a1a1a' : theme.cardBackground,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingHorizontal: responsiveScreenWidth(6),
        paddingTop: 30,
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
    inputWrapper: {
        marginBottom: 15,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.secondaryText,
        marginBottom: 8,
        marginLeft: 4,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.isDark ? '#2a2a2a' : theme.inputBackground,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: theme.isDark ? '#333333' : theme.border,
        paddingHorizontal: 16,
        height: 50,
        ...Platform.select({
            ios: {
                shadowColor: theme.shadow,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: theme.isDark ? 0.2 : 0.05,
                shadowRadius: 4,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    inputContainerFocused: {
        borderColor: THEMECOLOR,
        backgroundColor: theme.isDark ? '#2a2a2a' : theme.cardBackground,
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
    inputContainerError: {
        borderColor: '#ef4444',
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: theme.primaryText,
        padding: 0,
    },
    eyeIcon: {
        padding: 8,
        marginLeft: 8,
    },
    otpWrapper: {
        marginBottom: 20,
        marginTop: 5,
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    otpBox: {
        width: '15%',
        aspectRatio: 1,
        backgroundColor: theme.isDark ? '#2a2a2a' : theme.inputBackground,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: theme.isDark ? '#333333' : theme.border,
        justifyContent: 'center',
        alignItems: 'center',
        ...Platform.select({
            ios: {
                shadowColor: theme.shadow,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: theme.isDark ? 0.2 : 0.05,
                shadowRadius: 4,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    otpBoxFocused: {
        borderColor: THEMECOLOR,
        backgroundColor: theme.isDark ? '#2a2a2a' : theme.cardBackground,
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
    otpBoxFilled: {
        borderColor: THEMECOLOR,
        backgroundColor: theme.isDark ? '#3a2a1a' : '#fff7ed',
    },
    otpInput: {
        fontSize: 20,
        fontWeight: '600',
        color: theme.primaryText,
        textAlign: 'center',
        width: '100%',
        padding: 0,
    },
    errorContainer: {
        backgroundColor: '#fef2f2',
        borderRadius: 12,
        padding: 12,
        marginBottom: 8,
        borderLeftWidth: 4,
        borderLeftColor: '#ef4444',
    },
    errorText: {
        color: '#dc2626',
        fontSize: 14,
        fontWeight: '500',
    },
    resendButton: {
        alignSelf: 'center',
        marginBottom: 10,
        paddingVertical: 8,
        paddingHorizontal: 12,
    },
    resendText: {
        color: THEMECOLOR,
        fontSize: 14,
        fontWeight: '600',
    },
    submitButton: {
        borderRadius: 16,
        overflow: 'hidden',
        height: 56,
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
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: 1,
    },
});

export default ChangePassword;
