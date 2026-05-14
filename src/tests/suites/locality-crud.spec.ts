import { test, expect } from '../../fixtures';
import { apiPath } from '../../helpers/api-paths';
import { LocalityDto, Pagination } from '../../types';
import { 
  createTestCurrency, 
  createTestCountry, 
  createTestState, 
  createTestCity,
  createTestLocality 
} from '../../helpers/test-data';

test.describe('📍 Locality CRUD', () => {

  test('POST /api/locality → 401 sin autenticación', async ({ anonApi, api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);
    const cityId = await createTestCity(api, stateId);
    
    const newLocality = {
      id: crypto.randomUUID(),
      idCity: cityId,
      name: 'Test Locality'
    };

    const res = await anonApi.post(apiPath('/api/locality'), { data: newLocality });
    expect(res.status()).toBe(401);
  });

  test('POST /api/locality → 204 crea locality con datos válidos', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);
    const cityId = await createTestCity(api, stateId);
    const localityId = await createTestLocality(api, cityId);

    const getRes = await api.get(apiPath(`/api/locality/${localityId}`));
    expect(getRes.status()).toBe(200);

    const created: LocalityDto = await getRes.json();
    expect(created.id).toBe(localityId);
    expect(created.idCity).toBe(cityId);
    expect(created.isActive).toBe(true);
  });

  test('POST /api/locality → 400 cuando falta campo requerido (name)', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);
    const cityId = await createTestCity(api, stateId);
    
    const newLocality = {
      id: crypto.randomUUID(),
      idCity: cityId
    };

    const res = await api.post(apiPath('/api/locality'), { data: newLocality });
    expect(res.status()).toBe(400);
  });

  test('PUT /api/locality/{id} → 204 actualiza locality existente', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);
    const cityId = await createTestCity(api, stateId);
    const localityId = await createTestLocality(api, cityId);

    const timestamp = Date.now();
    const updateData = {
      id: localityId,
      idCity: cityId,
      name: `Updated Locality ${timestamp}`,
      isActive: true
    };

    const updateRes = await api.put(apiPath(`/api/locality/${localityId}`), { data: updateData });
    expect(updateRes.status()).toBe(204);

    const getRes = await api.get(apiPath(`/api/locality/${localityId}`));
    const updated: LocalityDto = await getRes.json();

    expect(updated.name).toBe(updateData.name);
  });

  test('DELETE /api/locality/{id} → 204 elimina locality existente', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);
    const cityId = await createTestCity(api, stateId);
    const localityId = await createTestLocality(api, cityId);

    const deleteRes = await api.delete(apiPath(`/api/locality/${localityId}`));
    expect(deleteRes.status()).toBe(204);

    const getRes = await api.get(apiPath(`/api/locality/${localityId}`));
    if (getRes.status() === 200) {
      const deleted: LocalityDto = await getRes.json();
      expect(deleted.isActive).toBe(false);
    } else {
      expect(getRes.status()).toBe(400);
    }
  });

  test('GET /api/locality → 200 retorna lista paginada (AllowAnonymous)', async ({ anonApi }) => {
    const res = await anonApi.get(apiPath('/api/locality'));
    expect(res.status()).toBe(200);

    const pagination: Pagination<LocalityDto> = await res.json();
    expect(pagination).toHaveProperty('data');
    expect(Array.isArray(pagination.data)).toBe(true);
  });

  test('GET /api/locality/{id} → 200 retorna locality por ID (AllowAnonymous)', async ({ api, anonApi }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);
    const stateId = await createTestState(api, countryId);
    const cityId = await createTestCity(api, stateId);
    const localityId = await createTestLocality(api, cityId);

    const res = await anonApi.get(apiPath(`/api/locality/${localityId}`));
    expect(res.status()).toBe(200);

    const locality: LocalityDto = await res.json();
    expect(locality.id).toBe(localityId);
  });
});
