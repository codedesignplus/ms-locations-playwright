import { test, expect } from '../../fixtures';
import { apiPath } from '../../helpers/api-paths';
import { CityDto, Pagination } from '../../types';
import { createTestCurrency, createTestCountry, createTestState, createTestCity } from '../../helpers/test-data';

test.describe('🏙️ City CRUD', () => {

  test('POST /api/city → 401 sin autenticación', async ({ anonApi, api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);
    
    const newCity = {
      id: crypto.randomUUID(),
      idState: stateId,
      name: 'Test City',
      timezone: 'UTC'
    };

    const res = await anonApi.post(apiPath('/api/city'), { data: newCity });
    expect(res.status()).toBe(401);
  });

  test('POST /api/city → 204 crea city con datos válidos', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);
    const cityId = await createTestCity(api, stateId);

    const getRes = await api.get(apiPath(`/api/city/${cityId}`));
    expect(getRes.status()).toBe(200);

    const created: CityDto = await getRes.json();
    expect(created.id).toBe(cityId);
    expect(created.idState).toBe(stateId);
    expect(created.isActive).toBe(true);
  });

  test('POST /api/city → 400 cuando falta campo requerido (name)', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);
    
    const newCity = {
      id: crypto.randomUUID(),
      idState: stateId,
      timezone: 'UTC'
    };

    const res = await api.post(apiPath('/api/city'), { data: newCity });
    expect(res.status()).toBe(400);
  });

  test('PUT /api/city/{id} → 204 actualiza city existente', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);
    const cityId = await createTestCity(api, stateId);

    const timestamp = Date.now();
    const updateData = {
      idState: stateId,
      name: `Updated City ${timestamp}`,
      timezone: 'UTC+2',
      isActive: true
    };

    const updateRes = await api.put(apiPath(`/api/city/${cityId}`), { data: updateData });
    expect(updateRes.status()).toBe(204);

    const getRes = await api.get(apiPath(`/api/city/${cityId}`));
    const updated: CityDto = await getRes.json();

    expect(updated.name).toBe(updateData.name);
    expect(updated.timezone).toBe(updateData.timezone);
  });

  test('DELETE /api/city/{id} → 204 elimina city existente', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);
    const cityId = await createTestCity(api, stateId);

    const deleteRes = await api.delete(apiPath(`/api/city/${cityId}`));
    expect(deleteRes.status()).toBe(204);

    const getRes = await api.get(apiPath(`/api/city/${cityId}`));
    if (getRes.status() === 200) {
      const deleted: CityDto = await getRes.json();
      expect(deleted.isActive).toBe(false);
    } else {
      expect(getRes.status()).toBe(400);
    }
  });

  test('GET /api/city → 200 retorna lista paginada (AllowAnonymous)', async ({ anonApi }) => {
    const res = await anonApi.get(apiPath('/api/city'));
    expect(res.status()).toBe(200);

    const pagination: Pagination<CityDto> = await res.json();
    expect(pagination).toHaveProperty('data');
    expect(Array.isArray(pagination.data)).toBe(true);
  });

  test('GET /api/city/{id} → 200 retorna city por ID (AllowAnonymous)', async ({ api, anonApi }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);
    const cityId = await createTestCity(api, stateId);

    const res = await anonApi.get(apiPath(`/api/city/${cityId}`));
    expect(res.status()).toBe(200);

    const city: CityDto = await res.json();
    expect(city.id).toBe(cityId);
  });
});
