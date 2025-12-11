import { requireNativeComponent, Platform, UIManager, Linking } from "react-native";
import WebView from "react-native-webview";

let IOSWebView;

try {
    if (UIManager.CustomWebView) {
        IOSWebView = requireNativeComponent("CustomWebView");
    } else {
        console.warn("CustomWebView not found in UIManager, falling back to WebView");
        IOSWebView = null;
    }
} catch (error) {
    console.warn("Error loading CustomWebView:", error.message);
    IOSWebView = null;
}

export default function PaymentWebView(props) {
    const handleShouldStartLoad = (request) => {
        const { url } = request;
        if (
            // url.includes('phonepe://pay?') ||
            // url.includes('paytm://pay?') ||
            // url.includes('paytmmp://pay?') ||
            // url.includes('tez://upi/pay?') ||
            // url.includes('gpay://upi/pay?') ||
            url.includes('upi://pay?')
            // url.includes('credpay://upi/pay?')
            // url.includes('bhim://upi/pay?') ||
            // url.includes('whatsapp://upi/pay?') ||
            // url.includes('amazonpay://pay?')
        ) {
            console.log("UPI Payment URL detected:", url);

            Linking.canOpenURL(url)
                .then((canOpen) => {
                    console.log("Linking.canOpenURL(", url, ") =>", canOpen);
                    if (canOpen) {
                        Linking.openURL(url).catch(err => console.warn('Linking.openURL error:', err));
                    } else {
                        console.warn('Cannot open URL; ensure scheme is in Info.plist and app is installed:', url);
                    }
                })
                .catch(err => console.warn('Linking.canOpenURL error:', err));

            return false;
        }

        // Allow http/https URLs to load in WebView
        if (url.startsWith("http://") || url.startsWith("https://")) {
            return true;
        }

        return false;
    };

    if (Platform.OS === "ios" && IOSWebView) {
        return <IOSWebView {...props} />;
    }

    return <WebView {...props} onShouldStartLoadWithRequest={handleShouldStartLoad} />;
}
