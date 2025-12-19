import React, { useState, useEffect } from 'react';
import {
    View, Text, ActivityIndicator, ScrollView, Switch, StyleSheet, SafeAreaView, Modal,
    TouchableOpacity, StatusBar, Platform, Dimensions,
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
import Icon from 'react-native-vector-icons/MaterialIcons';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isSmallDevice = SCREEN_WIDTH < 375;
const size = responsiveScreenWidth(Platform.OS === 'ios' ? 20 : 22);
const width = size * 0.1;
const cropDegree = 90;
const textOffset = width;
const textWidth = size - textOffset * 2;
const textHeight = size * (1 - cropDegree / 360);
const themeColor = getEnvVars().THEMECOLOR;

const Live_Data = () => {
    const [isHomePage, setIsHomePage] = useState(false);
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

    const fetchData = () => {
        setLoading(true);
        setData(null);

        get('/userservice/livedata')
            .then(response => {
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
                            lastDG: String(response.data.entityObject.meterReadings.dgReading),
                            lastGrid: String(
                                response.data.entityObject.meterReadings.gridReading,
                            ),
                            lastvphaseR: String(response.data.entityObject.vPhaseR),
                            lastvphaseY: String(response.data.entityObject.vPhaseY),
                            lastvphaseB: String(response.data.entityObject.vPhaseB),
                            cPhaseR: String(response.data.entityObject.cPhaseR),
                            cPhaseY: String(response.data.entityObject.cPhaseY),
                            cPhaseB: String(response.data.entityObject.cPhaseB),
                            runningLoad: String(response.data.entityObject.powerKW),
                            lastReadingTime: JSON.stringify([date[0], '  ', time]),
                            relayStatus: String(response.data.entityObject.relayStatus),
                            lastEnergySource: String(response.data.entityObject.energySource),
                        };

                        AsyncStorage.multiSet(Object.entries(saveItem)).then(() => {
                            console.log('New data saved to storage');
                        });
                    });
                } else if (response.data.entityObject.allowedToFetch === false) {
                    setShowModal(true);
                    setTimer(response.data.entityObject.waitingTimeForLiveData);
                    setEndTime(Date.now() + response.data.entityObject.waitingTimeForLiveData);

                    AsyncStorage.getItem('lastReadingTime').then(lastReadingTime => {
                        setLastReadingTime(JSON.parse(lastReadingTime));
                    });

                    AsyncStorage.getItem('lastDG').then(dg => {
                        setLastDG(dg);
                    });

                    AsyncStorage.getItem('lastGrid').then(grid => {
                        setLastGrid(grid);
                    });

                    AsyncStorage.getItem('lastvphaseR').then(vPhaseR => {
                        setLastvPhaseR(vPhaseR);
                    });
                    AsyncStorage.getItem('lastvphaseY').then(vPhaseY => {
                        setLastvPhaseY(vPhaseY);
                    });

                    AsyncStorage.getItem('lastvphaseB').then(vPhaseB => {
                        setLastvPhaseB(vPhaseB);
                    });

                    AsyncStorage.getItem('cPhaseR').then(cPhaseR => {
                        setLastcPhaseR(cPhaseR);
                    });

                    AsyncStorage.getItem('cPhaseY').then(cPhaseY => {
                        setLastcPhaseY(cPhaseY);
                    });

                    AsyncStorage.getItem('cPhaseB').then(cPhaseB => {
                        setLastcPhaseB(cPhaseB);
                    });

                    AsyncStorage.getItem('runningLoad').then(runningLoad => {
                        setLastRunningLoad(runningLoad);
                    });

                    AsyncStorage.getItem('relayStatus').then(relayStatus => {
                        setRelayStatus(relayStatus);
                    });

                    AsyncStorage.getItem('lastEnergySource').then(source => {
                        setLastEnergySource(source);
                    });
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
        if (endTime !== null) {
            const intervalId = setInterval(() => {
                const remainingRaw = endTime - Date.now();
                const remaining = remainingRaw > 0 ? remainingRaw : 0;
                setTimer(remaining);
                if (remaining <= 0) {
                    setEndTime(null);
                }
            }, 1000);

            return () => {
                clearInterval(intervalId);
            };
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
                    backgroundColor: 'white',
                }}>
                <ActivityIndicator size="large" color="#F47A26" />
                <Text style={{ color: 'black' }}>Fetching Data...</Text>
            </View>
        );
    }

    const fillY = liveData ? Number(liveData.vPhaseY) + 1 : 0;
    const fillB = liveData ? Number(liveData.vPhaseB) + 1 : 0;
    const fillR = liveData ? Number(liveData.vPhaseR) + 1 : 0;
    const cPhaseR = liveData ? Number(liveData.cPhaseR) + 1 : 0;
    const cPhaseY = liveData ? Number(liveData.cPhaseY) + 1 : 0;
    const cPhaseB = liveData ? Number(liveData.cPhaseB) + 1 : 0;
    const cAvg = (cPhaseR + cPhaseY + cPhaseB) / 3;

    return (
        <View style={styles.mainContainer}>
            <View style={[styles.headerBackground, {
                height: Platform.OS === 'ios' ? insets.top + 40 : insets.top + 30
            }]}>
                <StatusBar
                    backgroundColor={Platform.OS === 'android' ? themeColor : 'transparent'}
                    translucent
                    barStyle="light-content"
                />
            </View>

            <View style={[styles.safeArea, {
                paddingTop: Platform.OS === 'ios' ? insets.top : insets.top + 5
            }]}>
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
                                <Text style={styles.statusLabel}>Grid</Text>
                                <Text style={styles.statusValue}>
                                    {liveData ? liveData.meterReadings.gridReading : lastGrid} k
                                </Text>
                            </View>

                            <View style={styles.divider} />

                            <View style={styles.statusItem}>
                                {liveData && liveData.energySource === 'DG' || (!liveData && lastEnergySource === 'DG') ? (
                                    <BlinkingView icon={<Ic_dg width={24} height={24} />} />
                                ) : (
                                    <Ic_dg width={24} height={24} style={{ opacity: 1 }} />
                                )}
                                <Text style={styles.statusLabel}>DG</Text>
                                <Text style={styles.statusValue}>
                                    {liveData ? liveData.meterReadings.dgReading : lastDG} k
                                </Text>
                            </View>

                            <View style={styles.divider} />

                            <View style={styles.statusItem}>
                                {liveData || timer < 1 ? (
                                    <TouchableOpacity onPress={fetchData} style={styles.refreshButton}>
                                        <Icon name="refresh" size={22} color={themeColor} />
                                        <Text style={styles.refreshText}>Refresh</Text>
                                    </TouchableOpacity>
                                ) : (
                                    <TouchableOpacity onPress={() => setShowModal(true)} style={styles.refreshButton}>
                                        <Icon name="refresh" size={22} color="#ccc" />
                                        <Text style={[styles.refreshText, { color: '#ccc' }]}>{minutes}:{seconds}</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>

                        {!liveData && (
                            <View style={styles.lastSyncedContainer}>
                                <View style={styles.lastSyncedLabelContainer}>
                                    <Text style={styles.lastSyncedLabel}>last synced</Text>
                                </View>

                                <View style={styles.lastSyncedTimeContainer}>
                                    <View style={styles.lastSyncedTimeRow}>
                                        {lastReadingTime && lastReadingTime.map((time, index) => (
                                            <Text key={index} style={styles.lastSyncedTimeText}>
                                                {time}
                                            </Text>
                                        ))}
                                    </View>
                                </View>
                            </View>
                        )}
                    </View>

                    {/* Generator Control Card */}
                    <LinearGradient colors={['#ffffff', '#f8f9fa']} style={styles.controlCard}>
                        <View style={styles.controlHeader}>
                            <Text style={styles.cardTitle}>Control</Text>
                            <View style={styles.switchContainer}>
                                <Text style={[styles.switchLabel, { color: toggleValue ? themeColor : 'gray' }]}>
                                    {toggleValue ? 'ON' : 'OFF'}
                                </Text>
                                <Switch
                                    trackColor={{ false: "#767577", true: themeColor + "80" }}
                                    thumbColor={toggleValue ? themeColor : "#f4f3f4"}
                                    ios_backgroundColor="#3e3e3e"
                                    onValueChange={handleToggleChange}
                                    value={toggleValue}
                                    style={Platform.OS === 'ios' ? { transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }] } : {}}
                                />
                            </View>
                        </View>
                    </LinearGradient>

                    {/* Voltage Card */}
                    <LinearGradient colors={['#ffffff', '#f0f4f8']} style={styles.metricsCard}>
                        <Text style={styles.cardTitle}>Voltage (V)</Text>
                        <View style={styles.gaugeRow}>
                            <View style={styles.gaugeWrapper}>
                                <AnimatedCircularProgress
                                    size={size}
                                    width={width}
                                    fill={fillR ? Number(fillR) / 3 : lastvPhaseR / 3}
                                    tintColor="#FF5252"
                                    backgroundColor="#eee"
                                    rotation={0}
                                    lineCap="round"
                                >
                                    {() => <Text style={styles.gaugeValue}>{liveData?.vPhaseR || lastvPhaseR}</Text>}
                                </AnimatedCircularProgress>
                                <Text style={styles.phaseLabel}>R</Text>
                            </View>
                            <View style={styles.gaugeWrapper}>
                                <AnimatedCircularProgress
                                    size={size}
                                    width={width}
                                    fill={fillY ? Number(fillY) / 3 : lastvPhaseY / 3}
                                    tintColor="#FFD740"
                                    backgroundColor="#eee"
                                    rotation={0}
                                    lineCap="round"
                                >
                                    {() => <Text style={styles.gaugeValue}>{liveData?.vPhaseY || lastvPhaseY}</Text>}
                                </AnimatedCircularProgress>
                                <Text style={styles.phaseLabel}>Y</Text>
                            </View>
                            <View style={styles.gaugeWrapper}>
                                <AnimatedCircularProgress
                                    size={size}
                                    width={width}
                                    fill={fillB ? Number(fillB) / 3 : lastvPhaseB / 3}
                                    tintColor="#448AFF"
                                    backgroundColor="#eee"
                                    rotation={0}
                                    lineCap="round"
                                >
                                    {() => <Text style={styles.gaugeValue}>{liveData?.vPhaseB || lastvPhaseB}</Text>}
                                </AnimatedCircularProgress>
                                <Text style={styles.phaseLabel}>B</Text>
                            </View>
                        </View>
                    </LinearGradient>

                    {/* Current Card */}
                    <LinearGradient colors={['#ffffff', '#f0f4f8']} style={styles.metricsCard}>
                        <Text style={styles.cardTitle}>Current (A)</Text>
                        <View style={styles.gaugeRow}>
                            <View style={styles.gaugeWrapper}>
                                <AnimatedCircularProgress
                                    size={size}
                                    width={width}
                                    fill={cPhaseR ? Number(cAvg) : 0}
                                    tintColor="#FF5252"
                                    backgroundColor="#eee"
                                    rotation={0}
                                    lineCap="round"
                                >
                                    {() => <Text style={styles.gaugeValue}>{liveData?.cPhaseR || lastcPhaseR}</Text>}
                                </AnimatedCircularProgress>
                                <Text style={styles.phaseLabel}>R</Text>
                            </View>
                            <View style={styles.gaugeWrapper}>
                                <AnimatedCircularProgress
                                    size={size}
                                    width={width}
                                    fill={cPhaseY ? Number(cAvg) : 0}
                                    tintColor="#FFD740"
                                    backgroundColor="#eee"
                                    rotation={0}
                                    lineCap="round"
                                >
                                    {() => <Text style={styles.gaugeValue}>{liveData?.cPhaseY || lastcPhaseY}</Text>}
                                </AnimatedCircularProgress>
                                <Text style={styles.phaseLabel}>Y</Text>
                            </View>
                            <View style={styles.gaugeWrapper}>
                                <AnimatedCircularProgress
                                    size={size}
                                    width={width}
                                    fill={cPhaseB ? Number(cAvg) : 0}
                                    tintColor="#448AFF"
                                    backgroundColor="#eee"
                                    rotation={0}
                                    lineCap="round"
                                >
                                    {() => <Text style={styles.gaugeValue}>{liveData?.cPhaseB || lastcPhaseB}</Text>}
                                </AnimatedCircularProgress>
                                <Text style={styles.phaseLabel}>B</Text>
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
                        <Text style={styles.loadTitle}>Total Running Load</Text>
                        <Text style={styles.loadValue}>
                            {liveData && liveData.powerKW !== '' ? liveData.powerKW : lastRunningLoad} k
                        </Text>
                        <Icon name="electric-bolt" size={36} color="rgba(255,255,255,0.2)" style={styles.loadIcon} />
                    </LinearGradient>

                </ScrollView>
            </View>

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
        </View>
    );
};

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    headerBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: themeColor,
        borderBottomLeftRadius: 25,
        borderBottomRightRadius: 25,
        zIndex: -1,
    },
    safeArea: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        paddingTop: Platform.OS === 'ios' ? 10 : 8,
        paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    },
    headerCard: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: Platform.OS === 'ios' ? 14 : 12,
        marginBottom: 16,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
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
        backgroundColor: '#e8e8e8',
        marginHorizontal: Platform.OS === 'ios' ? 8 : 10,
    },
    statusLabel: {
        fontSize: isSmallDevice ? 11 : 12,
        color: '#666',
        marginTop: 6,
        fontWeight: '600',
    },
    statusValue: {
        fontSize: isSmallDevice ? 15 : 16,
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
        fontSize: isSmallDevice ? 12 : 13,
    },
    controlCard: {
        borderRadius: 16,
        padding: Platform.OS === 'ios' ? 16 : 14,
        marginBottom: 16,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.08,
                shadowRadius: 4,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    controlHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardTitle: {
        marginBottom: Platform.OS === 'ios' ? 8 : 6,
        fontSize: isSmallDevice ? 17 : 18,
        fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
        color: '#333',
    },
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Platform.OS === 'ios' ? 10 : 8,
    },
    switchLabel: {
        fontSize: isSmallDevice ? 13 : 14,
        fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
    },
    metricsCard: {
        borderRadius: 16,
        padding: Platform.OS === 'ios' ? 16 : 14,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#f0f0f0',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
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
        fontSize: isSmallDevice ? 14 : 15,
        fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
        color: '#333',
    },
    phaseLabel: {
        marginTop: Platform.OS === 'ios' ? 10 : 8,
        fontSize: isSmallDevice ? 12 : 13,
        fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
        color: '#666',
    },
    loadCard: {
        borderRadius: 20,
        padding: Platform.OS === 'ios' ? 20 : 18,
        marginBottom: Platform.OS === 'ios' ? 30 : 24,
        position: 'relative',
        overflow: 'hidden',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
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
        fontSize: isSmallDevice ? 14 : 15,
        fontWeight: Platform.OS === 'ios' ? '600' : '600',
    },
    loadValue: {
        color: 'white',
        fontSize: isSmallDevice ? 28 : 32,
        fontWeight: Platform.OS === 'ios' ? '700' : 'bold',
        marginTop: 8,
    },
    loadIcon: {
        position: 'absolute',
        right: 10,
        bottom: Platform.OS === 'ios' ? -2 : -5,
        transform: [{ rotate: '-15deg' }],
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: 'white',
        width: '80%',
        maxWidth: 340,
        padding: 24,
        borderRadius: 24,
        alignItems: 'center',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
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
        color: '#333',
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
        color: '#666',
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
        fontSize: isSmallDevice ? 12 : 13,
        textAlign: 'center',
        color: '#666',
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
        fontSize: isSmallDevice ? 13 : 14,
        textAlign: 'center',
        color: '#333',
        fontWeight: Platform.OS === 'ios' ? '500' : 'normal',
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