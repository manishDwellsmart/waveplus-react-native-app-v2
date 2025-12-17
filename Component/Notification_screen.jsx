import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    TouchableOpacity,
    RefreshControl,
    Alert,
    Image,
    Dimensions,
    Platform,
    StatusBar,
    Modal,
    ScrollView
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { NotificationManager } from '../utils/NotificationManager';
import getEnvVars from '../config/env.js';

dayjs.extend(relativeTime);

const themeColor = getEnvVars().THEMECOLOR || '#F47A26';
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const responsiveFontSize = (percentage) => Math.round((SCREEN_HEIGHT * percentage) / 100);

const Notification_screen = () => {
    const navigation = useNavigation();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);

    const loadNotifications = async () => {
        setLoading(true);
        const data = await NotificationManager.getNotifications();
        setNotifications(data);
        setLoading(false);
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        const data = await NotificationManager.getNotifications();
        setNotifications(data);
        setRefreshing(false);
    };

    // Reload when screen comes into focus
    useFocusEffect(
        useCallback(() => {
            loadNotifications();
            return () => { };
        }, [])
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
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />
            {/* Header */}
            {/* <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
             <MaterialCommunityIcons name="arrow-left" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Notifications</Text>
          <TouchableOpacity onPress={handleDeleteAll}>
              <Text style={{color: 'red', fontWeight: '600'}}>Clear All</Text>
          </TouchableOpacity>
      </View> */}
            {/* Note: Header is likely handled by Stack.Navigator, checking App.tsx.
          App.tsx uses getHeaderOptions('Notifications').
          But I might need a custom right header button for "Clear All".
          For now, I'll rely on the default header or just put a clear all button at the top of the list.
      */}

            {notifications.length === 0 && !loading ? (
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
                                    <MaterialCommunityIcons name="close" size={24} color="#000" />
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
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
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
        color: '#888',
    },
    card: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        // Shadow
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 3,
        borderLeftWidth: 4,
        borderLeftColor: 'transparent'
    },
    unreadCard: {
        backgroundColor: '#F9F9F9',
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
        color: '#333',
        flex: 1,
        marginRight: 8,
    },
    unreadText: {
        color: '#000',
        fontWeight: 'bold'
    },
    bodyText: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20
    },
    timeText: {
        fontSize: 12,
        color: '#999',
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
        color: '#666',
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
        backgroundColor: 'white',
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
        marginBottom: 20
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000'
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
        color: '#888',
        marginBottom: 10
    },
    divider: {
        height: 1,
        backgroundColor: '#eee',
        marginBottom: 15
    },
    detailBody: {
        fontSize: 16,
        color: '#333',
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
    }
});

export default Notification_screen;
