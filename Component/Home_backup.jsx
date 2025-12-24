const { View, Text, StyleSheet, ScrollView, BackHandler, Alert, Dimensions, ActivityIndicator, StatusBar,
  Platform, RefreshControl, Pressable, } = require('react-native');
import { LineChart } from 'react-native-chart-kit';
import { Rect, Text as TextSVG, Svg } from 'react-native-svg';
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
import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
import Recharge_History from './RechargeHistory.jsx';
import LinearGradient from 'react-native-linear-gradient';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isBetween);

const themeColor = getEnvVars().THEMECOLOR;
const THEMECOLOR_SECONDARY = getEnvVars().THEMECOLOR_SECONDARY;
const GRIDCOLOR = getEnvVars().GRIDCOLOR;
const DGCOLOR = getEnvVars().DGCOLOR;

const THEMECOLOR_VARIANT1 = '#cbcbcbff';
const height = Dimensions.get('window').height;
const Devicewidth = Dimensions.get('window').width;
const isSmallScreen = Math.min(height) < 800;

function formatDate(ts) {
  return dayjs(ts).format('DD MMM HH:00   ');
}

const isTimestampFromCurrentMonthOrWeekIST = timestamp => {

  const currentDateIST = dayjs();
  const dateFromTimestamp = dayjs(timestamp);

  const currentWeekStartIST = currentDateIST.startOf('week');
  const currentWeekEndIST = currentDateIST.endOf('week');

  const currentMonthStartIST = currentDateIST.startOf('month');
  const currentMonthEndIST = currentDateIST.endOf('month');

  const isCurrWeek = dateFromTimestamp.isBetween(currentWeekStartIST, currentWeekEndIST, null, '[]');
  const isCurrMonth = dateFromTimestamp.isBetween(currentMonthStartIST, currentMonthEndIST, null, '[]');

  return { isCurrMonth, isCurrWeek };
};

function setDataPoints(meterReadingHistory) {
  const labels_x = [];
  const differencesList_eb = [];
  const differencesList_dg = [];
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

    differencesList_eb.push(unitsConsumedGrid);
    differencesList_dg.push(unitsConsumedDG);
    labels_x.push(formatDate(ts));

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
    labels_x,
    differencesList_eb,
    differencesList_dg,
    thisWeekGrid,
    thisWeekDG,
    thisMonthGrid,
    thisMonthDG,
  };
}

function Home(props) {
  const responseData = props?.route?.params?.responseData ?? props?.responseData;
  const [isLoading, setIsLoading] = useState(!responseData);
  const [userData, setUserData] = useState(responseData ?? null);

  const navigation = useNavigation();
  const balance = useSelector(state => state?.balance?.value ?? 0);
  const [Refreshbalance, setBalance] = useState(null);
  const [shimmer, setShimmer] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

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

  if (!userData) {
    return (
      <SafeAreaView style={[Styles.mainView, { justifyContent: 'center', alignItems: 'center' }]}>
        <StatusBar backgroundColor="#F8FAFC" barStyle="dark-content" />
        <ActivityIndicator size="large" color={themeColor} />
      </SafeAreaView>
    );
  }

  const {
    labels_x,
    differencesList_eb,
    differencesList_dg,
    thisWeekGrid,
    thisWeekDG,
    thisMonthGrid,
    thisMonthDG,
  } = useMemo(
    () => setDataPoints(userData?.entityObject?.meterReadingHistory ?? []),
    [userData?.entityObject?.meterReadingHistory],
  );

  let [tooltipPos, setTooltipPos] = useState({
    x: 0,
    y: 0,
    visible: false,
    value: 0,
  });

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
    return Platform.OS === 'ios' ? (height > 800 ? 90 : 75) : 50;
  };

  const scrollViewBottomPadding = getTabBarHeight() + 20;
  // Calculate width to show 15 data points initially, with reduced spacing to fit on screen
  const minVisiblePoints = 15;
  const pointSpacing = 20;
  const chartInitialSpacing = 10;
  const chartWidth = Math.max(
    minVisiblePoints * pointSpacing + chartInitialSpacing,
    ebData.length * pointSpacing + chartInitialSpacing
  );

  return (
    <SafeAreaView style={Styles.mainView} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar backgroundColor="#F8FAFC" barStyle="dark-content" />

      {/* Modern Header */}
      <View style={Styles.topView}>
        <Animatable.Image
          animation={'fadeIn'}
          duration={1000}
          source={require('../Images/w_plus.png')}
          style={[
            Styles.logo,
            { width: Devicewidth > 600 ? 60 : 42, height: Devicewidth > 600 ? 50 : 35 },
          ]}
        />
        <View style={Styles.readingsContainer}>
          <View style={Styles.readingBadge}>
            <Ic_eb stroke={GRIDCOLOR} width={16} height={16} />
            <Text style={Styles.readingText}>
              {userData?.entityObject?.customer?.accountId?.lastGridReading ?? 0}k
            </Text>
          </View>
          <View style={[Styles.readingBadge, { backgroundColor: '#FEF3C7' }]}>
            <Ic_dg fill={DGCOLOR} stroke={DGCOLOR} width={16} height={16} />
            <Text style={Styles.readingText}>
              {userData?.entityObject?.customer?.accountId?.lastDgReading ?? 0}k
            </Text>
          </View>
        </View>
      </View>

      {isLoading ? (
        <View style={Styles.indicatorContainer}>
          <ActivityIndicator size="large" color={themeColor} />
        </View>
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          nestedScrollEnabled={true}
          showsVerticalScrollIndicator={false}
          bounces={true}
          alwaysBounceVertical={true}
          scrollEnabled={true}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: scrollViewBottomPadding }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[themeColor]}
            />
          }>
          <View style={Styles.secondMainView}>

            {/* Modern Wallet Balance Card */}
            <Animatable.View animation="fadeInUp" duration={800} style={Styles.walletCard}>
              <Text style={Styles.walletLabel}>Wallet Balance</Text>
              <View style={Styles.balanceContainer}>
                <Text style={Styles.currencySymbol}>₹</Text>
                <Text style={Styles.balanceAmount}>
                  {Refreshbalance === null ? balance : Refreshbalance}
                </Text>
              </View>
              <View style={Styles.balanceDecorator} />
            </Animatable.View>

            {/* Consumption Trend Section */}
            <Animatable.View animation="fadeInUp" duration={800} delay={200} style={Styles.trendSection}>
              <View style={Styles.sectionHeaderRow}>
                <Text style={Styles.sectionTitle}>Consumption Trend</Text>
                <View style={Styles.trendBadge}>
                  <View style={[Styles.trendDot, { backgroundColor: GRIDCOLOR }]} />
                  <Text style={Styles.trendLabel}>EB</Text>
                  <View style={[Styles.trendDot, { backgroundColor: DGCOLOR }]} />
                  <Text style={Styles.trendLabel}>DG</Text>
                </View>
              </View>

              <View style={Styles.chartContainer}>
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
                  <ScrollView
                    horizontal
                    nestedScrollEnabled={true}
                    showsHorizontalScrollIndicator={false}
                    bounces={true}
                    scrollEnabled={true}
                    contentContainerStyle={{ paddingVertical: 30, paddingLeft: 10 }}>
                    <LineChart
                      data={ebData}
                      data2={dgData}
                      height={isSmallScreen ? responsiveScreenHeight(37) : responsiveScreenHeight(30)}
                      width={chartWidth}
                      spacing={20}
                      initialSpacing={10}
                      color1={GRIDCOLOR}
                      color2={DGCOLOR}
                      textColor1={GRIDCOLOR}
                      textColor2={DGCOLOR}
                      dataPointsHeight={6}
                      dataPointsWidth={6}
                      dataPointsColor1={GRIDCOLOR}
                      dataPointsColor2={DGCOLOR}
                      areaChart
                      startFillColor1={THEMECOLOR_VARIANT1}
                      endFillColor1={THEMECOLOR_VARIANT1}
                      startFillColorOpacity1={0.3}
                      endFillColorOpacity1={0.1}
                      startFillColor2={DGCOLOR}
                      endFillColor2={DGCOLOR}
                      startFillColorOpacity2={0.3}
                      endFillColorOpacity2={0.1}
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
                        activatePointersOnLongPress: false,
                        autoAdjustPointerLabelPosition: false,
                        pointerLabelComponent: items => {
                          return (
                            <View style={Styles.pointerContainer}>
                              <View style={Styles.pointerCard}>
                                <Text style={Styles.pointerDate}>{items[0].label}</Text>
                                <View style={Styles.pointerDivider} />
                                <View style={Styles.pointerRow}>
                                  <Text style={{ fontSize: 10, color: GRIDCOLOR, fontWeight: '600' }}>EB</Text>
                                  <Text style={{ fontWeight: 'bold', fontSize: 10 }}>{items[0].value}</Text>
                                </View>
                                {items[1] && (
                                  <View style={[Styles.pointerRow, { marginTop: 2 }]}>
                                    <Text style={{ fontSize: 10, color: DGCOLOR, fontWeight: '600' }}>DG</Text>
                                    <Text style={{ fontWeight: 'bold', fontSize: 10 }}>{items[1].value}</Text>
                                  </View>
                                )}
                              </View>
                            </View>
                          );
                        },
                      }}
                    />
                  </ScrollView>
                )}
              </View>
            </Animatable.View>

            {/* Modern Energy Usage Card */}
            <Animatable.View animation="fadeInUp" duration={800} delay={400} style={Styles.usageCard}>
              <Pressable onPress={handleReadingStatement} style={Styles.usageHeader}>
                <Text style={Styles.usageTitle}>Energy Usage</Text>
                <View style={Styles.arrowButton}>
                  <Right_Arrow />
                </View>
              </Pressable>

              <View style={Styles.usagePeriodLabels}>
                <Text style={Styles.periodLabel}>This Week</Text>
                <Text style={Styles.periodLabel}>This Month</Text>
              </View>

              <View style={Styles.usageCardsContainer}>
                {/* This Week Card */}
                <View style={Styles.periodCard}>
                  <View style={Styles.periodCardContent}>
                    <View style={Styles.usageRow}>
                      <View style={[Styles.iconCircle, { backgroundColor: '#E0F2FE' }]}>
                        <Ic_eb width={18} height={18} stroke={GRIDCOLOR} />
                      </View>
                      <Text style={Styles.usageValue}>{thisWeekGrid}</Text>
                      <Text style={Styles.usageUnit}>k</Text>
                    </View>
                    <View style={[Styles.usageRow, { marginTop: 8 }]}>
                      <View style={[Styles.iconCircle, { backgroundColor: '#FEF3C7' }]}>
                        <Ic_dg width={18} height={18} fill={DGCOLOR} />
                      </View>
                      <Text style={Styles.usageValue}>{thisWeekDG}</Text>
                      <Text style={Styles.usageUnit}>k</Text>
                    </View>
                  </View>
                </View>

                <View style={Styles.verticalDivider} />

                {/* This Month Card */}
                <View style={Styles.periodCard}>
                  <View style={Styles.periodCardContent}>
                    <View style={Styles.usageRow}>
                      <View style={[Styles.iconCircle, { backgroundColor: '#E0F2FE' }]}>
                        <Ic_eb width={18} height={18} stroke={GRIDCOLOR} />
                      </View>
                      <Text style={Styles.usageValue}>{thisMonthGrid}</Text>
                      <Text style={Styles.usageUnit}>k</Text>
                    </View>
                    <View style={[Styles.usageRow, { marginTop: 8 }]}>
                      <View style={[Styles.iconCircle, { backgroundColor: '#FEF3C7' }]}>
                        <Ic_dg width={18} height={18} fill={DGCOLOR} />
                      </View>
                      <Text style={Styles.usageValue}>{thisMonthDG}</Text>
                      <Text style={Styles.usageUnit}>k</Text>
                    </View>
                  </View>
                </View>
              </View>
            </Animatable.View>

            {/* Recharge History */}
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
    backgroundColor: '#F8FAFC',
    // marginBottom: Platform.OS === 'android' ? 15 : 0,
  },
  topView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  logo: {
    width: 42,
    height: 35,
  },
  readingsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  readingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 5,
  },
  readingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  secondMainView: {
    paddingHorizontal: 14,
    paddingTop: 16,
    gap: 14,
  },
  walletCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  walletLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  balanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbol: {
    fontSize: 25,
    fontWeight: '800',
    color: themeColor || '#F97316',
    marginRight: 4,
  },
  balanceAmount: {
    fontSize: 25,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  balanceDecorator: {
    position: 'absolute',
    right: -20,
    top: -20,
    width: 100,
    height: 100,
    backgroundColor: themeColor || '#F97316',
    opacity: 0.05,
    borderRadius: 50,
  },
  trendSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: -0.3,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 5,
  },
  trendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  trendLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
  },
  chartContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    overflow: 'hidden',
  },
  pointerContainer: {
    height: responsiveScreenHeight(12),
    width: responsiveScreenWidth(25),
    justifyContent: 'center',
    marginTop: -30,
    marginLeft: -20,
    zIndex: 1,
  },
  pointerCard: {
    paddingHorizontal: responsiveScreenWidth(3),
    paddingVertical: responsiveScreenHeight(1.2),
    borderRadius: 12,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  pointerDate: {
    fontWeight: '700',
    textAlign: 'center',
    fontSize: 10,
    color: '#0F172A',
  },
  pointerDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 6,
  },
  pointerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  usageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  usageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  usageTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: themeColor || '#F97316',
    letterSpacing: -0.3,
  },
  arrowButton: {
    width: 28,
    height: 28,
    borderRadius: 15,
    backgroundColor: '#FFF7ED',
    justifyContent: 'center',
    alignItems: 'center',
  },
  usagePeriodLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  periodLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  usageCardsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  periodCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  periodCardContent: {
    gap: 4,
  },
  usageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCircle: {
    width: responsiveScreenWidth(9),
    height: responsiveScreenWidth(9),
    borderRadius: responsiveScreenWidth(4.5),
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  usageValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
  },
  usageUnit: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  verticalDivider: {
    width: 2,
    backgroundColor: '#E2E8F0',
    borderRadius: 1,
  },
  indicatorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default Home;