/**
 * WebDriverIO Configuration - FLiiP Mobile App
 * Run: npm run wdio
 */
exports.config = {
    runner: 'local',

    // ─── Test Specs ──────────────────────────────────────────────────────────
    specs: [
        './test/specs/comprehensive.e2e.js'
    ],
    exclude: [],

    // ─── Capabilities ────────────────────────────────────────────────────────
    maxInstances: 1,
    capabilities: [{
        platformName: 'Android',
        'appium:deviceName': 'emulator-5554',
        'appium:automationName': 'UiAutomator2',
        'appium:app': '/Users/bd/Desktop/Oops/divya_practice/tests/Mobile_Automation/src_code/app-staging-2.0.6_28.apk',
        'appium:appPackage': 'com.fliipmobileapp.stg',
        'appium:appActivity': 'com.fliipmobileapp.MainActivity',
        'appium:noReset': false,
        'appium:fullReset': false,
        'appium:autoGrantPermissions': true,
        'appium:newCommandTimeout': 300000,
        'appium:appWaitTimeout': 30000,
        'appium:deviceReadyTimeout': 30000,
        'appium:androidDeviceReadyTimeout': 30000
    }],

    // ─── Test Configuration ──────────────────────────────────────────────────
    logLevel: 'info',
    bail: 0,
    waitforTimeout: 10000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 3,

    services: ['appium'],
    framework: 'mocha',

    reporters: ['spec'],

    mochaOpts: {
        ui: 'bdd',
        timeout: 300000
    },

    // ─── Hooks ───────────────────────────────────────────────────────────────
    afterTest: function(test, context, { error }) {
        if (error) {
            const screenshotPath = `./screenshots/${test.title.replace(/\s+/g, '_')}_failure.png`;
            driver.saveScreenshot(screenshotPath);
            console.log(`Failure screenshot saved: ${screenshotPath}`);
        }
    },
};

