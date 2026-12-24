import {defineConfig} from '@playwright/test';
const executablePath=process.env.CHROMIUM_PATH;
export default defineConfig({
  testDir:'./tests',testMatch:'**/*.spec.ts',fullyParallel:true,workers:2,timeout:30000,
  use:{baseURL:'http://127.0.0.1:4321',browserName:'chromium',headless:true,colorScheme:'light',
    launchOptions:executablePath?{executablePath,args:['--no-sandbox','--disable-dev-shm-usage']}:{}},
  webServer:{command:'pnpm run preview -- --host 127.0.0.1 --port 4321',url:'http://127.0.0.1:4321',reuseExistingServer:!process.env.CI,timeout:30000},
  reporter:[['list'],['json',{outputFile:'test-results/results.json'}]]
});
