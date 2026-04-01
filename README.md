# FLiiP Mobile App — E2E Test Automation

Automated end-to-end testing for the **FLiiP gym membership app** using **Appium + WebDriverIO + Mocha** in JavaScript.

## Tech Stack

| Tool | Purpose |
|------|---------|
| **Appium** | Mobile automation server (UiAutomator2 driver) |
| **WebDriverIO** | Test runner with first-class Appium integration |
| **Mocha** | BDD test framework (describe/it) |
| **JavaScript** | Test language (same as the React Native app) |

## What It Tests

Complete membership lifecycle — **7 sequential E2E flows**:

| Flow | Description |
|------|-------------|
| **Flow 1** | Welcome → Register → Search Gym → Select Membership → Buy Contract |
| **Flow 2** | Fill 10 mandatory personal info fields → Submit |
| **Flow 3** | Select "Cash" payment method → Submit billing |
| **Flow 4** | Accept terms & conditions checkbox → Complete registration |
| **Flow 5** | Post-registration state verification |
| **Flow 6** | Navigate to Membership → Cancel → Confirm cancellation |
| **Flow 7** | Open hamburger menu → Sign out → Back to Welcome |

## Setup Instructions

### Prerequisites

- **Node.js** 18+ (`node -v`)
- **Java JDK** 11+ (`java -version`)
- **Android SDK** with emulator (`emulator-5554`)
- **Android emulator** running (`adb devices`)

### Installation

```bash
# 1. Clone and install
cd Mobile_Automation
npm install

# 2. Start Android emulator (if not running)
emulator -avd <your_avd_name> &

# 3. Verify emulator is connected
adb devices
```

### Run Tests

```bash
export ANDROID_HOME=~/Library/Android/sdk && npm run wdio
```

### Expected Output

```
[Flow 1] Welcome screen loaded
[Flow 1] COMPLETE — Navigated to STEP 02
[Flow 2] Total fields filled: 10
[Flow 2] COMPLETE — Form submitted
[Flow 3] Selected payment: Cash
[Flow 3] COMPLETE — Billing submitted
[Flow 4] COMPLETE — Registration finished
[Flow 5] COMPLETE — Post-registration state confirmed
[Flow 6] COMPLETE — Membership cancelled
[Flow 7] COMPLETE — Back to Welcome screen

  7 passing (~2m 45s)
```

## Project Structure

```
├── test/specs/
│   └── comprehensive.e2e.js    # Main test suite (7 E2E flows)
├── screenshots/                 # Auto-captured at every step + on failure
├── src_code/
│   └── app-staging-2.0.6_28.apk
├── .github/workflows/
│   └── e2e-tests.yml           # GitHub Actions CI/CD pipeline
├── FLOWCHART.md                 # Business flow diagram (Mermaid)
├── TEST_SCENARIOS.md            # Full test scenario inventory (42 scenarios)
├── wdio.conf.js                 # WebDriverIO + Appium configuration
└── package.json
```

## Key Technical Decisions

| Challenge | Solution |
|-----------|----------|
| React Native elements lack resource-ids | Label-based field location using Y-coordinate proximity |
| Dropdowns are native Android Spinners | Select via `CheckedTextView` elements |
| Deep form fields not visible | `UiScrollable(scrollTextIntoView)` for password fields |
| Terms checkbox click opens Chrome | Coordinate-based tap on checkbox circle, left of text |
| Hamburger menu icon has no identifiers | XPath `following-sibling` relative to "Your Profile" text |
| Timing issues with animations | Named timeout constants; multi-strategy retry selectors |

## CI/CD

GitHub Actions workflow at `.github/workflows/e2e-tests.yml` — runs on push to main, uploads screenshots as artifacts.
