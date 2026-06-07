import type { CapacitorConfig } from '@capacitor/cli'
import { APP_NAME } from './src/constants'

const config: CapacitorConfig = {
  appId: 'com.starlabs.tenmice',
  appName: APP_NAME,
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
  },
}

export default config
