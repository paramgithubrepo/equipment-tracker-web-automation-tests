import { test, expect } from "@playwright/test";
import { AddEquipmentPage } from "../../pages/addEquipmentPage";
import testData from "../../testdata/testdata.json";
import { assertStatusBadgeColorAndText } from "../../helpers/statusBadgeHelper";

// Enable parallel mode for this describe block
test.describe.configure({ mode: 'parallel' });

test.describe("Add Equipment Modal Tests", () => {
  test.beforeAll(async () => {
    console.log('Setup before all Add Equipment tests');
  });

  test.afterAll(async () => {
    console.log('Completed all Add Equipment tests');
  });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: 'Equipment Status Tracker' })
    ).toBeVisible();
  });

  test.afterEach(async ({}, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      console.warn(`Test failed: ${testInfo.title}`);
    } else {
      console.log(`Test passed: ${testInfo.title}`);
    }
  });

  test("Validate Add Equipment modal UI elements", async ({ page }) => {
    const modal = new AddEquipmentPage(page);
    await modal.openModal();

    await expect(modal.nameInput).toBeVisible();
    await expect(modal.statusDropdown).toBeVisible();
    await expect(modal.locationInput).toBeVisible();
    await expect(modal.cancelButton).toBeVisible();
    await expect(modal.closeButton).toBeVisible();
  });

  test("Click Cancel button closes modal", async ({ page }) => {
    const modal = new AddEquipmentPage(page);
    await modal.openModal();
    await modal.cancel();
    await expect(
      page.getByRole("heading", { name: "Equipment Status Tracker" })
    ).toBeVisible();
  });

  test("Click close (X) button closes modal", async ({ page }) => {
    const modal = new AddEquipmentPage(page);
    await modal.openModal();
    await modal.close();
    await expect(
      page.getByRole("heading", { name: "Equipment Status Tracker" })
    ).toBeVisible();
  });

  test("Add new equipment and validate in list", async ({ page }) => {
    const modal = new AddEquipmentPage(page);
    await modal.openModal();

    const name = `${testData.namePrefix} ${Date.now()}`;
    const status = testData.status as "Active" | "Under Maintenance" | "Idle"; // Cast to expected type
    await modal.fillForm(name, status, testData.location);
    await modal.submit();
    await modal.expectToastMessage();

    // Wait for the new equipment to appear in the list
    await page.getByRole("button", { name: "Refresh" }).click();
    await page.waitForSelector(`text=${name}`);
    // Validate the row content
    const newRow = await modal.findRowByEquipmentName(name);
    expect(newRow).not.toBeNull(); // Ensure the row exists
    await expect(newRow).toContainText(name);
    const badge = newRow.locator("td:nth-child(3) >> span");
    await assertStatusBadgeColorAndText(badge, status); // Validate badge color and text
  });

  // ---------------------------------------
  // Negative Test Cases
  // ---------------------------------------

  test("Submit button should be disabled when all fields are empty", async ({
    page,
  }) => {
    const modal = new AddEquipmentPage(page);
    await modal.openModal();
    await expect(modal.submitButton).toBeDisabled();
  });

  test("Submit button should be disabled when Equipment Name is blank", async ({
    page,
  }) => {
    const modal = new AddEquipmentPage(page);
    await modal.openModal();
    await modal.fillForm(
      testData.invalid.empty,
      testData.status,
      testData.location
    );
    await expect(modal.submitButton).toBeDisabled();
  });

  test("Submit button should be disabled when Location is blank", async ({
    page,
  }) => {
    const modal = new AddEquipmentPage(page);
    await modal.openModal();

    const name = `${testData.namePrefix} ${Date.now()}`;
    await modal.fillForm(name, testData.status, testData.invalid.empty);
    await expect(modal.submitButton).toBeDisabled();
  });

  test("Submit button should be disabled when fields contain only spaces", async ({
    page,
  }) => {
    const modal = new AddEquipmentPage(page);
    await modal.openModal();
    await modal.fillForm(
      testData.invalid.whitespace,
      testData.status,
      testData.invalid.whitespace
    );
    await expect(modal.submitButton).toBeDisabled();
  });

  test("Submit button should be disabled when name contains only spaces", async ({
    page,
  }) => {
    const modal = new AddEquipmentPage(page);
    await modal.openModal();
    await modal.fillForm(
      testData.invalid.whitespace,
      testData.status,
      testData.location
    );
    await expect(modal.submitButton).toBeDisabled();
  });

  test("Submit button should be disabled when location contains only spaces", async ({
    page,
  }) => {
    const modal = new AddEquipmentPage(page);
    await modal.openModal();
    const name = `${testData.namePrefix} ${Date.now()}`;
    await modal.fillForm(name, testData.status, testData.invalid.whitespace);
    await expect(modal.submitButton).toBeDisabled();
  });

  test("Submit button should be disabled when name contains <script> tag", async ({
    page,
  }) => {
    const modal = new AddEquipmentPage(page);
    await modal.openModal();
    await modal.fillForm(
      testData.invalid.scriptInjection,
      testData.status,
      testData.location
    );
    await expect(modal.submitButton).toBeDisabled();
  });

  test("Submit button should be disabled when location contains <script> tag", async ({
    page,
  }) => {
    const modal = new AddEquipmentPage(page);
    await modal.openModal();
    const name = `${testData.namePrefix} ${Date.now()}`;
    await modal.fillForm(
      name,
      testData.status,
      testData.invalid.scriptInjection
    );
    await expect(modal.submitButton).toBeDisabled();
  });
});
