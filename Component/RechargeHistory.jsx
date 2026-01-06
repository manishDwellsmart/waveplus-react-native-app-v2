const {
    Text,
    View,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
} = require('react-native');
import React from 'react';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useEffect, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { post } from './ApiService';
import getEnvVars from '../config/env.js';
import {
    responsiveFontSize,
    responsiveScreenFontSize,
    responsiveWidth,
} from 'react-native-responsive-dimensions';
import Up from '../Images/up-arrowsvg.svg';
import Down from '../Images/down-arrow.svg';
import RightArrow from '../Images/rightArrow.svg';
import { useTheme } from '../utils/ThemeContext';

const themeColor = getEnvVars().THEMECOLOR;
const { width: SCREEN_WIDTH } = Dimensions.get('window');

function Recharge_History(props) {
    const navigation = useNavigation();
    const { theme, isDark } = useTheme();
    const { rechargeData } = props;
    const [transactionData, setTransactionData] = useState([]);
    const [allTransaction, setAllTransaction] = useState([]);

    const newRecharge = useSelector(state => state.balance.value);

    function transactionHandler() {
        const hasValidData = allTransaction?.entityObject?.accountTransactions?.length > 0;

        if (newRecharge > 0 && hasValidData) {
            navigation.navigate('All Transaction', { responseData: allTransaction });
        } else {
            navigation.navigate('All Transaction', { responseData: rechargeData });
        }
    }

    const lastRechargeData = React.useMemo(() => {
        return rechargeData?.entityObject?.accountTransactions?.slice(0, 5) ?? [];
    }, [rechargeData]);

    // Fetch fresh transaction data
    const fetchTransactionData = useCallback(() => {
        post('/userservice/userfullview')
            .then(data => {
                if (data?.data) {
                    const responseData = data.data;
                    setAllTransaction(responseData);
                    const updatedData = responseData?.entityObject?.accountTransactions?.slice(0, 5) ?? [];
                    setTransactionData(updatedData);
                }
            })
            .catch(error => {
                console.error('Error fetching transaction data:', error);
            });
    }, []);

    // Fetch data when newRecharge changes (after a successful recharge)
    useEffect(() => {
        if (newRecharge > 0) {
            fetchTransactionData();
        }
    }, [newRecharge, fetchTransactionData]);

    // Fetch data when screen comes into focus
    useFocusEffect(
        useCallback(() => {
            // Fetch fresh data whenever the screen is focused
            if (newRecharge > 0) {
                fetchTransactionData();
            }
        }, [newRecharge, fetchTransactionData])
    );

    function handlePaymentMode(mode) {
        if (mode === 'Auto') {
            return <Down width={20} height={20} />;
        } else {
            return <Up width={20} height={20} />;
        }
    }

    const displayData = transactionData.length !== 0 ? transactionData : lastRechargeData;
    const styles = createStyles(theme);

    return (
        <>
            <View style={styles.mainView}>
                {/* Header Section */}
                <View style={styles.headerContainer}>
                    <View style={styles.topView}>
                        <Text style={styles.header}>Recent Transactions</Text>
                        <TouchableOpacity
                            style={styles.seeAllButton}
                            onPress={transactionHandler}
                            activeOpacity={0.7}>
                            <Text style={styles.seeAllText}>See All </Text>
                            <RightArrow width={10} height={10} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Transactions Card - NO SCROLL */}
                <View style={styles.cardMainView}>
                    <View style={styles.cardMain}>
                        {displayData.length > 0 ? (
                            displayData.map((userData, id) => (
                                <View key={id} style={styles.transactionItem}>
                                    {/* Icon with better circular design */}
                                    <View style={styles.iconWrapper}>
                                        <View style={[
                                            styles.card,
                                            userData.txnMode === 'Auto'
                                                ? styles.cardDebit
                                                : styles.cardCredit
                                        ]}>
                                            {handlePaymentMode(userData.txnMode)}
                                        </View>
                                    </View>

                                    {/* Amount with improved badge */}
                                    <View style={styles.amtContainer}>
                                        <Text style={styles.rupeeSymbol}>₹</Text>
                                        <Text style={styles.amtText} numberOfLines={1}>
                                            {parseFloat(userData.txnAmt) % 1 === 0
                                                ? parseFloat(userData.txnAmt).toFixed(0)
                                                : parseFloat(userData.txnAmt).toFixed(2)}
                                        </Text>
                                    </View>
                                </View>
                            ))
                        ) : (
                            <View style={styles.emptyState}>
                                <View style={styles.emptyIcon}>
                                    <Text style={styles.emptyIconText}>💳</Text>
                                </View>
                                <Text style={styles.emptyText}>No transactions yet</Text>
                            </View>
                        )}
                    </View>
                </View>
            </View>
        </>
    );
}

const createStyles = (theme) => StyleSheet.create({
    mainView: {
        width: '100%',
        marginBottom: 10,
    },
    headerContainer: {
        paddingHorizontal: 6,
        marginBottom: 10,
    },
    topView: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexDirection: 'row',
        width: '100%',
    },
    header: {
        color: themeColor || '#F97316',
        fontWeight: '700',
        fontSize: responsiveFontSize(2),
        letterSpacing: -0.3,
    },
    seeAllButton: {
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 16,
        backgroundColor: '#FFF7ED',
        borderWidth: 1,
        borderColor: '#FDBA74',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    seeAllText: {
        fontSize: responsiveFontSize(1.4),
        color: themeColor || '#F97316',
        letterSpacing: 0.3,
        fontWeight: '700',
        textAlign: 'center',
        textAlignVertical: 'center',
    },
    cardMainView: {
        width: '100%',
    },
    cardMain: {
        flexDirection: 'row',
        backgroundColor: theme.cardBackground,
        borderRadius: 18,
        paddingHorizontal: responsiveWidth(2.5),
        paddingVertical: 16,
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
        borderWidth: 1,
        borderColor: theme.border,
        gap: responsiveWidth(1.8),
        justifyContent: 'space-between',
    },
    transactionItem: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        minWidth: 0,
    },
    iconWrapper: {
        position: 'relative',
        marginBottom: 6,
    },
    card: {
        width: responsiveWidth(10),
        height: responsiveWidth(10),
        borderRadius: responsiveWidth(5),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 4,
        borderWidth: 3,
        borderColor: 'rgba(255, 255, 255, 0.3)',
        padding: 0,
    },
    cardCredit: {
        backgroundColor: '#10B981',
    },
    cardDebit: {
        backgroundColor: '#EF4444',
    },
    amtContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.inputBackground,
        paddingHorizontal: responsiveWidth(1.5),
        paddingVertical: 4,
        borderRadius: 10,
        marginTop: 2,
        minWidth: 0,
        maxWidth: '100%',
        borderWidth: 1,
        borderColor: theme.border,
    },
    rupeeSymbol: {
        fontSize: responsiveScreenFontSize(1.3),
        fontWeight: '700',
        color: theme.secondaryText,
        marginRight: 1,
    },
    amtText: {
        textAlign: 'center',
        color: theme.primaryText,
        fontWeight: '700',
        fontSize: responsiveScreenFontSize(1.3),
        flexShrink: 1,
    },
    emptyState: {
        width: '100%',
        paddingVertical: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: theme.inputBackground,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
        borderWidth: 2,
        borderColor: theme.border,
    },
    emptyIconText: {
        fontSize: 28,
    },
    emptyText: {
        color: theme.secondaryText,
        fontSize: responsiveFontSize(1.6),
        fontWeight: '600',
    },
});

export default Recharge_History;