import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Platform, Dimensions, Alert, StyleSheet, AppState } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import messaging from '@react-native-firebase/messaging';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import Home from './Home';
import Live_Data from './LiveData';
import Profile from './Profile';
import Recharge from './Recharge';
import Statement from './Statement';
import getEnvVars from '../config/env.js';
import { showNotification, updateUnreadCount as updateReduxCount } from './Redux-toolkit-reducer/notification';
import { NotificationManager } from '../utils/NotificationManager';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../utils/ThemeContext';

const envVars = getEnvVars();
const themeColor = envVars?.THEMECOLOR || '#F47A26';
const themeColorSecondary = envVars?.THEMECOLOR_SECONDARY || '#939597';

// Native Responsive Helper (No Library)
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const scale = SCREEN_WIDTH / 375;

const normalize = (size) => (Platform.OS === 'ios' ? Math.round(size * scale) : Math.round(size * scale) - 2);
const getFontSize = (size) => normalize(size);
const getTabBarHeight = () => (Platform.OS === 'ios' ? 50 : 60);

const Tab = createBottomTabNavigator();

function BottomNavigator({ route, navigation }) {
  const { responseData, navigateToNotification } = route.params;
  const { theme } = useTheme();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isReady, setIsReady] = useState(!navigateToNotification);

  const updateUnreadCount = async () => {
    const count = await NotificationManager.getUnreadCount();
    setUnreadCount(count);
    dispatch(updateReduxCount(count));
    // Sync iOS app icon badge
    await NotificationManager.updateAppIconBadge(count);
  };

  useEffect(() => {
    if (navigateToNotification) {
      console.log('Navigating directly to Notification_screen from params');
      const timer = setImmediate(() => {
        navigation.navigate('Notification_screen');
        setIsReady(true);
      });
      return () => clearImmediate(timer);
    }
  }, [navigateToNotification, navigation]);

  useFocusEffect(
    React.useCallback(() => {
      updateUnreadCount();

      const subscription = AppState.addEventListener('change', nextAppState => {
        if (nextAppState === 'active') {
          updateUnreadCount();
        }
      });

      return () => {
        subscription.remove();
      };
    }, [])
  );

  useEffect(() => {

    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      if (remoteMessage?.notification) {
        dispatch(showNotification(remoteMessage.notification));
        await NotificationManager.saveNotification(remoteMessage.notification, remoteMessage.messageId);
        updateUnreadCount();

        Alert.alert(
          remoteMessage.notification.title || 'Notification',
          remoteMessage.notification.body || '',
          [
            // {
            //   text: 'Delete',
            //   style: 'destructive',
            //   onPress: async () => {
            //     await NotificationManager.deleteNotification(remoteMessage.messageId || Date.now().toString());
            //     updateUnreadCount();
            //   }
            // },
            {
              text: 'Ok',
              style: 'default',
              onPress: () => {
              }
            }
          ],
          { cancelable: false }
        );
      }
    });

    const unsubscribeBackground = messaging().onNotificationOpenedApp(async remoteMessage => {
      if (remoteMessage?.notification) {
        dispatch(showNotification(remoteMessage.notification));
        await NotificationManager.saveNotification(remoteMessage.notification, remoteMessage.messageId);
        await updateUnreadCount();
        setTimeout(() => {
          navigation.navigate('Notification_screen', { refreshKey: Date.now() });
        }, 150);
      }
    });


    return () => {
      unsubscribeForeground();
      unsubscribeBackground();
    };
  }, [dispatch]);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') {
            iconName = 'view-dashboard';
          } else if (route.name === 'Statement') {
            iconName = 'file-document';
          } else if (route.name === 'Recharge') {
            iconName = 'wallet';
          } else if (route.name === 'Live_Data') {
            iconName = 'pulse';
          } else if (route.name === 'Profile') {
            iconName = 'account';
          }
          return <MaterialCommunityIcons name={iconName} size={focused ? normalize(28) : normalize(24)} color={color} />;
        },
        tabBarActiveTintColor: theme.themeColor,
        tabBarInactiveTintColor: theme.secondaryText,
        tabBarStyle: {
          height: getTabBarHeight() + insets.bottom,
          paddingBottom: insets.bottom,
          backgroundColor: theme.cardBackground,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          borderTopWidth: 0,
          elevation: 10,
          shadowColor: theme.shadow,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.1,
          shadowRadius: 10,
          paddingTop: 4,
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
        },
        tabBarLabelStyle: {
          fontSize: getFontSize(12),
          fontWeight: '600',
          marginTop: 4,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={Home} initialParams={{ responseData }} />
      <Tab.Screen name="Statement" component={Statement} initialParams={{ responseData }} />
      <Tab.Screen name="Recharge" component={Recharge} initialParams={{ responseData }} />
      <Tab.Screen name="Live_Data" component={Live_Data} initialParams={{ responseData }} />
      <Tab.Screen
        name="Profile"
        component={Profile}
        initialParams={{ responseData }}
        options={{
          tabBarBadge: unreadCount > 0 ? (unreadCount > 99 ? '99+' : unreadCount) : undefined,
          tabBarBadgeStyle: {
            backgroundColor: 'red',
            color: 'white',
            fontSize: 10,
            fontWeight: 'bold',
          },
        }}
      />
    </Tab.Navigator>
  );
}

export default BottomNavigator;

