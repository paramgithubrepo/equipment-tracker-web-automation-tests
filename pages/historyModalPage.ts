import { Page, Locator, expect } from '@playwright/test';

export class HistoryModalPage {
  readonly page: Page;
  readonly dialogCards: Locator;
  readonly dialogHeading: Locator;
  readonly closeBtn: Locator;
  readonly statusBadgeInHistory: Locator;


  constructor(page: Page) {
    this.page = page;
    this.dialogCards = page.locator('div[role="dialog"] div.border.rounded-lg.p-4');
    this.dialogHeading = page.locator('h3');
    this.closeBtn = page.getByRole('button').filter({ hasText: /^$/ });
    this.statusBadgeInHistory = this.page.locator('span', { hasText: 'Active' });
    
  }

  async openModalByNameAndId(name: string, id: number) {
    const row = this.page.locator('tbody tr', { hasText: `${name}ID: ${id}` }).first();
    await expect(row).toBeVisible();
    const button = row.locator('td:nth-child(5) >> button');
    await button.click();
    await expect(this.dialogHeading).toHaveText(`Status History - ${name}`);
  }

 async expectAtLeastStatusBadgeRecords(minCount: number) {
  await expect(this.dialogHeading).toContainText('Status History');

  // Wait for one of the expected status badges in modal
  await this.statusBadgeInHistory.first().waitFor({ state: 'visible', timeout: 5000 });

  const actualCount = await this.statusBadgeInHistory.count();
  console.log(`Found ${actualCount} status badge records in history modal`);

  expect(actualCount).toBeGreaterThanOrEqual(minCount);
}

 async expectNoHistoryRecords() {
    await expect(this.dialogCards).toHaveCount(0);
  }

  async closeModal() {
    await expect(this.closeBtn).toBeVisible();
    await this.closeBtn.click();
  }
}
