import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'pl.figwag.app',
  appName: 'FIG WAG',
  webDir: '.',
  bundledWebRuntime: false,
  ios: {
    contentInset: 'automatic'
  },
  server: {
    androidScheme: 'https'
  }
};

export default config;
