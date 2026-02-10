import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { Platform, View, Text } from 'react-native';
import WebView from 'react-native-webview';
import PaymentWebView from './CustomIOSWebView';
import { useNavigation } from '@react-navigation/native';
import { post } from './ApiService';
import CustomAlert from './CustomAlert';

function WebviewComponent({ route }) {
  // Correct destructuring
  const paymentData = route.params.htmlContent;
  const navigation = useNavigation();

  const [isProcessing, setIsProcessing] = useState(false);
  const [isAlertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  // Prevent duplicate API calls for same transaction
  const hasCalledApi = useRef(false);

  const orderId = paymentData?.postParams?.txnid;

  const regexCcAvenue = /^https:\/\/[^.]+\.ccavenue\.com\/receive\/.*\/BankRespReceive/;
  const regexDwellSmart = /^https:\/\/[^.]+\.dwellsmart\.co\.in\/waveplusApp\/wait\.xhtml/;

  // Memoized POST body
  const mergedData = useMemo(() => {
    if (!paymentData?.postParams) return null;
    return Object.entries(paymentData.postParams)
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');
  }, [paymentData]);

  // Retry logic for recharge API
  const processRechargeWithRetry = useCallback(
    (orderId, retryCount = 0, maxRetries = 1) => {
      post('/recharge/processRecharge', orderId)
        .then((response) => {
          console.log("Response is", response)
          navigation.replace('PaymentStatus', { responseData: response.data });
        })
        .catch((error) => {

          console.log("In CATCH OF PROCESS RECHARGE", error)
          setIsProcessing(false);

          setAlertMessage(`Recharge process failed: ${error.message}`);

          setAlertVisible(true);
        });
    },
    [navigation]
  );

  // WebView navigation handler
  const handleNavigationStateChange = useCallback(

    ({ url }) => {
      console.log("SCREEN CHANGE")

      // Check if API already called for this transaction
      if (!url || isProcessing || !orderId || hasCalledApi.current) {
        console.log("URL IS ", url, "| Already processed:", hasCalledApi.current)
        return
      };

      const isSuccessUrl =
        url.includes('payment/success') ||
        url.includes('payumoney/success') ||
        url.includes('success.php') ||
        regexCcAvenue.test(url) ||
        regexDwellSmart.test(url);

      if (!isSuccessUrl) {
        console.log("URL IS ", url)
        return
      };

      // Mark as processed before making API call
      console.log("Processing recharge for orderId:", orderId);
      hasCalledApi.current = true;
      setIsProcessing(true);
      processRechargeWithRetry(orderId);
    },
    [isProcessing, orderId, processRechargeWithRetry]
  );

  const handleAlertConfirm = () => {
    setAlertVisible(false);
    navigation.goBack();
  };

  // Validate URL before rendering
  useEffect(() => {
    if (paymentData?.postParams && !paymentData.action) {
      console.error('Payment URL (action) is undefined');
      setAlertMessage('Payment URL is missing. Please try again or contact support.');
      setAlertVisible(true);
    }
  }, [paymentData]);

  const WebViewComponent = Platform.OS === 'ios' ? PaymentWebView : WebView;
  const headerX = Platform.OS === 'ios' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : undefined;

  //const headerX = { 'Content-Type': 'application/x-www-form-urlencoded' }
  console.log("headerX", headerX)
  const webViewSource = paymentData?.postParams
    ? {
      uri: paymentData.action,
      method: 'POST',
      body: mergedData,
      headers: headerX

    }
    : null;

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
      {paymentData?.postParams && paymentData.action ? (

        <WebViewComponent
          source={webViewSource}
          style={{ flex: 1 }}
          onNavigationStateChange={handleNavigationStateChange}
        />

      ) : null}

    </View>
  );
}

export default WebviewComponent;
