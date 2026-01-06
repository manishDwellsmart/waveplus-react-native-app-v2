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
import { responsiveFontSize, responsiveHeight, responsiveScreenHeight, responsiveScreenWidth, } from 'react-native-responsive-dimensions';
import { post } from './ApiService';
import Right_Arrow from '../Images/rightArrow.svg';
import LottieView from 'lottie-react-native';
import * as Animatable from 'react-native-animatable';
import ShimmerEffect from './ShimmerEffect';
import DeviceInfo from 'react-native-device-info';
import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
import Recharge_History from './RechargeHistory.jsx';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../utils/ThemeContext';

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
  const { theme, isDark } = useTheme();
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
    label: '',
    ebValue: 0,
    dgValue: 0,
    datasetIndex: 0,
    showBelow: false,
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

  const chartConfig = {
    backgroundGradientFrom: theme.cardBackground,
    backgroundGradientTo: theme.cardBackground,
    color: (opacity = 1) => isDark ? `rgba(255, 255, 255, ${opacity})` : `rgba(0, 0, 0, ${opacity})`,
    strokeWidth: 3,
    propsForLabels: {
      rotation: -60,
      fontSize: responsiveFontSize(1),
      fill: theme.secondaryText,
    },
  };

  const getTabBarHeight = () => {
    return Platform.OS === 'ios' ? 20 : 60;
  }

  const scrollViewBottomPadding = getTabBarHeight() + (Platform.OS === 'ios' ? insets.bottom : 0) + 10;

  const Styles = createStyles(theme);

  return (
    <SafeAreaView style={Styles.mainView} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar backgroundColor={theme.statusBarBackground} barStyle={theme.statusBarStyle} />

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
                {differencesList_eb.length < 2 ? (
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
                  <ScrollView horizontal nestedScrollEnabled={true}
                    showsHorizontalScrollIndicator={false} bounces={true}
                    scrollEnabled={true} contentContainerStyle={{ paddingVertical: 0, paddingLeft: 0 }}>
                    <LineChart
                      data={{
                        labels: labels_x,
                        datasets: [
                          {
                            data: differencesList_eb,
                            color: () => GRIDCOLOR,
                            strokeWidth: 0.5,
                          },
                          {
                            data: differencesList_dg,
                            color: () => DGCOLOR,
                            strokeWidth: 0.5,
                          },
                        ],
                      }}
                      width={1800}
                      height={
                        isSmallScreen
                          ? responsiveScreenHeight(37)
                          : responsiveScreenHeight(30)
                      }
                      yAxisLabel=""
                      yAxisSuffix="k"
                      yAxisInterval={1}
                      chartConfig={chartConfig}
                      withDots={true}
                      withInnerLines={false}
                      bezier
                      style={{
                        borderRadius: 16,
                        marginLeft: -20,
                      }}
                      decorator={() => {
                        if (!tooltipPos.visible) return null;

                        const isBelow = tooltipPos.showBelow;
                        const containerY = isBelow ? tooltipPos.y + 25 : tooltipPos.y - 100;
                        const lineY = isBelow ? tooltipPos.y : tooltipPos.y - 25;
                        const lineHeight = 25;
                        const labelY = isBelow ? tooltipPos.y + 48 : tooltipPos.y - 77;
                        const ebY = isBelow ? tooltipPos.y + 68 : tooltipPos.y - 57;
                        const dgY = isBelow ? tooltipPos.y + 88 : tooltipPos.y - 37;

                        return (
                          <View>
                            <Svg>
                              <Rect x={tooltipPos.x - 50} y={containerY} width="100" height="75"
                                fill={theme.modalBackground} stroke={THEMECOLOR_SECONDARY} strokeWidth="1.5"
                                rx="8" ry="8"
                              />
                              <Rect x={tooltipPos.x - 1.5} y={lineY} width="3" height={lineHeight}
                                fill={THEMECOLOR_SECONDARY}
                              />
                              <TextSVG x={tooltipPos.x} y={labelY} fill={theme.secondaryText} fontSize="10" fontWeight="600"
                                textAnchor="middle">{tooltipPos.label}</TextSVG>

                              <TextSVG x={tooltipPos.x} y={ebY} fill={GRIDCOLOR} fontSize="14" fontWeight="bold"
                                textAnchor="middle">{tooltipPos.ebValue}k</TextSVG>

                              <TextSVG x={tooltipPos.x - 35} y={ebY} fill={theme.secondaryText}
                                fontSize="11" fontWeight="600" textAnchor="start">
                                EB: </TextSVG>

                              <TextSVG x={tooltipPos.x} y={dgY} fill={DGCOLOR}
                                fontSize="14" fontWeight="bold" textAnchor="middle">
                                {tooltipPos.dgValue}k
                              </TextSVG>

                              <TextSVG x={tooltipPos.x - 35} y={dgY} fill={theme.secondaryText}
                                fontSize="11" fontWeight="600" textAnchor="start">
                                DG:
                              </TextSVG>

                            </Svg>
                          </View>
                        );
                      }}
                      onDataPointClick={data => {
                        let isSamePoint =
                          tooltipPos.x === data.x && tooltipPos.y === data.y;

                        const dataIndex = data.index;
                        const clickedLabel = labels_x[dataIndex] || '';
                        const ebValue = differencesList_eb[dataIndex] || 0;
                        const dgValue = differencesList_dg[dataIndex] || 0;
                        const shouldShowBelow = data.y < 150;

                        isSamePoint
                          ? setTooltipPos(previousState => {
                            return {
                              ...previousState,
                              value: data.value,
                              visible: !previousState.visible,
                            };
                          })
                          : setTooltipPos({
                            x: data.x,
                            value: data.value,
                            y: data.y,
                            visible: true,
                            label: clickedLabel,
                            ebValue: ebValue,
                            dgValue: dgValue,
                            datasetIndex: data.datasetIndex || 0,
                            showBelow: shouldShowBelow,
                          });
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

const createStyles = (theme) => StyleSheet.create({
  mainView: {
    flex: 1,
    backgroundColor: theme.background,
  },
  topView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: theme.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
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
    color: 'black',
  },
  secondMainView: {
    paddingHorizontal: 14,
    paddingTop: 16,
    gap: 14,
  },
  walletCard: {
    backgroundColor: theme.cardBackground,
    borderRadius: 18,
    padding: 15,
    shadowColor: theme.shadow,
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
    color: theme.secondaryText,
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
    color: theme.primaryText,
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
    backgroundColor: theme.cardBackground,
    borderRadius: 18,
    padding: 12,
    shadowColor: theme.shadow,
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
    color: theme.secondaryText,
    letterSpacing: -0.3,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.inputBackground,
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
    color: theme.secondaryText,
  },
  chartContainer: {
    backgroundColor: theme.inputBackground,
    borderRadius: 16,
    overflow: 'hidden',
  },
  usageCard: {
    backgroundColor: theme.cardBackground,
    borderRadius: 18,
    padding: 12,
    shadowColor: theme.shadow,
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
    color: theme.secondaryText,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  usageCardsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  periodCard: {
    flex: 1,
    backgroundColor: theme.inputBackground,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: theme.border,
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
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  usageValue: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.primaryText,
    flex: 1,
  },
  usageUnit: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.secondaryText,
  },
  verticalDivider: {
    width: 2,
    backgroundColor: theme.border,
    borderRadius: 1,
  },
  indicatorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default Home;