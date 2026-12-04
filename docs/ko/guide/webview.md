# 웹뷰에서 쓰기 {#in-a-webview}

route-stack은 네이티브 앱의 웹뷰에서 보여 주는 웹앱을 위해 만들었습니다. 웹 쪽에는 코드를 더 넣지 않아도 됩니다. 앱 쪽에서 몇 가지만 설정하면 됩니다.

## iOS: WebKit 스와이프 끄기 {#ios-turn-off-webkit-s-swipe}

`WKWebView`에는 자체 뒤로 가기 스와이프가 있습니다. 이 스와이프는 스냅샷을 보여 주며 웹뷰의 history를 이동합니다. 이 기능은 기본으로 꺼져 있습니다. 스택의 스와이프만 남도록 꺼 둔 채로 둡니다.

::: code-group

```tsx [React Native]
<WebView
  source={{ uri }}
  allowsBackForwardNavigationGestures={false} // 기본값
/>
```

```swift [Swift]
webView.allowsBackForwardNavigationGestures = false // 기본값
```

:::

### 120Hz {#_120hz}

ProMotion iPhone에서는 앱이 허용해야 전환이 120Hz로 재생됩니다. 앱의 `Info.plist`에 다음을 추가합니다.

```xml
<key>CADisableMinimumFrameDurationOnPhone</key>
<true/>
```

이 설정이 있으면 push, 뒤로 가기, 손을 뗀 뒤 남은 스와이프가 120Hz로 재생됩니다. 손가락으로 미는 동안에는 슬라이드가 60Hz로 따라갑니다. WebKit이 페이지 프레임을 60Hz로 돌리기 때문입니다.

## Android: 뒤로 가기를 페이지로 보내기 {#android-send-back-to-the-page}

Android의 뒤로 가기 버튼과 뒤로 가기 제스처는 앱이 받습니다. 페이지가 뒤로 갈 수 있는 동안에는 history back으로 페이지에 보내고, 그 밖에는 앱이 처리하게 합니다.

::: code-group

```tsx [React Native]
const web = useRef<WebView>(null);
const canGoBack = useRef(false);

useEffect(() => {
  const sub = BackHandler.addEventListener("hardwareBackPress", () => {
    if (!canGoBack.current) return false; // 앱이 처리: 닫기, 종료 등
    web.current?.goBack();
    return true;
  });
  return () => sub.remove();
}, []);

<WebView
  ref={web}
  source={{ uri }}
  onNavigationStateChange={(state) => {
    canGoBack.current = state.canGoBack;
  }}
/>;
```

```kotlin [Kotlin]
onBackPressedDispatcher.addCallback(this) {
    if (webView.canGoBack()) webView.goBack()
    else { isEnabled = false; onBackPressedDispatcher.onBackPressed() }
}
```

:::

페이지는 일반 `popstate`를 받고, 스택이 뒤로 가기 전환을 재생합니다. Android에서는 스택의 스와이프가 기본으로 꺼져 있습니다. 자세한 내용은 [스와이프 백](./swipe-back#android)에 있습니다.
