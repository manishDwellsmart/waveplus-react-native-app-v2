import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
    View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl, Alert,
    Image, Dimensions, Platform, StatusBar, Modal, ScrollView, Switch
} from 'react-native';
import { useNavigation, useFocusEffect, useRoute } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { NotificationManager } from '../utils/NotificationManager';
import { useDispatch } from 'react-redux';
import { updateUnreadCount as updateReduxCount } from './Redux-toolkit-reducer/notification';
import getEnvVars from '../config/env.js';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../utils/ThemeContext';

dayjs.extend(relativeTime);

const themeColor = getEnvVars().THEMECOLOR || '#F47A26';
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const responsiveFontSize = (percentage) => Math.round((SCREEN_HEIGHT * percentage) / 100);

const Notification_screen = () => {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation();
    const route = useRoute();
    const dispatch = useDispatch();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [settingsModalVisible, setSettingsModalVisible] = useState(false);
    const [autoDeleteEnabled, setAutoDeleteEnabled] = useState(false);


    useEffect(() => {
        const loadAutoDeleteSetting = async () => {
            const isEnabled = await NotificationManager.getAutoDeleteSetting();
            setAutoDeleteEnabled(isEnabled);
        };
        loadAutoDeleteSetting();
    }, []);

    const handleAutoDeleteToggle = async (value) => {
        setAutoDeleteEnabled(value);
        await NotificationManager.setAutoDeleteSetting(value);
        if (value) {
            await NotificationManager.cleanupOldNotifications();
            await loadNotifications();
        }
    };
    const openSettingsModal = useCallback(() => {
        setSettingsModalVisible(true);
    }, []);

    useEffect(() => {
        navigation.setParams({ openSettingsModal });
    }, [navigation, openSettingsModal]);

    const loadNotifications = useCallback(async () => {
        setLoading(true);
        const data = await NotificationManager.getNotifications();
        setNotifications(data);
        const count = data.filter(n => !n.read).length;
        dispatch(updateReduxCount(count));
        await NotificationManager.updateAppIconBadge(count);
        setLoading(false);
    }, [dispatch]);

    const handleRefresh = async () => {
        setRefreshing(true);
        const data = await NotificationManager.getNotifications();
        setNotifications(data);
        setRefreshing(false);
    };

    useEffect(() => {
        if (route.params?.refreshKey) {
            loadNotifications();
        }
    }, [route.params?.refreshKey]);

    useFocusEffect(
        useCallback(() => {
            loadNotifications();
            return () => { };
        }, [])
    );

    // Listen for new notifications while screen is focused
    useEffect(() => {
        const subscription = NotificationManager.subscribeToNewNotifications((newNotification) => {
            console.log('New notification received, refreshing list:', newNotification);
            loadNotifications();
        });

        return () => {
            NotificationManager.unsubscribeFromNewNotifications(subscription);
        };
    }, []);


    // Skeleton Loader Component
    const SkeletonCard = () => (
        <View style={styles.skeletonCard}>
            <View style={styles.skeletonIcon} />
            <View style={styles.skeletonContent}>
                <View style={styles.skeletonTitleRow}>
                    <View style={styles.skeletonTitle} />
                    <View style={styles.skeletonTime} />
                </View>
                <View style={styles.skeletonBody} />
                <View style={[styles.skeletonBody, { width: '60%' }]} />
            </View>
        </View>
    );

    const renderSkeleton = () => (
        <View style={styles.listContent}>
            <View style={styles.listHeader}>
                <View style={[styles.skeletonTitle, { width: 120 }]} />
            </View>
            {[1, 2, 3, 4, 5].map((item) => (
                <SkeletonCard key={item} />
            ))}
        </View>
    );

    const handleDelete = async (id) => {
        Alert.alert(
            "Delete Notification",
            "Are you sure you want to delete this notification?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: 'destructive',
                    onPress: async () => {
                        const updatedList = await NotificationManager.deleteNotification(id);
                        setNotifications(updatedList);
                        const count = updatedList.filter(n => !n.read).length;
                        dispatch(updateReduxCount(count));
                        await NotificationManager.updateAppIconBadge(count);
                        if (selectedNotification?.id === id) {
                            setModalVisible(false);
                            setSelectedNotification(null);
                        }
                    }
                }
            ]
        );
    };

    const handleNotificationPress = async (item) => {
        setSelectedNotification(item);
        setModalVisible(true);

        if (!item.read) {
            const updatedList = await NotificationManager.markAsRead(item.id);
            if (updatedList) {
                setNotifications(updatedList);
                setSelectedNotification({ ...item, read: true });
                const count = updatedList.filter(n => !n.read).length;
                dispatch(updateReduxCount(count));
                await NotificationManager.updateAppIconBadge(count);
            }
        }
    };

    const handleDeleteAll = () => {
        if (notifications.length === 0) return;

        Alert.alert(
            "Delete All",
            "Are you sure you want to delete all notifications?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete All",
                    style: 'destructive',
                    onPress: async () => {
                        await NotificationManager.deleteAllNotifications();
                        setNotifications([]);
                        dispatch(updateReduxCount(0));
                        await NotificationManager.updateAppIconBadge(0);
                    }
                }
            ]
        )
    }

    const renderItem = ({ item }) => (
        <TouchableOpacity
            style={[styles.card, !item.read && styles.unreadCard]}
            activeOpacity={0.8}
            onPress={() => handleNotificationPress(item)}
        >
            <View style={styles.iconContainer}>
                <MaterialCommunityIcons
                    name={item.read ? "bell-outline" : "bell-badge"}
                    size={24}
                    color={item.read ? "#888" : themeColor}
                />
            </View>
            <View style={styles.contentContainer}>
                <View style={styles.headerRow}>
                    <Text style={[styles.title, !item.read && styles.unreadText]} numberOfLines={1}>
                        {item.title || "Notification"}
                    </Text>
                    <Text style={styles.timeText}>
                        {dayjs(item.receivedAt).fromNow()}
                    </Text>
                </View>
                <Text style={styles.bodyText} numberOfLines={2}>
                    {item.body}
                </Text>
            </View>
            <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
                <MaterialCommunityIcons name="trash-can-outline" size={20} color="#FF4444" />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
            <StatusBar barStyle={theme.statusBarStyle} backgroundColor={theme.statusBarBackground} />
            {loading ? (
                renderSkeleton()
            ) : notifications.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <MaterialCommunityIcons name="bell-sleep-outline" size={60} color="#ccc" />
                    <Text style={styles.emptyText}>No notifications yet</Text>
                </View>
            ) : (
                <FlatList
                    data={notifications}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[themeColor]} />
                    }
                    ListHeaderComponent={
                        notifications.length > 0 ? (
                            <View style={styles.listHeader}>
                                <Text style={styles.countText}>{notifications.length} Notifications</Text>
                                <TouchableOpacity onPress={handleDeleteAll}>
                                    <Text style={styles.clearAllText}>Clear All</Text>
                                </TouchableOpacity>
                            </View>
                        ) : null
                    }
                />
            )}

            {/* Full Screen / Modal View for Notification Details */}
            {selectedNotification && (
                <Modal
                    animationType="slide"
                    transparent={true}
                    visible={modalVisible}
                    onRequestClose={() => setModalVisible(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Notification Details</Text>
                                <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                                    <MaterialCommunityIcons name="close" size={24} color={theme.primaryText} />
                                </TouchableOpacity>
                            </View>

                            <ScrollView style={styles.modalBody}>
                                <Text style={styles.detailTitle}>{selectedNotification.title}</Text>
                                <Text style={styles.detailTime}>{dayjs(selectedNotification.receivedAt).format('DD MMM YYYY, hh:mm A')}</Text>
                                <View style={styles.divider} />
                                <Text style={styles.detailBody}>{selectedNotification.body}</Text>
                            </ScrollView>

                            <TouchableOpacity
                                style={styles.modalDeleteBtn}
                                onPress={() => handleDelete(selectedNotification.id)}
                            >
                                <Text style={styles.modalDeleteText}>Delete</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
            )}

            {/* Settings Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={settingsModalVisible}
                onRequestClose={() => setSettingsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { height: 'auto', paddingBottom: 30 }]}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Notification Settings</Text>
                            <TouchableOpacity onPress={() => setSettingsModalVisible(false)} style={styles.closeBtn}>
                                <MaterialCommunityIcons name="close" size={24} color={theme.primaryText} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.settingRow}>
                            <View style={styles.settingTextContainer}>
                                <Text style={styles.settingTitle}>Auto-Delete Notifications</Text>
                                <Text style={styles.settingDescription}>
                                    {autoDeleteEnabled
                                        ? 'Notifications older than 15 days will be automatically deleted.'
                                        : 'When enabled, notifications older than 15 days will be automatically deleted.'}
                                </Text>
                            </View>
                            <Switch
                                value={autoDeleteEnabled}
                                onValueChange={handleAutoDeleteToggle}
                                trackColor={{ false: '#e5e7eb', true: themeColor + '50' }}
                                thumbColor={autoDeleteEnabled ? themeColor : '#f4f3f4'}
                                ios_backgroundColor="#e5e7eb"
                            />
                        </View>

                        {/* {autoDeleteEnabled && (
                            <View style={styles.infoBox}>
                                <MaterialCommunityIcons name="information-outline" size={20} color={themeColor} />
                                <Text style={styles.infoText}>
                                    This option is ON. Notifications older than 15 days will be automatically deleted.
                                </Text>
                            </View>
                        )} */}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const createStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
    },
    listContent: {
        padding: 16,
        paddingBottom: 40,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100
    },
    emptyText: {
        marginTop: 16,
        fontSize: 16,
        color: theme.secondaryText,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: theme.cardBackground,
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        shadowColor: theme.shadow,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 3,
        borderLeftWidth: 4,
        borderLeftColor: 'transparent',
        borderWidth: 1,
        borderColor: theme.border,
    },
    unreadCard: {
        backgroundColor: theme.inputBackground,
        borderLeftColor: themeColor
    },
    iconContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    contentContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.primaryText,
        flex: 1,
        marginRight: 8,
    },
    unreadText: {
        color: theme.primaryText,
        fontWeight: 'bold'
    },
    bodyText: {
        fontSize: 14,
        color: theme.secondaryText,
        lineHeight: 20
    },
    timeText: {
        fontSize: 12,
        color: theme.secondaryText,
    },
    deleteBtn: {
        justifyContent: 'center',
        paddingLeft: 10,
    },
    listHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
        alignItems: 'center'
    },
    countText: {
        fontSize: 14,
        color: theme.secondaryText,
        fontWeight: '600'
    },
    clearAllText: {
        color: 'red',
        fontWeight: '600',
        fontSize: 14
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: theme.cardBackground,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        height: '60%',
        elevation: 5
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.primaryText
    },
    closeBtn: {
        padding: 5
    },
    modalBody: {
        flex: 1
    },
    detailTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: themeColor,
        marginBottom: 8
    },
    detailTime: {
        fontSize: 14,
        color: theme.secondaryText,
        marginBottom: 10
    },
    divider: {
        height: 1,
        backgroundColor: theme.border,
        marginBottom: 15
    },
    detailBody: {
        fontSize: 16,
        color: theme.primaryText,
        lineHeight: 24
    },
    modalDeleteBtn: {
        backgroundColor: '#fee',
        padding: 15,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 10
    },
    modalDeleteText: {
        color: 'red',
        fontWeight: 'bold',
        fontSize: 16
    },
    skeletonCard: {
        flexDirection: 'row',
        backgroundColor: theme.cardBackground,
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3.84,
        elevation: 2,
        borderLeftWidth: 4,
        borderLeftColor: theme.border
    },
    skeletonIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.inputBackground,
        marginRight: 12,
    },
    skeletonContent: {
        flex: 1,
        justifyContent: 'center',
    },
    skeletonTitleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    skeletonTitle: {
        height: 14,
        backgroundColor: theme.inputBackground,
        borderRadius: 4,
        width: '50%',
    },
    skeletonTime: {
        height: 12,
        backgroundColor: theme.inputBackground,
        borderRadius: 4,
        width: 60,
    },
    skeletonBody: {
        height: 12,
        backgroundColor: theme.border,
        borderRadius: 4,
        width: '90%',
        marginBottom: 6,
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
    },
    settingTextContainer: {
        flex: 1,
        marginRight: 16,
    },
    settingTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.primaryText,
        marginBottom: 4,
    },
    settingDescription: {
        fontSize: 13,
        color: theme.secondaryText,
        lineHeight: 18,
    },
});

export default Notification_screen;
