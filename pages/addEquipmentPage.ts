import { Page, Locator, expect } from '@playwright/test';

export class AddEquipmentPage {
  readonly page: Page;
  readonly addButton: Locator;
  readonly modalHeading: Locator;
  readonly cancelButton: Locator;
  readonly closeButton: Locator;
  readonly nameInput: Locator;
  readonly statusDropdown: Locator;
  readonly locationInput: Locator;
  readonly submitButton: Locator;
  readonly toastMsg: Locator;

  constructor(page: Page) {
    this.page = page;
    this.addButton = page.getByRole('button', { name: 'Add Equipment' });
    this.modalHeading = page.getByRole('heading', { name: 'Add New Equipment' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.closeButton = page.getByRole('button').filter({ hasText: /^$/ });
    this.nameInput = page.getByRole('textbox', { name: 'Equipment Name *' });
    this.statusDropdown = page.getByLabel('Initial Status *');
    this.locationInput = page.getByRole('textbox', { name: 'Location *' });
    this.submitButton = page.locator('form').getByRole('button', { name: 'Add Equipment' });
    this.toastMsg = page.locator('div[data-title=""]', { hasText: 'Equipment added successfully' });
  }

  async openModal() {
    await this.addButton.click();
    await expect(this.modalHeading).toBeVisible();
  }

  async cancel() {
    await this.cancelButton.click();
  }

  async close() {
    await this.closeButton.click();
  }

  async fillForm(name: string, status: string, location: string) {
    await this.nameInput.fill(name);
    await this.statusDropdown.selectOption(status);
    await this.locationInput.fill(location);
  }

  async submit() {
    await this.submitButton.click();
  }

  async expectToastMessage() {
    await expect(this.toastMsg).toBeVisible();
    await expect(this.toastMsg).toHaveText('Equipment added successfully');
  }

  async findRowByEquipmentName(name: string): Promise<Locator> {
    return this.page.locator('tbody tr', { hasText: name }).first();
  }
}
