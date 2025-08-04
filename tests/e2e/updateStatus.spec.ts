import { test, expect, APIRequestContext } from "@playwright/test";
import { UpdateEquipmentStatusPage } from "../../pages/updateStatusPage";
import { EquipmentListPage } from "../../pages/equipmentListPage";
import { createEquipmentViaAPI } from "../../helpers/apiHelper";
import { assertValidTimestampAndUpdatedLater } from "../../helpers/timeUtils";
import testData from "../../testdata/testdata.json";
import { assertStatusBadgeColorAndText } from "../../helpers/statusBadgeHelper";

test.describe("Update Equipment Status Transitions", () => {
  test.describe.configure({ mode: 'parallel' });

  let pageObj: UpdateEquipmentStatusPage;
  let listPage: EquipmentListPage;

  test.beforeAll(() => {
    console.log("Setup before status transition tests");
  });

  test.afterAll(() => {
    console.log("Completed all status transition tests");
  });

  test.beforeEach(async ({ page }) => {
    listPage = new EquipmentListPage(page);
    pageObj = new UpdateEquipmentStatusPage(page);
    await listPage.goto();
    await expect(page.getByRole("heading", { name: "Equipment Status Tracker" })).toBeVisible();
  });

  test.afterEach(async ({}, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      console.warn(`Test failed: ${testInfo.title}`);
    } else {
      console.log(`Test passed: ${testInfo.title}`);
    }
  });

  // Reusable helper for transition validation
  async function testStatusTransition(
    request: APIRequestContext,
    initialStatus: "Active" | "Idle" | "Under Maintenance",
    targetStatus: "Active" | "Idle" | "Under Maintenance"
  ) {
    const equipmentName = `${testData.namePrefix} ${Date.now()}`;
    const payload = {
      name: equipmentName,
      status: initialStatus,
      location: testData.location,
    } as const;

    await createEquipmentViaAPI(request, payload);
    await listPage.refreshButton.click();
    await listPage.page.waitForSelector(`text=${equipmentName}`);

    const row = await listPage.findRowByEquipmentName(equipmentName);
    expect(row).not.toBeNull();

    const badge = row.locator("td:nth-child(3) >> span");
    const dropdown = await pageObj.getStatusDropdown(row);
    const lastUpdatedCell = await pageObj.getLastUpdatedCell(row);

    // Initial assertions
    await expect(badge).toHaveText(initialStatus);
    await expect(dropdown).toHaveValue(initialStatus);

    const beforeUpdate = new Date();

    // Perform update
    await pageObj.updateStatus(row, targetStatus);

    if (initialStatus !== targetStatus) {
      // Expected update behavior
      await pageObj.expectToastMessage();
      await assertStatusBadgeColorAndText(badge, targetStatus);
      await expect(dropdown).toHaveValue(targetStatus);
      await assertValidTimestampAndUpdatedLater(lastUpdatedCell, beforeUpdate);
    } else {
      // No update expected
      await expect(badge).toHaveText(initialStatus);
      await assertStatusBadgeColorAndText(badge, initialStatus);
      await expect(dropdown).toHaveValue(initialStatus);
    }
  }

  // Individual tests
  test("Active → Idle", async ({ request }) => {
    await testStatusTransition(request, "Active", "Idle");
  });

  test("Idle → Under Maintenance", async ({ request }) => {
    await testStatusTransition(request, "Idle", "Under Maintenance");
  });

  test("Under Maintenance → Active", async ({ request }) => {
    await testStatusTransition(request, "Under Maintenance", "Active");
  });

  test("No Change: Active → Active", async ({ request }) => {
    await testStatusTransition(request, "Active", "Active");
  });
});
