const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests/browser',
  use: { baseURL: 'http://127.0.0.1:8085', browserName: 'chromium', launchOptions: process.env.LENSMAKE_CHROME ? {executablePath:process.env.LENSMAKE_CHROME} : {}, trace: 'retain-on-failure' },
  webServer: { command: 'python3 -m http.server 8085 --bind 127.0.0.1 --directory dist', url: 'http://127.0.0.1:8085/app.html', reuseExistingServer: false, stdout: 'ignore', stderr: 'ignore' },
  projects: [
    {name:'small-phone',use:{viewport:{width:320,height:740},isMobile:true,hasTouch:true}},
    {name:'phone',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}},
    {name:'phone-landscape',use:{viewport:{width:844,height:390},isMobile:true,hasTouch:true}},
    {name:'small-tablet',use:{viewport:{width:600,height:960},hasTouch:true}},
    {name:'tablet',use:{viewport:{width:820,height:1180},hasTouch:true}},
    {name:'tablet-landscape',use:{viewport:{width:1180,height:820},hasTouch:true}},
    {name:'desktop',use:{viewport:{width:1440,height:1000}}}
  ]
});
