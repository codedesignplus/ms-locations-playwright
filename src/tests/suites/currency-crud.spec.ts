import { test, expect } from '../../fixtures';
import { apiPath } from '../../helpers/api-paths';
import { CurrencyDto, Pagination, ProblemDetails } from '../../types';
import { createTestCurrency, generateTestCurrency } from '../../helpers/test-data';

test.describe('💰 Currency CRUD', () => {

  test('POST /api/currency → 401 sin autenticación', async ({ anonApi }) => {
    const newCurrency = {
      id: crypto.randomUUID(),
      code: 'TST',
      numericCode: 999,
      decimalDigits: 2,
      symbol: '$',
      name: 'Test Currency'
    };

    const res = await anonApi.post(apiPath('/api/currency'), { data: newCurrency });
    expect(res.status()).toBe(401);
  });

  test('POST /api/currency → 204 crea currency con datos válidos', async ({ api }) => {
    const currencyId = await createTestCurrency(api);

    // Verificar que se puede obtener
    const getRes = await api.get(apiPath(`/api/currency/${currencyId}`));
    expect(getRes.status()).toBe(200);

    const created: CurrencyDto = await getRes.json();
    expect(created.id).toBe(currencyId);
    expect(created.code).toBeTruthy();
    expect(created.name).toBeTruthy();
    expect(created.isActive).toBe(true);
  });

  test('POST /api/currency → 400 cuando falta campo requerido (code)', async ({ api }) => {
    const newCurrency = {
      id: crypto.randomUUID(),
      numericCode: 999,
      decimalDigits: 2,
      symbol: '$',
      name: 'Test Currency'
    };

    const res = await api.post(apiPath('/api/currency'), { data: newCurrency });
    expect(res.status()).toBe(400);
  });

  test('PUT /api/currency/{id} → 401 sin autenticación', async ({ anonApi }) => {
    const fakeId = crypto.randomUUID();
    const updateData = {
      code: 'UPD',
      numericCode: 111,
      decimalDigits: 2,
      symbol: '€',
      name: 'Updated Currency',
      isActive: true
    };

    const res = await anonApi.put(apiPath(`/api/currency/${fakeId}`), { data: updateData });
    expect(res.status()).toBe(401);
  });

  test('PUT /api/currency/{id} → 204 actualiza currency existente', async ({ api }) => {
    const currencyId = await createTestCurrency(api);

    const timestamp = Date.now();
    const updateData = {
      id: currencyId,
      code: 'UPD', // 3 uppercase letters for ISO 4217
      numericCode: 888,
      decimalDigits: 3,
      symbol: '€',
      name: `Updated Currency ${timestamp}`,
      isActive: true
    };

    const updateRes = await api.put(apiPath(`/api/currency/${currencyId}`), { data: updateData });
    expect(updateRes.status()).toBe(204);

    // Verificar actualización
    const getRes = await api.get(apiPath(`/api/currency/${currencyId}`));
    const updated: CurrencyDto = await getRes.json();

    expect(updated.code).toBe(updateData.code);
    expect(updated.numericCode).toBe(updateData.numericCode);
    expect(updated.decimalDigits).toBe(updateData.decimalDigits);
    expect(updated.symbol).toBe(updateData.symbol);
    expect(updated.name).toBe(updateData.name);
  });

  test('DELETE /api/currency/{id} → 401 sin autenticación', async ({ anonApi }) => {
    const fakeId = crypto.randomUUID();
    const res = await anonApi.delete(apiPath(`/api/currency/${fakeId}`));
    expect(res.status()).toBe(401);
  });

  test('DELETE /api/currency/{id} → 204 elimina currency existente', async ({ api }) => {
    const currencyId = await createTestCurrency(api);

    const deleteRes = await api.delete(apiPath(`/api/currency/${currencyId}`));
    expect(deleteRes.status()).toBe(204);

    // Verificar que fue eliminado (soft delete)
    const getRes = await api.get(apiPath(`/api/currency/${currencyId}`));
    if (getRes.status() === 200) {
      const deleted: CurrencyDto = await getRes.json();
      expect(deleted.isActive).toBe(false);
    } else {
      expect(getRes.status()).toBe(400);
    }
  });

  test('GET /api/currency → 200 retorna lista paginada (AllowAnonymous)', async ({ anonApi }) => {
    const res = await anonApi.get(apiPath('/api/currency'));
    expect(res.status()).toBe(200);

    const pagination: Pagination<CurrencyDto> = await res.json();
    expect(pagination).toHaveProperty('data');
    expect(pagination).toHaveProperty('totalCount');
    expect(pagination).toHaveProperty('limit');
    expect(pagination).toHaveProperty('skip');
    expect(Array.isArray(pagination.data)).toBe(true);
  });

  test('GET /api/currency/{id} → 200 retorna currency por ID (AllowAnonymous)', async ({ api, anonApi }) => {
    const currencyId = await createTestCurrency(api);

    const res = await anonApi.get(apiPath(`/api/currency/${currencyId}`));
    expect(res.status()).toBe(200);

    const currency: CurrencyDto = await res.json();
    expect(currency.id).toBe(currencyId);
  });
});
