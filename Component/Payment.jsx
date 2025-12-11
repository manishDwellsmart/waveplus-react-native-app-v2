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
                    post('/recharge/processRecharge', orderId)
                        .then((process) => {
                            console.log("processRecharge called here ...", process);
                            setIsLoading(false);
                            navigation.replace('Payment Status', { responseData: process.data });
                        })
                        .catch((error) => {
                            console.error('Error in post request:', error.message);
                            setIsLoading(false);
                            if (error.response && error.response.status === 404) {
                                Alert.alert(
                                    'Info',
                                    'Your payment is being processed. Please wait up to 30 minutes or refresh from the Recharge screen.'
                                );
                            } else {
                                Alert.alert('Error', `Recharge process failed: ${error.message}`);
                            }
                        });
                })
                .catch((error) => {
                    console.log('Payment Error:', error);
                    Alert.alert('Error', error.error?.code || 'Payment Failed', [
                        {
                            text: 'OK',
                            onPress: () => {
                                setIsLoading(false);
                                navigation.goBack();
                            }
                        }
                    ]
                    );
                });
        } catch (error) {
            console.error('Recharge error:', error);
            setIsLoading(false);
            Alert.alert('Error', 'Something went wrong');
        }
    };
    return (
        <View>
            {
                // isLoading ? <ActivityIndicator size="large" color="#F37254" /> : " "
            }
        </View>
    );
};

export default Payment;
const styles = StyleSheet.create({

});
