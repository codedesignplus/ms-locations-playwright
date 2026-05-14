import { test, expect } from '../../fixtures';
import { apiPath } from '../../helpers/api-paths';
import { CountryDto, Pagination, ProblemDetails } from '../../types';
import { createTestCurrency, createTestCountry } from '../../helpers/test-data';

test.describe('🌍 Country CRUD', () => {

  test('POST /api/country → 401 sin autenticación', async ({ anonApi, api }) => {
    const currencyId = await createTestCurrency(api);
    
    const newCountry = {
      id: crypto.randomUUID(),
      name: 'Test Country',
      alpha2: 'TC',
      alpha3: 'TST',
      code: '+999',
      capital: 'Test Capital',
      idCurrency: currencyId,
      timezone: 'UTC',
      nameNative: 'Native Test',
      region: 'Test Region',
      subRegion: 'Test SubRegion',
      latitude: 0,
      longitude: 0
    };

    const res = await anonApi.post(apiPath('/api/country'), { data: newCountry });
    expect(res.status()).toBe(401);
  });

  test('POST /api/country → 204 crea country con datos válidos', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);

    const getRes = await api.get(apiPath(`/api/country/${countryId}`));
    expect(getRes.status()).toBe(200);

    const created: CountryDto = await getRes.json();
    expect(created.id).toBe(countryId);
    expect(created.idCurrency).toBe(currencyId);
    expect(typeof created.isActive).toBe('boolean');
  });

  test('POST /api/country → 400 cuando falta campo requerido (name)', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    
    const newCountry = {
      id: crypto.randomUUID(),
      alpha2: 'TC',
      alpha3: 'TST',
      code: '+999',
      idCurrency: currencyId,
      timezone: 'UTC',
      nameNative: 'Native Test',
      region: 'Test Region',
      subRegion: 'Test SubRegion',
      latitude: 0,
      longitude: 0
    };

    const res = await api.post(apiPath('/api/country'), { data: newCountry });
    expect(res.status()).toBe(400);
  });

  test('PUT /api/country/{id} → 204 actualiza country existente', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);

    const timestamp = Date.now();
    const updateData = {
      name: `Updated Country ${timestamp}`,
      alpha2: 'UC',
      alpha3: 'UPD',
      code: '+888',
      capital: `Updated Capital ${timestamp}`,
      idCurrency: currencyId,
      timezone: 'UTC+1',
      nameNative: `Updated Native ${timestamp}`,
      region: 'Updated Region',
      subRegion: 'Updated SubRegion',
      latitude: 10.5,
      longitude: 20.5,
      flag: '🚩',
      isActive: true
    };

    const updateRes = await api.put(apiPath(`/api/country/${countryId}`), { data: updateData });
    expect(updateRes.status()).toBe(204);

    const getRes = await api.get(apiPath(`/api/country/${countryId}`));
    const updated: CountryDto = await getRes.json();

    expect(updated.name).toBe(updateData.name);
    expect(updated.alpha2).toBe(updateData.alpha2);
    expect(updated.capital).toBe(updateData.capital);
  });

  test('DELETE /api/country/{id} → 204 elimina country existente', async ({ api }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);

    const deleteRes = await api.delete(apiPath(`/api/country/${countryId}`));
    expect(deleteRes.status()).toBe(204);

    const getRes = await api.get(apiPath(`/api/country/${countryId}`));
    if (getRes.status() === 200) {
      const deleted: CountryDto = await getRes.json();
      expect(deleted.isActive).toBe(false);
    } else {
      expect(getRes.status()).toBe(400);
    }
  });

  test('GET /api/country → 200 retorna lista paginada (AllowAnonymous)', async ({ anonApi }) => {
    const res = await anonApi.get(apiPath('/api/country'));
    expect(res.status()).toBe(200);

    const pagination: Pagination<CountryDto> = await res.json();
    expect(pagination).toHaveProperty('data');
    expect(Array.isArray(pagination.data)).toBe(true);
  });

  test('GET /api/country/{id} → 200 retorna country por ID (AllowAnonymous)', async ({ api, anonApi }) => {
    const currencyId = await createTestCurrency(api);
    const countryId = await createTestCountry(api, currencyId);

    const res = await anonApi.get(apiPath(`/api/country/${countryId}`));
    expect(res.status()).toBe(200);

    const country: CountryDto = await res.json();
    expect(country.id).toBe(countryId);
  });
});
