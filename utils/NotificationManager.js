import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, DeviceEventEmitter } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import dayjs from 'dayjs';

// Conditionally import PushNotificationIOS only on iOS to avoid NativeEventEmitter errors on Android
const PushNotificationIOS = Platform.OS === 'ios'
    ? require('@react-native-community/push-notification-ios').default
    : null;

const STORAGE_KEY = 'USER_NOTIFICATIONS';
const PENDING_NAVIGATION_KEY = 'PENDING_NOTIFICATION_NAVIGATION';
const AUTO_DELETE_SETTING_KEY = 'AUTO_DELETE_NOTIFICATIONS_ENABLED';
const NEW_NOTIFICATION_EVENT = 'NEW_NOTIFICATION_RECEIVED';

export const NotificationManager = {
    // Update iOS app icon badge count
    updateAppIconBadge: async (count) => {
        if (Platform.OS === 'ios') {
            try {
                PushNotificationIOS.setApplicationIconBadgeNumber(count);
                console.log(`✅ [NotificationManager] Badge count set to: ${count}`);
            } catch (error) {
                console.error('❌ [NotificationManager] Error setting badge count:', error);
            }
        }
    },

    // Save a new notification
    saveNotification: async (notification, messageId) => {
        try {
            const existingData = await AsyncStorage.getItem(STORAGE_KEY);
            let notifications = existingData ? JSON.parse(existingData) : [];

            const id = messageId || Date.now().toString();

            // Check if notification already exists
            const alreadyExists = notifications.find(n => n.id === id);
            if (alreadyExists) {
                console.log('Notification already exists, skipping save:', id);
                return notifications;
            }

            const newNotification = {
                id: id,
                title: notification.title,
                body: notification.body,
                receivedAt: new Date().toISOString(),
                read: false,
                data: notification.data || {},
            };

            notifications.unshift(newNotification);

            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));

            // Emit event to notify listeners
            DeviceEventEmitter.emit(NEW_NOTIFICATION_EVENT, newNotification);

            return notifications;
        } catch (error) {
            console.error('Error saving notification:', error);
            return [];
        }
    },

    // Get all notifications
    getNotifications: async () => {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error getting notifications:', error);
            return [];
        }
    },

    // Mark a notification as read
    markAsRead: async (id) => {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEY);
            if (!data) return;

            let notifications = JSON.parse(data);
            notifications = notifications.map(n =>
                n.id === id ? { ...n, read: true } : n
            );

            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
            return notifications;
        } catch (error) {
            console.error('Error marking as read:', error);
        }
    },

    // Mark all as read
    markAllAsRead: async () => {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEY);
            if (!data) return;

            let notifications = JSON.parse(data);
            notifications = notifications.map(n => ({ ...n, read: true }));

            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
            return notifications;
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    },

    // Delete a notification
    deleteNotification: async (id) => {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEY);
            if (!data) return [];

            let notifications = JSON.parse(data);
            notifications = notifications.filter(n => n.id !== id);

            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
            return notifications;
        } catch (error) {
            console.error('Error deleting notification:', error);
            return [];
        }
    },

    // Delete all notifications
    deleteAllNotifications: async () => {
        try {
            await AsyncStorage.removeItem(STORAGE_KEY);
            return [];
        } catch (error) {
            console.error('Error deleting all notifications', error);
            return [];
        }
    },

    // Get unread count
    getUnreadCount: async () => {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEY);
            if (!data) return 0;

            const notifications = JSON.parse(data);
            return notifications.filter(n => !n.read).length;
        } catch (error) {
            console.error('Error getting unread count:', error);
            return 0;
        }
    },

    // Get auto-delete setting (disabled by default)
    getAutoDeleteSetting: async () => {
        try {
            const setting = await AsyncStorage.getItem(AUTO_DELETE_SETTING_KEY);
            return setting === 'true';
        } catch (error) {
            console.error('Error getting auto-delete setting:', error);
            return false;
        }
    },

    // Set auto-delete setting
    setAutoDeleteSetting: async (enabled) => {
        try {
            await AsyncStorage.setItem(AUTO_DELETE_SETTING_KEY, enabled ? 'true' : 'false');
            return true;
        } catch (error) {
            console.error('Error setting auto-delete setting:', error);
            return false;
        }
    },

    cleanupOldNotifications: async () => {
        try {
            const isEnabled = await AsyncStorage.getItem(AUTO_DELETE_SETTING_KEY);
            if (isEnabled !== 'true') {
                return;
            }

            const data = await AsyncStorage.getItem(STORAGE_KEY);
            if (!data) return;

            let notifications = JSON.parse(data);
            const fifteenDaysAgo = dayjs().subtract(15, 'day');

            const filteredNotifications = notifications.filter(n =>
                dayjs(n.receivedAt).isAfter(fifteenDaysAgo)
            );

            if (filteredNotifications.length !== notifications.length) {
                await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filteredNotifications));
            }
        } catch (error) {
            console.error('Error cleaning up notifications:', error);
        }
    },

    setPendingNavigation: async (shouldNavigate = true) => {
        try {
            if (shouldNavigate) {
                await AsyncStorage.setItem(PENDING_NAVIGATION_KEY, 'true');
            } else {
                await AsyncStorage.removeItem(PENDING_NAVIGATION_KEY);
            }
        } catch (error) {
            console.error('Error setting pending navigation:', error);
        }
    },

    getPendingNavigation: async () => {
        try {
            const pending = await AsyncStorage.getItem(PENDING_NAVIGATION_KEY);
            if (pending === 'true') {
                await AsyncStorage.removeItem(PENDING_NAVIGATION_KEY);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error getting pending navigation:', error);
            return false;
        }
    },

    // Subscribe to new notification events
    subscribeToNewNotifications: (callback) => {
        const subscription = DeviceEventEmitter.addListener(NEW_NOTIFICATION_EVENT, callback);
        return subscription;
    },

    // Unsubscribe from new notification events
    unsubscribeFromNewNotifications: (subscription) => {
        if (subscription) {
            subscription.remove();
        }
    }
};
