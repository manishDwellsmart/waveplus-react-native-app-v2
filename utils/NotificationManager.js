import AsyncStorage from '@react-native-async-storage/async-storage';
import dayjs from 'dayjs';

const STORAGE_KEY = 'USER_NOTIFICATIONS';

export const NotificationManager = {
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

    // Cleanup notifications older than 15 days
    cleanupOldNotifications: async () => {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEY);
            if (!data) return;

            let notifications = JSON.parse(data);
            const fifteenDaysAgo = dayjs().subtract(15, 'day');

            const filteredNotifications = notifications.filter(n =>
                dayjs(n.receivedAt).isAfter(fifteenDaysAgo)
            );

            // Only save if we filtered out something
            if (filteredNotifications.length !== notifications.length) {
                await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filteredNotifications));
            }
        } catch (error) {
            console.error('Error cleaning up notifications:', error);
        }
    }
};
