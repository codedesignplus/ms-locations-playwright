/**
 * test-data.ts
 * Helpers para generar datos de prueba válidos para Locations
 */

import type { APIRequestContext } from '@playwright/test';
import { apiPath } from './api-paths';
import { cleanupTracker } from './cleanup-tracker';
import type {
  CreateCurrencyDto,
  CreateRegionDto,
  CreateCountryDto,
  CreateStateDto,
  CreateCityDto,
  CreateLocalityDto,
} from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Currency Helpers
// ─────────────────────────────────────────────────────────────────────────────

export function generateTestCurrency(
  overrides: Partial<CreateCurrencyDto> = {},
  autoCleanup: boolean = true
): CreateCurrencyDto {
  const timestamp = Date.now();
  const currencyId = overrides.id ?? crypto.randomUUID();

  // Generate 3 uppercase letters for ISO 4217 code
  const randomLetters = String.fromCharCode(
    65 + Math.floor(Math.random() * 26),
    65 + Math.floor(Math.random() * 26),
    65 + Math.floor(Math.random() * 26)
  );

  const currency: CreateCurrencyDto = {
    id: currencyId,
    code: `T${randomLetters.slice(0, 2)}`, // T + 2 random letters = 3 uppercase letters
    numericCode: Math.floor(Math.random() * 999) + 1,
    decimalDigits: 2,
    symbol: '$',
    name: `Test Currency ${timestamp}`,
    ...overrides,
  };

  if (autoCleanup) {
    cleanupTracker.trackCurrency(currencyId);
  }

  return currency;
}

export async function createTestCurrency(
  api: APIRequestContext,
  overrides: Partial<CreateCurrencyDto> = {},
  autoCleanup: boolean = true
): Promise<string> {
  const currency = generateTestCurrency(overrides, autoCleanup);

  const res = await api.post(apiPath('/api/currency'), { data: currency });

  if (!res.ok()) {
    throw new Error(`Failed to create test currency: ${res.status()} ${await res.text()}`);
  }

  return currency.id!;
}

// ─────────────────────────────────────────────────────────────────────────────
// Region Helpers
// ─────────────────────────────────────────────────────────────────────────────

export function generateTestRegion(
  overrides: Partial<CreateRegionDto> = {},
  autoCleanup: boolean = true
): CreateRegionDto {
  const timestamp = Date.now();
  const regionId = overrides.id ?? crypto.randomUUID();

  const region: CreateRegionDto = {
    id: regionId,
    name: `Test Region ${timestamp}`,
    subRegions: overrides.subRegions ?? [`SubRegion ${timestamp}`],
    ...overrides,
  };

  if (autoCleanup) {
    cleanupTracker.trackRegion(regionId);
  }

  return region;
}

export async function createTestRegion(
  api: APIRequestContext,
  overrides: Partial<CreateRegionDto> = {},
  autoCleanup: boolean = true
): Promise<string> {
  const region = generateTestRegion(overrides, autoCleanup);

  const res = await api.post(apiPath('/api/region'), { data: region });

  if (!res.ok()) {
    throw new Error(`Failed to create test region: ${res.status()} ${await res.text()}`);
  }

  return region.id!;
}

// ─────────────────────────────────────────────────────────────────────────────
// Country Helpers
// ─────────────────────────────────────────────────────────────────────────────

export function generateTestCountry(
  idCurrency: string,
  overrides: Partial<CreateCountryDto> = {},
  autoCleanup: boolean = true
): CreateCountryDto {
  const timestamp = Date.now();
  const countryId = overrides.id ?? crypto.randomUUID();

  const country: CreateCountryDto = {
    id: countryId,
    name: `Test Country ${timestamp}`,
    alpha2: `T${timestamp.toString().slice(-1)}`,
    alpha3: `TS${timestamp.toString().slice(-1)}`,
    code: `+${Math.floor(Math.random() * 999) + 1}`,
    capital: `Capital ${timestamp}`,
    idCurrency,
    timezone: 'UTC',
    nameNative: `Native Name ${timestamp}`,
    region: 'Test Region',
    subRegion: 'Test SubRegion',
    latitude: Math.random() * 180 - 90,
    longitude: Math.random() * 360 - 180,
    flag: '🏁',
    ...overrides,
  };

  if (autoCleanup) {
    cleanupTracker.trackCountry(countryId);
  }

  return country;
}

export async function createTestCountry(
  api: APIRequestContext,
  idCurrency: string,
  overrides: Partial<CreateCountryDto> = {},
  autoCleanup: boolean = true
): Promise<string> {
  const country = generateTestCountry(idCurrency, overrides, autoCleanup);

  const res = await api.post(apiPath('/api/country'), { data: country });

  if (!res.ok()) {
    throw new Error(`Failed to create test country: ${res.status()} ${await res.text()}`);
  }

  return country.id!;
}

// ─────────────────────────────────────────────────────────────────────────────
// State Helpers
// ─────────────────────────────────────────────────────────────────────────────

export function generateTestState(
  idCountry: string,
  overrides: Partial<CreateStateDto> = {},
  autoCleanup: boolean = true
): CreateStateDto {
  const timestamp = Date.now();
  const stateId = overrides.id ?? crypto.randomUUID();

  const state: CreateStateDto = {
    id: stateId,
    idCountry,
    code: `S${timestamp.toString().slice(-2)}`, // Max 3 characters: S + 2 digits
    name: `Test State ${timestamp}`,
    ...overrides,
  };

  if (autoCleanup) {
    cleanupTracker.trackState(stateId);
  }

  return state;
}

export async function createTestState(
  api: APIRequestContext,
  idCountry: string,
  overrides: Partial<CreateStateDto> = {},
  autoCleanup: boolean = true
): Promise<string> {
  const state = generateTestState(idCountry, overrides, autoCleanup);

  const res = await api.post(apiPath('/api/state'), { data: state });

  if (!res.ok()) {
    throw new Error(`Failed to create test state: ${res.status()} ${await res.text()}`);
  }

  return state.id!;
}

// ─────────────────────────────────────────────────────────────────────────────
// City Helpers
// ─────────────────────────────────────────────────────────────────────────────

export function generateTestCity(
  idState: string,
  overrides: Partial<CreateCityDto> = {},
  autoCleanup: boolean = true
): CreateCityDto {
  const timestamp = Date.now();
  const cityId = overrides.id ?? crypto.randomUUID();

  const city: CreateCityDto = {
    id: cityId,
    idState,
    name: `Test City ${timestamp}`,
    timezone: 'UTC',
    ...overrides,
  };

  if (autoCleanup) {
    cleanupTracker.trackCity(cityId);
  }

  return city;
}

export async function createTestCity(
  api: APIRequestContext,
  idState: string,
  overrides: Partial<CreateCityDto> = {},
  autoCleanup: boolean = true
): Promise<string> {
  const city = generateTestCity(idState, overrides, autoCleanup);

  const res = await api.post(apiPath('/api/city'), { data: city });

  if (!res.ok()) {
    throw new Error(`Failed to create test city: ${res.status()} ${await res.text()}`);
  }

  return city.id!;
}

// ─────────────────────────────────────────────────────────────────────────────
// Locality Helpers
// ─────────────────────────────────────────────────────────────────────────────

export function generateTestLocality(
  idCity: string,
  overrides: Partial<CreateLocalityDto> = {},
  autoCleanup: boolean = true
): CreateLocalityDto {
  const timestamp = Date.now();
  const localityId = overrides.id ?? crypto.randomUUID();

  const locality: CreateLocalityDto = {
    id: localityId,
    idCity,
    name: `Test Locality ${timestamp}`,
    ...overrides,
  };

  if (autoCleanup) {
    cleanupTracker.trackLocality(localityId);
  }

  return locality;
}

export async function createTestLocality(
  api: APIRequestContext,
  idCity: string,
  overrides: Partial<CreateLocalityDto> = {},
  autoCleanup: boolean = true
): Promise<string> {
  const locality = generateTestLocality(idCity, overrides, autoCleanup);

  const res = await api.post(apiPath('/api/locality'), { data: locality });

  if (!res.ok()) {
    throw new Error(`Failed to create test locality: ${res.status()} ${await res.text()}`);
  }

  return locality.id!;
}
