import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Platform, Dimensions, Alert, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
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
import { showNotification } from './Redux-toolkit-reducer/notification';
import { NotificationManager } from '../utils/NotificationManager';
import { useFocusEffect } from '@react-navigation/native';

const envVars = getEnvVars();
const themeColor = envVars?.THEMECOLOR || '#F47A26';
const themeColorSecondary = envVars?.THEMECOLOR_SECONDARY || '#939597';

// Native Responsive Helper (No Library)
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const scale = SCREEN_WIDTH / 375;

const normalize = (size) => (Platform.OS === 'ios' ? Math.round(size * scale) : Math.round(size * scale) - 2);
const getFontSize = (size) => normalize(size);
const getTabBarHeight = () => (Platform.OS === 'ios' ? (SCREEN_HEIGHT > 800 ? 85 : 75) : 65);

const Stack = createNativeStackNavigator();

function BottomNavigator({ route }) {
  const { responseData } = route.params;
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('Home');
  const [unreadCount, setUnreadCount] = useState(0);

  const updateUnreadCount = async () => {
    const count = await NotificationManager.getUnreadCount();
    setUnreadCount(count);
  };

  useFocusEffect(
    React.useCallback(() => {
      updateUnreadCount();
    }, [])
  );

  // Firebase Notification Setup
  useEffect(() => {
    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      if (remoteMessage?.notification) {
        dispatch(showNotification(remoteMessage.notification));
        await NotificationManager.saveNotification(remoteMessage.notification);
        updateUnreadCount();
        Alert.alert(remoteMessage.notification.title || 'Notification', remoteMessage.notification.body || '');
      }
    });

    const unsubscribeBackground = messaging().onNotificationOpenedApp(async remoteMessage => {
      if (remoteMessage?.notification) {
        dispatch(showNotification(remoteMessage.notification));
        await NotificationManager.saveNotification(remoteMessage.notification);
        updateUnreadCount();
      }
    });

    messaging().getInitialNotification().then(async remoteMessage => {
      if (remoteMessage?.notification) {
        dispatch(showNotification(remoteMessage.notification));
        await NotificationManager.saveNotification(remoteMessage.notification);
        updateUnreadCount();
      }
    }).catch(error => console.log('Initial notification error:', error));

    return () => {
      unsubscribeForeground();
      unsubscribeBackground();
    };
  }, [dispatch]);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1, display: activeTab === 'Home' ? 'flex' : 'none' }}>
          <Home responseData={responseData} />
        </View>
        <View style={{ flex: 1, display: activeTab === 'Statement' ? 'flex' : 'none' }}>
          <Statement responseData={responseData} />
        </View>
        <View style={{ flex: 1, display: activeTab === 'Recharge' ? 'flex' : 'none' }}>
          <Recharge responseData={responseData} />
        </View>
        <View style={{ flex: 1, display: activeTab === 'Live_Data' ? 'flex' : 'none' }}>
          <Live_Data responseData={responseData} />
        </View>
        <View style={{ flex: 1, display: activeTab === 'Profile' ? 'flex' : 'none' }}>
          <Profile responseData={responseData} />
        </View>

      </View>

      {/* Custom Tab Bar */}
      <View style={[styles.tabBar, { height: getTabBarHeight() + insets.bottom, paddingBottom: insets.bottom }]}>
        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('Home')}>
          <MaterialCommunityIcons
            name="view-dashboard"
            size={activeTab === 'Home' ? normalize(28) : normalize(24)}
            color={activeTab === 'Home' ? themeColor : themeColorSecondary}
          />
          <Text style={[styles.tabLabel, { color: activeTab === 'Home' ? themeColor : themeColorSecondary }]}>
            Home
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('Statement')}>
          <MaterialCommunityIcons
            name="file-document"
            size={activeTab === 'Statement' ? normalize(28) : normalize(24)}
            color={activeTab === 'Statement' ? themeColor : themeColorSecondary}
          />
          <Text style={[styles.tabLabel, { color: activeTab === 'Statement' ? themeColor : themeColorSecondary }]}>
            Statement
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('Recharge')}>
          <MaterialCommunityIcons
            name="wallet"
            size={activeTab === 'Recharge' ? normalize(28) : normalize(24)}
            color={activeTab === 'Recharge' ? themeColor : themeColorSecondary}
          />
          <Text style={[styles.tabLabel, { color: activeTab === 'Recharge' ? themeColor : themeColorSecondary }]}>
            Recharge
          </Text>
        </TouchableOpacity>


        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('Live_Data')}>
          <MaterialCommunityIcons
            name="pulse"
            size={activeTab === 'Live_Data' ? normalize(28) : normalize(24)}
            color={activeTab === 'Live_Data' ? themeColor : themeColorSecondary}
          />
          <Text style={[styles.tabLabel, { color: activeTab === 'Live_Data' ? themeColor : themeColorSecondary }]}>
            Live Data
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('Profile')}>
          <View>
            <MaterialCommunityIcons
              name="account"
              size={activeTab === 'Profile' ? normalize(28) : normalize(24)}
              color={activeTab === 'Profile' ? themeColor : themeColorSecondary}
            />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
              </View>
            )}
          </View>
          <Text style={[styles.tabLabel, { color: activeTab === 'Profile' ? themeColor : themeColorSecondary }]}>
            Profile
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default BottomNavigator;
const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 0,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    position: 'absolute',
    bottom: 0,
    width: '100%',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabItem: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  tabLabel: {
    fontSize: getFontSize(11),
    fontWeight: '600',
    marginTop: 4,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -10,
    backgroundColor: 'red',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
});

