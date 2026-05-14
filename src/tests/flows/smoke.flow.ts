import { test, expect } from '../../fixtures';
import { apiPath } from '../../helpers/api-paths';
import { 
  createTestCurrency, 
  createTestCountry, 
  createTestState, 
  createTestCity,
  createTestLocality 
} from '../../helpers/test-data';
import { CurrencyDto, CountryDto, StateDto, CityDto, LocalityDto } from '../../types';

test.describe('🔥 Smoke Test Flow @smoke', () => {

  test('flujo completo: Currency → Country → State → City → Locality', async ({ api }) => {
    console.log('🔧 Paso 1: Crear Currency...');
    const currencyId = await createTestCurrency(api, {
      code: 'USD',
      numericCode: 840,
      decimalDigits: 2,
      symbol: '$',
      name: 'US Dollar Smoke Test'
    });

    const currencyRes = await api.get(apiPath(`/api/currency/${currencyId}`));
    expect(currencyRes.status()).toBe(200);
    const currency: CurrencyDto = await currencyRes.json();
    expect(currency.code).toBe('USD');
    console.log('✅ Currency creado:', currency.name);

    console.log('🔧 Paso 2: Crear Country...');
    const countryId = await createTestCountry(api, currencyId, {
      name: 'United States Smoke Test',
      alpha2: 'US',
      alpha3: 'USA',
      code: '+1',
      capital: 'Washington D.C.',
      nameNative: 'United States',
      region: 'Americas',
      subRegion: 'Northern America',
      latitude: 38.9072,
      longitude: -77.0369
    });

    const countryRes = await api.get(apiPath(`/api/country/${countryId}`));
    expect(countryRes.status()).toBe(200);
    const country: CountryDto = await countryRes.json();
    expect(country.alpha2).toBe('US');
    expect(country.idCurrency).toBe(currencyId);
    console.log('✅ Country creado:', country.name);

    console.log('🔧 Paso 3: Crear State...');
    const stateId = await createTestState(api, countryId, {
      code: 'CA',
      name: 'California Smoke Test'
    });

    const stateRes = await api.get(apiPath(`/api/state/${stateId}`));
    expect(stateRes.status()).toBe(200);
    const state: StateDto = await stateRes.json();
    expect(state.code).toBe('CA');
    expect(state.idCountry).toBe(countryId);
    console.log('✅ State creado:', state.name);

    console.log('🔧 Paso 4: Crear City...');
    const cityId = await createTestCity(api, stateId, {
      name: 'Los Angeles Smoke Test',
      timezone: 'America/Los_Angeles'
    });

    const cityRes = await api.get(apiPath(`/api/city/${cityId}`));
    expect(cityRes.status()).toBe(200);
    const city: CityDto = await cityRes.json();
    expect(city.idState).toBe(stateId);
    expect(city.timezone).toBe('America/Los_Angeles');
    console.log('✅ City creado:', city.name);

    console.log('🔧 Paso 5: Crear Locality...');
    const localityId = await createTestLocality(api, cityId, {
      name: 'Downtown LA Smoke Test'
    });

    const localityRes = await api.get(apiPath(`/api/locality/${localityId}`));
    expect(localityRes.status()).toBe(200);
    const locality: LocalityDto = await localityRes.json();
    expect(locality.idCity).toBe(cityId);
    console.log('✅ Locality creado:', locality.name);

    console.log('🔧 Paso 6: Actualizar Locality...');
    const updatedLocalityName = `${locality.name} - Updated`;
    const updateRes = await api.put(apiPath(`/api/locality/${localityId}`), {
      data: {
        id: localityId,
        idCity: cityId,
        name: updatedLocalityName,
        isActive: true
      }
    });
    expect(updateRes.status()).toBe(204);
    console.log('✅ Locality actualizado');

    console.log('🔧 Paso 7: Verificar que el recurso aún existe...');
    const verifyRes = await api.get(apiPath(`/api/locality/${localityId}`));
    expect(verifyRes.status()).toBe(200);
    const updatedLocality: LocalityDto = await verifyRes.json();
    expect(updatedLocality.id).toBe(localityId);
    console.log('✅ Verificación completa');

    console.log('🎉 Smoke test completado exitosamente - todas las entidades funcionan correctamente');
  });

  test('puede obtener listas paginadas sin autenticación (AllowAnonymous)', async ({ anonApi }) => {
    const endpoints = [
      '/api/currency',
      '/api/country',
      '/api/state',
      '/api/city',
      '/api/locality'
    ];

    for (const endpoint of endpoints) {
      console.log(`🔍 Verificando ${endpoint}...`);
      const res = await anonApi.get(apiPath(endpoint));
      expect(res.status()).toBe(200);
      
      const data = await res.json();
      expect(data).toHaveProperty('data');
      expect(data).toHaveProperty('totalCount');
      expect(Array.isArray(data.data)).toBe(true);
      
      console.log(`✅ ${endpoint} - totalCount: ${data.totalCount}`);
    }

    console.log('🎉 Todos los endpoints GET permiten acceso anónimo correctamente');
  });
});
