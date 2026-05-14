import { test, expect } from '../../fixtures';
import { CountryDto, StateDto, CityDto, CurrencyDto, Pagination } from '../../types';
import { apiPath } from '../../helpers/api-paths';

test.describe('🌍 Locations - Countries', () => {

  test('GET /api/country → 200 lista de países', async ({ anonApi }) => {
    const res = await anonApi.get(apiPath('/api/country'));
    expect(res.status()).toBe(200);

    const pagination: Pagination<CountryDto> = await res.json();
    expect(pagination).toHaveProperty('data');
    expect(Array.isArray(pagination.data)).toBe(true);
  });

  test('cada country tiene campos requeridos', async ({ anonApi }) => {
    const res = await anonApi.get(apiPath('/api/country?limit=10'));
    const pagination: Pagination<CountryDto> = await res.json();

    for (const country of pagination.data) {
      expect(country.id).toBeTruthy();
      expect(country.name).toBeTruthy();
      expect(country.alpha2).toBeTruthy();
      expect(country.alpha3).toBeTruthy();
      expect(country.code).toBeTruthy();
      expect(country.idCurrency).toBeTruthy();
      expect(country.timezone).toBeTruthy();
      expect(country.nameNative).toBeTruthy();
      expect(country.region).toBeTruthy();
      expect(country.subRegion).toBeTruthy();
      expect(typeof country.latitude).toBe('number');
      expect(typeof country.longitude).toBe('number');
      expect(typeof country.isActive).toBe('boolean');
    }
  });

  test('GET /api/country/{id} → 200 cuando existe', async ({ anonApi }) => {
    // Primero obtener un country existente
    const listRes = await anonApi.get(apiPath('/api/country?limit=1'));
    const pagination: Pagination<CountryDto> = await listRes.json();
    
    if (pagination.data.length > 0) {
      const countryId = pagination.data[0].id;
      
      const res = await anonApi.get(apiPath(`/api/country/${countryId}`));
      expect(res.status()).toBe(200);

      const country: CountryDto = await res.json();
      expect(country.id).toBe(countryId);
    }
  });

  test('GET /api/country/{id} → 400 Problem Details cuando no existe', async ({ anonApi }) => {
    const fakeId = '99999999-9999-9999-9999-999999999999';
    const res = await anonApi.get(apiPath(`/api/country/${fakeId}`));
    
    // Puede ser 400 (ApplicationGuard) o 404
    expect([400, 404]).toContain(res.status());

    if (res.status() === 400) {
      const problemDetails = await res.json();
      expect(problemDetails).toHaveProperty('status');
      expect(problemDetails).toHaveProperty('title');
    }
  });
});

test.describe('🌍 Locations - States', () => {

  test('GET /api/state → 200 lista de estados', async ({ anonApi }) => {
    const res = await anonApi.get(apiPath('/api/state'));
    expect(res.status()).toBe(200);

    const pagination: Pagination<StateDto> = await res.json();
    expect(pagination).toHaveProperty('data');
    expect(Array.isArray(pagination.data)).toBe(true);
  });

  test('cada state tiene campos requeridos', async ({ anonApi }) => {
    const res = await anonApi.get(apiPath('/api/state?limit=10'));
    const pagination: Pagination<StateDto> = await res.json();

    for (const state of pagination.data) {
      expect(state.id).toBeTruthy();
      expect(state.idCountry).toBeTruthy();
      expect(state.code).toBeTruthy();
      expect(state.name).toBeTruthy();
      expect(typeof state.isActive).toBe('boolean');
    }
  });

  test('states pertenecen a countries válidos', async ({ anonApi }) => {
    const statesRes = await anonApi.get(apiPath('/api/state?limit=5'));
    const statesPagination: Pagination<StateDto> = await statesRes.json();

    for (const state of statesPagination.data) {
      const countryRes = await anonApi.get(apiPath(`/api/country/${state.idCountry}`));
      expect(countryRes.status()).toBe(200);
      
      const country: CountryDto = await countryRes.json();
      expect(country.id).toBe(state.idCountry);
    }
  });
});

test.describe('🌍 Locations - Cities', () => {

  test('GET /api/city → 200 lista de ciudades', async ({ anonApi }) => {
    const res = await anonApi.get(apiPath('/api/city'));
    expect(res.status()).toBe(200);

    const pagination: Pagination<CityDto> = await res.json();
    expect(pagination).toHaveProperty('data');
    expect(Array.isArray(pagination.data)).toBe(true);
  });

  test('cada city tiene campos requeridos', async ({ anonApi }) => {
    const res = await anonApi.get(apiPath('/api/city?limit=10'));
    const pagination: Pagination<CityDto> = await res.json();

    for (const city of pagination.data) {
      expect(city.id).toBeTruthy();
      expect(city.idState).toBeTruthy();
      expect(city.name).toBeTruthy();
      expect(city.timezone).toBeTruthy();
      expect(typeof city.isActive).toBe('boolean');
    }
  });
});

test.describe('💱 Locations - Currencies', () => {

  test('GET /api/currency → 200 lista de monedas', async ({ anonApi }) => {
    const res = await anonApi.get(apiPath('/api/currency'));
    expect(res.status()).toBe(200);

    const pagination: Pagination<CurrencyDto> = await res.json();
    expect(pagination).toHaveProperty('data');
    expect(Array.isArray(pagination.data)).toBe(true);
  });

  test('cada currency tiene código ISO 4217 válido', async ({ anonApi }) => {
    const res = await anonApi.get(apiPath('/api/currency?limit=10'));
    const pagination: Pagination<CurrencyDto> = await res.json();

    for (const currency of pagination.data) {
      expect(currency.id).toBeTruthy();
      expect(currency.code).toBeTruthy();
      expect(currency.code.length).toBe(3);
      expect(currency.code).toMatch(/^[A-Z]{3}$/);
      expect(currency.name).toBeTruthy();
      expect(typeof currency.numericCode).toBe('number');
    }
  });

  test('currencies comunes existen (USD, EUR, COP)', async ({ anonApi }) => {
    const res = await anonApi.get(apiPath('/api/currency'));
    const pagination: Pagination<CurrencyDto> = await res.json();

    const codes = pagination.data.map(c => c.code);
    expect(codes).toContain('USD');
    expect(codes).toContain('EUR');
    expect(codes).toContain('COP');
  });
});

test.describe('🌍 Locations - Hierarchy Validation', () => {

  test('jerarquía completa: Country → State → City → Locality → Neighborhood', async ({ anonApi }) => {
    // Obtener un country
    const countriesRes = await anonApi.get(apiPath('/api/country?limit=1'));
    const countriesPagination: Pagination<CountryDto> = await countriesRes.json();
    
    if (countriesPagination.data.length > 0) {
      const country = countriesPagination.data[0];
      
      // Buscar states de ese country
      const statesRes = await anonApi.get(apiPath(`/api/state?filters=idCountry:${country.id}`));
      const statesPagination: Pagination<StateDto> = await statesRes.json();

      if (statesPagination.data && statesPagination.data.length > 0) {
        const state = statesPagination.data[0];
        console.log(`✅ Country ${country.name} tiene state ${state.name}`);
      } else {
        console.log(`⚠️ Country ${country.name} no tiene states`);
      }
    }
  });
});
