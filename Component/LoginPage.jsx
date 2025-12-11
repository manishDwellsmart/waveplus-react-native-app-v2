import {
    StyleSheet,
    View,
    Image,
    Text,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    BackHandler,
    Dimensions,
    StatusBar,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { post } from './ApiService';
import { login, setAuthKey } from './AuthService';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import jwtDecodeLib from 'jwt-decode';
import { useDispatch } from 'react-redux';
import getEnvVars from '../config/env.js';
import { putInSharedPref, getFromSharedPref, removeFromSharedPref } from './ApiService';
import { updateBalance } from './Redux-toolkit-reducer/updateBalance';
import AsyncStorage from '@react-native-async-storage/async-storage';
import OpenEye from '../Images/eye-open.svg';
import CloseEye from '../Images/eye-close.svg';
import {
    responsiveFontSize,
    responsiveScreenHeight,
} from 'react-native-responsive-dimensions';
import Key from "../Images/key1.svg";
import User from '../Images/user.svg';
import { GetDeviceToken } from '../utils/GetDeviceToken';
import ForgotPassword from './ForgetPassword.jsx';

const refreshTokenKey = getEnvVars().REFRESH_TOKEN_KEY;
const themeColor = getEnvVars().THEMECOLOR;

function LoginPage() {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    var [username, setUsername] = useState('');
    var [passWord, setPassword] = useState('');
    const [Err, setErr] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [userType, setUserType] = useState(false);
    const [nameColor, setNameColor] = useState('white');
    const [passColor, setPassColor] = useState('white');
    const [forgotPass, setForgotPass] = useState(false);
    const [isVisible, setIsVisible] = useState(false);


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
        removeFromSharedPref('authKey');
        // removeFromSharedPref('mPin');
        removeFromSharedPref('fingerprintRegistered');

    }, [])

    const getValidDeviceToken = async (retries = 2, delay = 1000) => {
        let token = await AsyncStorage.getItem('deviceToken');
        console.log("retries token", token)
        if (!token) {
            console.log("Device token not found, fetching...");
            await GetDeviceToken();
            for (let i = 0; i < retries; i++) {
                token = await AsyncStorage.getItem('deviceToken');
                if (token) break;
                console.log(`Waiting for token... attempt ${i + 1}`);
                await new Promise(res => setTimeout(res, delay));
            }
        }
        return token;
    };

    const handleLogin = async () => {
        try {
            // 1) Basic validation
            if (trimmedUsername.length < 2) {
                setErr('Please enter a valid username');
                setNameColor('red');
                setIsLoading(false);
                return;
            }

            if (trimmedPassword.length < 2) {
                setErr('Please enter a valid password');
                setPassColor('red');
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            setErr('');
            setNameColor('white');
            setPassColor('white');

            // 2) Device token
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

            // 3) Saved PIN check
            const mpin = await getFromSharedPref('mPin');
            console.log("Saved PIN exists:", !!mpin);

            // 4) Login call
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
                const decoder = jwtDecodeLib?.default ?? jwtDecodeLib;
                let decodedToken = null;
                try {
                    decodedToken = decoder ? decoder(response.authKey) : null;
                } catch (decodeErr) {
                    console.error('JWT decode failed (login):', decodeErr);
                }

                const role = decodedToken?.roles?.[0] ?? 'user';
                console.log('User role:', role);

                if (role === 'user') {
                    setUserType('User');
                    await setAuthKey(response.authKey);
                    await putInSharedPref(refreshTokenKey, response.refreshToken.trim());

                    if (mpin) {
                        // PIN already set → full data + home
                        const userResponse = await post('/userservice/userfullview');
                        if (userResponse?.data?.entityObject) {
                            dispatch(
                                updateBalance(
                                    userResponse.data.entityObject.customer.accountId.accountBalance,
                                ),
                            );
                            navigation.replace('BottomNavigator', {
                                responseData: userResponse.data,
                            });
                        } else {
                            throw new Error('Invalid user data received');
                        }
                    } else {
                        // PIN nahi hai → PIN register screen
                        navigation.replace('Register_Pin');
                    }

                    setIsLoading(false);
                } else {
                    // Admin
                    setIsLoading(false);
                    navigation.navigate('Admin');
                    setUsername('');
                    setPassword('');
                }
            } else {
                // ❌ Yahan dubara LoginPage pe navigate NAHI karna
                setIsLoading(false);
                const errorMessage =
                    response.message || response.error || 'Invalid username or password';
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
            setNameColor('white');
            setErr(null);
        }
    }

    function handlePasswordValue(enteredPassword) {
        setPassword(enteredPassword);
        if (enteredPassword.length > 3) {
            setPassColor('white');
            setErr(null);
        }
    }

    function closeForgotPage() {
        navigation.replace('LoginPage');
        setForgotPass(false);
    }

    return (
        <View showsVerticalScrollIndicator={false} style={styles.main}>
            <StatusBar backgroundColor={'#00042a'} />
            {isLoading ? (
                <View style={styles.indicatorContainer}>
                    <ActivityIndicator size="large" color="#F47A26" />
                </View>
            ) : (
                <>
                    <View showsVerticalScrollIndicator={false} >
                        <LinearGradient
                            colors={['#000428', '#6dd5ed']}
                            start={{ x: 1, y: 0.4 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.linearGradient}>
                            <View style={{ width: '80%', marginTop: 70 }}>
                                <Text style={styles.continue}>Login</Text>
                                <Text style={{ color: 'white' }}>Please login to continue!</Text>
                            </View>

                            <View style={styles.inputview}>
                                <User height={30} width={30} stroke={"black"} />
                                <TextInput
                                    style={styles.input}
                                    autoCapitalize="none"
                                    placeholder="username"
                                    cursorColor={'#939597'}
                                    placeholderTextColor={'gray'}
                                    autoComplete="off"
                                    value={username}
                                    onChangeText={enteredName => handleNameValue(enteredName)}
                                />
                            </View>

                            <View style={styles.passwordinputview}>
                                <Key stroke={"black"} />
                                <TextInput
                                    textAlign="left"
                                    secureTextEntry={!isVisible}
                                    style={styles.passwordinput}
                                    autoCapitalize="none"
                                    placeholder="password"
                                    cursorColor={'#939597'}
                                    placeholderTextColor={'gray'}
                                    autoComplete="off"
                                    value={passWord}
                                    onChangeText={enteredPassword =>
                                        handlePasswordValue(enteredPassword)
                                    }
                                />
                                <TouchableOpacity
                                    onPress={() => setIsVisible(!isVisible)}
                                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                    activeOpacity={0.7}

                                >
                                    {isVisible ? (
                                        <OpenEye
                                            height={27}
                                            width={27}
                                            style={{ width: 27, height: 27 }}
                                        />
                                    ) : (
                                        <CloseEye
                                            height={27}
                                            width={27}
                                            style={{ width: 27, height: 27 }}
                                        />
                                    )}
                                </TouchableOpacity>
                            </View>
                            <View style={styles.forgotpasscont}>
                                <TouchableOpacity
                                    onPress={() => setForgotPass(true)}
                                    style={[styles.forgetbtn, { alignItems: 'flex-end' }]}>
                                    <Text style={{ color: themeColor, fontSize: 14 }}>
                                        Forgot Password?
                                    </Text>
                                </TouchableOpacity>
                            </View>



                            {Err ? <Text style={styles.Err}>{Err}</Text> : ''}

                            <View style={styles.btnview}>
                                <TouchableOpacity
                                    activeOpacity={0.7}
                                    onPress={() => handleLogin()}
                                    style={styles.loginbtn}>
                                    <Text style={styles.btntext}>Sign In</Text>
                                </TouchableOpacity>
                            </View>
                        </LinearGradient>
                    </View>
                    <ForgotPassword isVisible={forgotPass} close={closeForgotPage} />
                </>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    main: {
        flex: 1,

    },

    login: {
        display: 'flex',
        justifyContent: 'flex-start',
        alignItems: 'center',
        width: '100%',
    },

    logo: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10
    },

    continue: {
        color: 'white',
        textAlign: 'left',
        width: '80%',
        fontSize: responsiveFontSize(3.5),
        fontWeight: 'bold',
    },

    inputview: {
        width: '90%',
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 5,
        height: responsiveScreenHeight(6),
        marginTop: 30
    },

    passwordinputview: {
        width: '90%',
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 5,
        height: responsiveScreenHeight(6),
        marginTop: -20

    },

    input: {
        width: '81%',
        color: 'black',
        fontSize: responsiveFontSize(2),
        textAlign: 'left',
        borderLeftWidth: 1,
        borderLeftColor: 'black',
        paddingLeft: 15
    },
    passwordinput: {
        width: '68%',
        color: 'black',
        fontSize: responsiveFontSize(2),
        textAlign: 'left',
        borderLeftWidth: 1,
        borderLeftColor: 'black',
        paddingLeft: 15,

    },

    logintxt: {
        textAlign: 'left',
        fontSize: 30,
        color: 'black',
        fontWeight: 'bold',
        marginLeft: 20,
    },

    details: {
        marginLeft: 20,
        marginBottom: 15,
        color: 'black',
    },

    usernamelogo: {
        width: 40,
        height: 40,
        marginRight: -45,
    },

    Err: {
        color: '#FF0303',
        marginLeft: 20,
        fontSize: 13,
        height: 'auto',
        letterSpacing: 0.3,
    },
    fieldname: {
        marginTop: 10,
        marginLeft: 20,
        fontWeight: 'bold',
    },

    btnview: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
        width: '100%',
        gap: 10,
    },

    loginbtn: {
        backgroundColor: '#fff',
        paddingVertical: 13,
        borderRadius: 50,
        width: '80%',
    },

    btntext: {
        color: '#F47A26',
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    forgotpasscont: {
        marginRight: -180,
        marginTop: -30,


    },
    forgetbtn: {
        alignItems: 'flex-end'
    },


    message: {
        color: 'black',
    },

    indicatorContainer: {
        height: '100%',
        backgroundColor: 'white',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
    },

    linearGradient: {
        display: 'flex',
        alignItems: 'center',
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
        gap: 40,

    },

});

export default LoginPage;

