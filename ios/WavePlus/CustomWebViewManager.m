
#import "WavePlus-Swift.h"
#import <React/RCTViewManager.h>
#import <React/RCTUIManager.h>
#import <React/RCTBridgeModule.h>

@class CustomWebView;

@interface CustomWebViewManager : RCTViewManager
@end

@implementation CustomWebViewManager

RCT_EXPORT_MODULE(CustomWebView)

RCT_EXPORT_VIEW_PROPERTY(source, NSDictionary)
RCT_EXPORT_VIEW_PROPERTY(onNavigationStateChange, RCTDirectEventBlock)

- (UIView *)view {
  return [[CustomWebView alloc] init];
}

- (BOOL)requiresMainQueueSetup {
  return YES;
}

@end