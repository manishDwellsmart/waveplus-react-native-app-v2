const {
  View,
  Text,
  StyleSheet,
  ScrollView,
  BackHandler,
  Alert,
  SafeAreaView,
  Dimensions,
  ActivityIndicator,
  StatusBar,
  Platform,
  RefreshControl,
  Pressable,
} = require('react-native');
import { LineChart } from 'react-native-gifted-charts';
import Ic_eb from '../Images/ic_eb.svg';
import Ic_dg from '../Images/ic_dg_24.svg';
import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import getEnvVars from '../config/env.js';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import isBetween from 'dayjs/plugin/isBetween';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveScreenHeight,
  responsiveScreenWidth,
} from 'react-native-responsive-dimensions';
import { post } from './ApiService';
import Right_Arrow from '../Images/rightArrow.svg';
import LottieView from 'lottie-react-native';
import * as Animatable from 'react-native-animatable';
import ShimmerEffect from './ShimmerEffect';
import DeviceInfo from 'react-native-device-info';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Recharge_History from './RechargeHistory.jsx';

// Dayjs plugins ko extend karna ZAROORI hai
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isBetween);

///////////////////// Theme color  ///////////////////////////////////
const themeColor = getEnvVars().THEMECOLOR;
const THEMECOLOR_SECONDARY = getEnvVars().THEMECOLOR_SECONDARY;
const GRIDCOLOR = getEnvVars().GRIDCOLOR;
const DGCOLOR = getEnvVars().DGCOLOR;

const height = Dimensions.get('window').height;
const Devicewidth = Dimensions.get('window').width;
const isSmallScreen = Math.min(height) < 800;

///////////////////////  Fixing the graph date  /////////////////////////////////
function formatDate(ts) {
  return dayjs.utc(ts).tz('Asia/Kolkata').format('DD MMM HH:00   ');
}

///////////////////////  Computing if ts is from Current Month & week  /////////////////////////////////
const isTimestampFromCurrentMonthOrWeekIST = timestamp => {
  // Use dayjs for proper timezone handling instead of manual offset calculation
  const currentDateIST = dayjs().tz('Asia/Kolkata');
  const dateFromTimestamp = dayjs(timestamp).tz('Asia/Kolkata');

  // Current week calculation (Sunday to Saturday)
  const currentWeekStartIST = currentDateIST.startOf('week');
  const currentWeekEndIST = currentDateIST.endOf('week');

  // Current month calculation
  const currentMonthStartIST = currentDateIST.startOf('month');
  const currentMonthEndIST = currentDateIST.endOf('month');

  const isCurrWeek = dateFromTimestamp.isBetween(currentWeekStartIST, currentWeekEndIST, null, '[]');
  const isCurrMonth = dateFromTimestamp.isBetween(currentMonthStartIST, currentMonthEndIST, null, '[]');

  return { isCurrMonth, isCurrWeek };
};

///////////////////////  Showing the data on graph  //////////////////////////////////
function setDataPoints(meterReadingHistory) {
  const ebData = [];
  const dgData = [];
  const datapointsArray = meterReadingHistory;
  var thisMonthGrid = 0;
  var thisMonthDG = 0;
  var thisWeekGrid = 0;
  var thisWeekDG = 0;

  for (let index = 1; index < datapointsArray.length; index++) {
    const prevReading = datapointsArray[index];
    const { gridReading, dgReading, ts } = datapointsArray[index - 1];

    let unitsConsumedGrid = gridReading - prevReading.gridReading;
    unitsConsumedGrid = unitsConsumedGrid === 0 ? 0 : parseFloat(unitsConsumedGrid.toFixed(2));

    let unitsConsumedDG = dgReading - prevReading.dgReading;
    unitsConsumedDG = unitsConsumedDG === 0 ? 0 : parseFloat(unitsConsumedDG.toFixed(2));

    ebData.push({
      value: unitsConsumedGrid,
      label: formatDate(ts),
      labelTextStyle: { color: 'gray', fontSize: 10, width: 40 },
    });
    dgData.push({
      value: unitsConsumedDG,
    });

    const { isCurrWeek, isCurrMonth } = isTimestampFromCurrentMonthOrWeekIST(ts);
    if (isCurrWeek) {
      thisWeekGrid = (Number(thisWeekGrid) + Number(unitsConsumedGrid)).toFixed(2);
      thisWeekDG = (Number(thisWeekDG) + Number(unitsConsumedDG)).toFixed(2);
    }
    if (isCurrMonth) {
      thisMonthGrid = (Number(thisMonthGrid) + Number(unitsConsumedGrid)).toFixed(2);
      thisMonthDG = (Number(thisMonthDG) + Number(unitsConsumedDG)).toFixed(2);
    }
  }
  return {
    ebData,
    dgData,
    thisWeekGrid,
    thisWeekDG,
    thisMonthGrid,
    thisMonthDG,
  };
}

///////////////////////////// Home Component Starting From Here  /////////////////////////////////////////
function Home(props) {
  // Handle both route.params.responseData and direct responseData prop safely
  const responseData = props?.route?.params?.responseData ?? props?.responseData;
  const [isLoading, setIsLoading] = useState(!responseData);
  const [userData, setUserData] = useState(responseData ?? null);

  const navigation = useNavigation();
  const balance = useSelector(state => state?.balance?.value ?? 0);
  const [Refreshbalance, setBalance] = useState(null);
  const [scale, setScale] = useState(1);
  const [shimmer, setShimmer] = useState(false);

  const [refreshing, setRefreshing] = useState(false);

  // Fetch data if not provided via params/props
  useEffect(() => {
    if (!responseData) {
      post('/userservice/userfullview')
        .then(res => {
          if (res?.data) {
            setUserData(res.data);
          } else {
            throw new Error('Invalid user payload');
          }
        })
        .catch(error => {
          console.error('Failed to load user data:', error);
          Alert.alert('Error', 'Unable to load user data. Please try again.');
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, [responseData]);

  ////////////////////////////// Close the app ////////////////////////////////
  useFocusEffect(
    React.useCallback(() => {
      const backAction = () => {
        Alert.alert(
          'Exit App',
          'Are you sure you want to exit?',
          [
            {
              text: 'Cancel',
              onPress: () => null,
              style: 'cancel',
            },
            {
              text: 'Exit',
              onPress: () => BackHandler.exitApp(),
              style: 'destructive',
            },
          ],
          { cancelable: false },
        );
        return true;
      };

      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction,
      );
      return () => {
        backHandler.remove();
      };
    }, []),
  );

  // Early return if userData not loaded yet
  if (!userData) {
    return (
      <SafeAreaView style={[Styles.mainView, { justifyContent: 'center', alignItems: 'center' }]}>
        <StatusBar backgroundColor="whitesmoke" barStyle="dark-content" />
        <ActivityIndicator size="large" color={themeColor} />
      </SafeAreaView>
    );
  }

  const {
    ebData,
    dgData,
    thisWeekGrid,
    thisWeekDG,
    thisMonthGrid,
    thisMonthDG,
  } = useMemo(
    () => setDataPoints(userData?.entityObject?.meterReadingHistory ?? []),
    [userData?.entityObject?.meterReadingHistory],
  );

  /////////////////////////////  Reading Statement ////////////////////////////////
  function handleReadingStatement() {
    if (!userData?.entityObject?.meterReadingHistory) {
      Alert.alert('Error', 'Reading history not available');
      return;
    }
    navigation.navigate('ReadingStatement', {
      responseData: userData.entityObject.meterReadingHistory,
    });
  }

  if (shimmer) {
    return <ShimmerEffect />;
  }

  const onRefresh = () => {
    setRefreshing(true);
    post('/userservice/userfullview')
      .then(userdata => {
        if (userdata?.data) {
          setUserData(userdata.data);
          setBalance(userdata.data?.entityObject?.customer?.accountId?.accountBalance ?? 0);
        }
      })
      .catch(error => {
        console.error('Refresh failed:', error);
        Alert.alert('Error', 'Failed to refresh data. Please try again.');
      })
      .finally(() => {
        setRefreshing(false);
      });
  };

  const insets = useSafeAreaInsets();

  const getTabBarHeight = () => {
    if (Platform.OS === 'ios') {
      return height > 800 ? 85 : 75;
    }
    return 40;
  };

  const scrollViewBottomPadding = getTabBarHeight() + (insets.bottom || 0) + 20;

  /////////////////////////////  Return The Data   ///////////////////////////////
  return (
    <SafeAreaView style={[Styles.mainView, { marginTop: (insets.top || 0) + 10 }]}>
      <StatusBar backgroundColor="whitesmoke" barStyle="dark-content" />
      <View style={Styles.topView}>
        <View>
          <Animatable.Image
            animation={'zoomIn'}
            duration={3000}
            source={require('../Images/w+.png')}
            style={{ width: 48, height: 40 }}
          />
        </View>
        <View style={Styles.topViewInsideView}>
          <Ic_eb stroke={GRIDCOLOR} />
          <Text style={{ fontSize: 14, color: 'black' }}>
            {userData?.entityObject?.customer?.accountId?.lastGridReading ?? 0}{' '}
            k
          </Text>
        </View>
        <View style={Styles.topViewInsideView}>
          <Ic_dg fill={DGCOLOR} stroke={DGCOLOR} />
          <Text style={{ fontSize: 14, color: 'black' }}>
            {userData?.entityObject?.customer?.accountId?.lastDgReading ?? 0}{' '}
            k
          </Text>
        </View>
      </View>

      {isLoading ? (
        <View style={Styles.indicatorContainer}>
          <ActivityIndicator size="large" color="#F47A26" />
        </View>
      ) : (
        <ScrollView
          nestedScrollEnabled={true}
          contentContainerStyle={{
            paddingBottom: scrollViewBottomPadding,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[themeColor]}
            />
          }>
          <View style={Styles.secondMainView}>
            <Text style={Styles.walletText}>Wallet Balance </Text>
            <View style={Styles.rupaiView}>
              <Text style={Styles.rupai}>&#8377;</Text>
              <Text style={Styles.rupai}>
                {Refreshbalance === null ? balance : Refreshbalance}
              </Text>
            </View>

            <Text
              style={{
                fontWeight: '700',
                color: THEMECOLOR_SECONDARY,
                letterSpacing: 1,
                fontSize: responsiveFontSize(2),
              }}>
              Consumption Trend
            </Text>

            <ScrollView
              showsHorizontalScrollIndicator={false}
              horizontal={true}
              style={Styles.scrollView}
              contentContainerStyle={{
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              {ebData.length < 2 || dgData.length < 2 ? (
                <LottieView
                  source={require('../Images/no-data.json')}
                  style={{
                    height: responsiveScreenHeight(30),
                    width: responsiveScreenWidth(100),
                  }}
                  autoPlay
                  loop
                />
              ) : (
                <View style={{ paddingVertical: 20, paddingLeft: 10 }}>
                  <LineChart
                    data={ebData}
                    data2={dgData}
                    height={
                      isSmallScreen
                        ? responsiveScreenHeight(37)
                        : responsiveScreenHeight(30)
                    }
                    width={responsiveScreenWidth(400)}
                    spacing={60}
                    initialSpacing={20}
                    color1={GRIDCOLOR}
                    color2={DGCOLOR}
                    textColor1={GRIDCOLOR}
                    textColor2={DGCOLOR}
                    dataPointsHeight={6}
                    dataPointsWidth={6}
                    dataPointsColor1={GRIDCOLOR}
                    dataPointsColor2={DGCOLOR}
                    textShiftY={-2}
                    textShiftX={-5}
                    textFontSize={10}
                    thickness={3}
                    hideRules
                    yAxisColor="lightgray"
                    xAxisColor="lightgray"
                    yAxisTextStyle={{ color: 'gray', fontSize: 10 }}
                    noOfSections={5}
                    curved
                    isAnimated
                    animationDuration={1500}
                    pointerConfig={{
                      pointerStripHeight: 160,
                      pointerStripColor: 'lightgray',
                      pointerStripWidth: 2,
                      pointerColor: 'lightgray',
                      radius: 6,
                      pointerLabelWidth: 100,
                      pointerLabelHeight: 90,
                      activatePointersOnLongPress: true,
                      autoAdjustPointerLabelPosition: false,
                      pointerLabelComponent: items => {
                        return (
                          <View
                            style={{
                              height: 90,
                              width: 100,
                              justifyContent: 'center',
                              marginTop: -30,
                              marginLeft: -40,
                            }}>
                            <View
                              style={{
                                paddingHorizontal: 14,
                                paddingVertical: 6,
                                borderRadius: 16,
                                backgroundColor: 'white',
                                borderWidth: 1,
                                borderColor: 'lightgray',
                              }}>
                              <Text
                                style={{
                                  fontWeight: 'bold',
                                  textAlign: 'center',
                                  fontSize: 10,
                                }}>
                                {items[0].label}
                              </Text>
                              <View
                                style={{
                                  height: 1,
                                  backgroundColor: 'lightgray',
                                  marginVertical: 4,
                                }}
                              />
                              <View
                                style={{
                                  flexDirection: 'row',
                                  justifyContent: 'space-between',
                                }}>
                                <Text style={{ fontSize: 10, color: GRIDCOLOR }}>
                                  EB
                                </Text>
                                <Text style={{ fontWeight: 'bold', fontSize: 10 }}>
                                  {items[0].value}
                                </Text>
                              </View>
                              {items[1] && (
                                <View
                                  style={{
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                    marginTop: 2,
                                  }}>
                                  <Text style={{ fontSize: 10, color: DGCOLOR }}>
                                    DG
                                  </Text>
                                  <Text
                                    style={{ fontWeight: 'bold', fontSize: 10 }}>
                                    {items[1].value}
                                  </Text>
                                </View>
                              )}
                            </View>
                          </View>
                        );
                      },
                    }}
                  />
                </View>
              )}
            </ScrollView>

            <View style={Styles.usagesView}>
              <Pressable
                onPress={handleReadingStatement}
                style={Styles.titleView}>
                <Text style={Styles.usageTitle}>Energy Usage</Text>
                <Right_Arrow />
              </Pressable>

              <View style={Styles.hrule}></View>

              <View style={Styles.energyInsideView}>
                <View
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-around',
                    flexDirection: 'row',
                    width: '100%',
                  }}>
                  <Text style={Styles.subTitle}>This Week</Text>
                  <Text style={Styles.subTitle}>This Month</Text>
                </View>
                <View
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexDirection: 'row',
                    gap: 4,
                  }}>
                  <View style={Styles.energyCard}>
                    <View style={Styles.cardInsideBox}>
                      <View style={Styles.insideCardMainView}>
                        <View style={Styles.insideCardTopView}>
                          <Ic_eb width={20} height={20} />
                          <Text
                            style={{
                              fontSize: responsiveFontSize(2.5),
                              color: THEMECOLOR_SECONDARY,
                            }}>
                            {thisWeekGrid}
                          </Text>
                        </View>

                        <View style={Styles.insideCardTopView}>
                          <Ic_dg width={20} height={20} />
                          <Text
                            style={{
                              fontSize: responsiveFontSize(2.5),
                              color: THEMECOLOR_SECONDARY,
                            }}>
                            {thisWeekDG}
                          </Text>
                        </View>
                      </View>

                      <View
                        style={{
                          width: '20%',
                          justifyContent: 'flex-end',
                          alignItems: 'flex-end',
                          height: responsiveHeight(7.2),
                        }}>
                        <Text
                          style={{
                            color: THEMECOLOR_SECONDARY,
                            fontSize: responsiveFontSize(1.5),
                          }}>
                          k
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={Styles.devider}></View>

                  <View style={Styles.energyCard}>
                    <View style={Styles.cardInsideBox}>
                      <View style={Styles.insideCardMainView}>
                        <View
                          style={{
                            display: 'flex',
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '80%',
                          }}>
                          <Ic_eb width={20} height={20} />
                          <Text
                            style={{
                              fontSize: responsiveFontSize(2.5),
                              color: THEMECOLOR_SECONDARY,
                            }}>
                            {thisMonthGrid}
                          </Text>
                        </View>

                        <View
                          style={{
                            display: 'flex',
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '80%',
                            marginTop: 5,
                          }}>
                          <Ic_dg width={20} height={20} />
                          <Text
                            style={{
                              fontSize: responsiveFontSize(2.5),
                              color: THEMECOLOR_SECONDARY,
                            }}>
                            {thisMonthDG}
                          </Text>
                        </View>
                      </View>

                      <View
                        style={{
                          width: '20%',
                          justifyContent: 'flex-end',
                          alignItems: 'flex-end',
                          height: responsiveHeight(7.2),
                        }}>
                        <Text
                          style={{
                            color: THEMECOLOR_SECONDARY,
                            fontSize: responsiveFontSize(1.5),
                          }}>
                          k
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            {/*//////////////////////// Recharge History Component ////////////////////////////// */}
            <Recharge_History rechargeData={userData} />
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const Styles = StyleSheet.create({
  mainView: {
    flex: 1,
    backgroundColor: 'whitesmoke',
  },
  topView: {
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'center',
    flexDirection: 'row',
    backgroundColor: 'whitesmoke',
    borderBottomWidth: 1,
    borderBottomColor: '#F97316',
    paddingVertical: isSmallScreen ? 5 : 15,
  },
  topViewInsideView: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    width: '95%',
    backgroundColor: 'white',
    borderRadius: 15,
    elevation: 3,
    shadowColor: 'black',
    shadowOpacity: 0.3,
    shadowOffset: { height: 3, width: 4 },
    paddingTop: 10,
    paddingRight: 15,
    marginBottom: 10,
  },
  logo: {
    height: 40,
    width: 40,
  },
  rupaiView: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    backgroundColor: 'whitesmoke',
    color: 'black',
    width: '100%',
  },
  rupai: {
    fontSize: responsiveFontSize(4),
    fontWeight: 'bold',
    color: THEMECOLOR_SECONDARY,
    letterSpacing: 0.5,
    fontFamily: Platform.OS === 'android' ? 'Droid Sans' : 'Arial',
    marginTop: 0,
  },
  walletText: {
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    color: THEMECOLOR_SECONDARY,
    letterSpacing: 0.5,
    fontFamily: Platform.OS === 'android' ? 'Droid Sans' : 'Arial',
    marginTop: 10,
  },
  secondMainView: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'whitesmoke',
    gap: isSmallScreen ? 10 : 10,
    height: '100%',
  },
  indicatorContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '90%',
    width: '100%',
  },
  usagesView: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    width: '95%',
    gap: 10,
    paddingVertical: 10,
    borderRadius: 20,
    elevation: 3,
    shadowColor: 'gray',
    shadowOpacity: 0.3,
    shadowOffset: { height: 3, width: 4 },
    marginBottom: 8,
  },
  energyInsideView: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    padding: 5,
    gap: 10,
  },
  energyCard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    width: '50%',
    padding: 10,
    borderRadius: 10,
  },
  cardInsideBox: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  insideCardMainView: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    width: '80%',
  },
  insideCardTopView: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '80%',
  },
  cardData: {
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'center',
    flexDirection: 'row',
    width: '100%',
    backgroundColor: 'white',
  },
  hrule: {
    width: '95%',
    height: 0.5,
    backgroundColor: 'lightgray',
  },
  titleView: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexDirection: 'row',
    width: '95%',
    paddingHorizontal: 5,
    paddingVertical: 5,
  },
  usageTitle: {
    fontWeight: 'bold',
    color: '#F97316',
    fontSize: responsiveFontSize(2),
    letterSpacing: 0.8,
  },
  subTitle: {
    width: '48%',
    textAlign: 'center',
    color: 'gray',
    fontWeight: 'bold',
  },
  devider: {
    height: '60%',
    width: 2,
    backgroundColor: 'lightgray',
    borderRadius: 10,
  },
});

export default Home;