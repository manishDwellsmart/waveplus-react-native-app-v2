import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    FlatList,
    SafeAreaView,
    StatusBar,
    Switch,
    Alert,
    ActivityIndicator,
    Platform,
    Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import getEnvVars from '../config/env.js';
import { removeFromSharedPref, putInSharedPref, getFromSharedPref } from './ApiService';
import Right_Arrow from '../Images/rightArrow.svg';
import DeviceInfo from 'react-native-device-info';
import User from '../Images/user.svg';
import Noti from '../Images/noti_bell.svg';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import ReactNativeBiometrics from 'react-native-biometrics';
import faceid from '../Images/face2.png';
import { useFocusEffect } from '@react-navigation/native';
import { NotificationManager } from '../utils/NotificationManager';

const refreshTokenKey = getEnvVars().REFRESH_TOKEN_KEY;
const themeColor = getEnvVars().THEMECOLOR;

// Screen dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Responsive helpers
const responsiveFontSize = (percentage) => Math.round((SCREEN_HEIGHT * percentage) / 100);
const responsiveScreenHeight = (percentage) => (SCREEN_HEIGHT * percentage) / 100;
const responsiveScreenWidth = (percentage) => (SCREEN_WIDTH * percentage) / 100;

function Profile({ route, responseData: propResponseData }) {
    const navigation = useNavigation();
    const responseData = propResponseData || route?.params?.responseData;
    const appVersion = DeviceInfo.getVersion();
    const [fingerprintRegistered, setFingerprintRegistered] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isFaceID, setIsFaceID] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    useFocusEffect(
        React.useCallback(() => {
            const loadCount = async () => {
                const count = await NotificationManager.getUnreadCount();
                setUnreadCount(count);
            };
            loadCount();
        }, [])
    );

    useEffect(() => {
        if (Platform.OS === 'ios') {
            setIsFaceID(true);
        } else {
            setIsFaceID(false);
        }
        checkFingerprintRegistration();
    }, []);

    const checkFingerprintRegistration = async () => {
        const isRegistered = await getFromSharedPref('fingerprintRegistered');
        setFingerprintRegistered(!!isRegistered);
    };

    const handleFingerprintRegister = async () => {
        setLoading(true);
        try {
            const rnBiometrics = new ReactNativeBiometrics();
            const resultObject = await rnBiometrics.isSensorAvailable();
            const { available } = resultObject;

            if (available) {
                const result = await rnBiometrics.simplePrompt({
                    promptMessage: 'Scan your Biometric',
                });

                if (result.success) {
                    Alert.alert('Biometric Enabled Successfully');
                    await putInSharedPref('fingerprintRegistered', true);
                    setFingerprintRegistered(true);
                } else {
                    Alert.alert('Enable Biometric failed');
                }
            } else {
                Alert.alert('Biometric sensor not available or not enabled');
            }
        } catch (error) {
            console.log('Biometric check error:', error);
            Alert.alert('Biometric check failed');
        } finally {
            setLoading(false);
        }
    };

    const handleFingerprintToggle = () => {
        if (fingerprintRegistered) {
            Alert.alert(
                'Disable Biometric',
                'Are you sure you want to disable biometric?',
                [
                    { text: 'No', style: 'cancel' },
                    {
                        text: 'Yes',
                        onPress: async () => {
                            await removeFromSharedPref('fingerprintRegistered');
                            checkFingerprintRegistration();
                        },
                    },
                ],
            );
        } else {
            handleFingerprintRegister();
        }
    };

    const handleLogOut = async () => {
        await removeFromSharedPref(refreshTokenKey);
        await removeFromSharedPref('authKey');
        await removeFromSharedPref('mPin');
        await removeFromSharedPref('fingerprintRegistered');
        navigation.replace('LoginPage');
    };

    const data = [
        { icon: <User height={24} width={24} />, fieldName: 'User Info', description: 'Manage your account details' },
        { icon: <Noti fill={themeColor} height={24} width={24} />, fieldName: 'Notification', description: 'Configure notifications' },
    ];

    const handleDetails = (field) => {
        if (field === 'User Info') {
            navigation.navigate('UserInfo', {
                responseData: responseData.entityObject.customer,
            });
        } else if (field === 'Notification') {
            navigation.navigate('Notification_screen');
        }
    };

    return (
        <SafeAreaView style={Styles.mainView}>
            <StatusBar backgroundColor={'white'} />
            <View style={Styles.topView}>
                <Image
                    style={{ width: responsiveScreenWidth(25), height: responsiveScreenWidth(25) }}
                    source={require('../Images/boy.png')}
                />
                <Text
                    style={{
                        fontWeight: 'bold',
                        color: themeColor,
                        fontSize: responsiveFontSize(3),
                        marginTop: responsiveScreenHeight(2),
                    }}>
                    {responseData.entityObject.customer
                        ? responseData.entityObject.customer.customerName
                        : 'No Name'}
                </Text>
            </View>

            <View style={Styles.flatListView}>
                <FlatList
                    data={data}
                    style={{ width: '100%' }}
                    contentContainerStyle={{
                        paddingHorizontal: responsiveScreenWidth(5),
                        paddingVertical: 5
                    }}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            onPress={() => handleDetails(item.fieldName)}
                            activeOpacity={0.5}
                        >
                            <View style={Styles.listView}>
                                <View style={Styles.iconContainer}>
                                    {item.icon}
                                </View>
                                <View style={Styles.textContainer}>
                                    <Text style={Styles.itemName}>{item.fieldName}</Text>
                                    <Text style={Styles.itemDescription}>{item.description}</Text>
                                </View>
                                {item.fieldName === 'Notification' && unreadCount > 0 && (
                                    <View style={{
                                        backgroundColor: 'red',
                                        borderRadius: 10,
                                        minWidth: 20,
                                        height: 20,
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        paddingHorizontal: 6,
                                        marginRight: 10
                                    }}>
                                        <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}>
                                            {unreadCount > 99 ? '99+' : unreadCount}
                                        </Text>
                                    </View>
                                )}
                                <View style={Styles.arrowContainer}>
                                    <MaterialCommunityIcons
                                        name="chevron-right"
                                        size={24}
                                        color="#C0C0C0"
                                    />
                                </View>
                            </View>
                        </TouchableOpacity>
                    )}
                />
            </View>

            <View style={Styles.biometricCard}>
                <View style={Styles.biometricIconContainer}>
                    {isFaceID ? (
                        <Image source={faceid} style={Styles.faceIdImage} />
                    ) : (
                        <MaterialCommunityIcons
                            name="fingerprint"
                            size={32}
                            color={themeColor}
                        />
                    )}
                </View>
                <View style={Styles.biometricTextContainer}>
                    <Text style={Styles.biometricTitle}>
                        {isFaceID ? 'Face ID' : 'Biometric'}
                    </Text>
                    <Text style={Styles.biometricSubtitle}>
                        {fingerprintRegistered ? 'Enabled for quick access' : 'Secure your account'}
                    </Text>
                </View>
                <View style={Styles.switchContainer}>
                    <Switch
                        trackColor={{ false: '#E5E5E5', true: `${themeColor}50` }}
                        thumbColor={fingerprintRegistered ? themeColor : '#FFFFFF'}
                        ios_backgroundColor="#E5E5E5"
                        value={fingerprintRegistered}
                        onValueChange={handleFingerprintToggle}
                        style={Styles.switch}
                    />
                </View>
            </View>

            {loading && (
                <View style={Styles.loadingContainer}>
                    <ActivityIndicator size="large" color={themeColor} />
                </View>
            )}

            <TouchableOpacity activeOpacity={0.7} onPress={handleLogOut}>
                <View style={Styles.logoutView}>
                    <MaterialCommunityIcons
                        size={responsiveScreenHeight(2.5)}
                        color={themeColor}
                        name="logout"
                    />
                    <Text style={Styles.logoutText}>Log Out</Text>
                </View>
            </TouchableOpacity>

            <View style={Styles.versionContainer}>
                <Text style={Styles.versionText}>
                    V {appVersion || null}
                </Text>
                <Text style={Styles.appNameText}>
                    WavePLUS
                </Text>
            </View>
        </SafeAreaView>
    );
}

export default Profile;

const Styles = StyleSheet.create({
    mainView: {
        flex: 1,
        width: responsiveScreenWidth(100),
        justifyContent: 'center',
        backgroundColor: 'white',
    },
    topView: {
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        backgroundColor: 'white',
    },
    flatListView: {
        justifyContent: 'center',
        alignItems: 'center',
        width: responsiveScreenWidth(100),
        overflow: 'visible',
    },
    listView: {
        marginTop: responsiveScreenHeight(1.5),
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingVertical: responsiveScreenHeight(1),
        paddingHorizontal: responsiveScreenWidth(2),
        borderRadius: 16,
        // shadowColor: '#000',
        // shadowOffset: {
        //     width: 0,
        //     height: 4,
        // },
        // shadowOpacity: 0.1,
        // shadowRadius: 10,
        // elevation: 5,
        borderWidth: 1,
        borderColor: '#c0c0c0ff',
    },
    iconContainer: {
        width: 45,
        height: 45,
        borderRadius: 12,
        backgroundColor: `${themeColor}10`,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    textContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    itemName: {
        fontSize: responsiveFontSize(2),
        color: '#1A1A1A',
        fontWeight: '600',
        marginBottom: 4,
    },
    itemDescription: {
        fontSize: responsiveFontSize(1.6),
        color: '#8E8E8E',
        fontWeight: '400',
    },
    arrowContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
    },
    biometricCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        marginHorizontal: responsiveScreenWidth(5),
        marginTop: responsiveScreenHeight(1.5),
        paddingVertical: responsiveScreenHeight(1),
        paddingHorizontal: responsiveScreenWidth(2),
        borderRadius: 16,
        // shadowColor: '#000',
        // shadowOffset: {
        //     width: 0,
        //     height: 4,
        // },
        // shadowOpacity: 0.1,
        // shadowRadius: 10,
        // elevation: 5,
        borderWidth: 1,
        borderColor: '#c0c0c0ff',
    },
    biometricIconContainer: {
        width: 45,
        height: 45,
        borderRadius: 14,
        backgroundColor: `${themeColor}10`,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    faceIdImage: {
        width: 36,
        height: 36,
        resizeMode: 'contain',
    },
    biometricTextContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    biometricTitle: {
        fontSize: responsiveFontSize(2),
        color: '#1A1A1A',
        fontWeight: '600',
        marginBottom: 4,
    },
    biometricSubtitle: {
        fontSize: responsiveFontSize(1.6),
        color: '#8E8E8E',
        fontWeight: '400',
    },
    switchContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    switch: {
        transform: [{ scaleX: 1.1 }, { scaleY: 1.1 }],
    },
    loadingContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
    },
    logoutView: {
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        backgroundColor: `${themeColor}10`,
        marginHorizontal: responsiveScreenWidth(5),
        marginTop: responsiveScreenHeight(3.5),
        padding: 10,
        borderRadius: 16,
        borderWidth: 1.0,
        borderColor: `${themeColor}30`,
        gap: 10,
    },
    logoutText: {
        color: themeColor,
        fontSize: responsiveFontSize(2.4),
        fontWeight: '800',
    },
    versionContainer: {
        alignItems: 'center',
        marginTop: 30,
    },
    versionText: {
        textAlign: 'center',
        color: '#8E8E8E',
        fontSize: responsiveFontSize(1.8),
        marginBottom: 4,
    },
    appNameText: {
        textAlign: 'center',
        fontWeight: 'bold',
        letterSpacing: 1,
        color: '#1A1A1A',
        fontSize: responsiveFontSize(2),
    },
});