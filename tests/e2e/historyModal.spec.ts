import { test, expect } from "@playwright/test";
import { EquipmentListPage } from "../../pages/equipmentListPage";
import { HistoryModalPage } from "../../pages/historyModalPage";
import { UpdateEquipmentStatusPage } from "../../pages/updateStatusPage";
import { createEquipmentViaAPI } from "../../helpers/apiHelper";
import testData from "../../testdata/testdata.json";

test.describe("History Modal - Equipment History Tests", () => {
  test.describe.configure({ mode: 'parallel' });

  let listPage: EquipmentListPage;
  let historyPage: HistoryModalPage;
  let statusPage: UpdateEquipmentStatusPage;

  test.beforeAll(async () => {
    console.log('Setup before all Equipment History tests');
  });

  test.afterAll(async () => {
    console.log('Completed all Equipment History tests');
  });

  test.beforeEach(async ({ page }) => {
    listPage = new EquipmentListPage(page);
    historyPage = new HistoryModalPage(page);
    statusPage = new UpdateEquipmentStatusPage(page);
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

  test("Validate history for existing equipment from static list", async () => {
    const { name, id } = testData.existingEquipment;
    await listPage.refreshButton.click();
    await historyPage.openModalByNameAndId(name, id);
    await historyPage.closeModal();
    await expect(listPage.page.getByRole("heading", { name: "Equipment Status Tracker" })).toBeVisible();
  });

  test("Create equipment via API and validate empty history", async ({ request }) => {
    const name = `${testData.namePrefix} ${Date.now()}`;
    const payload = {
      name,
      status: "Idle",
      location: testData.location,
    } as const;

    const response = await createEquipmentViaAPI(request, payload);
    const id = response.data.id;

    await listPage.refreshButton.click();
    const row = await listPage.findRowByEquipmentName(name);
    expect(row).not.toBeNull();

    await historyPage.openModalByNameAndId(name, id);
    await historyPage.expectNoHistoryRecords();
    await historyPage.closeModal();
  });

  test("Update status of existing equipment and validate new history record", async ({ request }) => {
    const name = `${testData.namePrefix} ${Date.now()}`;
    const payload = {
      name,
      status: "Idle",
      location: testData.location,
    } as const;

    const response = await createEquipmentViaAPI(request, payload);
    const id = response.data.id;

    await listPage.refreshButton.click();
    const row = await listPage.findRowByEquipmentName(name);
    expect(row).not.toBeNull();

    await statusPage.updateStatus(row, "Active");
    await statusPage.expectToastMessage();

    await listPage.refreshButton.click();
    await historyPage.openModalByNameAndId(name, id);
    await historyPage.expectAtLeastStatusBadgeRecords(1);
    await historyPage.closeModal();
  });
});
