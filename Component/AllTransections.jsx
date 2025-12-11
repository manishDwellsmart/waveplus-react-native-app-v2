import {
    View,
    Text,
    FlatList,
    RefreshControl,
    StatusBar,
    StyleSheet,
    Modal,
    Pressable,
    TouchableWithoutFeedback,
    Dimensions,
} from 'react-native';
import ArrowUp from '../Images/arrow_up.svg';
import ArrowDown from '../Images/arrow_down.svg';
import InfoIcon from '../Images/info.svg';
import CloseIcon from '../Images/close.svg';
import { useState } from 'react';
import { post } from './ApiService';
import getEnvVars from '../config/env';
import { useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const responsiveFontSize = (percentage) => Math.round((SCREEN_HEIGHT * percentage) / 100);

const themeColor = getEnvVars().THEMECOLOR;

function Transactions({ route }) {
    const { responseData } = route.params || {};
    const [userdata, setUserData] = useState(
        responseData?.entityObject?.accountTransactions || [],
    );
    const [isRefreshing, setRefreshing] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedTxnNotes, setSelectedTxnNotes] = useState();

    const dropdownValue = useSelector(state => state.label.label);
    var debit = [];
    var credit = [];
    var recharge = [];

    for (var i = 0; i < userdata.length; i++) {
        if (userdata[i].txnType === 'AutoDebit') {
            debit.push(userdata[i]);
        } else if (userdata[i].txnType === 'Recharge') {
            recharge.push(userdata[i]);
        } else if (userdata[i].txnType === 'Credit') {
            credit.push(userdata[i]);
        }
    }

    function formatDate(ts) {
        return dayjs
            .utc(ts)
            .utcOffset(330)
            .format('DD MMM YYYY:HH:00');
    }

    const onRefresh = () => {
        setRefreshing(true);
        post('/userservice/userfullview')
            .then(data => {
                if (data?.data?.entityObject?.accountTransactions) {
                    setUserData(data.data.entityObject.accountTransactions);
                }
            })
            .catch(error => {
                console.error('Error refreshing data:', error);
            })
            .finally(() => {
                setRefreshing(false);
            });
    };

    function isJsonString(str) {
        try {
            const parsed = JSON.parse(str);
            return typeof parsed === "object" && parsed !== null;
        } catch (e) {
            return false;
        }
    }

    function printData(selectedTxnNotes) {
        let txnNotesData = JSON.parse(selectedTxnNotes)
        const JSX = <>
            <View>
                {txnNotesData.charges && txnNotesData.charges.length > 0 && (
                    txnNotesData.charges.map((item, index) => (
                        <View key={index} style={Styles.chargeItemContainer}>
                            <Text style={Styles.chargeTitle}>{item.cT}</Text>
                            <View style={Styles.chargeDetails}>
                                {item.amt != null && (
                                    <View style={Styles.chargeRow}>
                                        <Text style={Styles.chargeLabel}>Amount</Text>
                                        <Text style={Styles.chargeValue}>&#8377;{item.amt}</Text>
                                    </View>
                                )}
                                {item.gst != null && (
                                    <View style={Styles.chargeRow}>
                                        <Text style={Styles.chargeLabel}>GST</Text>
                                        <Text style={Styles.chargeValue}>&#8377;{item.gst}</Text>
                                    </View>
                                )}
                                {item.units != null && (
                                    <View style={Styles.chargeRow}>
                                        <Text style={Styles.chargeLabel}>Units</Text>
                                        <Text style={Styles.chargeValue}>{item.units}</Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    ))
                )}
            </View>
            <View>
                {txnNotesData.noOfDays != null && txnNotesData.noOfDays > 1 && (
                    <View style={Styles.daysContainer}>
                        <Text style={Styles.daysLabel}>Duration</Text>
                        <Text style={Styles.daysValue}>{txnNotesData.noOfDays} days</Text>
                    </View>
                )}
            </View>
        </>;
        return JSX;
    }

    return (
        <>
            {(debit.length > 0 || credit.length > 0 || recharge.length > 0 || userdata.length > 0) ? (
                <SafeAreaView style={Styles.mainView} edges={['bottom', 'left', 'right']}>
                    <StatusBar backgroundColor={'white'} />
                    <FlatList
                        showsVerticalScrollIndicator={false}
                        showsHorizontalScrollIndicator={false}
                        data={
                            dropdownValue === 'Debit'
                                ? debit
                                : dropdownValue === 'Credit'
                                    ? credit
                                    : dropdownValue === 'Recharge'
                                        ? recharge
                                        : dropdownValue === 'All'
                                            ? userdata
                                            : userdata
                        }
                        keyExtractor={(item, index) => index.toString()}
                        renderItem={({ item }) => (
                            <View style={Styles.itemView}>
                                <View style={Styles.leftSection}>
                                    <View style={[
                                        Styles.iconContainer,
                                        {
                                            backgroundColor: item.txnType === 'Recharge' || item.txnType === 'Credit'
                                                ? '#E8F5E9'
                                                : '#FFEBEE'
                                        }
                                    ]}>
                                        {item.txnType === 'Recharge' || item.txnType === 'Credit' ? (
                                            <ArrowUp width={24} height={24} />
                                        ) : (
                                            <ArrowDown width={24} height={24} />
                                        )}
                                    </View>
                                    <View style={Styles.txnDetails}>
                                        <View style={Styles.amountRow}>
                                            <Text style={[
                                                Styles.amountText,
                                                {
                                                    color: item.txnType === 'Recharge' || item.txnType === 'Credit'
                                                        ? '#36AE7C'
                                                        : '#D82148'
                                                }
                                            ]}>
                                                {item.txnType === 'Recharge' || item.txnType === 'Credit'
                                                    ? '+₹' + item.txnAmt
                                                    : '-₹' + item.txnAmt}
                                            </Text>
                                            <Pressable
                                                onPress={() => {
                                                    setModalVisible(true);
                                                    setSelectedTxnNotes(item.txnNotes);
                                                }}
                                                style={Styles.infoButton}
                                            >
                                                <InfoIcon width={18} height={18} />
                                            </Pressable>
                                        </View>
                                        <Text style={Styles.txnType}>
                                            {item.txnType === 'AutoDebit' ? 'Debit' : item.txnType}
                                        </Text>
                                        <View style={Styles.balanceContainer}>
                                            {item.prevBalance && (
                                                <Text style={Styles.balanceText}>
                                                    Prev: ₹{item.prevBalance}
                                                </Text>
                                            )}
                                            {item.accountBalance && (
                                                <Text style={Styles.balanceText}>
                                                    Bal: ₹{item.accountBalance}
                                                </Text>
                                            )}
                                        </View>
                                    </View>
                                </View>
                                <View style={Styles.rightSection}>
                                    <Text style={Styles.dateText}>
                                        {dayjs.utc(item.txnTime).utcOffset(330).format('DD MMM')}
                                    </Text>
                                    <Text style={Styles.timeText}>
                                        {dayjs.utc(item.txnTime).utcOffset(330).format('YYYY')}
                                    </Text>
                                    <Text style={Styles.timeText}>
                                        {dayjs.utc(item.txnTime).utcOffset(330).format('HH:00')}
                                    </Text>
                                </View>
                            </View>
                        )}
                        refreshControl={
                            <RefreshControl
                                refreshing={isRefreshing}
                                onRefresh={onRefresh}
                                colors={[themeColor]}
                            />
                        }
                    />
                </SafeAreaView>
            ) : (
                <View style={Styles.noDataView}>
                    <Text style={Styles.noDataText}>No Transactions Found</Text>
                </View>
            )}
            <Modal
                transparent={true}
                visible={modalVisible}
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}>
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View style={Styles.modalContainer}>
                        <TouchableWithoutFeedback>
                            <View style={Styles.modalContent}>
                                <View style={Styles.modalHeader}>
                                    <Text style={Styles.modalTitle}>Transaction Details</Text>
                                    <Pressable
                                        onPress={() => setModalVisible(false)}
                                        style={Styles.closeButton}
                                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                    >
                                        <CloseIcon width={20} height={20} />
                                    </Pressable>
                                </View>
                                <View style={Styles.modalBody}>
                                    {isJsonString(selectedTxnNotes) ? (
                                        printData(selectedTxnNotes)
                                    ) : (
                                        <Text style={Styles.noDataModalText}>
                                            {selectedTxnNotes || "No details available"}
                                        </Text>
                                    )}
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </>
    );
}

export default Transactions;

const Styles = StyleSheet.create({
    mainView: {
        height: '100%',
        backgroundColor: '#F5F5F5',
        width: '100%',
    },
    itemView: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 12,
        marginHorizontal: 16,
        marginVertical: 6,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    txnDetails: {
        flex: 1,
    },
    amountRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    amountText: {
        fontSize: 17,
        fontWeight: '700',
        marginRight: 8,
    },
    infoButton: {
        padding: 4,
    },
    txnType: {
        fontSize: 14,
        color: '#666',
        marginBottom: 4,
    },
    balanceContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    balanceText: {
        fontSize: 12,
        color: '#999',
    },
    rightSection: {
        alignItems: 'flex-end',
        justifyContent: 'center',
        marginLeft: 12,
    },
    dateText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 2,
    },
    timeText: {
        fontSize: 12,
        color: '#999',
    },
    noDataView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
    },
    noDataText: {
        fontSize: 16,
        color: '#999',
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        paddingHorizontal: 20,
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 16,
        overflow: 'hidden',
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    closeButton: {
        padding: 4,
    },
    modalBody: {
        padding: 20,
    },
    chargeItemContainer: {
        backgroundColor: '#F9F9F9',
        borderRadius: 8,
        padding: 12,
        marginBottom: 12,
    },
    chargeTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    chargeDetails: {
        gap: 6,
    },
    chargeRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    chargeLabel: {
        fontSize: 10,
        color: '#666',
    },
    chargeValue: {
        fontSize: 12,
        fontWeight: '600',
        color: '#333',
    },
    daysContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#F0F0F0',
        borderRadius: 8,
        padding: 12,
        marginTop: 8,
    },
    daysLabel: {
        fontSize: 14,
        color: '#666',
    },
    daysValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
    },
    noDataModalText: {
        fontSize: 14,
        color: '#999',
        textAlign: 'center',
    },
});