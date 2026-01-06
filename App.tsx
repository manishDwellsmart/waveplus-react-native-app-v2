import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform, LogBox, StatusBar, Dimensions, Pressable, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { Provider } from 'react-redux';
import NetInfo from '@react-native-community/netinfo';
import LottieView from 'lottie-react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// Config & Store
import getEnvVars from './config/env';
import { GetDeviceToken } from './utils/GetDeviceToken';
import { ThemeProvider, useTheme } from './utils/ThemeContext';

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
import Recharge from './Component/Recharge';
import WebviewComponent from './Component/WebviewComponent';
import UserInfo from './Component/UserInfo';
import Payment from './Component/Payment';
import EditEmail from './Component/EditEmail';
import EditEmailPreference from './Component/EditEmailPreference';
import EditPhone from './Component/EditPhone';
import EditSmsPreference from './Component/EditSmsPreference';
import Live_Data from './Component/LiveData';
import Notification_screen from './Component/Notification_screen';
import ChangePassword from './Component/ChangePassword';
import Admin from './Component/Admin';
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

// Navigation Component with Theme Support
function AppNavigator() {
  const { theme, isDark } = useTheme();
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
          setInitialRoute('Onboarding');
        } else {
          // Not first launch
          setIsFirstLaunch(false);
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

  // Common header options with theme support
  const getHeaderOptions = (
    title: string,
    options?: Partial<NativeStackNavigationOptions>
  ): NativeStackNavigationOptions => ({
    headerShown: true,
    headerTitle: title,
    headerTitleAlign: Platform.OS === 'android' ? 'left' : 'center',
    headerTintColor: themeColor,
    headerBackTitle: 'Back',
    headerStyle: {
      backgroundColor: theme.cardBackground,
    },
    headerTitleStyle: {
      fontWeight: 'bold',
    },
    ...options,
  });

  // Main Navigation with PIN Flow
  return (
    <SafeAreaProvider>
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
                gestureEnabled: false,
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
                headerTitleAlign: 'left',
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

            <Stack.Screen
              name="Recharge"
              component={Recharge}
              options={getHeaderOptions('Recharge')}
            />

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

            <Stack.Screen
              name="Live_Data"
              component={Live_Data}
              options={getHeaderOptions('Live Data')}
            />

            <Stack.Screen
              name="UserInfo"
              component={UserInfo}
              options={getHeaderOptions('Details')}
            />

            <Stack.Screen
              name="Change Password"
              component={ChangePassword}
              options={{ headerShown: false }}
            />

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

            <Stack.Screen
              name="Notification_screen"
              component={Notification_screen}
              options={({ route }) => getHeaderOptions('Notifications', {
                headerTitleAlign: 'left',
                headerTitleStyle: {
                  fontWeight: 'bold',
                  fontSize: responsiveFontSize(2.3),
                  color: theme.primaryText,
                },
                headerRight: () => (
                  <Pressable
                    onPress={() => {
                      const params = route.params as { openSettingsModal?: () => void } | undefined;
                      if (params?.openSettingsModal) {
                        params.openSettingsModal();
                      }
                    }}
                    style={{
                      flexDirection: 'row',
                      paddingVertical: 5,
                      alignItems: 'center',
                      gap: 5,
                    }}>
                    <MaterialCommunityIcons name="cog-outline" size={26} color={themeColor} />
                  </Pressable>
                )
              })}
            />

            <Stack.Screen
              name="Admin"
              component={Admin}
              options={{ headerShown: false }}
            />


          </Stack.Navigator>
        </NavigationContainer>
      </Provider>
    </SafeAreaProvider>
  );
}

// Main App Component Wrapper
function App() {
  return (
    <ThemeProvider>
      <AppNavigator />
    </ThemeProvider>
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