import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, Image, FlatList, StatusBar, Switch,
    Alert, ActivityIndicator, Platform, Dimensions, Modal, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import getEnvVars from '../config/env.js';
import { removeFromSharedPref, putInSharedPref, getFromSharedPref } from './ApiService';
import DeviceInfo from 'react-native-device-info';
import User from '../Images/user.svg';
import Noti from '../Images/noti_bell.svg';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import ReactNativeBiometrics from 'react-native-biometrics';
import faceid from '../Images/face2.png';
import { launchImageLibrary } from 'react-native-image-picker';
import { useTheme } from '../utils/ThemeContext';

const refreshTokenKey = getEnvVars().REFRESH_TOKEN_KEY;
const themeColor = getEnvVars().THEMECOLOR;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const responsiveFontSize = (percentage) => Math.round((SCREEN_HEIGHT * percentage) / 100);
const responsiveScreenHeight = (percentage) => (SCREEN_HEIGHT * percentage) / 100;
const responsiveScreenWidth = (percentage) => (SCREEN_WIDTH * percentage) / 100;

const IMAGE_SIZE = responsiveScreenWidth(28);

function Profile({ route, responseData: propResponseData }) {
    const navigation = useNavigation();
    const { theme, themeMode, setThemeMode } = useTheme();
    const responseData = propResponseData || route?.params?.responseData;
    const appVersion = DeviceInfo.getVersion();
    const [fingerprintRegistered, setFingerprintRegistered] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isFaceID, setIsFaceID] = useState(false);
    const [profileImage, setProfileImage] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const unreadCount = useSelector((state) => state.notification.unreadCount);

    useEffect(() => {
        if (Platform.OS === 'ios') {
            setIsFaceID(true);
        } else {
            setIsFaceID(false);
        }
        checkFingerprintRegistration();
        loadProfileImage();
    }, []);

    const loadProfileImage = async () => {
        try {
            const savedImage = await getFromSharedPref('profileImage');
            if (savedImage) {
                setProfileImage(savedImage);
            }
        } catch (error) {
            console.log('Error loading profile image:', error);
        }
    };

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
        {
            icon: <User height={22} width={22} />,
            fieldName: 'User Info',
            description: 'Manage your account details',
            iconBg: theme.themeColorLight,
            iconName: 'account-outline'
        },
        {
            icon: <Noti fill={theme.themeColor} height={22} width={22} />,
            fieldName: 'Notification',
            description: 'Configure notifications',
            iconBg: '#FF6B6B15',
            iconName: 'bell-outline'
        },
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

    const saveProfileImage = async (imageUri) => {
        try {
            await putInSharedPref('profileImage', imageUri);
            setProfileImage(imageUri);
        } catch (error) {
            console.log('Error saving profile image:', error);
        }
    };

    const removeProfileImage = async () => {
        try {
            await removeFromSharedPref('profileImage');
            setProfileImage(null);
        } catch (error) {
            console.log('Error removing profile image:', error);
        }
    };

    const selectImageFromLibrary = async () => {
        setModalVisible(false);

        setTimeout(async () => {
            try {
                const result = await launchImageLibrary({
                    mediaType: 'photo',
                    quality: 0.7,
                    selectionLimit: 1,
                });

                if (!result.didCancel && !result.errorCode && result.assets && result.assets.length > 0) {
                    await saveProfileImage(result.assets[0].uri);
                } else if (result.errorCode) {
                    console.log('Image picker error:', result.errorMessage);
                }
            } catch (error) {
                console.log('Error selecting image:', error);
                Alert.alert('Error', 'Failed to select image. Please try again.');
            }
        }, 300);
    };

    const handleRemoveImage = async () => {
        setModalVisible(false);
        await removeProfileImage();
    };

    const showEditMenu = () => {
        setModalVisible(true);
    };

    const Styles = createStyles(theme);

    return (
        <SafeAreaView style={Styles.mainView} edges={['top', 'bottom', 'left', 'right']}>
            <StatusBar backgroundColor={theme.statusBarBackground} barStyle={theme.statusBarStyle} />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={Styles.scrollContent}
            >
                <View style={Styles.headerCard}>
                    <View style={Styles.gradientOverlay} />

                    <TouchableOpacity onPress={showEditMenu} activeOpacity={0.8}>
                        <View style={Styles.profileContainer}>
                            <View style={Styles.profileRing}>
                                <Image
                                    source={
                                        (profileImage && profileImage !== '')
                                            ? { uri: profileImage }
                                            : require('../Images/boy.png')
                                    }
                                    style={Styles.profileImage}
                                    resizeMode="cover"
                                />
                            </View>

                            <View style={Styles.cameraIconBadge}>
                                <MaterialCommunityIcons
                                    name="camera"
                                    size={16}
                                    color="#FFFFFF"
                                />
                            </View>
                        </View>
                    </TouchableOpacity>

                    <Text style={Styles.userName}>
                        {responseData.entityObject.customer
                            ? responseData.entityObject.customer.customerName
                            : 'No Name'}
                    </Text>
                </View>

                <View style={Styles.menuSection}>

                    {data.map((item, index) => (
                        <TouchableOpacity
                            key={index}
                            onPress={() => handleDetails(item.fieldName)}
                            activeOpacity={0.6}
                        >
                            <View style={Styles.menuItem}>
                                <View style={[Styles.menuIconContainer, { backgroundColor: item.iconBg }]}>
                                    {item.icon}
                                </View>

                                <View style={Styles.menuTextContainer}>
                                    <Text style={Styles.menuTitle}>{item.fieldName}</Text>
                                    <Text style={Styles.menuDescription}>{item.description}</Text>
                                </View>

                                {item.fieldName === 'Notification' && unreadCount > 0 && (
                                    <View style={Styles.notificationBadge}>
                                        <Text style={Styles.notificationText}>
                                            {unreadCount > 99 ? '99+' : unreadCount}
                                        </Text>
                                    </View>
                                )}

                                <MaterialCommunityIcons
                                    name="chevron-right"
                                    size={20}
                                    color="#B0B0B0"
                                />
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={Styles.menuSection}>

                    <View style={Styles.menuItem}>
                        <View style={[Styles.menuIconContainer, { backgroundColor: '#4CAF5015' }]}>
                            {isFaceID ? (
                                <Image source={faceid} style={Styles.faceIdImage} />
                            ) : (
                                <MaterialCommunityIcons
                                    name="fingerprint"
                                    size={22}
                                    color="#4CAF50"
                                />
                            )}
                        </View>

                        <View style={Styles.menuTextContainer}>
                            <Text style={Styles.menuTitle}>
                                {isFaceID ? 'Face ID' : 'Biometric'}
                            </Text>
                            <Text style={Styles.menuDescription}>
                                {fingerprintRegistered ? 'Enabled for quick access' : 'Secure your account'}
                            </Text>
                        </View>

                        <Switch
                            trackColor={{ false: "#e0e0e0", true: themeColor + "50" }}
                            thumbColor={fingerprintRegistered ? themeColor : "#f5f5f5"}
                            ios_backgroundColor="#e0e0e0"
                            value={fingerprintRegistered}
                            onValueChange={handleFingerprintToggle}
                            style={{ alignSelf: 'center' }}
                        />
                    </View>
                </View>

                <View style={Styles.menuSection}>
                    <View style={Styles.menuItem}>
                        <View style={[Styles.menuIconContainer, { backgroundColor: '#FF9F0A15' }]}>
                            <MaterialCommunityIcons
                                name={themeMode === 'dark' ? 'moon-waning-crescent' : themeMode === 'light' ? 'white-balance-sunny' : 'theme-light-dark'}
                                size={22}
                                color="#FF9F0A"
                            />
                        </View>

                        <View style={Styles.menuTextContainer}>
                            <Text style={Styles.menuTitle}>Theme</Text>
                            <Text style={Styles.menuDescription}>
                                {themeMode === 'auto' ? 'Follow system settings' : themeMode === 'dark' ? 'Dark mode' : 'Light mode'}
                            </Text>
                        </View>

                        <View style={Styles.themeToggleContainer}>
                            <TouchableOpacity
                                onPress={() => setThemeMode('light')}
                                style={[
                                    Styles.themeOption,
                                    themeMode === 'light' && Styles.themeOptionActive
                                ]}
                                activeOpacity={0.7}
                            >
                                <MaterialCommunityIcons
                                    name="white-balance-sunny"
                                    size={16}
                                    color={themeMode === 'light' ? '#FFFFFF' : theme.secondaryText}
                                />
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setThemeMode('auto')}
                                style={[
                                    Styles.themeOption,
                                    themeMode === 'auto' && Styles.themeOptionActive
                                ]}
                                activeOpacity={0.7}
                            >
                                <MaterialCommunityIcons
                                    name="theme-light-dark"
                                    size={16}
                                    color={themeMode === 'auto' ? '#FFFFFF' : theme.secondaryText}
                                />
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setThemeMode('dark')}
                                style={[
                                    Styles.themeOption,
                                    themeMode === 'dark' && Styles.themeOptionActive
                                ]}
                                activeOpacity={0.7}
                            >
                                <MaterialCommunityIcons
                                    name="moon-waning-crescent"
                                    size={16}
                                    color={themeMode === 'dark' ? '#FFFFFF' : theme.secondaryText}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={handleLogOut}
                    style={Styles.logoutButton}
                >
                    <MaterialCommunityIcons
                        size={22}
                        color="#FF3B30"
                        name="logout"
                    />
                    <Text style={Styles.logoutText}>Log Out</Text>
                </TouchableOpacity>

                <View style={Styles.versionContainer}>
                    <Text style={Styles.versionText}>
                        Version {appVersion}
                    </Text>
                    <Text style={Styles.appNameText}>
                        WavePLUS
                    </Text>
                </View>
            </ScrollView>

            {loading && (
                <View style={Styles.loadingContainer}>
                    <View style={Styles.loadingCard}>
                        <ActivityIndicator size="large" color={theme.themeColor} />
                        <Text style={Styles.loadingText}>Processing...</Text>
                    </View>
                </View>
            )}

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableOpacity
                    style={Styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setModalVisible(false)}
                >
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={(e) => e.stopPropagation()}
                    >
                        <View style={Styles.modalContent}>
                            <View style={Styles.modalHeader}>
                                <View style={Styles.modalHandle} />
                                <Text style={Styles.modalTitle}>Profile Photo</Text>
                            </View>

                            <View style={Styles.modalOptions}>
                                <TouchableOpacity
                                    style={Styles.modalOption}
                                    onPress={selectImageFromLibrary}
                                    activeOpacity={0.6}
                                >
                                    <View style={[Styles.modalIconContainer, { backgroundColor: theme.themeColorLight }]}>
                                        <MaterialCommunityIcons
                                            name="image-plus"
                                            size={24}
                                            color={theme.themeColor}
                                        />
                                    </View>
                                    <View style={Styles.modalOptionText}>
                                        <Text style={Styles.modalOptionTitle}>Choose Photo</Text>
                                        <Text style={Styles.modalOptionSubtitle}>Select from gallery</Text>
                                    </View>
                                    <MaterialCommunityIcons
                                        name="chevron-right"
                                        size={20}
                                        color="#C0C0C0"
                                    />
                                </TouchableOpacity>

                                {profileImage && (
                                    <TouchableOpacity
                                        style={Styles.modalOption}
                                        onPress={handleRemoveImage}
                                        activeOpacity={0.6}
                                    >
                                        <View style={[Styles.modalIconContainer, { backgroundColor: '#FF3B3015' }]}>
                                            <MaterialCommunityIcons
                                                name="delete-outline"
                                                size={24}
                                                color="#FF3B30"
                                            />
                                        </View>
                                        <View style={Styles.modalOptionText}>
                                            <Text style={[Styles.modalOptionTitle, { color: '#FF3B30' }]}>Remove Photo</Text>
                                            <Text style={Styles.modalOptionSubtitle}>Use default avatar</Text>
                                        </View>
                                        <MaterialCommunityIcons
                                            name="chevron-right"
                                            size={20}
                                            color="#C0C0C0"
                                        />
                                    </TouchableOpacity>
                                )}
                            </View>

                            <TouchableOpacity
                                style={Styles.modalCancelButton}
                                onPress={() => setModalVisible(false)}
                                activeOpacity={0.6}
                            >
                                <Text style={Styles.modalCancelText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>
        </SafeAreaView>
    );
}

export default Profile;

const createStyles = (theme) => StyleSheet.create({
    mainView: {
        flex: 1,
        backgroundColor: theme.background,
    },
    scrollContent: {
        paddingBottom: responsiveScreenHeight(3),
    },
    headerCard: {
        backgroundColor: theme.cardBackground,
        paddingTop: responsiveScreenHeight(3),
        paddingBottom: responsiveScreenHeight(2),
        alignItems: 'center',
        marginBottom: responsiveScreenHeight(2),
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        shadowColor: theme.shadow,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.1,
        // shadowRadius: 12,
        elevation: 8,
    },
    gradientOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '60%',
        backgroundColor: `${theme.themeColor}08`,
    },
    profileContainer: {
        position: 'relative',
    },
    profileRing: {
        width: IMAGE_SIZE + 6,
        height: IMAGE_SIZE + 6,
        borderRadius: (IMAGE_SIZE + 6) / 2,
        backgroundColor: theme.themeColorLight,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 3,
    },
    profileImage: {
        width: IMAGE_SIZE,
        height: IMAGE_SIZE,
        borderRadius: IMAGE_SIZE / 2,
        borderWidth: 4,
        borderColor: theme.cardBackground,
    },
    cameraIconBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: theme.themeColor,
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: theme.cardBackground,
        shadowColor: theme.shadow,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    userName: {
        fontSize: responsiveFontSize(2.3),
        fontWeight: '700',
        color: theme.themeColor,
        marginTop: responsiveScreenHeight(3),
        letterSpacing: 0.5,
    },
    menuSection: {
        marginHorizontal: responsiveScreenWidth(5),
    },
    // sectionTitle: {
    //     fontSize: responsiveFontSize(1.4),
    //     fontWeight: '700',
    //     color: theme.secondaryText,
    //     marginBottom: 10,
    //     marginLeft: 4,
    //     letterSpacing: 0.8,
    // },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.cardBackground,
        paddingVertical: responsiveScreenHeight(1.6),
        paddingHorizontal: responsiveScreenWidth(3),
        borderRadius: 16,
        marginBottom: 10,
        shadowColor: theme.shadow,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    menuIconContainer: {
        width: 42,
        height: 42,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    menuTextContainer: {
        flex: 1,
    },
    menuTitle: {
        fontSize: responsiveFontSize(2),
        fontWeight: '600',
        color: theme.primaryText,
        marginBottom: 3,
    },
    menuDescription: {
        fontSize: responsiveFontSize(1.5),
        color: theme.secondaryText,
        fontWeight: '400',
    },
    notificationBadge: {
        backgroundColor: theme.notificationBadge,
        borderRadius: 12,
        minWidth: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 8,
        marginRight: 8,
    },
    notificationText: {
        color: '#FFFFFF',
        fontSize: responsiveFontSize(1.3),
        fontWeight: '700',
    },
    faceIdImage: {
        textAlign: 'center',
        width: 30,
        height: 30,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.cardBackground,
        marginHorizontal: responsiveScreenWidth(5),
        marginTop: responsiveScreenHeight(2),
        paddingVertical: responsiveScreenHeight(1.6),
        borderRadius: 16,
        gap: 10,
        shadowColor: theme.error,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
        borderWidth: 1,
        borderColor: theme.errorLight,
    },
    logoutText: {
        color: theme.error,
        fontSize: responsiveFontSize(1.9),
        fontWeight: '700',
    },
    versionContainer: {
        alignItems: 'center',
        marginTop: responsiveScreenHeight(2),
        paddingBottom: responsiveScreenHeight(1),
    },
    versionText: {
        fontSize: responsiveFontSize(1.5),
        color: theme.tertiaryText,
        marginBottom: 6,
        fontWeight: '500',
    },
    appNameText: {
        fontSize: responsiveFontSize(1.8),
        fontWeight: '700',
        color: theme.secondaryText,
        letterSpacing: 1.5,
    },
    loadingContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.loadingOverlay,
    },
    loadingCard: {
        backgroundColor: theme.cardBackground,
        paddingHorizontal: 40,
        paddingVertical: 30,
        borderRadius: 20,
        alignItems: 'center',
        shadowColor: theme.shadow,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 10,
    },
    loadingText: {
        marginTop: 16,
        fontSize: responsiveFontSize(1.8),
        color: theme.primaryText,
        fontWeight: '600',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: theme.overlay,
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: theme.modalBackground,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingBottom: responsiveScreenHeight(4),
    },
    modalHeader: {
        alignItems: 'center',
        paddingTop: 12,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: theme.divider,
    },
    modalHandle: {
        width: 40,
        height: 4,
        backgroundColor: theme.tertiaryText,
        borderRadius: 2,
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: responsiveFontSize(2.1),
        fontWeight: '700',
        color: theme.primaryText,
    },
    modalOptions: {
        paddingHorizontal: responsiveScreenWidth(5),
        paddingTop: 20,
        gap: 12,
    },
    modalOption: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.inputTextBackground,
        paddingVertical: responsiveScreenHeight(1.8),
        paddingHorizontal: responsiveScreenWidth(4),
        borderRadius: 16,
    },
    modalIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    modalOptionText: {
        flex: 1,
    },
    modalOptionTitle: {
        fontSize: responsiveFontSize(1.85),
        fontWeight: '600',
        color: theme.primaryText,
        marginBottom: 3,
    },
    modalOptionSubtitle: {
        fontSize: responsiveFontSize(1.5),
        color: theme.secondaryText,
    },
    modalCancelButton: {
        marginHorizontal: responsiveScreenWidth(5),
        marginTop: 20,
        paddingVertical: responsiveScreenHeight(1.8),
        backgroundColor: theme.inputTextBackground,
        borderRadius: 16,
        alignItems: 'center',
    },
    modalCancelText: {
        fontSize: responsiveFontSize(1.85),
        fontWeight: '600',
        color: theme.secondaryText,
    },
    themeToggleContainer: {
        flexDirection: 'row',
        gap: 8,
    },
    themeOption: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: theme.inputBackground,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    themeOptionActive: {
        backgroundColor: theme.themeColor,
        borderColor: theme.themeColor,
    },
});
