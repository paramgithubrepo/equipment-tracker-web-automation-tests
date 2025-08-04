import { Locator, expect } from '@playwright/test';

/**
 * Validates a timestamp cell:
 * - Matches expected datetime format (MM/DD/YYYY, HH:MM:SS AM/PM)
 * - Is greater than or equal to a reference Date
 */
export async function assertValidTimestampAndUpdatedLater(
  cell: Locator,
  referenceDate: Date,
  maxAcceptableDriftMs: number = 20000 // allow 20s drift if needed
) {
  const text = (await cell.textContent())?.trim();
  expect(text).not.toBeNull();

  const timestampRegex = /^\d{1,2}\/\d{1,2}\/\d{4}, \d{1,2}:\d{2}:\d{2} [AP]M$/;
  expect(text!).toMatch(timestampRegex);

  const updatedTime = new Date(text!);
  const drift = referenceDate.getTime() - updatedTime.getTime();

  expect(drift).toBeGreaterThanOrEqual(0);  // UI time must be <= reference time
  expect(drift).toBeLessThanOrEqual(maxAcceptableDriftMs); // not too far in past
}
