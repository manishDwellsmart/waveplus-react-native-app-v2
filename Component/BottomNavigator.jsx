// import React, { useEffect } from 'react';
// import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// import { Platform, Dimensions, Alert, StyleSheet } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { useDispatch } from 'react-redux';
// import messaging from '@react-native-firebase/messaging';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// import Home from './Home';
// // import Live_Data from './Live_Data';
// // import Profile from './Profile';
// // import Recharge from './Recharge';
// // import Statement from './Statement';
// import getEnvVars from '../config/env.js';
// import { showNotification } from './Redux-toolkit-reducer/notification';

// const themeColor = getEnvVars().THEMECOLOR;
// const themeColorSecondary = getEnvVars().THEMECOLOR_SECONDARY;

// const Tab = createBottomTabNavigator();

// // Native Responsive Helper (No Library)
// const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
// const scale = SCREEN_WIDTH / 375; // Based on iPhone X

// const normalize = (size) => {
//     const newSize = size * scale;
//     if (Platform.OS === 'ios') {
//         return Math.round(newSize);
//     }
//     return Math.round(newSize) - 2;
// };

// const getFontSize = (size) => {
//     return normalize(size);
// };

// const getTabBarHeight = () => {
//     if (Platform.OS === 'ios') {
//         return SCREEN_HEIGHT > 800 ? 85 : 75;
//     }
//     return 65;
// };

// function BottomNavigator({ route }) {
//     const { responseData } = route.params;
//     const isOnlinePayment = responseData.entityObject.isOnlinePaymentEnabled;
//     const dispatch = useDispatch();
//     const insets = useSafeAreaInsets();

//     // Firebase Notification Setup
//     useEffect(() => {
//         // Foreground Notification Handler
//         const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
//             if (remoteMessage?.notification) {
//                 dispatch(showNotification(remoteMessage.notification));
//                 Alert.alert(
//                     remoteMessage.notification.title || 'Notification',
//                     remoteMessage.notification.body || ''
//                 );
//             }
//         });

//         // Background Notification Opened Handler
//         const unsubscribeBackground = messaging().onNotificationOpenedApp(remoteMessage => {
//             if (remoteMessage?.notification) {
//                 dispatch(showNotification(remoteMessage.notification));
//             }
//         });

//         // App Opened from Quit State
//         messaging()
//             .getInitialNotification()
//             .then(remoteMessage => {
//                 if (remoteMessage?.notification) {
//                     dispatch(showNotification(remoteMessage.notification));
//                 }
//             })
//             .catch(error => {
//                 console.log('Initial notification error:', error);
//             });

//         return () => {
//             unsubscribeForeground();
//             unsubscribeBackground();
//         };
//     }, [dispatch]);

//     return (
//         <Tab.Navigator
//             initialRouteName="Home"
//             screenOptions={{
//                 headerShown: false,
//                 tabBarActiveTintColor: themeColor,
//                 tabBarInactiveTintColor: themeColorSecondary,
//                 tabBarStyle: {
//                     backgroundColor: '#ffffff',
//                     borderTopLeftRadius: 20,
//                     borderTopRightRadius: 20,
//                     height: Platform.OS === 'ios'
//                         ? getTabBarHeight() + insets.bottom
//                         : getTabBarHeight(),
//                     paddingBottom: Platform.OS === 'ios' ? insets.bottom : 10,
//                     paddingTop: 10,
//                     position: 'absolute',
//                     borderTopWidth: 0,
//                     elevation: 10,
//                     shadowColor: '#000',
//                     shadowOffset: { width: 0, height: -4 },
//                     shadowOpacity: 0.1,
//                     shadowRadius: 10,
//                 },
//                 tabBarLabelStyle: {
//                     fontSize: getFontSize(11),
//                     fontWeight: '600',
//                     marginTop: -5,
//                 },
//                 tabBarIconStyle: {
//                     marginTop: 5,
//                 },
//             }}
//         >
//             <Tab.Screen
//                 name="Home"
//                 component={Home}
//                 initialParams={{ responseData: responseData }}
//                 options={{
//                     tabBarLabel: 'Home',
//                     tabBarIcon: ({ color, focused }) => (
//                         <MaterialCommunityIcons
//                             name="view-dashboard"
//                             size={focused ? normalize(28) : normalize(24)}
//                             color={color}
//                         />
//                     ),
//                 }}
//             />

//             {/* <Tab.Screen
//                 name="Statements"
//                 component={Statement}
//                 initialParams={{ responseData: responseData }}
//                 options={{
//                     tabBarLabel: 'Statements',
//                     tabBarIcon: ({ color, focused }) => (
//                         <MaterialCommunityIcons
//                             name="file-document-outline"
//                             size={focused ? normalize(28) : normalize(24)}
//                             color={color}
//                         />
//                     ),
//                 }}
//             /> */}

//             {/* {isOnlinePayment && (
//                 <Tab.Screen
//                     name="Recharge"
//                     component={Recharge}
//                     initialParams={{ responseData: responseData }}
//                     options={{
//                         tabBarLabel: 'Recharge',
//                         tabBarIcon: ({ color, focused }) => (
//                             <MaterialCommunityIcons
//                                 name="credit-card-outline"
//                                 size={focused ? normalize(28) : normalize(24)}
//                                 color={color}
//                             />
//                         ),
//                     }}
//                 />
//             )} */}

//             {/* <Tab.Screen
//                 name="Live Data"
//                 component={Live_Data}
//                 options={{
//                     tabBarLabel: 'Live Data',
//                     tabBarIcon: ({ color, focused }) => (
//                         <MaterialCommunityIcons
//                             name="chart-line"
//                             size={focused ? normalize(28) : normalize(24)}
//                             color={color}
//                         />
//                     ),
//                 }}
//             /> */}

//             {/* <Tab.Screen
//                 name="Profile"
//                 component={Profile}
//                 initialParams={{ responseData: responseData }}
//                 options={{
//                     tabBarLabel: 'Profile',
//                     tabBarIcon: ({ color, focused }) => (
//                         <MaterialCommunityIcons
//                             name="account"
//                             size={focused ? normalize(28) : normalize(24)}
//                             color={color}
//                         />
//                     ),
//                 }}
//             /> */}
//         </Tab.Navigator>
//     );
// }

// export default BottomNavigator;


import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Platform, Dimensions, Alert, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import messaging from '@react-native-firebase/messaging';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import Home from './Home';
// import Live_Data from './Live_Data';
// import Profile from './Profile';
// import Recharge from './Recharge';
// import Statement from './Statement';
import getEnvVars from '../config/env.js';
import { showNotification } from './Redux-toolkit-reducer/notification';

const themeColor = getEnvVars().THEMECOLOR;
const themeColorSecondary = getEnvVars().THEMECOLOR_SECONDARY;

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

  // Firebase Notification Setup
  useEffect(() => {
    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      if (remoteMessage?.notification) {
        dispatch(showNotification(remoteMessage.notification));
        Alert.alert(remoteMessage.notification.title || 'Notification', remoteMessage.notification.body || '');
      }
    });

    const unsubscribeBackground = messaging().onNotificationOpenedApp(remoteMessage => {
      if (remoteMessage?.notification) {
        dispatch(showNotification(remoteMessage.notification));
      }
    });

    messaging().getInitialNotification().then(remoteMessage => {
      if (remoteMessage?.notification) {
        dispatch(showNotification(remoteMessage.notification));
      }
    }).catch(error => console.log('Initial notification error:', error));

    return () => {
      unsubscribeForeground();
      unsubscribeBackground();
    };
  }, [dispatch]);

  const renderScreen = () => {
    switch (activeTab) {
      case 'Home':
        return <Home responseData={responseData} />;
      // case 'Profile':
      //   return <Profile responseData={responseData} />;
      default:
        return <Home responseData={responseData} />;
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>{renderScreen()}</View>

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

        {/* Example additional tabs */}
        {/* <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('Profile')}>
          <MaterialCommunityIcons
            name="account"
            size={activeTab === 'Profile' ? normalize(28) : normalize(24)}
            color={activeTab === 'Profile' ? themeColor : themeColorSecondary}
          />
          <Text style={[styles.tabLabel, { color: activeTab === 'Profile' ? themeColor : themeColorSecondary }]}>
            Profile
          </Text>
        </TouchableOpacity> */}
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
});
