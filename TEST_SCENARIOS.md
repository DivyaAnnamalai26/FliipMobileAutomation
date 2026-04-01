# FLiiP Mobile App — Test Scenarios

> **Phase 1 (Automated):** 7 flows — ✅ All passing  
> **Phase 2 (Planned):** 35 new scenarios listed below

---

## Phase 1 — Currently Automated ✅

| # | Flow | Description | Status |
|---|------|-------------|--------|
| 1 | Flow 1 | Welcome → Register → Search Gym → Membership → Buy Contract | ✅ |
| 2 | Flow 2 | Fill 10 mandatory personal info fields → Save | ✅ |
| 3 | Flow 3 | Select "Cash" payment → Save billing | ✅ |
| 4 | Flow 4 | Accept terms checkbox → Complete registration | ✅ |
| 5 | Flow 5 | Post-registration state verification | ✅ |
| 6 | Flow 6 | OK → Skip → Membership → Cancel → Confirm cancellation | ✅ |
| 7 | Flow 7 | Home → Hamburger ≡ → Sign Out → Welcome | ✅ |

---

## Phase 2 — Scenarios to Automate

### A. Login Flow (Priority: High)

| # | Scenario | Steps | Expected Result |
|---|----------|-------|-----------------|
| 8 | Login with valid credentials | Welcome → Login → Enter email/password → Submit | Navigates to App Home with "Your Profile" |
| 9 | Login with invalid credentials | Welcome → Login → Enter wrong email/password → Submit | Error message displayed |
| 10 | Login with empty fields | Welcome → Login → Leave fields blank → Submit | Validation error shown |

### B. Alternative Payment Methods (Priority: High)

| # | Scenario | Steps | Expected Result |
|---|----------|-------|-----------------|
| 11 | Pay with Credit Card | STEP 03 → Select "Credit card" → Fill card number, expiry, CVV, holder → Save | Navigates to CONGRATULATIONS |
| 12 | Pay with Direct Debit | STEP 03 → Select "Direct Debit" → Fill bank details → Save | Navigates to CONGRATULATIONS |

### C. Form Validation — Personal Information (Priority: High)

| # | Scenario | Steps | Expected Result |
|---|----------|-------|-----------------|
| 13 | Submit with empty required fields | STEP 02 → Leave all fields blank → Tap Save | Validation errors for each required field |
| 14 | Invalid email format | STEP 02 → Enter "notanemail" in Email → Save | Email validation error displayed |
| 15 | Password mismatch | STEP 02 → Enter "Test@1234" in Password, "Different@1" in Confirmation → Save | Password mismatch error |
| 16 | Weak password | STEP 02 → Enter "123" in Password → Save | Password strength error |
| 17 | Invalid postal code | STEP 02 → Enter "XXXXX" in Postal code → Save | Postal code validation error |

### D. Gym Search & Selection (Priority: Medium)

| # | Scenario | Steps | Expected Result |
|---|----------|-------|-----------------|
| 18 | Search with no results | Location screen → Type "ZZZZZ" → Wait | No results / empty state shown |
| 19 | Select a different gym | Location screen → Search different gym → Select | Contract screen loads for that gym |
| 20 | Search with partial match | Location screen → Type single letter "C" | Multiple matching gyms displayed |

### E. Contract / Membership Plan (Priority: Medium)

| # | Scenario | Steps | Expected Result |
|---|----------|-------|-----------------|
| 21 | Select different membership plan | STEP 01 → Open dropdown → Pick a different plan | Price and details update |
| 22 | Change plan after selection | STEP 01 → Select plan A → Reopen dropdown → Select plan B | Details reflect plan B |
| 23 | Verify contract details | STEP 01 → Select plan → Read displayed info | Price, duration, class limits shown correctly |

### F. Navigation & Back Flow (Priority: Medium)

| # | Scenario | Steps | Expected Result |
|---|----------|-------|-----------------|
| 24 | Previous step: STEP 02 → STEP 01 | STEP 02 → Tap "Previous step" | Returns to contract selection (STEP 01) |
| 25 | Previous step: STEP 03 → STEP 02 | STEP 03 → Tap "Previous step" | Returns to personal info (STEP 02) with data preserved |
| 26 | Previous step: CONGRATULATIONS → STEP 03 | CONGRATULATIONS → Tap "Previous step" | Returns to billing (STEP 03) |
| 27 | Android back button | Press hardware back at each step | Expected navigation behavior |

### G. Terms & Conditions (Priority: Medium)

| # | Scenario | Steps | Expected Result |
|---|----------|-------|-----------------|
| 28 | Submit without accepting terms | CONGRATULATIONS → Tap Save without checking checkbox | Error or Save button disabled |
| 29 | Open terms link in browser | CONGRATULATIONS → Tap terms text link | Chrome opens with terms page |
| 30 | Return from terms link | After Chrome opens → Switch back to FLiiP app | App state preserved on CONGRATULATIONS |

### H. Onboarding (Priority: Low)

| # | Scenario | Steps | Expected Result |
|---|----------|-------|-----------------|
| 31 | Complete onboarding slides | "Discover the application" → Swipe through all slides | Reaches App Home after last slide |
| 32 | Verify profile on Home | After registration → Check Home screen | Profile name and gym name displayed |

### I. Membership Management (Priority: Medium)

| # | Scenario | Steps | Expected Result |
|---|----------|-------|-----------------|
| 33 | View membership details | Membership tab → Read displayed info | Plan name, status, gym name shown |
| 34 | Dismiss cancel confirmation | Membership → Cancel → Tap "No" / dismiss prompt | Membership remains active |
| 35 | Re-register after cancellation | Cancel + Sign out → Register again with new email | Full registration completes |

### J. Hamburger Menu / Side Drawer (Priority: Low)

| # | Scenario | Steps | Expected Result |
|---|----------|-------|-----------------|
| 36 | Verify all menu items | Home → Tap ≡ menu | All items visible (Profile, Settings, Sign out, etc.) |
| 37 | Navigate to Profile | ≡ menu → Tap Profile | Profile screen loads |
| 38 | Navigate to Settings | ≡ menu → Tap Settings | Settings screen loads |

### K. Edge Cases & Resilience (Priority: Low)

| # | Scenario | Steps | Expected Result |
|---|----------|-------|-----------------|
| 39 | App background during registration | STEP 02 → Background app → Resume | Form data preserved |
| 40 | Network interruption | Disable wifi during Save action | Error handling / retry shown |
| 41 | Double-tap on buttons | Double-tap "Buy contract" or "Save" | No duplicate submission |
| 42 | Keyboard doesn't obscure fields | STEP 02 → Tap each field → Check visibility | Field visible above keyboard |

---

## Priority Summary

| Priority | Categories | Scenarios | Recommended Phase |
|----------|-----------|-----------|-------------------|
| **High** | Login, Alt Payments, Form Validation | #8–#17 (10) | Phase 2A |
| **Medium** | Gym Search, Contracts, Navigation, Terms, Membership | #18–#30, #33–#35 (16) | Phase 2B |
| **Low** | Onboarding, Side Drawer, Edge Cases | #31–#32, #36–#42 (9) | Phase 2C |

## Total Coverage

```
Phase 1 (Done):     7 automated flows
Phase 2 (Planned): 35 new scenarios
─────────────────────────────────
Total:             42 test scenarios
```
