import { Locator, expect } from '@playwright/test';

/**
 * Validates both text and CSS class of a status badge span.
 * Supports statuses: Active, Idle, Under Maintenance.
 */
export async function assertStatusBadgeColorAndText(
  badgeLocator: Locator,
  expectedStatus: 'Active' | 'Idle' | 'Under Maintenance'
) {
  const colorMap: Record<string, string> = {
    'Active': 'text-green-800',
    'Idle': 'text-yellow-800',
    'Under Maintenance': 'text-red-800',
  };

  await expect(badgeLocator).toHaveText(expectedStatus);
  await expect(badgeLocator).toHaveClass(new RegExp(colorMap[expectedStatus]));
}
