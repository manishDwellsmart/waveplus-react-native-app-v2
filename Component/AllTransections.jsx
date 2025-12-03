import {
    View,
    Text,
    FlatList,
    // SafeAreaView,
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
// import { responsiveFontSize } from 'react-native-responsive-dimensions';
import { useState } from 'react';
import { post } from './ApiService';
import getEnvVars from '../config/env';
import { useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);

// Screen dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Responsive helpers
const responsiveFontSize = (percentage) => Math.round((SCREEN_HEIGHT * percentage) / 100);
const responsiveScreenHeight = (percentage) => (SCREEN_HEIGHT * percentage) / 100;
const responsiveScreenWidth = (percentage) => (SCREEN_WIDTH * percentage) / 100;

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
                        <View key={index}>
                            <Text style={Styles.detailsDataStyle}>{item.cT}</Text>
                            <View style={Styles.detailsData}>
                                {item.amt != null && <Text style={Styles.detailsDataStyle}>&#8377;{item.amt}</Text>}
                                {item.gst != null && <Text style={Styles.detailsDataStyle}>GST: &#8377;{item.gst}</Text>}
                                {item.units != null && <Text style={Styles.detailsDataStyle}>Units: {item.units}</Text>}
                            </View>
                        </View>)
                    ))
                }
            </View>
            <View>{
                txnNotesData.noOfDays != null && txnNotesData.noOfDays > 1 && (
                    <View style={Styles.detailsData}>
                        <Text style={Styles.detailsDataStyle}>Number of Days</Text>
                        <Text style={Styles.detailsDataStyle}>{txnNotesData.noOfDays} days</Text>
                    </View>)
            }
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
                                <View style={{ marginLeft: 10, width: '72%' }}>
                                    <View style={{ flexDirection: 'row', alignItems: "center" }}>
                                        <Text
                                            style={{
                                                margin: 0,
                                                fontSize: 20,
                                                fontWeight: 'bold',
                                                color:
                                                    item.txnType === 'Recharge' || item.txnType === 'Credit'
                                                        ? '#36AE7C'
                                                        : '#D82148',
                                            }}>
                                            {item.txnType === 'Recharge' || item.txnType === 'Credit'
                                                ? '+₹' + item.txnAmt
                                                : '-₹' + item.txnAmt}
                                        </Text>
                                        <Pressable onPress={() => {
                                            setModalVisible(true);
                                            setSelectedTxnNotes(item.txnNotes);
                                        }}>
                                            <InfoIcon style={{ marginLeft: 5 }} />
                                        </Pressable>
                                    </View>

                                    {item.accountBalance ? (
                                        <Text style={Styles.txt}>
                                            Balance : &#8377;{item.accountBalance}
                                        </Text>
                                    ) : null}

                                    {item.prevBalance ? (
                                        <Text style={Styles.txt}>
                                            Prev Bal : &#8377;{item.prevBalance}
                                        </Text>
                                    ) : null}
                                </View>
                                <View style={Styles.rightView}>
                                    <Text style={{ margin: 0, color: 'black', fontSize: responsiveFontSize(1.5) }}>
                                        {formatDate(item.txnTime)}
                                    </Text>
                                    {item.txnType === 'Recharge' || item.txnType === 'Credit' ? (
                                        <ArrowUp />
                                    ) : (
                                        <ArrowDown />
                                    )}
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
                    <Text>Data Not Found</Text>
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
                            <View style={Styles.detailsDataCover}>
                                <Text style={Styles.modalText}>Detailed Breakup</Text>
                                <Pressable onPress={() => setModalVisible(false)} style={Styles.closeButton}>
                                    <CloseIcon />
                                </Pressable>
                                {
                                    isJsonString(selectedTxnNotes) ? printData(selectedTxnNotes) : (
                                        <Text style={Styles.detailsDataStyle}>{selectedTxnNotes ? selectedTxnNotes : "No Data Found"}</Text>)
                                }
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
        backgroundColor: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        // paddingTop: -30
    },
    itemView: {
        backgroundColor: 'white',
        borderRadius: 5,
        borderColor: 'gray',
        borderWidth: 0.3,
        padding: 5,
        margin: 5,
        width: '95%',
        elevation: 5,
        shadowColor: 'black',
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowOffset: { height: 2, width: 3 },
        shadowOpacity: 0.3,
        alignSelf: 'center',
    },
    txt: {
        margin: 0,
        fontSize: 15,
        color: 'black',
    },
    rightView: {
        marginRight: 10,
        width: '25%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    },
    noDataView: {
        height: '100%',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContainer: {
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        height: "100%",
    },
    modalText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#939597',
        paddingBottom: 7,
        textAlign: 'center'
    },
    closeButton: {
        position: 'absolute',
        right: 0,
        top: -2,
        borderRadius: 20,
        elevation: 0,
        padding: 5,
    },
    detailsDataCover: {
        padding: 5,
        backgroundColor: '#ffff',
        padding: 20,
        marginLeft: 15,
        marginRight: 15,
        borderRadius: 10
    },
    detailsData: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,

    },
    detailsDataStyle: {
        fontWeight: "bold",
        color: "#939597"
    }
});