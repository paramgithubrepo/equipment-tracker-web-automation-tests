import { APIRequestContext, expect } from '@playwright/test';

interface EquipmentPayload {
  name: string;
  status: 'Active' | 'Idle' | 'Under Maintenance';
  location: string;
}

interface EquipmentResponse {
  success: boolean;
  data: {
    id: number;
    name: string;
    status: string;
    location: string;
    lastUpdated: string;
  };
    count: number;
}

export async function createEquipmentViaAPI(
  request: APIRequestContext,
  payload: EquipmentPayload
): Promise<EquipmentResponse> {
  const response = await request.post('/api/equipment', {
    headers: {
      'Content-Type': 'application/json',
      accept: 'application/json',
    },
    data: payload,
  });

  expect(response.ok()).toBeTruthy();

  const body = await response.json();
  expect(body.success).toBe(true);
  return body;
}

export async function getEquipmentCountViaAPI(request: APIRequestContext): Promise<number> {
    const response = await request.get('/api/equipment');
    if (!response.ok()) {
        throw new Error(`Failed to fetch equipment list: ${response.status()}`);
      }
    
      const body: EquipmentResponse = await response.json();
    
      if (!body.success || typeof body.count !== 'number') {
        throw new Error('API response missing expected count field');
      }
    
      return body.count;
    }

export async function getStatusHistoryViaAPI(request: APIRequestContext, id: number) {
  const res = await request.get(`/api/equipment/${id}/history?limit=5&offset=0`);
  const body = await res.json();
  return body.data;
}
