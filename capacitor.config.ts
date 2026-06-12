import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.blackbeark.twinly',
  appName: 'Twinly - Your AI Twin',
  webDir: 'out',
  server: {
    // Production: Web uygulamasının URL'sine yönlendir
    url: 'https://twinly.me',
    cleartext: false,
    // Google ve Github gibi dış bağlantıları uygulama içinde açmaya izin ver
    allowNavigation: [
      "accounts.google.com",
      "*.google.com",
      "github.com",
      "*.github.com"
    ]
  },
  plugins: {
    Browser: {
      // External browser açma ayarları
    },
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#050505',
      showSpinner: true,
      spinnerColor: '#7C3AED',
      androidSpinnerStyle: 'large',
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#050505',
    },
  },
  android: {
    backgroundColor: '#050505',
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: false,
    // Google WebView kısıtlamasını aşmak için User-Agent değiştirilir
    overrideUserAgent: "Mozilla/5.0 (Linux; Android 13; Pixel 7 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36",
    appendUserAgent: " TwinlyApp/1.0"
  },
  ios: {
    backgroundColor: '#050505',
    contentInset: 'always',
    scrollEnabled: true,
    // Google WebView kısıtlamasını aşmak için User-Agent değiştirilir
    overrideUserAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.5 Mobile/15E148 Safari/604.1",
    appendUserAgent: " TwinlyApp/1.0"
  },
};

export default config;
