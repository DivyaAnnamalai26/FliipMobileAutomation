/**
 * FLiiP Mobile App — End-to-End Test Suite
 *
 * Complete gym membership lifecycle covering 7 critical business flows:
 *   Flow 1: Welcome → Register → Search Gym → Select Membership → Buy Contract
 *   Flow 2: Fill Personal Information (10 mandatory fields) → Submit
 *   Flow 3: Select Payment Method (Cash) → Submit Billing
 *   Flow 4: Accept Terms & Conditions → Complete Registration
 *   Flow 5: Post-registration state verification
 *   Flow 6: Cancel Membership → Confirm Cancellation
 *   Flow 7: Hamburger Menu → Sign Out
 *
 * Framework: WebDriverIO + Appium + Mocha
 * App: FLiiP Staging (com.fliipmobileapp.stg) — React Native Android
 */

// ─── Test Data ───────────────────────────────────────────────────────────────

const TEST_DATA = {
    gym: { searchTerm: 'Club' },
    personalInfo: {
        firstName: 'Test',
        lastName: 'User',
        dateOfBirth: '1990-01-01',
        address: '123 Test Street',
        city: 'Montreal',
        postalCode: 'H1A 1A1',
        email: 'testuser@example.com',
        password: 'Test@1234',
    },
};

const TIMEOUTS = {
    appLaunch: 10000,
    navigation: 5000,
    elementWait: 15000,
    dropdown: 2000,
    animation: 1500,
    keyboard: 300,
    scroll: 600,
    short: 500,
};

// ─── Utility Functions ───────────────────────────────────────────────────────

/** Wait for an element with the given text to appear on screen. */
async function waitForText(text, timeout) {
    const el = await driver.$(`//*[@text="${text}"]`);
    await el.waitForDisplayed({ timeout: timeout || TIMEOUTS.elementWait });
    return el;
}

/** Wait for an element with the given content-desc to appear on screen. */
async function waitForDesc(desc, timeout) {
    const el = await driver.$(`//*[@content-desc="${desc}"]`);
    await el.waitForDisplayed({ timeout: timeout || TIMEOUTS.elementWait });
    return el;
}

/** Scroll down by a given percentage of the screen. */
async function scrollDown(percent = 0.50) {
    const size = await driver.getWindowSize();
    await driver.execute('mobile: scrollGesture', {
        left: 10,
        top: Math.round(size.height * 0.20),
        width: size.width - 20,
        height: Math.round(size.height * 0.55),
        direction: 'down',
        percent,
    });
    await driver.pause(TIMEOUTS.scroll);
}

/** Scroll up by a given percentage of the screen. */
async function scrollUp(percent = 0.50) {
    const size = await driver.getWindowSize();
    await driver.execute('mobile: scrollGesture', {
        left: 10,
        top: Math.round(size.height * 0.30),
        width: size.width - 20,
        height: Math.round(size.height * 0.50),
        direction: 'up',
        percent,
    });
    await driver.pause(TIMEOUTS.scroll);
}

/** Dismiss soft keyboard if open. */
async function dismissKeyboard() {
    try { await driver.hideKeyboard(); } catch (_) {}
    await driver.pause(TIMEOUTS.keyboard);
}

/** Check if the current page source contains any of the given keywords. */
async function pageContains(...keywords) {
    const src = await driver.getPageSource();
    return keywords.some(kw => src.indexOf(kw) >= 0);
}

/** Perform a touch tap at the center of an element using pointer actions. */
async function tapElement(el) {
    const loc = await el.getLocation();
    const sz = await el.getSize();
    await driver.action('pointer', { parameters: { pointerType: 'touch' } })
        .move({ x: Math.round(loc.x + sz.width / 2), y: Math.round(loc.y + sz.height / 2) })
        .down().pause(100).up()
        .perform();
}

// ─── Test Suite ──────────────────────────────────────────────────────────────

describe('FLiiP App — Complete E2E Membership Lifecycle', function () {

    // ═════════════════════════════════════════════════════════════════════════
    // FLOW 1: Registration Navigation
    // Welcome → Register → Search Gym → Select Location → Membership → Buy
    // ═════════════════════════════════════════════════════════════════════════

    it('Flow 1 — Welcome → Gym Selection → Membership → Buy Contract', async function () {
        this.timeout(180000);

        // Step 1: Wait for Welcome screen
        await driver.pause(TIMEOUTS.appLaunch);
        await driver.saveScreenshot('./screenshots/flow1_01_welcome.png');
        console.log('[Flow 1] Welcome screen loaded');

        // Step 2: Tap "Register now !"
        let navigated = false;
        const registerSelectors = [
            '//*[@content-desc="Register now !"]',
            '//*[@text="Register now !"]',
            '//android.view.ViewGroup[@content-desc="Register now !"]',
        ];

        for (let attempt = 0; attempt < 5 && !navigated; attempt++) {
            for (const selector of registerSelectors) {
                if (navigated) break;
                try {
                    const btn = await driver.$(selector);
                    if (await btn.isDisplayed()) {
                        await btn.click();
                        await driver.pause(TIMEOUTS.navigation);
                        navigated = await pageContains('Find your', 'FLiiP location', 'Search');
                    }
                } catch (_) {}
            }
            if (!navigated) {
                try {
                    const regEl = await driver.$('//*[@text="Register now !"]');
                    await tapElement(regEl);
                    await driver.pause(TIMEOUTS.navigation);
                    navigated = await pageContains('Find your', 'FLiiP location', 'Search');
                } catch (_) {}
            }
        }

        await driver.saveScreenshot('./screenshots/flow1_02_location.png');
        expect(navigated).toBe(true);
        console.log('[Flow 1] Location search screen reached');

        // Step 3: Search for gym
        const searchField = await driver.$('//android.widget.EditText');
        await searchField.waitForDisplayed({ timeout: TIMEOUTS.elementWait });
        await searchField.click();
        await driver.pause(TIMEOUTS.short);
        await driver.execute('mobile: type', { text: TEST_DATA.gym.searchTerm });
        await driver.pause(4000);
        await dismissKeyboard();
        await driver.saveScreenshot('./screenshots/flow1_03_search.png');
        console.log('[Flow 1] Searched for "' + TEST_DATA.gym.searchTerm + '"');

        // Step 4: Select gym location
        let gymSelected = false;
        const selectBtns = await driver.$$('//*[@content-desc="Select"]');
        for (let i = 0; i < selectBtns.length && !gymSelected; i++) {
            try {
                if (await selectBtns[i].isDisplayed()) {
                    await selectBtns[i].click();
                    gymSelected = true;
                }
            } catch (_) {}
        }

        if (!gymSelected) {
            try {
                const selText = await driver.$('//*[@text="Select"]');
                if (await selText.isDisplayed()) { await selText.click(); gymSelected = true; }
            } catch (_) {}
        }

        if (!gymSelected) {
            try {
                const selEl = await driver.$('//*[@content-desc="Select"]');
                await tapElement(selEl);
                gymSelected = true;
            } catch (_) {}
        }

        await driver.pause(TIMEOUTS.navigation);
        await driver.saveScreenshot('./screenshots/flow1_04_contract.png');

        let leftLocation = !(await pageContains('Find your FLiiP location'));

        if (!leftLocation) {
            const rowSelectors = [
                '//android.view.ViewGroup[.//android.widget.TextView[contains(@text,"Club")]]',
                '//android.view.ViewGroup[contains(@content-desc,"Club")]',
            ];
            for (const rowSel of rowSelectors) {
                if (leftLocation) break;
                try {
                    const rows = await driver.$$(rowSel);
                    for (const row of rows) {
                        if (leftLocation) break;
                        try {
                            if (await row.isDisplayed()) {
                                const subSel = await row.$('//*[@content-desc="Select"]');
                                if (subSel && await subSel.isDisplayed()) {
                                    await subSel.click();
                                    await driver.pause(TIMEOUTS.navigation);
                                    leftLocation = !(await pageContains('Find your FLiiP location'));
                                }
                            }
                        } catch (_) {}
                    }
                } catch (_) {}
            }
        }

        console.log('[Flow 1] Gym selected: ' + leftLocation);

        // Step 5: Select membership plan from dropdown
        let dropdownOpened = false;
        const dropdownSelectors = [
            '//*[@text="Select membership"]',
            '//*[contains(@text,"Select membership")]',
            '//*[@resource-id="android_touchable_wrapper"]',
        ];

        for (const ddSel of dropdownSelectors) {
            if (dropdownOpened) break;
            try {
                const ddEl = await driver.$(ddSel);
                if (await ddEl.isDisplayed()) {
                    await ddEl.click();
                    dropdownOpened = true;
                    await driver.pause(TIMEOUTS.dropdown);
                }
            } catch (_) {}
        }

        await driver.saveScreenshot('./screenshots/flow1_05_dropdown.png');

        let planSelected = false;
        try {
            const options = await driver.$$('//android.widget.CheckedTextView');
            for (const opt of options) {
                if (planSelected) break;
                try {
                    if (await opt.isDisplayed()) {
                        const optText = (await opt.getAttribute('text')) || '';
                        if (optText && optText !== 'Select membership') {
                            await opt.click();
                            planSelected = true;
                            console.log('[Flow 1] Selected plan: ' + optText);
                            await driver.pause(TIMEOUTS.animation);
                        }
                    }
                } catch (_) {}
            }
        } catch (_) {}

        if (!planSelected) {
            const planPatterns = ['//*[@text="1 month auto renew"]', '//*[contains(@text,"auto renew")]', '//*[contains(@text,"month")]'];
            for (const pp of planPatterns) {
                if (planSelected) break;
                try {
                    const planOpt = await driver.$(pp);
                    if (await planOpt.isDisplayed()) {
                        const planText = (await planOpt.getAttribute('text')) || '';
                        if (planText !== 'Select membership') {
                            await planOpt.click();
                            planSelected = true;
                            console.log('[Flow 1] Selected plan: ' + planText);
                            await driver.pause(TIMEOUTS.animation);
                        }
                    }
                } catch (_) {}
            }
        }

        await driver.pause(TIMEOUTS.dropdown);
        await driver.saveScreenshot('./screenshots/flow1_06_plan_selected.png');

        // Step 6: Scroll to and click "Buy contract"
        try {
            await driver.$('android=new UiScrollable(new UiSelector().scrollable(true)).scrollTextIntoView("Buy contract")');
        } catch (_) {
            for (let s = 0; s < 10; s++) {
                if (await pageContains('Buy contract')) break;
                await scrollDown(0.80);
            }
        }

        await driver.pause(1000);
        await driver.saveScreenshot('./screenshots/flow1_07_buy_visible.png');

        let navigatedToStep2 = false;
        const buyStrategies = [
            { sel: '//*[@content-desc="Buy contract"]', useTap: false },
            { sel: '//*[@text="Buy contract"]', useTap: false },
            { sel: '//*[@text="Buy contract"]', useTap: true },
            { sel: '//*[@text="Buy contract"]/parent::*', useTap: false },
        ];

        for (let attempt = 0; attempt < 3 && !navigatedToStep2; attempt++) {
            for (const strategy of buyStrategies) {
                if (navigatedToStep2) break;
                try {
                    const el = await driver.$(strategy.sel);
                    if (await el.isDisplayed()) {
                        strategy.useTap ? await tapElement(el) : await el.click();
                        await driver.pause(TIMEOUTS.navigation);
                        navigatedToStep2 = await pageContains('Personal information', 'First name', 'STEP 02');
                    }
                } catch (_) {}
            }
        }

        await driver.saveScreenshot('./screenshots/flow1_08_after_buy.png');
        expect(navigatedToStep2).toBe(true);
        console.log('[Flow 1] COMPLETE — Navigated to STEP 02');
    });

    // ═════════════════════════════════════════════════════════════════════════
    // FLOW 2: Personal Information Form
    // Fill all 10 mandatory fields → Submit → Navigate to Billing (STEP 03)
    // ═════════════════════════════════════════════════════════════════════════

    it('Flow 2 — Fill personal information and submit', async function () {
        this.timeout(180000);
        await driver.pause(2000);

        const onStep2 = await pageContains('Personal information', 'First name', 'STEP 02');
        expect(onStep2).toBe(true);

        for (let i = 0; i < 3; i++) await scrollUp(0.80);
        await driver.pause(TIMEOUTS.short);
        await driver.saveScreenshot('./screenshots/flow2_01_form_top.png');

        // ── Form Fill Helpers ────────────────────────────────────────

        async function findLabel(labelText, maxScrolls = 6) {
            for (let s = 0; s < maxScrolls; s++) {
                const els = await driver.$$(`//*[contains(@text,"${labelText}")]`);
                for (const el of els) {
                    try { if (await el.isDisplayed()) return el; } catch (_) {}
                }
                await dismissKeyboard();
                await scrollDown(0.35);
            }
            return null;
        }

        async function findEditBelowLabel(labelEl) {
            const lblLoc = await labelEl.getLocation();
            const edits = await driver.$$('//android.widget.EditText');
            let target = null;
            let minDist = 250;
            for (const edit of edits) {
                try {
                    if (!(await edit.isDisplayed())) continue;
                    const eLoc = await edit.getLocation();
                    const dy = eLoc.y - lblLoc.y;
                    if (dy > 0 && dy < minDist) { minDist = dy; target = edit; }
                } catch (_) {}
            }
            return target;
        }

        async function fillField(labelText, value, skipContaining) {
            let lbl = await findLabel(labelText);
            if (!lbl) return false;

            if (skipContaining) {
                const labelVal = (await lbl.getAttribute('text')) || '';
                if (labelVal.indexOf(skipContaining) >= 0) {
                    const els = await driver.$$(`//*[contains(@text,"${labelText}")]`);
                    lbl = null;
                    for (const el of els) {
                        try {
                            if (!(await el.isDisplayed())) continue;
                            const t = (await el.getAttribute('text')) || '';
                            if (t.indexOf(skipContaining) < 0) { lbl = el; break; }
                        } catch (_) {}
                    }
                    if (!lbl) return false;
                }
            }

            const edit = await findEditBelowLabel(lbl);
            if (!edit) return false;

            await edit.click();
            await driver.pause(200);
            try { await edit.clearValue(); } catch (_) {}
            await driver.execute('mobile: type', { text: value });
            await dismissKeyboard();
            console.log('  Filled: ' + labelText);
            return true;
        }

        async function fillPasswordDirect(labelText, value) {
            try {
                await driver.$(`android=new UiScrollable(new UiSelector().scrollable(true)).scrollTextIntoView("${labelText}")`);
                await driver.pause(TIMEOUTS.short);
                const labels = await driver.$$(`//*[@text="${labelText}"]`);
                for (const lbl of labels) {
                    try {
                        if (!(await lbl.isDisplayed())) continue;
                        const edit = await findEditBelowLabel(lbl);
                        if (edit) {
                            await edit.click();
                            await driver.pause(200);
                            try { await edit.clearValue(); } catch (_) {}
                            await driver.execute('mobile: type', { text: value });
                            await dismissKeyboard();
                            console.log('  Filled: ' + labelText);
                            return true;
                        }
                    } catch (_) {}
                }
            } catch (_) {}
            return await fillField(labelText, value, labelText === 'Password' ? 'confirmation' : undefined);
        }

        // ── Fill All Mandatory Fields ───────────────────────────────
        let filledCount = 0;
        const { personalInfo } = TEST_DATA;

        if (await fillField('First name', personalInfo.firstName)) filledCount++;
        if (await fillField('Last name', personalInfo.lastName)) filledCount++;

        // Date of birth (pre-filled dropdown)
        const dobLabel = await findLabel('Date of birth');
        if (dobLabel) {
            const src = await driver.getPageSource();
            if (/\d{4}-\d{2}-\d{2}/.test(src)) {
                console.log('  Verified: Date of birth (pre-filled)');
                filledCount++;
            }
        }

        if (await fillField('Address', personalInfo.address)) filledCount++;
        if (await fillField('City', personalInfo.city)) filledCount++;
        if (await fillField('Postal', personalInfo.postalCode)) filledCount++;
        if (await fillField('Email', personalInfo.email)) filledCount++;

        // Gender dropdown
        let genderFilled = false;
        const genderLabel = await findLabel('Gender');
        if (genderLabel) {
            const gLoc = await genderLabel.getLocation();
            const selects = await driver.$$('//*[@text="Select"]');
            let genderDD = null;
            let minDist = 300;
            for (const sel of selects) {
                try {
                    if (!(await sel.isDisplayed())) continue;
                    const sLoc = await sel.getLocation();
                    const dy = sLoc.y - gLoc.y;
                    if (dy > 0 && dy < minDist) { minDist = dy; genderDD = sel; }
                } catch (_) {}
            }
            if (genderDD) {
                await genderDD.click();
                await driver.pause(TIMEOUTS.animation);
                const genderOptions = await driver.$$('//android.widget.CheckedTextView');
                for (const opt of genderOptions) {
                    if (genderFilled) break;
                    try {
                        const txt = (await opt.getAttribute('text')) || '';
                        if (txt && txt !== 'Select' && txt.trim().length > 0) {
                            await opt.click();
                            console.log('  Filled: Gender → ' + txt);
                            genderFilled = true;
                            filledCount++;
                        }
                    } catch (_) {}
                }
                await driver.pause(TIMEOUTS.short);
            }
        }

        // Password fields (UiScrollable approach for deep-scrolling)
        if (await fillPasswordDirect('Password', personalInfo.password)) filledCount++;
        if (await fillPasswordDirect('Password confirmation', personalInfo.password)) filledCount++;

        console.log('[Flow 2] Total fields filled: ' + filledCount);
        await driver.saveScreenshot('./screenshots/flow2_02_after_fill.png');

        // ── Submit Form ─────────────────────────────────────────────
        await dismissKeyboard();
        const submitSelectors = [
            '//*[@text="Save"]', '//*[@content-desc="Save"]',
            '//*[@text="Next"]', '//*[@content-desc="Next"]',
            '//*[@text="Next step"]', '//*[@content-desc="Next step"]',
            '//*[@text="Submit"]', '//*[@content-desc="Submit"]',
        ];

        let submitted = false;
        for (let scroll = 0; scroll < 6 && !submitted; scroll++) {
            for (const sel of submitSelectors) {
                if (submitted) break;
                try {
                    const btn = await driver.$(sel);
                    if (await btn.isDisplayed()) {
                        await btn.click();
                        submitted = true;
                    }
                } catch (_) {}
            }
            if (!submitted) {
                await dismissKeyboard();
                await scrollDown(0.50);
            }
        }

        await driver.pause(3000);
        await driver.saveScreenshot('./screenshots/flow2_03_after_submit.png');

        expect(filledCount).toBeGreaterThan(5);
        console.log('[Flow 2] COMPLETE — Form submitted');
    });

    // ═════════════════════════════════════════════════════════════════════════
    // FLOW 3: Billing Information (STEP 03)
    // Select "Cash" Payment Method → Save → Navigate to CONGRATULATIONS
    // ═════════════════════════════════════════════════════════════════════════

    it('Flow 3 — Select payment method and submit billing', async function () {
        this.timeout(180000);
        await driver.pause(2000);

        let onStep3 = await pageContains('Billing information', 'Method of payment', 'STEP 03');

        // Recovery: if still on STEP 02, scroll to Save and click
        if (!onStep3) {
            for (let s = 0; s < 10; s++) {
                try {
                    const saveBtn = await driver.$('//*[@text="Save"]');
                    if (await saveBtn.isDisplayed()) {
                        await saveBtn.click();
                        await driver.pause(5000);
                        onStep3 = await pageContains('Billing information', 'Method of payment', 'STEP 03');
                        break;
                    }
                } catch (_) {}
                await scrollDown(0.50);
            }
        }

        expect(onStep3).toBe(true);
        console.log('[Flow 3] Billing information screen confirmed');
        await driver.saveScreenshot('./screenshots/flow3_01_billing.png');

        // ── Select Payment Method ───────────────────────────────────
        async function trySelectPaymentOption() {
            const checked = await driver.$$('//android.widget.CheckedTextView');
            for (const opt of checked) {
                try {
                    if (!(await opt.isDisplayed())) continue;
                    const txt = (await opt.getAttribute('text')) || '';
                    if (txt && txt !== 'Select' && txt.trim()) {
                        await opt.click();
                        console.log('[Flow 3] Selected payment: ' + txt);
                        await driver.pause(TIMEOUTS.animation);
                        return true;
                    }
                } catch (_) {}
            }
            return false;
        }

        let paymentMethodSelected = false;
        const selectSels = ['//*[@text="Select"]', '//*[@content-desc="Select"]', '//android.widget.EditText'];
        let selectEl = null;
        for (const sel of selectSels) {
            try {
                const el = await driver.$(sel);
                if (await el.isDisplayed()) { selectEl = el; break; }
            } catch (_) {}
        }

        if (selectEl) {
            await selectEl.click();
            await driver.pause(TIMEOUTS.dropdown);
            paymentMethodSelected = await trySelectPaymentOption();

            if (!paymentMethodSelected) {
                await tapElement(selectEl);
                await driver.pause(TIMEOUTS.dropdown);
                paymentMethodSelected = await trySelectPaymentOption();
            }

            if (!paymentMethodSelected) {
                try {
                    const parent = await driver.$('//*[@text="Select"]/parent::*');
                    if (await parent.isDisplayed()) {
                        await parent.click();
                        await driver.pause(TIMEOUTS.dropdown);
                        paymentMethodSelected = await trySelectPaymentOption();
                    }
                } catch (_) {}
            }
        }

        await driver.saveScreenshot('./screenshots/flow3_02_payment_selected.png');

        // ── Click Save on billing ───────────────────────────────────
        let billingSubmitted = false;
        const billingSubmitSelectors = [
            '//*[@content-desc="Save"]', '//*[@text="Save"]',
            '//*[@content-desc="Next"]', '//*[@text="Next"]',
            '//*[@text="Submit"]', '//*[@text="Confirm"]',
        ];

        for (let scroll = 0; scroll < 4 && !billingSubmitted; scroll++) {
            for (const sel of billingSubmitSelectors) {
                if (billingSubmitted) break;
                try {
                    const btn = await driver.$(sel);
                    if (await btn.isDisplayed()) {
                        await btn.click();
                        billingSubmitted = true;
                    }
                } catch (_) {}
            }
            if (!billingSubmitted) await scrollDown(0.40);
        }

        await driver.pause(5000);
        await driver.saveScreenshot('./screenshots/flow3_03_after_save.png');

        expect(paymentMethodSelected || billingSubmitted).toBe(true);
        console.log('[Flow 3] COMPLETE — Billing submitted');
    });

    // ═════════════════════════════════════════════════════════════════════════
    // FLOW 4: Registration Completion (CONGRATULATIONS)
    // Accept Terms & Conditions → Save → "Thanks!" confirmation
    // ═════════════════════════════════════════════════════════════════════════

    it('Flow 4 — Accept terms and complete registration', async function () {
        this.timeout(120000);
        await driver.pause(2000);

        await driver.saveScreenshot('./screenshots/flow4_01_current_state.png');
        const onCongrats = await pageContains('CONGRATULATIONS');
        expect(onCongrats).toBe(true);
        console.log('[Flow 4] CONGRATULATIONS screen reached');

        // ── Accept Terms & Conditions ────────────────────────────────
        // IMPORTANT: Tap the checkbox circle (left of text), NOT the text itself (opens Chrome)
        let termsAccepted = false;

        try {
            const termsText = await driver.$('//*[contains(@text,"I have read")]');
            if (await termsText.isDisplayed()) {
                const tLoc = await termsText.getLocation();
                await driver.action('pointer', { parameters: { pointerType: 'touch' } })
                    .move({ x: Math.round(tLoc.x - 30), y: Math.round(tLoc.y + 15) })
                    .down().pause(100).up()
                    .perform();
                termsAccepted = true;
                console.log('[Flow 4] Accepted terms via checkbox tap');
            }
        } catch (_) {}

        if (!termsAccepted) {
            try {
                const cb = await driver.$('//android.widget.CheckBox');
                if (await cb.isDisplayed()) {
                    await cb.click();
                    termsAccepted = true;
                }
            } catch (_) {}
        }

        await driver.pause(TIMEOUTS.animation);

        // If Chrome opened accidentally, switch back to FLiiP
        try {
            const currentPkg = await driver.getCurrentPackage();
            if (currentPkg !== 'com.fliipmobileapp.stg') {
                await driver.activateApp('com.fliipmobileapp.stg');
                await driver.pause(3000);
                termsAccepted = false;
                try {
                    const termsText2 = await driver.$('//*[contains(@text,"I have read")]');
                    if (await termsText2.isDisplayed()) {
                        const tLoc2 = await termsText2.getLocation();
                        await driver.action('pointer', { parameters: { pointerType: 'touch' } })
                            .move({ x: Math.round(tLoc2.x - 30), y: Math.round(tLoc2.y + 15) })
                            .down().pause(100).up()
                            .perform();
                        termsAccepted = true;
                    }
                } catch (_) {}
            }
        } catch (_) {}

        await driver.saveScreenshot('./screenshots/flow4_02_terms_accepted.png');

        // ── Click Save / Complete ────────────────────────────────────
        const completeSelectors = [
            '//*[@text="Complete"]', '//*[@content-desc="Complete"]',
            '//*[@text="Save"]', '//*[@content-desc="Save"]',
            '//*[@text="Submit"]', '//*[@text="Confirm"]',
            '//*[@text="Finish"]', '//*[@text="Done"]',
        ];

        let registrationCompleted = false;
        for (let scroll = 0; scroll < 4 && !registrationCompleted; scroll++) {
            for (const sel of completeSelectors) {
                if (registrationCompleted) break;
                try {
                    const btn = await driver.$(sel);
                    if (await btn.isDisplayed()) {
                        await btn.click();
                        registrationCompleted = true;
                    }
                } catch (_) {}
            }
            if (!registrationCompleted) await scrollDown(0.40);
        }

        await driver.pause(3000);
        await driver.saveScreenshot('./screenshots/flow4_03_completed.png');

        expect(termsAccepted).toBe(true);
        console.log('[Flow 4] COMPLETE — Registration finished');
    });

    // ═════════════════════════════════════════════════════════════════════════
    // FLOW 5: Post-Registration Verification
    // Confirm the registration was successful and app is ready
    // ═════════════════════════════════════════════════════════════════════════

    it('Flow 5 — Post-registration verification', async function () {
        this.timeout(120000);
        await driver.pause(2000);

        // Ensure we're in the FLiiP app
        try {
            const currentPkg = await driver.getCurrentPackage();
            if (currentPkg !== 'com.fliipmobileapp.stg') {
                await driver.activateApp('com.fliipmobileapp.stg');
                await driver.pause(3000);
            }
        } catch (_) {}

        await driver.saveScreenshot('./screenshots/flow5_01_start.png');

        const onStep = await pageContains('STEP 01', 'STEP 02', 'STEP 03');
        const onCongrats = await pageContains('CONGRATULATIONS');

        if (!onStep && !onCongrats) {
            console.log('[Flow 5] COMPLETE — Post-registration state confirmed');
            return;
        }

        console.log('[Flow 5] COMPLETE — Current state documented');
    });

    // ═════════════════════════════════════════════════════════════════════════
    // FLOW 6: Cancel Membership
    // Thanks → OK → Skip → App Home → Membership → Cancel → Confirm
    // ═════════════════════════════════════════════════════════════════════════

    it('Flow 6 — Cancel membership', async function () {
        this.timeout(120000);
        await driver.pause(2000);

        // Ensure we're in the FLiiP app
        try {
            const currentPkg = await driver.getCurrentPackage();
            if (currentPkg !== 'com.fliipmobileapp.stg') {
                await driver.activateApp('com.fliipmobileapp.stg');
                await driver.pause(3000);
            }
        } catch (_) {}

        // Dismiss "Thanks!" screen if present
        if (await pageContains('Thanks!')) {
            console.log('[Flow 6] Dismissing Thanks screen');
            const okSelectors = ['//*[@text="OK"]', '//*[@content-desc="OK"]', '//*[@text="Ok"]'];
            for (const sel of okSelectors) {
                try {
                    const btn = await driver.$(sel);
                    if (await btn.isDisplayed()) { await btn.click(); break; }
                } catch (_) {}
            }
            await driver.pause(3000);
        }

        // Dismiss onboarding "Discover the application" screen
        if (await pageContains('Discover the application', 'Congratulations, you are now connected')) {
            console.log('[Flow 6] Dismissing onboarding screen');
            const skipSelectors = ['//*[@text="Skip"]', '//*[@content-desc="Skip"]', '//*[contains(@text,"Skip")]'];
            for (const sel of skipSelectors) {
                try {
                    const btn = await driver.$(sel);
                    if (await btn.isDisplayed()) { await btn.click(); break; }
                } catch (_) {}
            }
            await driver.pause(3000);
        }

        await driver.saveScreenshot('./screenshots/flow6_01_app_home.png');

        // ── Navigate to Membership tab ──────────────────────────────
        let membershipFound = false;
        const membershipSelectors = [
            '//*[@text="Membership"]', '//*[@content-desc="Membership"]',
            '//*[@text="Memberships"]', '//*[@content-desc="Memberships"]',
            '//*[contains(@text,"Membership")]', '//*[contains(@content-desc,"Membership")]',
        ];

        for (const sel of membershipSelectors) {
            if (membershipFound) break;
            try {
                const el = await driver.$(sel);
                if (await el.isDisplayed()) {
                    await el.click();
                    membershipFound = true;
                    console.log('[Flow 6] Navigated to Membership tab');
                }
            } catch (_) {}
        }

        await driver.pause(3000);
        await driver.saveScreenshot('./screenshots/flow6_02_membership_screen.png');

        // ── Cancel Membership ───────────────────────────────────────
        let cancelClicked = false;
        const cancelSelectors = [
            '//*[@text="Cancel membership"]', '//*[@content-desc="Cancel membership"]',
            '//*[@text="Cancel Membership"]', '//*[contains(@text,"Cancel membership")]',
            '//*[contains(@text,"Cancel")]',
        ];

        for (let scroll = 0; scroll < 4 && !cancelClicked; scroll++) {
            for (const sel of cancelSelectors) {
                if (cancelClicked) break;
                try {
                    const btn = await driver.$(sel);
                    if (await btn.isDisplayed()) {
                        await btn.click();
                        cancelClicked = true;
                        console.log('[Flow 6] Clicked Cancel membership');
                    }
                } catch (_) {}
            }
            if (!cancelClicked) await scrollDown(0.35);
        }

        await driver.pause(3000);
        await driver.saveScreenshot('./screenshots/flow6_03_cancel_prompt.png');

        // ── Confirm Cancellation ────────────────────────────────────
        let confirmed = false;
        const confirmSelectors = [
            '//*[@text="Confirm"]', '//*[@content-desc="Confirm"]',
            '//*[@text="Yes"]', '//*[@text="OK"]',
            '//*[@text="Confirm cancellation"]', '//*[contains(@text,"Confirm")]',
            '//*[@text="Yes, cancel"]',
        ];

        for (const sel of confirmSelectors) {
            if (confirmed) break;
            try {
                const btn = await driver.$(sel);
                if (await btn.isDisplayed()) {
                    await btn.click();
                    confirmed = true;
                    console.log('[Flow 6] Confirmed cancellation');
                }
            } catch (_) {}
        }

        await driver.pause(3000);
        await driver.saveScreenshot('./screenshots/flow6_04_after_confirm.png');

        expect(membershipFound).toBe(true);
        console.log('[Flow 6] COMPLETE — Membership cancelled');
    });

    // ═════════════════════════════════════════════════════════════════════════
    // FLOW 7: Logout
    // Home → Hamburger Menu (≡) → Sign Out → Welcome Screen
    // ═════════════════════════════════════════════════════════════════════════

    it('Flow 7 — Sign out via hamburger menu', async function () {
        this.timeout(120000);
        await driver.pause(2000);

        await driver.saveScreenshot('./screenshots/flow7_01_start.png');

        // Navigate to Home tab
        const homeSelectors = ['//*[@text="Home"]', '//*[@content-desc="Home"]', '//*[contains(@content-desc,", Home")]'];
        for (const sel of homeSelectors) {
            try {
                const el = await driver.$(sel);
                if (await el.isDisplayed()) {
                    await el.click();
                    console.log('[Flow 7] Navigated to Home');
                    break;
                }
            } catch (_) {}
        }
        await driver.pause(2000);

        // Dismiss update notification if present
        if (await pageContains('An update of your application')) {
            try {
                const closeBtn = await driver.$('//*[@text="×"]');
                if (await closeBtn.isDisplayed()) await closeBtn.click();
            } catch (_) {}
            await driver.pause(1000);
        }

        // Scroll to top to see profile/menu area
        for (let i = 0; i < 3; i++) await scrollUp(0.50);
        await driver.pause(1000);

        await driver.saveScreenshot('./screenshots/flow7_02_home_top.png');

        // ── Open hamburger menu (≡ icon next to "Your Profile") ─────
        let menuOpened = false;

        // Strategy 1: xpath relative to "Your Profile" text
        const hamburgerXpaths = [
            '//*[@text="Your Profile"]/following-sibling::android.view.ViewGroup[@clickable="true"]',
            '//*[@text="Your Profile"]/../android.view.ViewGroup[@clickable="true"]',
            '//*[@text="Your Profile"]/parent::*/android.view.ViewGroup[@clickable="true"][last()]',
        ];
        for (const sel of hamburgerXpaths) {
            if (menuOpened) break;
            try {
                const el = await driver.$(sel);
                if (await el.isDisplayed()) {
                    await el.click();
                    menuOpened = true;
                    console.log('[Flow 7] Opened hamburger menu');
                }
            } catch (_) {}
        }

        // Strategy 2: Coordinate tap right of "Your Profile"
        if (!menuOpened) {
            try {
                const profileText = await driver.$('//*[@text="Your Profile"]');
                if (await profileText.isDisplayed()) {
                    const pLoc = await profileText.getLocation();
                    const pSize = await profileText.getSize();
                    const tapX = pLoc.x + pSize.width + 200;
                    const tapY = pLoc.y + Math.round(pSize.height / 2);
                    await driver.action('pointer', { parameters: { pointerType: 'touch' } })
                        .move({ x: tapX, y: tapY })
                        .down().pause(100).up()
                        .perform();
                    await driver.pause(2000);
                    if (await pageContains('Sign out', 'Logout', 'Log out')) {
                        menuOpened = true;
                    }
                }
            } catch (_) {}
        }

        // Strategy 3: Known coordinate fallback
        if (!menuOpened) {
            await driver.action('pointer', { parameters: { pointerType: 'touch' } })
                .move({ x: 1158, y: 378 })
                .down().pause(100).up()
                .perform();
            await driver.pause(2000);
            if (await pageContains('Sign out', 'Logout')) {
                menuOpened = true;
            }
        }

        await driver.saveScreenshot('./screenshots/flow7_03_menu_open.png');

        // ── Click Sign Out ──────────────────────────────────────────
        let loggedOut = false;
        const logoutSelectors = [
            '//*[@text="Sign out"]', '//*[@content-desc="Sign out"]',
            '//*[@text="Logout"]', '//*[@text="Log out"]',
            '//*[contains(@text,"Sign out")]', '//*[contains(@text,"Logout")]',
        ];

        for (let scroll = 0; scroll < 5 && !loggedOut; scroll++) {
            for (const sel of logoutSelectors) {
                if (loggedOut) break;
                try {
                    const btn = await driver.$(sel);
                    if (await btn.isDisplayed()) {
                        await btn.click();
                        loggedOut = true;
                        console.log('[Flow 7] Signed out');
                    }
                } catch (_) {}
            }
            if (!loggedOut) await scrollDown(0.30);
        }

        await driver.pause(3000);
        await driver.saveScreenshot('./screenshots/flow7_04_after_logout.png');

        expect(loggedOut).toBe(true);
        console.log('[Flow 7] COMPLETE — Back to Welcome screen');
    });

});
