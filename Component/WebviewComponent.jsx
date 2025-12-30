import React, { useEffect, useState } from 'react';
import WebView from 'react-native-webview';
import PaymentWebView from './CustomIOSWebView';
import { Platform } from 'react-native';
import { post } from './ApiService';
import { useNavigation } from '@react-navigation/native';
import { View } from 'react-native';
import CustomAlert from './CustomAlert';

function WebviewComponent({ route }) {
    const { htmlContent } = route.params;
    const dataObject = htmlContent ? htmlContent.postParams : null;
    const regexPattern = /^https:\/\/[^.]+\.ccavenue\.com\/receive\/.*\/BankRespReceive/;
    const regexPattern2 = /^https:\/\/[^.]+\.dwellsmart\.co\.in\/waveplusApp\/wait\.xhtml/;

    const [extractedOrderId, setExtractedOrderId] = useState(null);
    const [extractedOrderId2, setExtractedOrderId2] = useState(null);
    const navigation = useNavigation();
    const [isAlertVisible, setAlertVisible] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);


    const extractOrderId = (htmlContent) => {
        if (!htmlContent) {
            return null;
        }
        const inputMatch = htmlContent.match(/<input[^>]+name=["']order_id["'][^>]+value=["']([^"']+)["']/);
        if (inputMatch?.[1]) {
            return inputMatch[1].trim();
        }
        const optionsMatch = htmlContent.match(/var options\s*=\s*\{[\s\S]*?\};/);
        if (optionsMatch?.[0]) {
            const orderIdMatch = optionsMatch[0].match(/"order_id"\s*:\s*"([^"]+)"/);
            if (orderIdMatch?.[1]) {
                return orderIdMatch[1].trim();
            }
        }
        return null;
    };




    let mergedData = null;
    if (htmlContent?.postParams) {
        mergedData = Object.entries(dataObject)
            .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
            .join('&');
    }
    // console.log("Merged Data ", mergedData)

    useEffect(() => {
        if (htmlContent?.postParams) {
            setExtractedOrderId2(htmlContent.postParams.txnid);
        } else {
            const orderIdMatch = extractOrderId(htmlContent);
            if (orderIdMatch) {
                setExtractedOrderId(orderIdMatch);
            } else {
                console.error("order_id not found in htmlContent");
            }
        }
    }, [htmlContent]);

    const handleNavigationStateChange = (newNavState) => {
        const { url } = newNavState;
        const currentUrl = newNavState.url;

        try {
            const isSuccessUrl = url.includes("payment/success") ||
                url.includes("payumoney/success") ||
                url.includes("success.php") ||
                regexPattern.test(currentUrl) ||
                regexPattern2.test(currentUrl);

            if (isSuccessUrl && !isProcessing && (extractedOrderId || extractedOrderId2)) {
                setIsProcessing(true);

                post('/recharge/processRecharge', extractedOrderId2 || extractedOrderId)
                    .then((process) => {
                        navigation.replace('PaymentStatus', { responseData: process.data });
                    })
                    .catch((error) => {
                        console.error('Error in post request:', error.message);
                        setIsProcessing(false);

                        if (error.response && error.response.status === 404) {
                            setAlertMessage('Your payment is currently being processed. Please wait for up to 30 minutes as we reconcile the transaction. You can also refresh the status from the Recharge screen.');
                            setAlertVisible(true);
                        } else {
                            setAlertMessage(`Recharge process failed: ${error.message}`);
                            setAlertVisible(true);
                        }
                    });
            }
        } catch (error) {
            console.log(error.message);
            setIsProcessing(false);
        }
    };


    const handleAlertConfirm = () => {
        setAlertVisible(false);
        navigation.goBack();
    };

    return (
        <View style={{ flex: 1 }}>
            {/* chenage start for model */}
            <View>
                <CustomAlert
                    isVisible={isAlertVisible}
                    message={alertMessage}
                    onConfirm={handleAlertConfirm}
                />
            </View>
            {/* change end for model */}
            {htmlContent?.postParams ? (
                Platform.OS === 'ios' ? (
                    <PaymentWebView
                        source={{
                            uri: htmlContent.action,
                            body: mergedData,
                            method: 'POST',
                            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                        }}
                        style={{ flex: 1 }}
                        onNavigationStateChange={handleNavigationStateChange}
                    />
                ) : (
                    <WebView
                        source={{
                            uri: htmlContent.action,
                            body: mergedData,
                            method: 'POST',
                        }}
                        style={{ flex: 1 }}
                        onNavigationStateChange={handleNavigationStateChange}
                    />
                )
            ) : Platform.OS === 'ios' ? (
                <PaymentWebView
                    originWhitelist={['*']}
                    source={{ html: htmlContent }}
                    style={{ flex: 1 }}
                    onNavigationStateChange={handleNavigationStateChange}
                />
            ) : (
                <WebView
                    originWhitelist={['*']}
                    source={{ html: htmlContent }}
                    style={{ flex: 1 }}
                    onNavigationStateChange={handleNavigationStateChange}
                />
            )}

        </View>
    );
}
export default WebviewComponent;