# 🎭 Equipment Status Tracker UI Automation Framework

A unified testing framework using **Playwright** for API and UI tests, supporting cross-browser testing, dynamic input data and allure reporting.

---

## 🚀 Features

### ✅ Core Testing

- UI Testing with Page Object Model (POM)
- Centralized test data via `testdata.json`
- Reusable helpers: `apiHelper`, `timeUtils`, and `statusBadgeHelper.ts`
- Dynamic environment support using `.env` and CI variables

---

## 🔁 Project Structure

```
equipment-tracket-web-automation-tests/
├── testdata/                # ✅ Input data for tests (credentials, equipment details, etc.)
│   └── testdata.json
├── tests/
│   ├── api/                 # API tests (e.g., /v1/auth/sso)
│   └── e2e/                 # UI tests (addEquipment, equipmentList, etc.)
├── pages/                   # Page Object Model classes
├── utils/                   # Helpers like API
├── .env                     # Environment-specific URLs and keys
├── playwright.config.ts     # Playwright multi-project config
├── package.json
```

---

## 🧪 Test Data Management

### 📄 `testdata/testdata.json`

Stores input data for API and UI tests:

```json
{
  "namePrefix": "Excavator QA",
  "status": "Active",
  "location": "Site A",
  "updatedStatus": "Under Maintenance",
  "invalid": {
    "empty": "",
    "whitespace": "   ",
    "scriptInjection": "<script>alert('x')</script>"
  },
  "existingEquipment": {
    "name": "Excavator CAT 320",
    "id": 1,
    "expectedHistory": [
      {
        "from": "Idle",
        "to": "Active",
        "changedBy": "Operator John",
        "timestamp": "1/15/2024, 2:30:00 PM"
      },
      {
        "from": "Under Maintenance",
        "to": "Idle",
        "changedBy": "Technician Mike",
        "timestamp": "1/14/2024, 6:20:00 PM"
      }
    ]
  }
}
```

---

## 🔧 Scripts

```bash
npm install             # Install dependencies
npm run test            # Run all tests (UI + API)
npm run report          # Open HTML test report
npm run allure:generate # Generate Allure report
npm run allure:open     # Open the Allure report
```

---

## 📊 Reports

- 📁 Generates reports under `playwright-report/`
- Allure reports created under `allure-report/`
- 💾 Available as pipeline artifacts in Bitbucket

---

## 🌐 Future Enhancements

- CI/CD support with GitHub Actions or Bitbucket Pipelines
