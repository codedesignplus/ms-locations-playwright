import { test, expect } from '../../fixtures';
import { apiPath } from '../../helpers/api-paths';
import { StateDto, Pagination } from '../../types';
import { createTestCurrency, createTestCountry, createTestState } from '../../helpers/test-data';

test.describe('🗺️ State CRUD', () => {

  test('POST /api/state → 401 sin autenticación', async ({ anonApi, api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    
    const newState = {
      id: crypto.randomUUID(),
      idCountry: countryId,
      code: 'TS',
      name: 'Test State'
    };

    const res = await anonApi.post(apiPath('/api/state'), { data: newState });
    expect(res.status()).toBe(401);
  });

  test('POST /api/state → 204 crea state con datos válidos', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);

    const getRes = await api.get(apiPath(`/api/state/${stateId}`));
    expect(getRes.status()).toBe(200);

    const created: StateDto = await getRes.json();
    expect(created.id).toBe(stateId);
    expect(created.idCountry).toBe(countryId);
    expect(created.isActive).toBe(true);
  });

  test('POST /api/state → 400 cuando falta campo requerido (name)', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    
    const newState = {
      id: crypto.randomUUID(),
      idCountry: countryId,
      code: 'TS'
    };

    const res = await api.post(apiPath('/api/state'), { data: newState });
    expect(res.status()).toBe(400);
  });

  test('PUT /api/state/{id} → 204 actualiza state existente', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);

    const timestamp = Date.now();
    const updateData = {
      id: stateId,
      idCountry: countryId,
      code: `U${timestamp.toString().slice(-2)}`, // Max 3 characters
      name: `Updated State ${timestamp}`,
      isActive: true
    };

    const updateRes = await api.put(apiPath(`/api/state/${stateId}`), { data: updateData });
    expect(updateRes.status()).toBe(204);

    const getRes = await api.get(apiPath(`/api/state/${stateId}`));
    const updated: StateDto = await getRes.json();

    expect(updated.name).toBe(updateData.name);
    expect(updated.code).toBe(updateData.code);
  });

  test('DELETE /api/state/{id} → 204 elimina state existente', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);

    const deleteRes = await api.delete(apiPath(`/api/state/${stateId}`));
    expect(deleteRes.status()).toBe(204);

    const getRes = await api.get(apiPath(`/api/state/${stateId}`));
    if (getRes.status() === 200) {
      const deleted: StateDto = await getRes.json();
      expect(deleted.isActive).toBe(false);
    } else {
      expect(getRes.status()).toBe(400);
    }
  });

  test('GET /api/state → 200 retorna lista paginada (AllowAnonymous)', async ({ anonApi }) => {
    const res = await anonApi.get(apiPath('/api/state'));
    expect(res.status()).toBe(200);

    const pagination: Pagination<StateDto> = await res.json();
    expect(pagination).toHaveProperty('data');
    expect(Array.isArray(pagination.data)).toBe(true);
  });

  test('GET /api/state/{id} → 200 retorna state por ID (AllowAnonymous)', async ({ api, anonApi }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);

    const res = await anonApi.get(apiPath(`/api/state/${stateId}`));
    expect(res.status()).toBe(200);

    const state: StateDto = await res.json();
    expect(state.id).toBe(stateId);
  });
});
