import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.blackbeark.twinly',
  appName: 'Twinly - Your AI Twin',
  webDir: 'out',
  server: {
    // Development: Canlı sunucuya bağlan (geliştirme sırasında)
    // url: 'http://192.168.1.X:3000',
    // cleartext: true,
    
    // Production: Web uygulamasının URL'sine yönlendir
    url: 'https://twinly.me',
    cleartext: false,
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
  },
  ios: {
    backgroundColor: '#050505',
    contentInset: 'always',
    scrollEnabled: true,
  },
};

export default config;
