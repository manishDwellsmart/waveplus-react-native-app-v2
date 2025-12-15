import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  LogBox,
  StatusBar,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { Provider } from 'react-redux';
import NetInfo from '@react-native-community/netinfo';
import LottieView from 'lottie-react-native';

// Config & Store
import getEnvVars from './config/env';
import { GetDeviceToken } from './utils/GetDeviceToken';

// Essential Screens
import LoginPage from './Component/LoginPage';
import BottomNavigator from './Component/BottomNavigator';
import GetPermission from './Component/GetPermisson';
import { store } from './Component/UpdateDataStore';
import Login_Pin from './Component/LoginPin';
import Register_Pin from './Component/RegisterPin';
import OnboardingScreen from './Component/OnboardingScreen';
import ReadingStatement from './Component/ReadingStatement';
import AllTransaction from './Component/AllTransections';
import CustomDropdown from './Component/CustomDropdown';
import Statement from './Component/Statement';

// Commented Screens - Uncomment as needed
import Splace from './Component/Splace';
// import AllTransaction from './Component/AllTransactions';
import Recharge from './Component/Recharge';
import WebviewComponent from './Component/WebviewComponent';
// import Live_Data from './Component/Live_Data';
// import ChangePassword from './Component/ChangePassword';
// import Admin from './Component/Admin';
// import Reading_Statement from './Component/Reading_Statement';
// import Notification_screen from './Component/Notification_screen';
import UserInfo from './Component/UserInfo';
// import CustomDropdown from './Component/CustomDropdown';
import Payment from './Component/Payment';
import EditEmail from './Component/EditEmail';
import EditEmailPreference from './Component/EditEmailPreference';
import EditPhone from './Component/EditPhone';
import EditSmsPreference from './Component/EditSmsPreference';
import PaymentStatus from './Component/PaymentStatus';

const Stack = createNativeStackNavigator();
const themeColor = getEnvVars().THEMECOLOR;

// Get screen dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Responsive helpers
const responsiveFontSize = (percentage: number) => {
  const baseHeight = 812;
  return Math.round((SCREEN_HEIGHT * percentage) / 100);
};

const responsiveScreenHeight = (percentage: number) => {
  return (SCREEN_HEIGHT * percentage) / 100;
};

const responsiveScreenWidth = (percentage: number) => {
  return (SCREEN_WIDTH * percentage) / 100;
};

// Storage Keys
const STORAGE_KEYS = {
  ALREADY_LAUNCHED: 'alreadyLaunched',
  M_PIN: 'mPin',
  REFRESH_TOKEN: getEnvVars().REFRESH_TOKEN_KEY,
};

// No Internet Component
const NoInternetScreen: React.FC = () => (
  <View style={styles.noInternetView}>
    <StatusBar barStyle="dark-content" backgroundColor="#fff" />
    <LottieView
      source={require('./Images/no_internet.json')}
      autoPlay
      loop
      style={styles.lottieAnimation}
    />
    <Text style={styles.noInternetText}>No Internet Connection</Text>
    <Text style={styles.noInternetSubtext}>
      Please check your connection and try again
    </Text>
  </View>
);

// Main App Component
function App() {
  const [isFirstLaunch, setIsFirstLaunch] = useState<boolean | null>(null);
  const [hasInternet, setHasInternet] = useState<boolean>(false);
  const [initialRoute, setInitialRoute] = useState<string>('Onboarding');

  // Ignore all logs
  useEffect(() => {
    LogBox.ignoreAllLogs();
  }, []);

  // Internet connection listener
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setHasInternet(state.isConnected ?? false);
    });

    return () => unsubscribe();
  }, []);

  // Check first launch and initialize app
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Get device token
        await GetDeviceToken();
        // Check if app was launched before
        const hasLaunched = await AsyncStorage.getItem(
          STORAGE_KEYS.ALREADY_LAUNCHED
        );

        if (hasLaunched === null) {
          // First launch - request permissions
          await GetPermission();
          await AsyncStorage.setItem(STORAGE_KEYS.ALREADY_LAUNCHED, 'true');
          setIsFirstLaunch(true);
        } else {
          // Not first launch
          setIsFirstLaunch(false);
        }

        // Determine initial route based on authentication state
        const refreshToken = await AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
        const mPin = await AsyncStorage.getItem(STORAGE_KEYS.M_PIN);

        if (hasLaunched === null) {
          // First launch
          setInitialRoute('Onboarding');
        } else if (refreshToken && mPin) {
          // User is logged in and has PIN set - go to Login_Pin
          setInitialRoute('Login_Pin');
        } else if (refreshToken) {
          // User is logged in but no PIN - go to Register_Pin
          setInitialRoute('Register_Pin');
        } else {
          // User needs to login - show Splace first
          setInitialRoute('Splace');
        }

      } catch (error) {
        console.error('Error initializing app:', error);
        setIsFirstLaunch(false);
        setInitialRoute('Onboarding');
      }
    };

    initializeApp();
  }, []);

  // Loading state
  if (isFirstLaunch === null) {
    return null;
  }

  // No internet screen
  if (!hasInternet) {
    return <NoInternetScreen />;
  }

  // Common header options
  const getHeaderOptions = (
    title: string,
    options?: Partial<NativeStackNavigationOptions>
  ): NativeStackNavigationOptions => ({
    headerShown: true,
    headerTitle: title,
    headerTitleAlign: Platform.OS === 'android' ? 'left' : 'center',
    headerTintColor: themeColor,
    headerBackTitle: 'Back',
    headerTitleStyle: {
      fontWeight: 'bold',
    },
    ...options,
  });

  // Main Navigation with PIN Flow
  return (
    <Provider store={store}>
      <NavigationContainer>
        <Stack.Navigator initialRouteName={initialRoute}>
          <Stack.Screen
            name="Onboarding"
            component={OnboardingScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="Splace"
            component={Splace}
            options={{ headerShown: false }}
          />

          {/* Step 1: Login Screen */}
          <Stack.Screen
            name="LoginPage"
            component={LoginPage}
            options={{ headerShown: false }}
          />

          {/* Step 2: Register PIN (First time after login) */}
          <Stack.Screen
            name="Register_Pin"
            component={Register_Pin}
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />

          <Stack.Screen
            name="Login_Pin"
            component={Login_Pin}
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />

          {/* Step 4: Home Screen (Bottom Navigator with tabs) */}
          <Stack.Screen
            name="BottomNavigator"
            component={BottomNavigator}
            options={{
              headerShown: false,
              gestureEnabled: false, // Prevent back gesture from home
            }}
          />

          <Stack.Screen
            name="ReadingStatement"
            component={ReadingStatement}
            options={getHeaderOptions('Reading History')}
          />

          <Stack.Screen
            name="All Transaction"
            component={AllTransaction}
            options={getHeaderOptions('Transactions', {
              headerTitleAlign: 'center',
              headerTitleStyle: {
                fontWeight: 'bold',
                fontSize: responsiveFontSize(2.3),
              },
              headerRight: () => <CustomDropdown />,
            })}
          />

          <Stack.Screen
            name="Statements"
            component={Statement}
            options={getHeaderOptions('Statements')}
          />

          {/* Recharge is now part of BottomNavigator tabs, not a separate screen
          <Stack.Screen
            name="Recharge"
            component={Recharge}
            options={getHeaderOptions('Recharge')}
          />
          */}

          <Stack.Screen
            name="Payment"
            component={Payment}
            options={getHeaderOptions('Payment')}
          />

          <Stack.Screen
            name="WebviewComponent"
            component={WebviewComponent}
            options={getHeaderOptions('Recharge')}
          />


          {/* <Stack.Screen
            name="Live_Data"
            component={Live_Data}
            options={getHeaderOptions('Live Data')}
          /> */}



          <Stack.Screen
            name="UserInfo"
            component={UserInfo}
            options={getHeaderOptions('Details')}
          />

          {/* <Stack.Screen
            name="Change Password"
            component={ChangePassword}
            options={{ headerShown: false }}
          /> */}

          <Stack.Screen
            name="Change Email ID"
            component={EditEmail}
            options={getHeaderOptions('Change Email')}
          />

          <Stack.Screen
            name="Edit Email Preference"
            component={EditEmailPreference}
            options={getHeaderOptions('Edit Email Preference')}
          />

          <Stack.Screen
            name="Change Phone Number"
            component={EditPhone}
            options={getHeaderOptions('Change Mobile Number')}
          />

          <Stack.Screen
            name="Edit SMS Preference"
            component={EditSmsPreference}
            options={getHeaderOptions('Edit SMS Preference')}
          />

          <Stack.Screen
            name="PaymentStatus"
            component={PaymentStatus}
            options={getHeaderOptions('Payment Status')}
          />


          {/* Notifications
          <Stack.Screen
            name="Notification_screen"
            component={Notification_screen}
            options={getHeaderOptions('Notifications')}
          />
          */}

          {/* Admin
          <Stack.Screen
            name="Admin"
            component={Admin}
            options={{ headerShown: false }}
          />
          */}

        </Stack.Navigator>
      </NavigationContainer>
    </Provider>
  );
}

export default App;

const styles = StyleSheet.create({
  noInternetView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 20,
  },
  lottieAnimation: {
    height: responsiveScreenHeight(35),
    width: responsiveScreenWidth(65),
  },
  noInternetText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    textAlign: 'center',
  },
  noInternetSubtext: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    marginTop: 10,
    textAlign: 'center',
  },
});