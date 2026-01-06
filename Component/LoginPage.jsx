import {
    StyleSheet, View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert, BackHandler,
    StatusBar, KeyboardAvoidingView, Platform, ScrollView, Dimensions,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { post } from './ApiService';
import { login, setAuthKey } from './AuthService';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { jwtDecode } from 'jwt-decode';
import { useDispatch } from 'react-redux';
import getEnvVars from '../config/env.js';
import {
    responsiveFontSize, responsiveScreenHeight, responsiveScreenWidth,
} from 'react-native-responsive-dimensions';
import { putInSharedPref, getFromSharedPref, removeFromSharedPref } from './ApiService';
import { updateBalance } from './Redux-toolkit-reducer/updateBalance';
import AsyncStorage from '@react-native-async-storage/async-storage';
import EyeOpen from '../Images/eye-open.svg';
import EyeClose from '../Images/eye-close.svg';
import Key from "../Images/key1.svg";
import User from '../Images/user.svg';
import { GetDeviceToken } from '../utils/GetDeviceToken';
import ForgotPassword from './ForgetPassword.jsx';
import { useTheme } from '../utils/ThemeContext';

const THEMECOLOR = '#F47A26';
const THEMECOLOR_SECONDARY = '#939597';
const THEMECOLOR_VARIANT1 = '#F9A76A';
const THEMECOLOR_VARIANT2 = '#D66A1F';

const refreshTokenKey = getEnvVars().REFRESH_TOKEN_KEY;
const themeColor = getEnvVars().THEMECOLOR;

const { width, height } = Dimensions.get('window');
const isSmallDevice = width < 375;
const isTablet = width >= 768;

function LoginPage() {
    const { theme } = useTheme();
    const dispatch = useDispatch();
    const navigation = useNavigation();
    var [username, setUsername] = useState('');
    var [passWord, setPassword] = useState('');
    const [Err, setErr] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [userType, setUserType] = useState(false);
    const [forgotPass, setForgotPass] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const [usernameFocused, setUsernameFocused] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);

    const trimmedUsername = username.trim();
    const trimmedPassword = passWord.trim();

    useFocusEffect(
        React.useCallback(() => {
            const backAction = () => {
                Alert.alert(
                    'Exit App',
                    'Are you sure you want to exit?',
                    [
                        {
                            text: 'Cancel',
                            onPress: () => null,
                            style: 'cancel',
                        },
                        {
                            text: 'Exit',
                            onPress: () => BackHandler.exitApp(),
                            style: 'destructive',
                        },
                    ],
                    { cancelable: false },
                );
                return true;
            };

            const backHandler = BackHandler.addEventListener(
                'hardwareBackPress',
                backAction,
            );
            return () => {
                backHandler.remove();
            };
        }, []),
    );

    useEffect(() => {
        // Clear authentication keys
        removeFromSharedPref('authKey');
        // removeFromSharedPref('mPin');
        removeFromSharedPref('fingerprintRegistered');
        // const accountSpecificKeys = [
        //     'lastDG',
        //     'lastGrid',
        //     'lastvphaseR',
        //     'lastvphaseY',
        //     'lastvphaseB',
        //     'cPhaseR',
        //     'cPhaseY',
        //     'cPhaseB',
        //     'runningLoad',
        //     'lastReadingTime',
        //     'relayStatus',
        //     'lastEnergySource',
        // ];

        // AsyncStorage.multiRemove(accountSpecificKeys).then(() => {
        //     console.log('Previous account data cleared from AsyncStorage');
        // }).catch(error => {
        //     console.error('Error clearing previous account data:', error);
        // });
    }, [])

    const getValidDeviceToken = async (retries = 3, delay = 1000) => {
        let token = await AsyncStorage.getItem('deviceToken');

        if (!token) {
            console.log("Device token not found, fetching...");
            for (let i = 0; i < retries; i++) {
                try {
                    token = await GetDeviceToken();
                    if (token) {
                        return token;
                    }
                } catch (error) {
                    console.error(`Token fetch attempt ${i + 1} failed:`, error);
                }
                if (i < retries - 1) {
                    await new Promise(res => setTimeout(res, delay));
                }
            }
        }
        return token;
    };

    const handleLogin = async () => {
        try {
            if (trimmedUsername.length < 2) {
                setErr('Please enter a valid username');
                setIsLoading(false);
                return;
            }

            if (trimmedPassword.length < 2) {
                setErr('Please enter a valid password');
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            setErr('');

            console.log("Getting device token...");
            const deviceId = await getValidDeviceToken();

            if (!deviceId) {
                setErr('Unable to get device information. Please try again.');
                setIsLoading(false);
                Alert.alert(
                    'Device Token Error',
                    'Could not retrieve device information. Please restart the app and try again.',
                    [{ text: 'OK' }],
                );
                return;
            }

            console.log("Device ID obtained:", deviceId);

            const mpin = await getFromSharedPref('mPin');
            console.log("Saved PIN exists:", !!mpin);

            console.log("Attempting login with:", {
                username: trimmedUsername,
                hasPassword: !!trimmedPassword,
                hasDeviceId: !!deviceId,
            });

            const response = await login(trimmedUsername, trimmedPassword, deviceId);
            console.log('Login response status:', response?.status);

            if (!response) {
                throw new Error('No response from server');
            }

            if (response.status === 'OK') {
                let decodedToken = null;
                try {
                    console.log('Attempting to decode authKey...');
                    decodedToken = jwtDecode(response.authKey);
                    console.log('JWT decoded successfully:', decodedToken);
                } catch (decodeErr) {
                    console.error('JWT decode failed (login):', decodeErr);
                    setErr('Authentication error. Please try again.');
                    setIsLoading(false);
                    return;
                }

                const role = decodedToken?.roles?.[0] ?? 'user';
                console.log('User role:', role);

                if (role === 'user') {
                    setUserType('User');
                    await setAuthKey(response.authKey);
                    await putInSharedPref(refreshTokenKey, response.refreshToken.trim());

                    // const accountSpecificKeys = [
                    //     'lastDG',
                    //     'lastGrid',
                    //     'lastvphaseR',
                    //     'lastvphaseY',
                    //     'lastvphaseB',
                    //     'cPhaseR',
                    //     'cPhaseY',
                    //     'cPhaseB',
                    //     'runningLoad',
                    //     'lastReadingTime',
                    //     'relayStatus',
                    //     'lastEnergySource',
                    // ];

                    // await AsyncStorage.multiRemove(accountSpecificKeys);
                    // console.log('Previous account live data cleared after successful login');

                    if (mpin) {
                        navigation.replace('Login_Pin');
                    } else {
                        navigation.replace('Register_Pin');
                    }

                    setIsLoading(false);
                } else {
                    setIsLoading(false);
                    navigation.navigate('Admin');
                    setUsername('');
                    setPassword('');
                }
            } else {
                setIsLoading(false);
                const errorMessage = response.message || 'Invalid username or password';
                setErr(errorMessage);
                console.log('Login failed:', errorMessage);
            }
        } catch (error) {
            setIsLoading(false);
            console.error('Login error:', error);
            let errorMessage = 'Login failed. Please try again.';

            if (error.message?.includes('Network')) {
                errorMessage = 'Network error. Please check your connection.';
            } else if (error.message?.includes('timeout')) {
                errorMessage = 'Request timeout. Please try again.';
            } else if (error.message) {
                errorMessage = error.message;
            }

            setErr(errorMessage);
            Alert.alert('Login Error', errorMessage, [{ text: 'OK' }]);
        }
    };

    function handleNameValue(enteredName) {
        setUsername(enteredName);
        if (enteredName.length > 3) {
            setErr(null);
        }
    }

    function handlePasswordValue(enteredPassword) {
        setPassword(enteredPassword);
        if (enteredPassword.length > 3) {
            setErr(null);
        }
    }

    function closeForgotPage() {
        navigation.replace('LoginPage');
        setForgotPass(false);
    }

    const styles = createStyles(theme);
    return (
        <View style={styles.main}>
            <StatusBar
                barStyle="light-content"
                backgroundColor="transparent"
                translucent
            />
            {isLoading ? (
                <View style={styles.indicatorContainer}>
                    <ActivityIndicator size="large" color={THEMECOLOR} />
                    <Text style={styles.loadingText}>Signing you in...</Text>
                </View>
            ) : (
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'undefined'}
                    style={styles.keyboardView}>
                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                        contentInsetAdjustmentBehavior="never"
                        keyboardShouldPersistTaps="handled">
                        <LinearGradient
                            colors={[THEMECOLOR, THEMECOLOR_VARIANT1, THEMECOLOR_VARIANT2]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.linearGradient}>

                            {/* Header Section */}
                            <View style={styles.headerSection}>
                                <Text style={styles.welcomeText}>Welcome Back</Text>
                                <Text style={styles.subtitleText}>
                                    Sign in to continue to your account
                                </Text>
                            </View>

                            {/* Form Section */}
                            <View style={styles.formContainer}>
                                {/* Username Input */}
                                <View style={styles.inputWrapper}>
                                    <Text style={styles.inputLabel}>Username</Text>
                                    <View style={[
                                        styles.inputContainer,
                                        usernameFocused && styles.inputContainerFocused,
                                        Err && trimmedUsername.length < 2 && styles.inputContainerError
                                    ]}>
                                        <View style={styles.iconContainer}>
                                            <User height={20} width={20} stroke={THEMECOLOR} />
                                        </View>
                                        <TextInput
                                            style={styles.input}
                                            autoCapitalize="none"
                                            placeholder="Enter your username"
                                            cursorColor={THEMECOLOR}
                                            placeholderTextColor={THEMECOLOR_SECONDARY}
                                            autoComplete="off"
                                            value={username}
                                            onChangeText={handleNameValue}
                                            onFocus={() => setUsernameFocused(true)}
                                            onBlur={() => setUsernameFocused(false)}
                                        />
                                    </View>
                                </View>

                                {/* Password Input */}
                                <View style={styles.inputWrapper}>
                                    <Text style={styles.inputLabel}>Password</Text>
                                    <View style={[
                                        styles.inputContainer,
                                        passwordFocused && styles.inputContainerFocused,
                                        Err && trimmedPassword.length < 2 && styles.inputContainerError
                                    ]}>
                                        <View style={styles.iconContainer}>
                                            <Key height={20} width={20} stroke={THEMECOLOR} />
                                        </View>
                                        <TextInput
                                            secureTextEntry={!isVisible}
                                            style={styles.input}
                                            autoCapitalize="none"
                                            placeholder="Enter your password"
                                            cursorColor={THEMECOLOR}
                                            placeholderTextColor={THEMECOLOR_SECONDARY}
                                            autoComplete="off"
                                            value={passWord}
                                            onChangeText={handlePasswordValue}
                                            onFocus={() => setPasswordFocused(true)}
                                            onBlur={() => setPasswordFocused(false)}
                                        />
                                        <TouchableOpacity
                                            onPress={() => setIsVisible(!isVisible)}
                                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                            activeOpacity={0.7}
                                            style={styles.eyeIcon}>
                                            {isVisible ? (
                                                <EyeOpen height={22} width={22} />
                                            ) : (
                                                <EyeClose height={22} width={22} />
                                            )}
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                {/* Forgot Password */}
                                <TouchableOpacity
                                    onPress={() => setForgotPass(true)}
                                    style={styles.forgotButton}
                                    activeOpacity={0.7}>
                                    <Text style={styles.forgotText}>Forgot Password?</Text>
                                </TouchableOpacity>

                                {/* Error Message */}
                                {Err ? (
                                    <View style={styles.errorContainer}>
                                        <Text style={styles.errorText}>{Err}</Text>
                                    </View>
                                ) : null}

                                {/* Login Button */}
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={handleLogin}
                                    style={styles.loginButton}>
                                    <LinearGradient
                                        colors={[THEMECOLOR, THEMECOLOR_VARIANT1]}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                        style={styles.buttonGradient}>
                                        <Text style={styles.loginButtonText}>Sign In</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                        </LinearGradient>
                    </ScrollView>
                </KeyboardAvoidingView>
            )}
            <ForgotPassword isVisible={forgotPass} close={closeForgotPage} />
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
        minHeight: '100%',
        paddingTop: Platform.OS === 'ios' ? 60 : 90,
    },
    headerSection: {
        alignItems: 'center',
        paddingHorizontal: 24,
        marginBottom: 40,
    },
    welcomeText: {
        fontSize: 32,
        fontWeight: '700',
        color: '#ffffff',
        letterSpacing: 0.5,
    },
    subtitleText: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.8)',
        textAlign: 'center',
        paddingHorizontal: 20,
    },
    formContainer: {
        flex: 1,
        backgroundColor: theme.isDark ? '#1a1a1a' : theme.cardBackground,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingHorizontal: isTablet ? responsiveScreenWidth(15) : responsiveScreenWidth(6),
        paddingTop: isTablet ? 60 : 40,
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
    inputWrapper: {
        marginBottom: 10,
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
    inputContainerError: {
        borderColor: '#ef4444',
    },
    iconContainer: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 14,
        color: theme.primaryText,
        padding: 0,
    },
    eyeIcon: {
        padding: 8,
        marginLeft: 8,
    },
    forgotButton: {
        alignSelf: 'flex-end',
        marginBottom: 24,
        paddingVertical: 4,
    },
    forgotText: {
        color: THEMECOLOR,
        fontSize: 14,
        fontWeight: '600',
    },
    errorContainer: {
        backgroundColor: '#fef2f2',
        borderRadius: 12,
        padding: 12,
        marginBottom: 20,
        borderLeftWidth: 4,
        borderLeftColor: '#ef4444',
    },
    errorText: {
        color: '#dc2626',
        fontSize: 14,
        fontWeight: '500',
    },
    loginButton: {
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 24,
        height: 50,
        ...Platform.select({
            ios: {
                shadowColor: THEMECOLOR,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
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
    loginButtonText: {
        color: '#ffffff',
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    indicatorContainer: {
        flex: 1,
        backgroundColor: theme.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 16,
        color: THEMECOLOR,
        fontSize: 16,
        fontWeight: '600',
    },
});

export default LoginPage;