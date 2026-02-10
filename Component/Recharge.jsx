import React, { useState, useEffect, useMemo } from 'react';
import {
    View, Text, ScrollView, FlatList, Modal, Alert, ActivityIndicator, StatusBar,
    Platform, StyleSheet, TextInput, TouchableOpacity, InteractionManager, RefreshControl,
} from 'react-native';

import { post, getAuthToken } from './ApiService';
import { useNavigation } from '@react-navigation/native';
import Refresh1 from '../Images/refresh1.svg';
import getEnvVars from '../config/env.js';
const themeColor = getEnvVars().THEMECOLOR;
const envVars = getEnvVars();
const apiUrl = envVars.API_URL;
import * as Animatable from 'react-native-animatable';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { useDispatch, useSelector } from 'react-redux';
import { updateLabel } from './Redux-toolkit-reducer/transactionDropdown';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faSliders, faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { useTheme } from '../utils/ThemeContext';

dayjs.extend(utc);
dayjs.extend(timezone);

const CustomDropdown = ({ onOpenChange, onFilterChange }) => {
    const { theme } = useTheme();
    const [selectedLabel, setSelectedLabel] = useState('All');
    const [value, setValue] = useState('all');
    const [isOpen, setIsOpen] = useState(false);
    const { THEMECOLOR } = getEnvVars();

    useEffect(() => {
        if (onOpenChange) {
            onOpenChange(isOpen);
        }
    }, [isOpen, onOpenChange]);

    const data = [
        { label: 'All', value: 'all' },
        { label: 'Success', value: 'success' },
        { label: 'Failed', value: 'failed' },
        { label: 'Inflight', value: 'inflight' },
    ];

    const handleSelect = (item) => {
        setSelectedLabel(item.label);
        setValue(item.value);
        setIsOpen(false);
        if (onFilterChange) {
            onFilterChange(item.value);
        }
    };

    const dropdownStyles = createDropdownStyles(theme);

    return (
        <>
            <TouchableOpacity
                style={dropdownStyles.iconButton}
                onPress={() => setIsOpen(!isOpen)}
                activeOpacity={0.7}
            >
                <FontAwesomeIcon icon={faSliders} size={20} color={THEMECOLOR || '#F97316'} />
            </TouchableOpacity>

            <Modal
                visible={isOpen}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setIsOpen(false)}
            >
                <TouchableOpacity
                    style={dropdownStyles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setIsOpen(false)}
                >
                    <View style={dropdownStyles.modalContent}>
                        <View style={dropdownStyles.dropdownList}>
                            <ScrollView
                                showsVerticalScrollIndicator={true}
                                bounces={Platform.OS === 'ios'}
                                style={dropdownStyles.scrollViewStyle}
                            >
                                {data.map((item, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        style={[
                                            dropdownStyles.dropdownItem,
                                            item.value === value && dropdownStyles.dropdownItemSelected
                                        ]}
                                        onPress={() => handleSelect(item)}
                                        activeOpacity={0.7}
                                    >
                                        <Text style={[
                                            dropdownStyles.dropdownItemText,
                                            item.value === value && dropdownStyles.dropdownItemTextSelected
                                        ]}>
                                            {item.label}
                                        </Text>
                                        {item.value === value && (
                                            <View style={[dropdownStyles.selectedDot, { backgroundColor: THEMECOLOR || '#F97316' }]} />
                                        )}
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    </View>
                </TouchableOpacity>
            </Modal>
        </>
    );
};

const Recharge = ({ route }) => {
    const { theme } = useTheme();
    const { responseData } = route?.params || {};
    const [amount, setAmount] = useState('');
    const [inflightdata, setInflight] = useState([]);
    const [Loading, setLoading] = useState(false);
    const [err, setErr] = useState(null);
    const navigation = useNavigation();
    const [email, setEmail] = useState(null);
    const [mobile, setMobile] = useState(null);
    const [emailerr, setEmailerr] = useState(null);
    const [dataFetched, setDataFetched] = useState(false);
    const insets = useSafeAreaInsets();
    const [selectedAmount, setSelectedAmount] = useState(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isDisplayReady, setIsDisplayReady] = useState(true);
    const [rechargeFilter, setRechargeFilter] = useState('all');
    const [refreshing, setRefreshing] = useState(false);
    const [retryingTxnId, setRetryingTxnId] = useState(null);

    const onRefresh = React.useCallback(async () => {
        setRefreshing(true);
        await inFlight();
        setRefreshing(false);
    }, []);

    useEffect(() => {
        if (responseData && responseData.entityObject && responseData.entityObject.customer) {
            const customer = responseData.entityObject.customer;
            setEmail(customer.emailId || null);
            setMobile(customer.phoneNumber || null);
            setDataFetched(true);
        }
    }, []);

    useEffect(() => {
        if (dataFetched) {
            if (!email || !mobile) {
                setEmailerr('Email Id or Mobile Number missing, Please update.');
            } else {
                setEmailerr(null);
            }
        }
    }, [email, mobile, dataFetched]);

    const retryHandler = () => {
        if (responseData && responseData.entityObject && responseData.entityObject.customer) {
            navigation.navigate('UserInfo', {
                responseData: responseData.entityObject.customer,
            });
        } else {
            Alert.alert('Error', 'Customer data is not available. Please try again.');
        }
    };

    function paymentHandler() {
        if (Loading) {
            console.log('Payment already in progress');
            return;
        }

        try {
            setLoading(true);
            setErr(null);
            post('/recharge/findHash', amount)
                .then((response) => {
                    if (response.data && response.data?.entityObject != null) {
                        const entityObject = response.data.entityObject;
                        if ((typeof entityObject == 'string') && entityObject.includes('https://checkout.razorpay.com/v1/checkout.js')) {
                            navigation.navigate('Payment', { htmlContent: entityObject });
                        } else {
                            navigation.navigate('WebviewComponent', { htmlContent: entityObject });
                        }
                        setLoading(false);
                        setAmount('');
                        setSelectedAmount(null);
                    } else {
                        Alert.alert(response.data.message)
                        setLoading(false);
                    }
                })
                .catch((error) => {
                    setLoading(false);

                    console.error('Payment Handler Error:', {
                        message: error.message,
                        status: error.response?.status,
                        data: error.response?.data,
                        code: error.code,
                    });

                    if (error.response) {
                        const status = error.response.status;

                        if (status === 401) {
                            Alert.alert(
                                'Session Expired',
                                'Your session has expired. Please login again.',
                                [{ text: 'OK', onPress: () => navigation.replace('Login_Pin') }]
                            );
                        } else if (status === 502 || status === 503 || status === 504) {
                            Alert.alert(
                                'Service Temporarily Unavailable',
                                'Our payment service is temporarily unavailable. Please try again in a few moments.',
                                [{ text: 'OK' }]
                            );
                        } else if (status === 400) {
                            const errorMsg = error.response.data?.message || 'Invalid payment details. Please check the amount and try again.';
                            Alert.alert('Invalid Request', errorMsg);
                        } else if (status >= 500) {

                            Alert.alert(
                                'Server Error',
                                'An error occurred on our server. Please try again later.'
                            );
                        } else {
                            Alert.alert(
                                'Payment Error',
                                error.response.data?.message || 'An unexpected error occurred. Please retry later or write to support@dwellsmart.co.in'
                            );
                        }
                    } else if (error.request) {
                        Alert.alert(
                            'Payment Error',
                            'Unable to connect to payment service. Please check your internet connection and try again.',
                            [{ text: 'OK' }]
                        );
                    } else if (error.code === 'ECONNABORTED') {
                        Alert.alert(
                            'Request Timeout',
                            'The request took too long. Please check your connection and try again.',
                            [{ text: 'OK' }]
                        );
                    } else {
                        Alert.alert(
                            'Error',
                            'An unexpected error has occurred. Please retry later or write to support@dwellsmart.co.in'
                        );
                    }
                });
        } catch (error) {
            setLoading(false);
            console.error('Payment Handler Exception:', error);

            Alert.alert(
                'Error',
                'An unexpected error occurred. Please try again or contact support@dwellsmart.co.in'
            );
        }
    }

    function handleAmount(data) {
        setAmount(data.toString());
        setSelectedAmount(data);
    }

    function handleInputAmount(inputValue) {
        if (inputValue.length > 0 && inputValue[0] === '0') {
            return;
        }

        setAmount(inputValue);
        setSelectedAmount(null);
        if (inputValue.length > 0) {
            setErr(null);
        }
    }

    function handleDate(date) {
        if (!date) return 'Invalid Date';
        const cleanedDate = typeof date === 'string' ? date.replace(/\[UTC\]/g, '') : date;
        const parsedDateTime = dayjs(cleanedDate).utc();

        if (parsedDateTime.isValid()) {
            return parsedDateTime
                .utcOffset(330)
                .format('DD MMM YYYY');
        } else {
            console.error('Invalid date format:', date);
            return 'Invalid Date';
        }
    }

    // function getMonthFromDate(date) {
    //     if (!date) return null;

    //     const cleanedDate = typeof date === 'string' ? date.replace(/\[UTC\]/g, '') : date;
    //     const parsedDateTime = dayjs.utc(cleanedDate);

    //     if (parsedDateTime.isValid()) {
    //         return parsedDateTime
    //             .utcOffset(330)
    //             .format('MMMM');
    //     }
    //     return null;
    // }

    const filteredTransactions = useMemo(() => {
        const selRaw = rechargeFilter || 'all';
        const sel = selRaw.toString().trim().toLowerCase();

        if (sel === 'all' || sel === '') {
            return inflightdata;
        }

        const filtered = inflightdata.filter((transaction) => {
            const txnStatus = (transaction.status || 'Success').toLowerCase();
            return txnStatus === sel;
        });

        return filtered;
    }, [inflightdata, rechargeFilter]);

    useEffect(() => {
        inFlight();
    }, [navigation]);

    async function inFlight() {
        const auth = await getAuthToken();

        try {
            const [userDataResponse, inflightDataResponse] = await Promise.all([
                post('/userservice/userfullview', auth),
                post('/recharge/getAllInflightTransactions', auth)
            ]);

            var allTransactions = [];
            const userData = await userDataResponse.data;
            if (userData.entityObject?.accountTransactions) {
                const successfulRecharges = userData.entityObject.accountTransactions.filter(
                    transaction => transaction.txnType === 'Recharge'
                );
                allTransactions.push(...successfulRecharges);
            }

            const inflightData = await inflightDataResponse.data;
            if (inflightData.entityObject) {
                allTransactions.push(...inflightData.entityObject);
            }

            allTransactions.sort((a, b) => {
                const getDateMs = (txn) => {
                    const dateStr = txn.txnDte || txn.txnTime;
                    if (!dateStr) return 0;
                    const cleaned = typeof dateStr === 'string' ? dateStr.replace(/\[UTC\]/g, '') : dateStr;
                    return dayjs.utc(cleaned).valueOf();
                };
                return getDateMs(b) - getDateMs(a);
            });

            setInflight(allTransactions);
        } catch (error) {
            console.error('Error fetching transactions:', error);
            setInflight([]);
        }
    }

    async function handleInflight(gatewayId) {
        setRetryingTxnId(gatewayId);
        try {
            const auth = await getAuthToken();
            const inflightApi = await post(
                apiUrl + '/recharge/processRecharge',
                gatewayId,
                {
                    headers: {
                        Authorization: `Bearer ${auth}`,
                    },
                },
            );
            const inflightResponse = await inflightApi.data;
            if (inflightResponse) {
                await inFlight();
                setRetryingTxnId(null);
                setTimeout(() => {
                    Alert.alert('Transaction Status', inflightResponse.message);
                }, 100);
            }
        } catch (err) {
            setRetryingTxnId(null);
            console.error('Handle Inflight Error:', {
                message: err.message,
                status: err.response?.status,
                data: err.response?.data,
            });

            setTimeout(() => {
                if (err.response) {
                    const status = err.response.status;

                    if (status === 401) {
                        Alert.alert(
                            'Session Expired',
                            'Your session has expired. Please login again.',
                            [{ text: 'OK', onPress: () => navigation.replace('Login_Pin') }]
                        );
                    } else if (status === 404) {
                        Alert.alert(
                            'Transaction Not Found',
                            'The transaction could not be found. It may have already been processed.',
                            [{ text: 'OK', onPress: () => inFlight() }]
                        );
                    } else if (status >= 500) {
                        Alert.alert(
                            'Server Error',
                            'Unable to process the transaction. Please try again later or contact support@dwellsmart.co.in'
                        );
                    } else {
                        Alert.alert(
                            'Error',
                            err.response.data?.message || 'An unexpected error has occurred. Please retry later or write to support@dwellsmart.co.in'
                        );
                    }
                } else if (err.request) {
                    Alert.alert(
                        'Network Error',
                        'Unable to connect to the service. Please check your internet connection and try again.'
                    );
                } else {
                    Alert.alert(
                        'Error',
                        'An unexpected error has occurred. Please retry later or write to support@dwellsmart.co.in'
                    );
                }
            }, 100);
        }
    }

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'success':
                return '#10B981';
            case 'failed':
                return '#EF4444';
            case 'pending':
                return '#F59E0B';
            default:
                return '#6B7280';
        }
    };

    const getStatusBgColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'success':
                return '#D1FAE5';
            case 'failed':
                return '#FEE2E2';
            case 'pending':
                return '#FEF3C7';
            default:
                return '#F3F4F6';
        }
    };

    const styles = createStyles(theme);

    return (
        <>
            <SafeAreaView style={styles.mainView} edges={['bottom', 'left', 'right']}>
                <StatusBar backgroundColor={theme.statusBarBackground} barStyle={theme.statusBarStyle} />
                {Loading ? (
                    <View style={styles.loadingView}>
                        <ActivityIndicator size={'large'} color={themeColor} />
                        <Text style={styles.loadingText}>Processing...</Text>
                    </View>
                ) : !isDisplayReady ? (
                    <View style={styles.skeletonContainer}>
                        {/* Skeleton Header */}
                        <View style={[styles.headerContainer, { paddingTop: insets.top + 24 }]}>
                            <View style={styles.skeletonTitle} />
                            <View style={styles.skeletonSubtitle} />
                        </View>

                        {/* Skeleton Amount Cards */}
                        <View style={styles.quickAmountSection}>
                            <View style={styles.amountGrid}>
                                {[1, 2, 3].map((_, index) => (
                                    <View key={index} style={styles.skeletonAmountCard} />
                                ))}
                            </View>
                        </View>

                        {/* Skeleton Input */}
                        <View style={styles.inputSection}>
                            <View style={styles.skeletonInput} />
                            <View style={styles.skeletonButton} />
                        </View>

                        {/* Skeleton Transactions */}
                        <View style={styles.transactionsSection}>
                            <View style={styles.skeletonSectionHeader} />
                            {[1, 2].map((_, index) => (
                                <View key={index} style={styles.skeletonTransactionCard} />
                            ))}
                        </View>
                    </View>
                ) : (
                    <View style={styles.container}>
                        {/* Fixed Header Section */}
                        <View style={[styles.headerContainer, { paddingTop: insets.top + 24 }]}>
                            <Animatable.Text
                                animation={'fadeInDown'}
                                duration={800}
                                style={styles.headerText}>
                                Recharge Your Account
                            </Animatable.Text>
                            <Text style={styles.subHeaderText}>
                                Choose an amount or enter custom value
                            </Text>
                        </View>

                        {/* Fixed Quick Amount Selection */}
                        <Animatable.View
                            animation={'fadeInUp'}
                            duration={1000}
                            delay={200}
                            style={styles.quickAmountSection}>
                            <View style={styles.amountGrid}>
                                {[500, 1000, 1999].map((amt, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        onPress={() => handleAmount(amt)}
                                        activeOpacity={0.7}
                                        style={[
                                            styles.amountCard,
                                            selectedAmount === amt && styles.amountCardSelected
                                        ]}>
                                        <Text style={[
                                            styles.amountText,
                                            selectedAmount === amt && styles.amountTextSelected
                                        ]}>
                                            ₹{amt}
                                        </Text>
                                        {selectedAmount === amt && (
                                            <View style={styles.selectedIndicator} />
                                        )}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </Animatable.View>1

                        {/* Fixed Custom Amount Input */}
                        <Animatable.View
                            animation={'fadeInUp'}
                            duration={1000}
                            delay={400}
                            style={styles.inputSection}>
                            <View style={styles.inputContainer}>
                                <Text style={styles.currencySymbol}>₹</Text>
                                <TextInput
                                    style={styles.textInput}
                                    keyboardType="number-pad"
                                    placeholder="Enter amount"
                                    placeholderTextColor={'#9CA3AF'}
                                    value={amount}
                                    onChangeText={text => handleInputAmount(text.replace(/[^0-9]/g, ''))}
                                />
                            </View>
                            {err && (
                                <Text style={styles.errorText}>{err}</Text>
                            )}

                            {emailerr ? (
                                <View style={styles.alertContainer}>
                                    <Text style={styles.alertText}>{emailerr}</Text>
                                    <TouchableOpacity
                                        style={styles.updateBtn}
                                        onPress={retryHandler}
                                        activeOpacity={0.8}>
                                        <Text style={styles.updateBtnText}>Update Details</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                <TouchableOpacity
                                    style={[styles.rechargeBtn, !amount && styles.rechargeBtnDisabled]}
                                    onPress={() => amount && paymentHandler()}
                                    activeOpacity={0.8}
                                    disabled={!amount}>
                                    <Text style={styles.rechargeBtnText}>Proceed to Pay</Text>
                                </TouchableOpacity>
                            )}
                        </Animatable.View>

                        {/* Scrollable Recent Transactions */}
                        {inflightdata.length > 0 && (
                            <Animatable.View
                                animation={'fadeInUp'}
                                duration={1000}
                                delay={600}
                                style={styles.transactionsSection}>
                                <View style={styles.sectionHeader}>
                                    <Text style={styles.sectionTitle}>Recent Recharge Attempts</Text>
                                    <CustomDropdown onOpenChange={setIsDropdownOpen} onFilterChange={setRechargeFilter} />
                                </View>

                                <ScrollView
                                    showsVerticalScrollIndicator={true}
                                    style={styles.transactionsScrollView}
                                    contentContainerStyle={styles.transactionsScrollContent}
                                    nestedScrollEnabled={true}
                                    scrollEnabled={!isDropdownOpen}
                                    pointerEvents={isDropdownOpen ? 'none' : 'auto'}
                                    refreshControl={
                                        <RefreshControl
                                            refreshing={refreshing}
                                            onRefresh={onRefresh}
                                            colors={[themeColor || '#F97316']}
                                            tintColor={themeColor || '#F97316'}
                                        />
                                    }
                                >
                                    {filteredTransactions.length > 0 ? (
                                        filteredTransactions.map((data, id) => {
                                            // Map fields for compatibility between different API responses
                                            const txnAmount = data.txnAmt;
                                            const txnDate = data.txnDte || data.txnTime;
                                            const txnId = data.gatewaytxnid || data.txnId || 'N/A';
                                            const txnStatus = data.status || 'Success';

                                            return (
                                                <View key={id} style={styles.transactionCard}>
                                                    {/* Header with Amount and Status */}
                                                    <View style={styles.transactionHeader}>
                                                        <View style={styles.amountContainer}>
                                                            <Text style={styles.amountLarge}>₹{txnAmount}</Text>
                                                            <Text style={styles.transactionDate}>{handleDate(txnDate)}</Text>
                                                        </View>
                                                        <View style={styles.statusActionContainer}>
                                                            {txnStatus !== 'Failed' && (
                                                                <View style={[styles.statusBadge, { backgroundColor: getStatusBgColor(txnStatus) }]}>
                                                                    <Text style={[styles.statusText, { color: getStatusColor(txnStatus) }]}>
                                                                        {txnStatus}
                                                                    </Text>
                                                                </View>
                                                            )}
                                                            {txnStatus === 'Failed' && (
                                                                <TouchableOpacity
                                                                    onPress={() => handleInflight(data.gatewaytxnid)}
                                                                    style={[styles.retryButtonCompact, retryingTxnId === data.gatewaytxnid && { opacity: 0.7 }]}
                                                                    activeOpacity={0.7}
                                                                    disabled={retryingTxnId === data.gatewaytxnid}
                                                                >
                                                                    {retryingTxnId === data.gatewaytxnid ? (
                                                                        <ActivityIndicator size="small" color={themeColor || '#F97316'} />
                                                                    ) : (
                                                                        <>
                                                                            <Refresh1 width={14} height={14} fill={themeColor || '#F97316'} />
                                                                            <Text style={styles.retryButtonCompactText}>Retry</Text>
                                                                        </>
                                                                    )}
                                                                </TouchableOpacity>
                                                            )}
                                                        </View>
                                                    </View>

                                                    {/* Transaction Details */}
                                                    <View style={styles.transactionDetails}>
                                                        <View style={styles.detailRow}>
                                                            <Text style={styles.detailLabel}>Transaction ID</Text>
                                                            <Text style={styles.detailValue} numberOfLines={1}>
                                                                {txnId}
                                                            </Text>
                                                        </View>

                                                        {data.reason && txnStatus === 'Failed' && (
                                                            <View style={styles.reasonContainer}>
                                                                <Text style={styles.reasonLabel}>Failed:</Text>
                                                                <Text style={styles.reasonText}>{data.reason}</Text>
                                                            </View>
                                                        )}
                                                    </View>
                                                </View>
                                            );
                                        })
                                    ) : (
                                        <View style={styles.noDataContainer}>
                                            <Text style={styles.noDataText}>
                                                No transactions found for {rechargeFilter}
                                            </Text>
                                        </View>
                                    )}
                                </ScrollView>

                            </Animatable.View>
                        )}
                    </View>
                )}
            </SafeAreaView>
        </>
    );
};

const createStyles = (theme) => StyleSheet.create({
    mainView: {
        backgroundColor: theme.background,
        flex: 1,
    },
    container: {
        flex: 1,
    },
    loadingView: {
        height: '100%',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.background,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: theme.secondaryText,
        fontWeight: '500',
    },
    headerContainer: {
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 10,
    },
    headerText: {
        fontSize: 26,
        fontWeight: '800',
        color: theme.primaryText,
        letterSpacing: 0.5,
        marginBottom: 5,
    },
    subHeaderText: {
        marginLeft: 2,
        borderLeftWidth: 3,
        borderLeftColor: themeColor || '#F97316',
        paddingLeft: 5,
        fontSize: 14,
        color: theme.secondaryText,
        fontWeight: '400',
    },
    quickAmountSection: {
        paddingHorizontal: 20,
        marginTop: 15,
    },
    amountGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    amountCard: {
        flex: 1,
        backgroundColor: theme.cardBackground,
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 15,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: theme.border,
        position: 'relative',
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        marginHorizontal: 6,
    },
    amountCardSelected: {
        borderColor: themeColor || '#F97316',
        backgroundColor: '#FFF7ED',
        shadowColor: themeColor || '#F97316',
        shadowOpacity: 0.15,
        elevation: 4,
    },
    amountText: {
        fontSize: 15,
        fontWeight: '700',
        color: theme.primaryText,
        letterSpacing: -0.3,
    },
    amountTextSelected: {
        color: themeColor || '#F97316',
    },
    inputSection: {
        paddingHorizontal: 20,
        marginTop: 22,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.cardBackground,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: theme.border,
        paddingHorizontal: 20,
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    currencySymbol: {
        fontSize: 20,
        fontWeight: '700',
        color: theme.secondaryText,
        marginRight: 8,
    },
    textInput: {
        flex: 1,
        paddingVertical: 12,
        fontSize: 18,
        color: theme.primaryText,
        fontWeight: '600',
    },
    errorText: {
        color: '#EF4444',
        fontSize: 13,
        marginTop: 8,
        marginLeft: 4,
        fontWeight: '500',
    },
    alertContainer: {
        backgroundColor: theme.errorLight,
        borderRadius: 12,
        padding: 16,
        marginTop: 16,
        borderLeftWidth: 4,
        borderLeftColor: theme.error,
    },
    alertText: {
        color: '#991B1B',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 12,
        lineHeight: 20,
    },
    updateBtn: {
        backgroundColor: '#DC2626',
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 15,
        alignItems: 'center',
    },
    updateBtnText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    rechargeBtn: {
        backgroundColor: themeColor || '#F97316',
        borderRadius: 12,
        paddingVertical: 10,
        alignItems: 'center',
        marginTop: 20,
        shadowColor: themeColor || '#F97316',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 6,
    },
    rechargeBtnDisabled: {
        backgroundColor: theme.paybackground,
        shadowOpacity: 0,
        elevation: 0,
    },
    rechargeBtnText: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    transactionsSection: {
        flex: 1,
        paddingHorizontal: 20,
        marginTop: 25,
        marginBottom: 40,
        zIndex: 1,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 6,
        zIndex: 1,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: theme.primaryText,
        letterSpacing: -0.3,
    },
    transactionsScrollView: {
        flex: 1,
    },
    transactionsScrollContent: {
        paddingBottom: 20,
    },
    transactionCard: {
        backgroundColor: theme.cardBackground,
        borderRadius: 16,
        padding: 15,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: theme.border,
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 3,
    },
    transactionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: theme.divider,
    },
    amountContainer: {
        flex: 1,
    },
    amountLarge: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.primaryText,
    },
    transactionDate: {
        fontSize: 12,
        color: theme.secondaryText,
        fontWeight: '500',
    },
    statusActionContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        minWidth: 70,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statusText: {
        fontSize: 10,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    transactionDetails: {
        marginBottom: 2,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
    },
    detailLabel: {
        fontSize: 13,
        color: theme.tertiaryText,
        fontWeight: '500',
    },
    detailValue: {
        fontSize: 13,
        color: theme.primaryText,
        fontWeight: '600',
        maxWidth: '60%',
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    },
    reasonContainer: {
        backgroundColor: theme.inputBackground,
        padding: 8,
        borderRadius: 10,
        marginTop: 4,
        borderLeftWidth: 3,
        borderLeftColor: theme.error,
    },
    reasonLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: theme.error,
    },
    reasonText: {
        fontSize: 11,
        color: theme.primaryText,
        fontWeight: '500',
        lineHeight: 18,
    },
    retryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.errorLight,
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 12,
        marginTop: 12,
        borderWidth: 1,
        borderColor: theme.error,
    },
    retryButtonText: {
        marginLeft: 8,
        fontSize: 13,
        fontWeight: '700',
        color: themeColor || '#F97316',
        letterSpacing: 0.3,
    },
    retryButtonCompact: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFF7ED',
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: themeColor || '#F97316',
        minWidth: 70,
    },
    retryButtonCompactText: {
        marginLeft: 5,
        fontSize: 11,
        fontWeight: '700',
        color: themeColor || '#F97316',
        letterSpacing: 0.2,
    },
    noDataContainer: {
        backgroundColor: theme.cardBackground,
        borderRadius: 16,
        padding: 32,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: theme.border,
        marginTop: 8,
    },
    noDataText: {
        fontSize: 15,
        color: theme.secondaryText,
        fontWeight: '500',
        textAlign: 'center',
    },
    contentLoader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 300,
    },
});

const createDropdownStyles = (theme) => StyleSheet.create({
    iconButton: {
        width: 30,
        height: 30,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: theme.overlay,
    },
    modalContent: {
        flex: 1,
        alignItems: 'flex-end',
        paddingTop: 120,
        paddingRight: 20,
    },
    dropdownList: {
        width: 180,
        maxHeight: 300,
        backgroundColor: theme.modalBackground,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: theme.border,
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
        overflow: 'hidden',
    },
    scrollViewStyle: {
        maxHeight: 300,
    },
    dropdownItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: theme.divider,
    },
    dropdownItemSelected: {
        backgroundColor: '#c9995eff',
    },
    dropdownItemText: {
        fontSize: 14,
        fontWeight: '500',
        color: theme.primaryText,
    },
    skeletonContainer: {
        flex: 1,
    },
    skeletonTitle: {
        width: '70%',
        height: 28,
        backgroundColor: theme.border,
        borderRadius: 6,
        marginBottom: 8,
    },
    skeletonSubtitle: {
        width: '85%',
        height: 16,
        backgroundColor: theme.border,
        borderRadius: 4,
        marginLeft: 2,
    },
    skeletonAmountCard: {
        flex: 1,
        height: 48,
        backgroundColor: theme.border,
        borderRadius: 10,
        marginHorizontal: 6,
    },
    skeletonInput: {
        height: 52,
        backgroundColor: theme.border,
        borderRadius: 12,
        marginBottom: 20,
    },
    skeletonButton: {
        height: 48,
        backgroundColor: theme.border,
        borderRadius: 12,
    },
    skeletonSectionHeader: {
        width: '60%',
        height: 24,
        backgroundColor: theme.border,
        borderRadius: 6,
        marginBottom: 12,
    },
    skeletonTransactionCard: {
        height: 120,
        backgroundColor: theme.border,
        borderRadius: 16,
        marginBottom: 14,
    },
});

export default Recharge;