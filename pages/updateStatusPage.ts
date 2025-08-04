import { Page, Locator, expect } from '@playwright/test';

export class UpdateEquipmentStatusPage {
  readonly page: Page;
  readonly toastMsg: Locator;

  constructor(page: Page) {
    this.page = page;
    this.toastMsg = page.locator('div[data-title=""]', { hasText: 'Status updated successfully' });
  }

  // Returns the first matched row by equipment name
  findRowByEquipmentName(name: string): Locator {
    return this.page.locator('tbody tr', { hasText: name }).first();
  }

  // Dropdown in Actions column
  getStatusDropdown(row: Locator): Locator {
    return row.locator('td:nth-child(5) select');
  }

  // Badge in Status column
  getStatusBadge(row: Locator): Locator {
    return row.locator('td:nth-child(3) span');
  }

  // Last Updated cell
  getLastUpdatedCell(row: Locator): Locator {
    return row.locator('td:nth-child(4)');
  }

  // Perform dropdown status change
  async updateStatus(row: Locator, newStatus: string) {
    const dropdown = this.getStatusDropdown(row);
    await dropdown.selectOption(newStatus);
  }

  // Toast message validation
  async expectToastMessage() {
    await expect(this.toastMsg).toBeVisible();
    await expect(this.toastMsg).toHaveText('Status updated successfully');
  }
}
