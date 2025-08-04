import { test, expect } from "@playwright/test";
import { EquipmentListPage } from "../../pages/equipmentListPage";
import {
  createEquipmentViaAPI,
  getEquipmentCountViaAPI,
} from "../../helpers/apiHelper";

test.describe("Equipment List Page Tests", () => {
  test.describe.configure({ mode: 'parallel' }); 

  let listPage: EquipmentListPage;

  test.beforeAll(async () => {
    console.log('Setup before all Equipment List Page Tests');
  });

  test.afterAll(async () => {
    console.log('Completed all Equipment List Page tests');
  });

  test.beforeEach(async ({ page }) => {
    listPage = new EquipmentListPage(page);
    await listPage.goto();
    await expect(page.getByRole('heading', { name: 'Equipment Status Tracker' })).toBeVisible();
  });

  test.afterEach(async ({}, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      console.warn(`Test failed: ${testInfo.title}`);
    } else {
      console.log(`Test passed: ${testInfo.title}`);
    }
  });

  test("Validate core UI elements and heading", async () => {
    await listPage.validateCoreUIElements();
  });

  test("Validate equipment count matches API", async ({ request }) => {
    await listPage.validateCoreUIElements();
    const expectedCount = await getEquipmentCountViaAPI(request);
    await listPage.validateCountMatchesAPI(expectedCount);
  });

  test("Validate status badges and equipment content", async () => {
    const rows = await listPage.getEquipmentRows();
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);
      await listPage.validateEquipmentRowContent(row);
    }
  });

  test("Validate Refresh button and equipment reloading", async () => {
    const before = await listPage.getEquipmentCountFromUI();
    await listPage.refreshButton.click();
    await listPage.page.waitForSelector("table tbody tr");
    const after = await listPage.getEquipmentCountFromUI();
    expect(after).toBe(before); // Expect same count if backend unchanged
  });

  test("Add equipment via API and validate presence in UI after refresh", async ({ request }) => {
    const equipmentName = `Excavator QA ${Date.now()}`;
    const payload = {
      name: equipmentName,
      status: "Active",
      location: "Site A",
    } as const;

    const response = await createEquipmentViaAPI(request, payload);
    const equipmentId = response.data.id;

    await listPage.refreshButton.click();
    await listPage.page.waitForSelector(`text=${equipmentName}`);

    const newRow = await listPage.findRowByEquipmentName(equipmentName);
    expect(newRow).not.toBeNull();

    if (newRow) {
      await expect(newRow.locator("td:nth-child(2)")).toHaveText(payload.location);
      await expect(newRow.locator("td:nth-child(3) >> span")).toHaveText(payload.status);
    }

    // Optional cleanup: await deleteEquipmentViaAPI(request, equipmentId);
  });
});
