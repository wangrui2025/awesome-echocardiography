import { defineConfig } from '@playwright/test';
const port = Number(process.env.ECHO_TEST_PORT ?? 4321);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('invalid test port');
const baseURL = 'http://127.0.0.1:' + port;
export default defineConfig({
  testDir:'./e2e',forbidOnly:!!process.env.CI, retries:0,workers:2,
  reporter:process.env.CI?[['github'],['html',{open:'never'}]]:'list',
  use:{baseURL,trace:'retain-on-failure'},
  projects: [
    { name: 'chromium-desktop', use: { browserName: 'chromium', viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 } },
  ],
  webServer:{env:{ASTRO_PREVIEW_BACKGROUND:'0'},command:'npm run preview -- --host 127.0.0.1 --port ' + port,url:baseURL,reuseExistingServer:false,timeout:60000,env:{ASTRO_PREVIEW_BACKGROUND:"0"}},
});
