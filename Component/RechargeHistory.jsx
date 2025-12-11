const {
    ScrollView,
    Text,
    View,
    StyleSheet,
    Dimensions,
    Alert,
    TouchableOpacity
} = require('react-native');
import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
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

const themeColor = getEnvVars().THEMECOLOR;
const { width: SCREEN_WIDTH } = Dimensions.get('window');

function Recharge_History(props) {
    const navigation = useNavigation();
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

    useEffect(() => {
        let isMounted = true;

        if (newRecharge > 0) {
            post('/userservice/userfullview')
                .then(data => {
                    if (isMounted && data?.data) {
                        const responseData = data.data;
                        setAllTransaction(responseData);
                        const updatedData = responseData?.entityObject?.accountTransactions?.slice(0, 5) ?? [];
                        setTransactionData(updatedData);
                    }
                })
                .catch(error => {
                    if (isMounted) {
                        console.error('Error fetching transaction data:', error);
                    }
                });
        }

        return () => {
            isMounted = false;
        };
    }, [newRecharge]);

    function handlePaymentMode(mode) {
        if (mode === 'Auto') {
            return <Down width={24} height={24} />;
        } else {
            return <Up width={24} height={24} />;
        }
    }

    const displayData = transactionData.length !== 0 ? transactionData : lastRechargeData;

    return (
        <>
            <View animation={'slideInUp'} duration={2500} style={styles.mainView}>
                {/* Header Section with Gradient-like effect */}
                <View style={styles.headerContainer}>
                    <View style={styles.topView}>
                        <View style={styles.titleWrapper}>
                            <Text style={styles.header}>Recent Transactions</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.seeAllButton}
                            onPress={transactionHandler}
                            activeOpacity={0.7}>
                            <Text style={styles.seeAllText}>See All →</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Transactions Card */}
                <View style={styles.cardMainView}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={[styles.scrollContent, { paddingBottom: 20 }]}
                    >
                        <View style={styles.cardMain}>
                            {displayData.length > 0 ? (
                                displayData.map((userData, id) => (
                                    <View key={id} style={styles.transactionItem}>
                                        {/* Icon with circular background */}
                                        <View style={styles.iconWrapper}>
                                            <View style={[
                                                styles.card,
                                                userData.txnMode === 'Auto'
                                                    ? styles.cardDebit
                                                    : styles.cardCredit
                                            ]}>
                                                {handlePaymentMode(userData.txnMode)}
                                            </View>
                                            {/* Subtle glow effect */}
                                            <View style={styles.glowEffect} />
                                        </View>

                                        {/* Amount with badge style */}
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
                    </ScrollView>
                </View>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    mainView: {
        width: '100%',
        backgroundColor: 'whitesmoke',
    },
    headerContainer: {
        paddingHorizontal: 10,
        marginBottom: 12,
    },
    topView: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexDirection: 'row',
        width: '100%',
    },
    titleWrapper: {
        position: 'relative',
    },
    header: {
        color: '#F97316',
        fontWeight: 'bold',
        fontSize: responsiveFontSize(2.2),
        letterSpacing: 0.5,
    },
    seeAllButton: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        backgroundColor: '#F9731615',
        borderWidth: 1,
        borderColor: '#F9731630',
    },
    seeAllText: {
        color: '#F97316',
        letterSpacing: 0.5,
        fontWeight: '700',
        fontSize: responsiveFontSize(1.5),
    },
    cardMainView: {
        width: '100%',
    },
    scrollContent: {
        paddingHorizontal: responsiveWidth(2.5),
        flexGrow: 1,
    },
    cardMain: {
        flexDirection: 'row',
        backgroundColor: 'white',
        borderRadius: 16,
        paddingHorizontal: responsiveWidth(1),
        paddingVertical: 20,
        elevation: 3,
        shadowColor: 'gray',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        borderWidth: 1,
        borderColor: '#f0f0f0',
        minWidth: '95%',
        gap: responsiveWidth(3),
    },
    transactionItem: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: responsiveWidth(16),
        maxWidth: responsiveWidth(20),
    },
    iconWrapper: {
        position: 'relative',
        marginBottom: 8,
    },
    card: {
        width: responsiveWidth(12),
        height: responsiveWidth(12),
        borderRadius: responsiveWidth(6),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 5,
    },
    cardCredit: {
        backgroundColor: '#36AE7C',
    },
    cardDebit: {
        backgroundColor: '#e01717ff',
    },
    glowEffect: {
        position: 'absolute',
        width: responsiveWidth(12.8),
        height: responsiveWidth(12.8),
        borderRadius: responsiveWidth(6.4),
        backgroundColor: '#F97316',
        opacity: 0.2,
        top: -2,
        left: -2,
    },
    amtContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f8f9fa',
        paddingHorizontal: responsiveWidth(2),
        paddingVertical: 5,
        borderRadius: 12,
        marginTop: 4,
        minWidth: responsiveWidth(14),
        maxWidth: responsiveWidth(18),
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    rupeeSymbol: {
        fontSize: responsiveScreenFontSize(1.5),
        fontWeight: '600',
        color: '#495057',
        marginRight: 2,
    },
    amtText: {
        textAlign: 'center',
        color: '#212529',
        fontWeight: '600',
        fontSize: responsiveScreenFontSize(1.5),
        // letterSpacing: 0.3,
        flexShrink: 1,
    },
    emptyState: {
        width: '100%',
        paddingVertical: 30,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#f8f9fa',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    emptyIconText: {
        fontSize: 30,
    },
    emptyText: {
        color: '#adb5bd',
        fontSize: responsiveFontSize(1.7),
        fontWeight: '600',
    },
});

export default Recharge_History;