import UIKit
import WebKit
import React

@objcMembers
class CustomWebView: UIView, WKNavigationDelegate, WKUIDelegate {

    var webView: WKWebView!  

    override init(frame: CGRect) {
        super.init(frame: frame)

        let config = WKWebViewConfiguration()
        
        config.defaultWebpagePreferences.allowsContentJavaScript = true
        
        if #available(iOS 14.5, *) {
            config.limitsNavigationsToAppBoundDomains = false
        }
        
        webView = WKWebView(frame: self.bounds, configuration: config)

        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]

        self.addSubview(webView)

        if let schemes = Bundle.main.object(forInfoDictionaryKey: "LSApplicationQueriesSchemes") as? [String] {
            print("LSApplicationQueriesSchemes at runtime: \(schemes)")
        } else {
            print("LSApplicationQueriesSchemes not found in runtime Info.plist")
        }
    }

    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }

    @objc func setSource(_ source: NSDictionary) {
        if let html = source["html"] as? String {
            webView.loadHTMLString(html, baseURL: nil)
        } else if let uri = source["uri"] as? String {
            let method = source["method"] as? String ?? "GET"
            let body = source["body"] as? String
            let headers = source["headers"] as? [String: String]

            var request = URLRequest(url: URL(string: uri)!)
            request.httpMethod = method

            if let headers = headers {
                for (key, value) in headers {
                    request.setValue(value, forHTTPHeaderField: key)
                }
            }

            if let body = body {
                request.httpBody = body.data(using: .utf8)
            }

            webView.load(request)
        }
    }

    // Handle UPI Intent and external URL schemes
    func webView(_ webView: WKWebView,
                 decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {

        let urlString = navigationAction.request.url?.absoluteString ?? ""
        let url = navigationAction.request.url
        
        guard let scheme = url?.scheme else {
            decisionHandler(.allow)
            return
        }
        
        // Payment app schemes that should be opened externally
        let paymentSchemes = ["upi", "phonepe", "googlepay", "tez", "paytm", "paytmmp", "googlepay-b2b"]
        
        if paymentSchemes.contains(scheme.lowercased()) || 
           (scheme != "http" && scheme != "https" && scheme != "file") {
            
            if UIApplication.shared.canOpenURL(url!) {
                UIApplication.shared.open(url!) { success in
                    print("URL scheme \(scheme) opened: \(success)")
                }
                decisionHandler(.cancel)
                return
            } else {
                print("Cannot open URL with scheme: \(scheme)")
                decisionHandler(.cancel)
                return
            }
        }
        
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView,
                 runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo,
                 completionHandler: @escaping () -> Void) {

        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in
            completionHandler()
        })

        if let rootVC = UIApplication.shared.keyWindow?.rootViewController {
            rootVC.present(alert, animated: true)
        }
    }
    
}
