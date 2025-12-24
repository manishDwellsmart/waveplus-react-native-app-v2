import {
    TouchableOpacity,
    View,
    Text,
    StyleSheet,
    Dimensions,
    StatusBar,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import { updateBalance } from './Redux-toolkit-reducer/updateBalance';
import { useEffect, useState } from 'react';
import LottieView from 'lottie-react-native';
import getEnvVars from '../config/env.js';
import { useNavigation } from '@react-navigation/native';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);


themeColor = getEnvVars().THEMECOLOR;
PG_STATUS = getEnvVars.apply().PG_STATUS;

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

    const dispatch = useDispatch();
    const navigation = useNavigation();
    function BackHandler() {
        if (responseData.message === 'success') {
            dispatch(updateBalance(newbalance));

        }
        navigation.goBack();
    }

    function handleDate(ts) {
        return dayjs
            .utc(ts)
            .tz('Asia/Kolkata')
            .format('D MMM YY hh:mm A');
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
            value:
                data.message === PG_STATUS
                    ? '₹' + data.entityObject.prevBalance
                    : null,
        },

        {
            field: 'Bank Ref No',
            value:
                data.message === PG_STATUS
                    ? data.entityObject.bankRefNum
                    : null,
        },

        {
            field: 'Payment Mode',
            value:
                data.message === PG_STATUS
                    ? data.entityObject.paymentMode
                    : null,
        },

        {
            field: 'Reason',

            value: data.message !== PG_STATUS && data.entityObject ? data.entityObject.reason : 'N/A',
        },
    ];

    return (
        <ScrollView>
            <SafeAreaView style={styles.safearea} edges={['bottom', 'left', 'right']}>
                <StatusBar backgroundColor={'white'} barStyle={'dark-content'} />
                <View style={styles.iconView}>
                    <LottieView
                        source={
                            responseData.message === PG_STATUS
                                ? require('../Images/successfully-done.json')
                                : require('../Images/failed_cross.json')
                        }
                        loop
                        autoPlay
                        style={{
                            height: Dimensions.get('window').height / 3.5,
                            width: '100%',
                        }}
                    />

                    {data.message === PG_STATUS ? (
                        <Text
                            style={{
                                color: 'green',
                                fontWeight: 700,
                                fontSize: responsiveFontSize(2),
                            }}>
                            Recharge Successful
                        </Text>
                    ) : (
                        <Text
                            style={{
                                color: 'red',
                                fontWeight: 700,
                                fontSize: responsiveFontSize(2),
                            }}>
                            Recharge Failed
                        </Text>
                    )}
                </View>

                <View style={styles.contentContainerView}>
                    {responseField.map((data, index) =>
                        data.value != null ? (
                            <View
                                key={index}
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    flexDirection: 'row',
                                    width: '100%',
                                    borderBottomWidth: index < responseField.length - 2 ? 1 : 0,
                                    borderBottomColor: '#e0e0e0',
                                    paddingVertical: 15,
                                    gap: 10,
                                    flexWrap: 'wrap',
                                }}>
                                <Text style={{ color: '#666666' }}>{data.field}</Text>
                                <Text
                                    style={{
                                        color: '#333333',
                                        fontWeight:
                                            data.field === 'Recharge Amount' ? 700 : 'normal',
                                        // fontSize:
                                        //   data.field === 'Recharge Amount'
                                        //     ? responsiveFontSize(2.3)
                                        //     : responsiveFontSize(1.7),
                                    }}>
                                    {data.value}
                                </Text>
                            </View>
                        ) : null,
                    )}
                </View>

                <TouchableOpacity onPress={() => BackHandler()} style={styles.btnView}>
                    <Text style={{ color: 'white', fontWeight: 700 }}>OK</Text>
                </TouchableOpacity>
            </SafeAreaView>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    safearea: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
        width: '100%',
        gap: 20,
        paddingBottom: 20,
    },
    text: {
        color: 'black',
        fontSize: responsiveFontSize(2.5),
        marginTop: 5,
        textAlign: 'left',
    },

    iconView: {
        width: '100%',
        backgroundColor: 'white',
        borderBottomLeftRadius: 60,
        borderBottomRightRadius: 60,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 20,
    },

    contentContainerView: {
        backgroundColor: 'white',
        marginTop: 30,
        width: '90%',
        paddingHorizontal: 18,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },

    btnView: {
        backgroundColor: '#F97316',
        width: '85%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 15,
        borderRadius: 30,
    },
});

export default PaymentStatus;
