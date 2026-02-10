import React, { useState, useEffect } from 'react';
import {
    View, Text, ActivityIndicator, ScrollView, Switch, StyleSheet, Modal,
    TouchableOpacity, StatusBar, Platform, Dimensions, useWindowDimensions,
} from 'react-native';
import Ic_eb from '../Images/ic_eb.svg';
import Ic_dg from '../Images/ic_dg_24.svg';
import Ic_refresh from '../Images/ic_cached_black_24dp.svg';
import { get, post } from './ApiService';
import { AnimatedCircularProgress } from 'react-native-circular-progress';
import { responsiveFontSize, responsiveScreenWidth, responsiveHeight } from 'react-native-responsive-dimensions';
import getEnvVars from '../config/env.js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../utils/ThemeContext';

const themeColor = getEnvVars().THEMECOLOR;

const Live_Data = () => {
    const { width: SCREEN_WIDTH } = useWindowDimensions();
    const isSmallDevice = SCREEN_WIDTH < 375;
    const size = responsiveScreenWidth(22);
    const gaugeWidth = size * 0.1;

    const [liveData, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [toggleValue, setToggleValue] = useState(false);
    const [timer, setTimer] = useState(null);
    const [endTime, setEndTime] = useState(null);
    const [minutes, setMinutes] = useState(null);
    const [seconds, setSeconds] = useState(null);
    const [lastDG, setLastDG] = useState(null);
    const [lastGrid, setLastGrid] = useState(null);
    const [lastvPhaseY, setLastvPhaseY] = useState(null);
    const [lastvPhaseR, setLastvPhaseR] = useState(null);
    const [lastvPhaseB, setLastvPhaseB] = useState(null);
    const [lastcPhaseR, setLastcPhaseR] = useState(null);
    const [lastcPhaseY, setLastcPhaseY] = useState(null);
    const [lastcPhaseB, setLastcPhaseB] = useState(null);
    const [lastReadingTime, setLastReadingTime] = useState([]);
    const [lastRunningLoad, setLastRunningLoad] = useState([]);
    const [relayStatus, setRelayStatus] = useState(null);
    const [lastEnergySource, setLastEnergySource] = useState(null);
    const insets = useSafeAreaInsets();

    const [showModal, setShowModal] = useState(false);

    const navigation = useNavigation();
    const { theme, isDark } = useTheme();

    const styles = createStyles(theme);

    const controlGradientColors = toggleValue
        ? (isDark ? [theme.cardBackground, '#1a2332'] : ['#fff', '#e3f2fd'])
        : (isDark ? [theme.cardBackground, theme.cardBackground] : ['#ffffff', '#f8f9fa']);

    const metricsGradientColors = isDark
        ? [theme.cardBackground, theme.cardBackground]
        : ['#ffffff', '#f0f4f8'];

    const circularProgressBg = isDark ? '#2C2C2C' : '#eee';

    const fetchData = () => {
        setLoading(true);
        setData(null);

        get('/userservice/livedata')
            .then(async response => {
                if (response.data.entityObject.allowedToFetch === true) {
                    setData(response.data.entityObject);
                    setToggleValue(response.data.entityObject.relayStatus === 'ON');
                    const current_time = new Date();
                    const date = current_time.toISOString().split('T');
                    const time = current_time.toLocaleTimeString();
                    setTimer(null);
                    setEndTime(null);
                    const removeItem = [
                        'lastDG',
                        'lastGrid',
                        'lastvphaseR',
                        'lastvphaseY',
                        'lastvphaseB',
                        'lastReadingTime',
                        'relayStatus',
                        'lastEnergySource',
                    ];
                    AsyncStorage.multiRemove(removeItem).then(() => {
                        console.log('Previous data cleared');
                        const saveItem = {
                            lastDG: String(response.data.entityObject.meterReadings?.dgReading ?? ''),
                            lastGrid: String(
                                response.data.entityObject.meterReadings?.gridReading ?? '',
                            ),
                            lastvphaseR: String(response.data.entityObject.vPhaseR ?? ''),
                            lastvphaseY: String(response.data.entityObject.vPhaseY ?? ''),
                            lastvphaseB: String(response.data.entityObject.vPhaseB ?? ''),
                            cPhaseR: String(response.data.entityObject.cPhaseR ?? ''),
                            cPhaseY: String(response.data.entityObject.cPhaseY ?? ''),
                            cPhaseB: String(response.data.entityObject.cPhaseB ?? ''),
                            runningLoad: String(response.data.entityObject.powerKW ?? ''),
                            lastReadingTime: JSON.stringify([date[0], '  ', time]),
                            relayStatus: String(response.data.entityObject.relayStatus ?? ''),
                            lastEnergySource: String(response.data.entityObject.energySource ?? ''),
                        };
                        AsyncStorage.multiSet(Object.entries(saveItem)).then(() => {
                            console.log('New data saved to storage');
                        });
                    });
                } else if (response.data.entityObject.allowedToFetch === false) {
                    setShowModal(true);
                    setTimer(response.data.entityObject.waitingTimeForLiveData);
                    setEndTime(Date.now() + response.data.entityObject.waitingTimeForLiveData);

                    try {
                        const [
                            lastReadingTimeStr,
                            lastDGStr,
                            lastGridStr,
                            lastvPhaseRStr,
                            lastvPhaseYStr,
                            lastvPhaseBStr,
                            cPhaseRStr,
                            cPhaseYStr,
                            cPhaseBStr,
                            runningLoadStr,
                            relayStatusStr,
                            lastEnergySourceStr
                        ] = await Promise.all([
                            AsyncStorage.getItem('lastReadingTime'),
                            AsyncStorage.getItem('lastDG'),
                            AsyncStorage.getItem('lastGrid'),
                            AsyncStorage.getItem('lastvphaseR'),
                            AsyncStorage.getItem('lastvphaseY'),
                            AsyncStorage.getItem('lastvphaseB'),
                            AsyncStorage.getItem('cPhaseR'),
                            AsyncStorage.getItem('cPhaseY'),
                            AsyncStorage.getItem('cPhaseB'),
                            AsyncStorage.getItem('runningLoad'),
                            AsyncStorage.getItem('relayStatus'),
                            AsyncStorage.getItem('lastEnergySource')
                        ]);

                        setLastReadingTime(lastReadingTimeStr ? JSON.parse(lastReadingTimeStr) : null);
                        setLastDG(lastDGStr);
                        setLastGrid(lastGridStr);
                        setLastvPhaseR(lastvPhaseRStr);
                        setLastvPhaseY(lastvPhaseYStr);
                        setLastvPhaseB(lastvPhaseBStr);
                        setLastcPhaseR(cPhaseRStr);
                        setLastcPhaseY(cPhaseYStr);
                        setLastcPhaseB(cPhaseBStr);
                        setLastRunningLoad(runningLoadStr);
                        setRelayStatus(relayStatusStr);
                        setLastEnergySource(lastEnergySourceStr);
                    } catch (error) {
                        console.error('Error loading cached data:', error);
                    }
                } else {
                    setError('Unable to read Energy Meter, Please try after some time');
                }
                setLoading(false);
            })
            .catch(error => {
                if (error.response && (error.response.status === 504 || error.response.status === 401)) {
                    navigation.replace('Login_Pin');
                }
                console.error(error);
                setError('Failed to fetch data');
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (endTime !== null && endTime > Date.now()) {
            const intervalId = setInterval(() => {
                const remaining = Math.max(0, endTime - Date.now());
                setTimer(remaining);
            }, 1000);
            return () => clearInterval(intervalId);
        } else if (endTime !== null) {
            setTimer(0);
        }
    }, [endTime]);

    useEffect(() => {
        getTime();
    }, [timer]);

    const handleToggleChange = value => {
        setToggleValue(value);
        post('/userservice/control', value)
            .then(response => {
                if (response) {
                    setLoading(true);
                    setTimeout(() => {
                        fetchData();
                    }, 1000);
                } else {
                    console.log('Unable to Refresh post toggle....');
                }
            })
            .catch(error => {
                console.error(error);
                setError(error);
                setLoading(false);
            });
    };

    function getTime() {
        if (timer !== null) {
            let totalSecond = Math.floor(timer / 1000);
            let minutes = Math.floor(totalSecond / 60);
            let seconds = Math.floor(totalSecond % 60);

            setMinutes(minutes >= 10 ? minutes : '0' + minutes);
            setSeconds(seconds >= 10 ? seconds : '0' + seconds);
        }
    }

    if (loading) {
        return (
            <View
                style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: theme.background,
                }}>
                <ActivityIndicator size="large" color={themeColor} />
                <Text style={{ color: theme.primaryText }}>Fetching Data...</Text>
            </View>
        );
    }

    const fillY = liveData ? Number(liveData.vPhaseY || 0) + 1 : 0;
    const fillB = liveData ? Number(liveData.vPhaseB || 0) + 1 : 0;
    const fillR = liveData ? Number(liveData.vPhaseR || 0) + 1 : 0;
    const cPhaseR = liveData ? Number(liveData.cPhaseR || 0) + 1 : 0;
    const cPhaseY = liveData ? Number(liveData.cPhaseY || 0) + 1 : 0;
    const cPhaseB = liveData ? Number(liveData.cPhaseB || 0) + 1 : 0;
    const cAvg = (cPhaseR + cPhaseY + cPhaseB) / 3;

    return (
        <SafeAreaView style={styles.mainContainer}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Header Section */}
                <View style={styles.headerCard}>
                    <View style={styles.statusRow}>
                        <View style={styles.statusItem}>
                            {liveData && liveData.energySource === 'EB' || (!liveData && lastEnergySource === 'EB') ? (
                                <BlinkingView icon={<Ic_eb width={24} height={24} />} />
                            ) : (
                                <Ic_eb width={24} height={24} style={{ opacity: 1 }} />
                            )}
                            <Text style={[styles.statusLabel, { fontSize: isSmallDevice ? 11 : 12 }]}>Grid</Text>
                            <Text style={[styles.statusValue, { fontSize: isSmallDevice ? 15 : 16 }]}>
                                {liveData ? (liveData.meterReadings?.gridReading ?? '0') : lastGrid} k
                            </Text>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.statusItem}>
                            {liveData && liveData.energySource === 'DG' || (!liveData && lastEnergySource === 'DG') ? (
                                <BlinkingView icon={<Ic_dg width={24} height={24} />} />
                            ) : (
                                <Ic_dg width={24} height={24} style={{ opacity: 1 }} />
                            )}
                            <Text style={[styles.statusLabel, { fontSize: isSmallDevice ? 11 : 12 }]}>DG</Text>
                            <Text style={[styles.statusValue, { fontSize: isSmallDevice ? 15 : 16 }]}>
                                {liveData ? (liveData.meterReadings?.dgReading ?? '0') : lastDG} k
                            </Text>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.statusItem}>
                            {liveData || timer < 1 ? (
                                <TouchableOpacity onPress={fetchData} style={styles.refreshButton}>
                                    <Icon name="refresh" size={22} color={themeColor} />
                                    <Text style={[styles.refreshText, { fontSize: isSmallDevice ? 12 : 13 }]}>Refresh</Text>
                                </TouchableOpacity>
                            ) : (
                                <TouchableOpacity onPress={() => setShowModal(true)} style={styles.refreshButton}>
                                    <Icon name="refresh" size={22} color="#ccc" />
                                    <Text style={[styles.refreshText, { color: '#ccc', fontSize: isSmallDevice ? 12 : 13 }]}>{minutes}:{seconds}</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>

                    {/* <View style={styles.divider} /> */}

                    {!liveData && (
                        <View style={styles.lastSyncedContainer}>
                            <View style={styles.lastSyncedLabelContainer}>
                                <Text style={[styles.lastSyncedLabel, { fontSize: isSmallDevice ? 12 : 13 }]}>last synced</Text>
                            </View>

                            <View style={styles.lastSyncedTimeContainer}>
                                <View style={styles.lastSyncedTimeRow}>
                                    {lastReadingTime && lastReadingTime.map((time, index) => (
                                        <Text key={index} style={[styles.lastSyncedTimeText, { fontSize: isSmallDevice ? 13 : 14 }]}>
                                            {time}
                                        </Text>
                                    ))}
                                </View>
                            </View>
                        </View>
                    )}
                </View>

                {/* Generator Control Card */}
                <LinearGradient
                    colors={controlGradientColors}
                    style={[styles.controlCard, toggleValue && styles.controlCardActive]}
                >
                    <View style={styles.controlHeader}>
                        <View style={styles.controlTitleContainer}>
                            <View>
                                <Text style={[styles.cardTitle, { fontSize: isSmallDevice ? 17 : 18, marginBottom: 0 }]}>
                                    Control
                                </Text>
                            </View>
                        </View>

                        <View style={styles.switchWrapper}>
                            <View style={[styles.statusBadge, toggleValue ? styles.statusBadgeActive : styles.statusBadgeInactive]}>
                                <Text style={[styles.statusText, toggleValue ? styles.statusTextActive : styles.statusTextInactive]}>
                                    {toggleValue ? 'ON' : 'OFF'}
                                </Text>
                            </View>
                            <Switch
                                trackColor={{ false: "#e0e0e0", true: themeColor + "50" }}
                                thumbColor={toggleValue ? themeColor : "#f5f5f5"}
                                ios_backgroundColor="#e0e0e0"
                                onValueChange={handleToggleChange}
                                value={toggleValue}
                                style={{ transform: [{ scaleX: 1.1 }, { scaleY: 1.1 }] }}
                            />
                        </View>
                    </View>
                </LinearGradient>

                <LinearGradient colors={metricsGradientColors} style={styles.metricsCard}>
                    <Text style={[styles.cardTitle, { fontSize: isSmallDevice ? 17 : 18, paddingLeft: 16, paddingTop: 12 }]}>Voltage (V)</Text>
                    <View style={styles.gaugeRow}>
                        <View style={styles.gaugeWrapper}>
                            <AnimatedCircularProgress
                                size={size}
                                width={gaugeWidth}
                                fill={fillR ? Number(fillR) / 3 : lastvPhaseR / 3}
                                tintColor="#FF5252"
                                backgroundColor={circularProgressBg}
                                rotation={-145}
                                lineCap="round"
                            >
                                {() => <Text style={[styles.gaugeValue, { fontSize: isSmallDevice ? 14 : 15 }]}>{liveData?.vPhaseR || lastvPhaseR}</Text>}
                            </AnimatedCircularProgress>
                            <Text style={[styles.phaseLabel, { fontSize: isSmallDevice ? 12 : 13 }]}>R</Text>
                        </View>
                        <View style={styles.gaugeWrapper}>
                            <AnimatedCircularProgress
                                size={size}
                                width={gaugeWidth}
                                fill={fillY ? Number(fillY) / 3 : lastvPhaseY / 3}
                                tintColor="#FFD740"
                                backgroundColor={circularProgressBg}
                                rotation={-145}
                                lineCap="round"
                            >
                                {() => <Text style={[styles.gaugeValue, { fontSize: isSmallDevice ? 14 : 15 }]}>{liveData?.vPhaseY || lastvPhaseY}</Text>}
                            </AnimatedCircularProgress>
                            <Text style={[styles.phaseLabel, { fontSize: isSmallDevice ? 12 : 13 }]}>Y</Text>
                        </View>
                        <View style={styles.gaugeWrapper}>
                            <AnimatedCircularProgress
                                size={size}
                                width={gaugeWidth}
                                fill={fillB ? Number(fillB) / 3 : lastvPhaseB / 3}
                                tintColor="#448AFF"
                                backgroundColor={circularProgressBg}
                                rotation={-145}
                                lineCap="round"
                            >
                                {() => <Text style={[styles.gaugeValue, { fontSize: isSmallDevice ? 14 : 15 }]}>{liveData?.vPhaseB || lastvPhaseB}</Text>}
                            </AnimatedCircularProgress>
                            <Text style={[styles.phaseLabel, { fontSize: isSmallDevice ? 12 : 13 }]}>B</Text>
                        </View>
                    </View>
                </LinearGradient>

                <LinearGradient colors={metricsGradientColors} style={styles.metricsCard}>
                    <Text style={[styles.cardTitle, { fontSize: isSmallDevice ? 17 : 18, paddingLeft: 16, paddingTop: 12 }]}>Current (A)</Text>
                    <View style={styles.gaugeRow}>
                        <View style={styles.gaugeWrapper}>
                            <AnimatedCircularProgress
                                size={size}
                                width={gaugeWidth}
                                fill={cPhaseR ? Number(cAvg) : 0}
                                tintColor="#FF5252"
                                backgroundColor={circularProgressBg}
                                rotation={-145}
                                lineCap="round"
                            >
                                {() => <Text style={[styles.gaugeValue, { fontSize: isSmallDevice ? 14 : 15 }]}>{liveData?.cPhaseR || lastcPhaseR}</Text>}
                            </AnimatedCircularProgress>
                            <Text style={[styles.phaseLabel, { fontSize: isSmallDevice ? 12 : 13 }]}>R</Text>
                        </View>
                        <View style={styles.gaugeWrapper}>
                            <AnimatedCircularProgress
                                size={size}
                                width={gaugeWidth}
                                fill={cPhaseY ? Number(cAvg) : 0}
                                tintColor="#FFD740"
                                backgroundColor={circularProgressBg}
                                rotation={-145}
                                lineCap="round"
                            >
                                {() => <Text style={[styles.gaugeValue, { fontSize: isSmallDevice ? 14 : 15 }]}>{liveData?.cPhaseY || lastcPhaseY}</Text>}
                            </AnimatedCircularProgress>
                            <Text style={[styles.phaseLabel, { fontSize: isSmallDevice ? 12 : 13 }]}>Y</Text>
                        </View>
                        <View style={styles.gaugeWrapper}>
                            <AnimatedCircularProgress
                                size={size}
                                width={gaugeWidth}
                                fill={cPhaseB ? Number(cAvg) : 0}
                                tintColor="#448AFF"
                                backgroundColor={circularProgressBg}
                                rotation={-145}
                                lineCap="round"
                            >
                                {() => <Text style={[styles.gaugeValue, { fontSize: isSmallDevice ? 14 : 15 }]}>{liveData?.cPhaseB || lastcPhaseB}</Text>}
                            </AnimatedCircularProgress>
                            <Text style={[styles.phaseLabel, { fontSize: isSmallDevice ? 12 : 13 }]}>B</Text>
                        </View>
                    </View>
                </LinearGradient>

                {/* Running Load Card */}
                <LinearGradient
                    colors={[themeColor, '#ff9057']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.loadCard}
                >
                    <Text style={[styles.loadTitle, { fontSize: isSmallDevice ? 14 : 15 }]}>Instantaneous Load</Text>
                    <Text style={[styles.loadValue, { fontSize: isSmallDevice ? 25 : 25 }]}>
                        {liveData && liveData.powerKW !== '' ? (liveData.powerKW ?? '0') : (lastRunningLoad ?? '0')} k
                    </Text>
                    <Icon name="electric-bolt" size={36} color="rgba(255,255,255,0.2)" style={styles.loadIcon} />
                </LinearGradient>

            </ScrollView>
            <Modal visible={showModal} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Icon name="timer" size={40} color={themeColor} />
                        <Text style={styles.modalText}>Please wait</Text>
                        <Text style={styles.timerText}>
                            {seconds > 0 ? `${minutes} : ${seconds}` : '00 : 00'}
                        </Text>
                        <Text style={styles.minText}>minutes</Text>
                        <TouchableOpacity
                            style={styles.modalBtn}
                            onPress={() => setShowModal(false)}>
                            <Text style={styles.modalBtnText}>OK</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const createStyles = (theme) => StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: theme.background,
    },
    scrollContent: {
        padding: 16,
        paddingTop: Platform.OS === 'ios' ? 8 : 8,
        paddingBottom: Platform.OS === 'ios' ? 100 : 20,
    },
    headerCard: {
        backgroundColor: theme.cardBackground,
        paddingVertical: 6,
        borderRadius: 16,
        marginBottom: 16,
        ...Platform.select({
            ios: {
                shadowColor: theme.shadow,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    statusRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Platform.OS === 'ios' ? 14 : 12,
        paddingHorizontal: Platform.OS === 'ios' ? 4 : 0,
    },
    statusItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 4,
    },
    divider: {
        width: 1,
        height: 40,
        backgroundColor: theme.divider,
        marginHorizontal: Platform.OS === 'ios' ? 8 : 10,
    },
    statusLabel: {
        color: theme.secondaryText,
        marginTop: 6,
        fontWeight: '600',
    },
    statusValue: {
        fontWeight: 'bold',
        color: themeColor,
        marginTop: 3,
    },
    refreshButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 4,
    },
    refreshText: {
        color: themeColor,
        fontWeight: 'bold',
    },
    controlCard: {
        borderRadius: 16,
        justifyContent: 'center',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: theme.divider,
        ...Platform.select({
            ios: {
                shadowColor: theme.shadow,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
            },
            android: {
                elevation: 3,
            },
        }),
    },
    controlCardActive: {
        borderColor: themeColor + '20',
        borderWidth: 1.5,
    },
    controlHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
    },
    controlTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    switchWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    statusBadgeActive: {
        backgroundColor: themeColor + '15',
    },
    statusBadgeInactive: {
        backgroundColor: '#f0f0f0',
    },
    statusText: {
        fontSize: 11,
        fontWeight: 'bold',
    },
    statusTextActive: {
        color: themeColor,
    },
    statusTextInactive: {
        color: '#999',
    },
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Platform.OS === 'ios' ? 10 : 8,
    },
    // Removed old switchLabel as it is replaced by statusText
    // switchLabel: {
    //     fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
    // },
    metricsCard: {
        borderRadius: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: theme.border,
        ...Platform.select({
            ios: {
                shadowColor: theme.shadow,
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.08,
                shadowRadius: 4,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    gaugeRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingVertical: 8,
    },
    gaugeWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    gaugeValue: {
        fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
        color: theme.primaryText,
    },
    phaseLabel: {
        marginTop: Platform.OS === 'ios' ? 10 : 8,
        fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
        color: theme.secondaryText,
    },
    loadCard: {
        borderRadius: 20,
        position: 'relative',
        overflow: 'hidden',
        ...Platform.select({
            ios: {
                shadowColor: theme.shadow,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.15,
                shadowRadius: 12,
            },
            android: {
                elevation: 8,
            },
        }),
    },
    loadTitle: {
        color: 'rgba(255,255,255,0.95)',
        fontWeight: Platform.OS === 'ios' ? '600' : '600',
        marginLeft: 16,
        marginTop: 16,
    },
    loadValue: {
        color: 'white',
        fontWeight: Platform.OS === 'ios' ? '700' : 'bold',
        marginLeft: 16,
        marginBottom: 16,
    },
    loadIcon: {
        position: 'absolute',
        right: 10,
        bottom: Platform.OS === 'ios' ? -2 : -5,
        transform: [{ rotate: '-15deg' }],
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: theme.overlay,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: theme.modalBackground,
        width: '80%',
        maxWidth: 340,
        padding: 24,
        borderRadius: 24,
        alignItems: 'center',
        ...Platform.select({
            ios: {
                shadowColor: theme.shadow,
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.3,
                shadowRadius: 16,
            },
            android: {
                elevation: 10,
            },
        }),
    },
    modalText: {
        fontSize: 18,
        fontWeight: Platform.OS === 'ios' ? '600' : '600',
        color: theme.primaryText,
        marginTop: 16,
    },
    timerText: {
        fontSize: 32,
        fontWeight: Platform.OS === 'ios' ? '700' : 'bold',
        color: themeColor,
        marginTop: 8,
        fontVariant: ['tabular-nums'],
    },
    minText: {
        fontSize: 14,
        color: theme.secondaryText,
        marginTop: 4,
    },
    modalBtn: {
        marginTop: 24,
        backgroundColor: themeColor,
        paddingHorizontal: 40,
        paddingVertical: 12,
        borderRadius: 12,
        ...Platform.select({
            ios: {
                shadowColor: themeColor,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    modalBtnText: {
        color: 'white',
        fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
        fontSize: 16,
    },
    lastSyncedContainer: {
        paddingHorizontal: Platform.OS === 'ios' ? 24 : 30,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 2,
    },
    lastSyncedLabelContainer: {
        marginRight: 10,
    },
    lastSyncedLabel: {
        textAlign: 'center',
        color: theme.secondaryText,
    },
    lastSyncedTimeContainer: {
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    lastSyncedTimeRow: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    lastSyncedTimeText: {
        textAlign: 'center',
        color: theme.primaryText,
        fontWeight: Platform.OS === 'ios' ? '500' : 'normal',
    },
    cardTitle: {
        fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
        color: theme.primaryText,
    },
});

export default Live_Data;

///////////////////////////////////// Light Blink Component /////////////////////////////////////

const BlinkingView = ({ icon }) => {
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        const intervalId = setInterval(() => {
            setIsVisible(prevVisible => !prevVisible);
        }, 500);

        return () => {
            clearInterval(intervalId);
        };
    }, []);

    return <View style={{ opacity: isVisible ? 1 : 0.3 }}>{icon}</View>;
};