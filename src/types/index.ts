/**
 * Types & DTOs for ms-locations
 */

// ─────────────────────────────────────────────────────────────────────────────
// Currency DTOs
// ─────────────────────────────────────────────────────────────────────────────

export interface CurrencyDto {
  id: string;
  code: string;
  numericCode: number;
  decimalDigits: number;
  symbol: string;
  name: string;
  isActive: boolean;
}

export interface CreateCurrencyDto {
  id?: string;
  code: string;
  numericCode: number;
  decimalDigits: number;
  symbol: string;
  name: string;
}

export interface UpdateCurrencyDto {
  id?: string;
  code: string;
  numericCode: number;
  decimalDigits: number;
  symbol: string;
  name: string;
  isActive: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Region DTOs
// ─────────────────────────────────────────────────────────────────────────────

export interface RegionDto {
  id: string;
  name: string;
  subRegions: string[];
  isActive: boolean;
}

export interface CreateRegionDto {
  id?: string;
  name: string;
  subRegions: string[];
}

export interface UpdateRegionDto {
  id?: string;
  name: string;
  subRegions: string[];
  isActive: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Country DTOs
// ─────────────────────────────────────────────────────────────────────────────

export interface CountryDto {
  id: string;
  name: string;
  alpha2: string;
  alpha3: string;
  code: string;
  capital?: string;
  idCurrency: string;
  timezone: string;
  nameNative: string;
  region: string;
  subRegion: string;
  latitude: number;
  longitude: number;
  flag?: string;
  isActive: boolean;
}

export interface CreateCountryDto {
  id?: string;
  name: string;
  alpha2: string;
  alpha3: string;
  code: string;
  capital?: string;
  idCurrency: string;
  timezone: string;
  nameNative: string;
  region: string;
  subRegion: string;
  latitude: number;
  longitude: number;
  flag?: string;
}

export interface UpdateCountryDto {
  id?: string;
  name: string;
  alpha2: string;
  alpha3: string;
  code: string;
  capital?: string;
  idCurrency: string;
  timezone: string;
  nameNative: string;
  region: string;
  subRegion: string;
  latitude: number;
  longitude: number;
  flag?: string;
  isActive: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// State DTOs
// ─────────────────────────────────────────────────────────────────────────────

export interface StateDto {
  id: string;
  idCountry: string;
  code: string;
  name: string;
  isActive: boolean;
}

export interface CreateStateDto {
  id?: string;
  idCountry: string;
  code: string;
  name: string;
}

export interface UpdateStateDto {
  id?: string;
  idCountry: string;
  code: string;
  name: string;
  isActive: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// City DTOs
// ─────────────────────────────────────────────────────────────────────────────

export interface CityDto {
  id: string;
  idState: string;
  name: string;
  timezone: string;
  isActive: boolean;
}

export interface CreateCityDto {
  id?: string;
  idState: string;
  name: string;
  timezone: string;
}

export interface UpdateCityDto {
  id?: string;
  idState: string;
  name: string;
  timezone: string;
  isActive: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Locality DTOs
// ─────────────────────────────────────────────────────────────────────────────

export interface LocalityDto {
  id: string;
  idCity: string;
  name: string;
  isActive: boolean;
}

export interface CreateLocalityDto {
  id?: string;
  idCity: string;
  name: string;
}

export interface UpdateLocalityDto {
  id?: string;
  idCity: string;
  name: string;
  isActive: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Paginación (CodeDesignPlus.Net.Core.Abstractions.Models.Pager)
// ─────────────────────────────────────────────────────────────────────────────

export interface Pagination<T> {
  data: T[];
  totalCount: number;
  limit: number;
  skip: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Problem Details (RFC 7807) - Respuestas de error 400
// ─────────────────────────────────────────────────────────────────────────────

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]>;
  extensions?: {
    layer?: string;        // "Application", "Infrastructure", "Domain"
    error_code?: string;   // Código de error específico (ej: "203")
    [key: string]: any;    // Permite otras extensiones
  };
}
