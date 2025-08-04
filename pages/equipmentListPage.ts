import { Page, Locator, expect } from '@playwright/test';

export class EquipmentListPage {
  readonly page: Page;
  readonly addButton: Locator;
  readonly refreshButton: Locator;
  readonly heading: Locator;
  readonly banner: Locator;
  readonly pageTitle: Locator;
  readonly tableHeaders: Record<string, Locator>;

  constructor(page: Page) {
    this.page = page;
    this.addButton = page.getByRole('button', { name: 'Add Equipment' });
    this.refreshButton = page.getByRole('button', { name: 'Refresh' });
    this.heading = page.getByRole('heading', { name: /Equipment List/ });
    this.banner = page.getByRole('banner');
    this.pageTitle = page.getByRole('heading', { name: 'Equipment Status Tracker' });
    this.tableHeaders = {
      equipment: page.getByRole('cell', { name: 'Equipment' }),
      location: page.getByRole('cell', { name: 'Location' }),
      status: page.getByRole('cell', { name: 'Status' }),
      lastUpdated: page.getByRole('cell', { name: 'Last Updated' }),
      actions: page.getByRole('cell', { name: 'Actions' }),
    };
  }

  async goto() {
    await this.page.goto('/');
  }

  async validateCoreUIElements() {
    await expect(this.addButton).toBeVisible();
    await expect(this.refreshButton).toBeVisible();
    await expect(this.banner).toContainText('Monitor and manage equipment status in real-time');
    await expect(this.pageTitle).toContainText('Equipment Status Tracker');
    for (const key in this.tableHeaders) {
      await expect(this.tableHeaders[key]).toBeVisible();
    }
  }

  async getEquipmentCountFromUI(): Promise<number> {
    const headingText = await this.heading.textContent();
    const match = headingText?.match(/\((\d+) items\)/);
    return match ? parseInt(match[1]) : 0;
  }

  async validateCountMatchesAPI(expectedCount: number) {
    const uiCount = await this.getEquipmentCountFromUI();
    expect(uiCount).toBe(expectedCount);
  }
  async getEquipmentRows(): Promise<Locator> {
    await this.page.waitForSelector('table tbody tr');
    return this.page.locator('table tbody tr');
  }

  async validateEquipmentRowContent(row: Locator) {
    const name = row.locator('td:nth-child(1) >> div:nth-child(1)');
    const id = row.locator('td:nth-child(1) >> div:nth-child(2)');
    const location = row.locator('td:nth-child(2)');
    const status = row.locator('td:nth-child(3) >> span');
    const updated = row.locator('td:nth-child(4)');
    const historyBtn = row.locator('td:nth-child(5) >> button');

    await expect(id).toContainText(/ID: \d+/); 
    await expect(location).toBeVisible();
    await expect(status).toBeVisible();
    await expect(updated).toBeVisible();
    await expect(historyBtn).toBeVisible();
  }
  async findRowByEquipmentName(name: string): Promise<Locator | null> {
    const rows = await this.getEquipmentRows();
    for (let i = 0; i < await rows.count(); i++) {
      const row = rows.nth(i);
      const rowName = await row.locator('td:nth-child(1) >> div:nth-child(1)').textContent();
      if (rowName?.trim() === name) {
        return row;
      }
    }
    return null;
  }
}
