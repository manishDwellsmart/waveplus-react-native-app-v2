import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { View, Text, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import RazorpayCheckout from 'react-native-razorpay';
import { post } from './ApiService';


const Payment = ({ route }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [extractedOrderId, setExtractedOrderId] = useState(null);
    const navigation = useNavigation();
    const { htmlContent } = route.params;

    useEffect(() => {
        handleRecharge();
    }, []);

    const handleRecharge = () => {
        try {
            const getValue = (key) => {
                const match = htmlContent.match(new RegExp(`"${key}"\\s*:\\s*"([^"]+)"`));
                return match && match[1] ? match[1] : '';
            };
            const orderId = getValue('order_id');
            const amount = getValue('amount');
            const email = getValue('email');
            const contact = getValue('contact');
            const name = getValue('name');
            const description = getValue('description');
            const key = getValue('key');
            setExtractedOrderId(orderId);

            const options = {
                key: key,
                currency: 'INR',
                order_id: orderId,
                description,
                amount,
                name,
                prefill: {
                    email,
                    contact,
                    name,
                },
                notes: {
                    udf1: getValue('udf1'),
                    udf2: getValue('udf2'),
                    udf3: getValue('udf3'),
                    udf4: getValue('udf4'),
                    udf5: getValue('udf5'),
                },
                theme: { color: '#F37254' },
            };

            RazorpayCheckout.open(options)
                .then((paymentData) => {
                    console.log('Razorpay payment successful:', paymentData);

                    const processRechargeWithRetry = (orderId, retryCount = 0, maxRetries = 2) => {
                        post('/recharge/processRecharge', orderId)
                            .then((process) => {
                                console.log('processRecharge successful:', process);
                                setIsLoading(false);
                                navigation.replace('PaymentStatus', { responseData: process.data });
                            })
                            .catch((error) => {
                                console.error(`Error in processRecharge (attempt ${retryCount + 1}):`, error.message);

                                if (error.response && error.response.status === 404 && retryCount < maxRetries) {
                                    const delayMs = (retryCount + 1) * 3000;
                                    console.log(`Retrying after ${delayMs}ms... (attempt ${retryCount + 2}/${maxRetries + 1})`);

                                    setTimeout(() => {
                                        processRechargeWithRetry(orderId, retryCount + 1, maxRetries);
                                    }, delayMs);
                                } else {
                                    setIsLoading(false);

                                    if (!error.response) {
                                        Alert.alert(
                                            'Network Error',
                                            'Unable to connect to server. Please check your internet connection and try again.',
                                            [{ text: 'OK', onPress: () => navigation.goBack() }]
                                        );
                                    } else if (error.response.status === 404) {
                                        Alert.alert(
                                            'Info',
                                            'Your payment is being processed. Please wait up to 30 minutes or refresh from the Recharge screen.'
                                        );
                                    } else if (error.response.status === 408 || error.code === 'ECONNABORTED') {
                                        Alert.alert(
                                            'Timeout',
                                            'Request timed out. Your payment may still be processing. Please check your transaction history.',
                                            [{ text: 'OK', onPress: () => navigation.goBack() }]
                                        );
                                    } else if (error.response.status >= 500) {
                                        Alert.alert(
                                            'Server Error',
                                            'Server is experiencing issues. Please try again later or contact support if payment was deducted.',
                                            [{ text: 'OK', onPress: () => navigation.goBack() }]
                                        );
                                    } else {
                                        Alert.alert(
                                            'Error',
                                            `Recharge process failed: ${error.message}. Please contact support if payment was deducted.`,
                                            [{ text: 'OK', onPress: () => navigation.goBack() }]
                                        );
                                    }
                                }
                            });
                    };

                    processRechargeWithRetry(orderId);
                })
                .catch((error) => {
                    console.log('Payment Error:', error);
                    setIsLoading(false);

                    const errorCode = error.error?.code;
                    const errorDescription = error.error?.description;

                    if (errorCode === 'BAD_REQUEST_ERROR') {
                        Alert.alert(
                            'Payment Failed',
                            'Invalid payment details. Please try again.',
                            [{ text: 'OK', onPress: () => navigation.goBack() }]
                        );
                    } else if (errorCode === 'GATEWAY_ERROR') {
                        Alert.alert(
                            'Payment Gateway Error',
                            'Payment gateway is temporarily unavailable. Please try again later.',
                            [{ text: 'OK', onPress: () => navigation.goBack() }]
                        );
                    } else if (errorCode === 'NETWORK_ERROR') {
                        Alert.alert(
                            'Network Error',
                            'Please check your internet connection and try again.',
                            [{ text: 'OK', onPress: () => navigation.goBack() }]
                        );
                    } else {
                        Alert.alert(
                            'Payment Cancelled',
                            errorDescription || 'Payment was cancelled or failed. No amount has been charged.',
                            [{ text: 'OK', onPress: () => navigation.goBack() }]
                        );
                    }
                });
        } catch (error) {
            console.error('Recharge error:', error);
            setIsLoading(false);
            Alert.alert('Error', 'Something went wrong');
        }
    };
    return (
        <View style={styles.container}>
            {isLoading && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#F37254" />
                    <Text style={styles.loadingText}>Processing Payment...</Text>
                    <Text style={styles.warningText}>Please do not close or navigate away</Text>
                </View>
            )}
        </View>
    );
};

export default Payment;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    warningText: {
        marginTop: 8,
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
    },
});
