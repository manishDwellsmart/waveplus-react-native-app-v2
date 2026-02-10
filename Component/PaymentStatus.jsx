import { TouchableOpacity, View, Text, StyleSheet, Dimensions, StatusBar, SafeAreaView, ScrollView, } from 'react-native';
import { useDispatch } from 'react-redux';
import { updateBalance } from './Redux-toolkit-reducer/updateBalance';
import { useEffect, useState } from 'react';
import LottieView from 'lottie-react-native';
import getEnvVars from '../config/env.js';
import { useNavigation } from '@react-navigation/native';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import advancedFormat from 'dayjs/plugin/advancedFormat';
import localizedFormat from 'dayjs/plugin/localizedFormat';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(advancedFormat);
dayjs.extend(localizedFormat);

themeColor = getEnvVars().THEMECOLOR;
PG_STATUS = getEnvVars.apply().PG_STATUS;
const PENDING_STATUSES = ['awaited', 'pending'];

function PaymentStatus({ route }) {
  const { responseData } = route.params;
  const [newbalance, setnewBalance] = useState(
    responseData.entityObject ? responseData.entityObject.accountBalance : 0
  );

  const [data, setData] = useState([]);
  useEffect(() => {
    if (responseData) {
      setData(responseData)
    }
  }, [])

  const isPending = data.message === 'failed' && data.entityObject?.reason &&
    PENDING_STATUSES.includes(data.entityObject.reason.toLowerCase());

  const dispatch = useDispatch();
  const navigation = useNavigation();
  function BackHandler() {
    if (responseData.message === 'success') {
      dispatch(updateBalance(newbalance));

    }
    navigation.goBack();
  }

  function handleDate(ts) {
    if (!ts) return 'N/A';

    const istDateString = dayjs.utc(ts)
      .tz('Asia/Kolkata')
      .format('Do MMM YY LT');
    return istDateString;
  }

  function getIconForField(field) {
    const iconMap = {
      'Recharge Amount': 'cash',
      'Gateway Txn Id': 'identifier',
      'Txn Date': 'calendar',
      'Pre Balance': 'wallet-outline',
      'Bank Ref No': 'bank',
      'Payment Mode': 'credit-card',
      'Reason': 'information-outline',
    };
    return iconMap[field] || 'circle';
  }

  const responseField = [
    {
      field: 'Recharge Amount',
      value: data.entityObject ? `₹${data.entityObject.txnAmt}` : 'N/A',
    },

    {
      field: 'Gateway Txn Id',
      value: data.entityObject ? data.entityObject.gatewaytxnid : 'N/A'
    },

    {
      field: 'Txn Date',
      value: data.entityObject ? handleDate(data.entityObject.txnTime) : 'N/A',
    },

    {
      field: 'Pre Balance',
      value: data.message === PG_STATUS ? '₹' + data.entityObject.prevBalance : null,
    },

    {
      field: 'Bank Ref No',
      value: data.message === PG_STATUS ? data.entityObject.bankRefNum : null,
    },

    {
      field: 'Payment Mode',
      value: data.message === PG_STATUS ? data.entityObject.paymentMode : null,
    },

    {
      field: 'Reason',
      value: data.message !== PG_STATUS && data.entityObject ? data.entityObject.reason : null,
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <SafeAreaView style={styles.safearea}>
        <StatusBar barStyle={'light-content'} />

        {/* Header with Gradient */}
        <LinearGradient
          colors={data.message === PG_STATUS ? ['#4CAF50', '#66BB6A'] : isPending ? ['#FF9800', '#FFB74D']
            : ['#F44336', '#EF5350']
          }
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.iconView}>
            <LottieView
              source={responseData.message === PG_STATUS ? require('../Images/successfully-done.json')
                : isPending ? require('../Images/loading_animation.json')
                  : require('../Images/failed_cross.json')}
              loop
              autoPlay
              style={styles.lottieAnimation}
            />

            <Text style={styles.statusText}>
              {data.message === PG_STATUS ? 'Recharge Successful' : isPending ?
                'Your recharge is in progress' : 'Recharge Failed'}
            </Text>

            {isPending && (
              <View style={styles.subStatusContainer}>
                <MaterialCommunityIcons name="information-outline" size={20} color="white" style={styles.subStatusIcon} />
                <Text style={styles.subStatusText}>
                  We will notify you once the recharge is successful.{"\n"}
                  You can check the status in Recharge Screen after some time
                </Text>
              </View>
            )}
          </View>
        </LinearGradient>

        {/* Transaction Details Card */}
        <View style={styles.detailsCard}>
          <Text style={styles.detailsTitle}>Transaction Details</Text>

          {responseField.map((item, index) =>
            item.value != null ? (
              <View key={index} style={styles.detailRow}>
                <View style={styles.detailLabelContainer}>
                  <MaterialCommunityIcons
                    name={getIconForField(item.field)}
                    size={20}
                    color={themeColor}
                  />
                  <Text style={styles.detailLabel}>{item.field}</Text>
                </View>
                <Text style={[
                  styles.detailValue,
                  item.field === 'Recharge Amount' && styles.amountValue
                ]}>
                  {item.value}
                </Text>
              </View>
            ) : null,
          )}
        </View>

        {/* Action Button */}
        <TouchableOpacity onPress={() => BackHandler()} style={styles.actionButton}>
          <LinearGradient
            colors={[themeColor, themeColor + 'CC']}
            style={styles.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.buttonText}>Continue</Text>
            <MaterialCommunityIcons name="arrow-right" size={20} color="white" />
          </LinearGradient>
        </TouchableOpacity>
      </SafeAreaView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  safearea: {
    flex: 1,
    alignItems: 'center',
  },
  headerGradient: {
    width: '100%',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingBottom: 20,
  },
  iconView: {
    alignItems: 'center',
    // paddingTop: 20,
  },
  lottieAnimation: {
    height: Dimensions.get('window').height / 4,
    width: Dimensions.get('window').width / 2,
  },
  statusText: {
    color: 'white',
    fontSize: responsiveFontSize(2.5),
    fontWeight: 'bold',
    // marginTop: 10,
    textAlign: 'center',
  },
  subStatusText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: responsiveFontSize(1.8),
    // marginTop: 5,
    textAlign: 'center',
    flex: 1,
  },
  subStatusContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  subStatusIcon: {
    marginRight: 8,
    marginTop: 3,
  },
  detailsCard: {
    backgroundColor: 'white',
    marginTop: 18,
    width: '90%',
    borderRadius: 20,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  detailsTitle: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  detailLabel: {
    color: '#666',
    fontSize: responsiveFontSize(1.8),
    marginLeft: 10,
    flex: 1,
  },
  detailValue: {
    color: '#333',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    textAlign: 'right',
  },
  amountValue: {
    color: themeColor,
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
  },
  actionButton: {
    marginTop: 20,
    width: '85%',
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#000',
    height: 50,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    // paddingVertical: 15,
    // paddingHorizontal: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    marginRight: 10,
  },
});

export default PaymentStatus;
