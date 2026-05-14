/**
 * cleanup-tracker.ts
 * Registro global de recursos creados en tests para limpieza automática
 * después de cada test.
 */

import type { APIRequestContext } from '@playwright/test';

class CleanupTracker {
  private currencyIds: Set<string> = new Set();
  private countryIds: Set<string> = new Set();
  private regionIds: Set<string> = new Set();
  private stateIds: Set<string> = new Set();
  private cityIds: Set<string> = new Set();
  private localityIds: Set<string> = new Set();
  private neighborhoodIds: Set<string> = new Set();
  private timezoneIds: Set<string> = new Set();

  /**
   * Registra un Currency para limpieza automática.
   */
  trackCurrency(id: string): void {
    this.currencyIds.add(id);
  }

  /**
   * Registra un Country para limpieza automática.
   */
  trackCountry(id: string): void {
    this.countryIds.add(id);
  }

  /**
   * Registra un Region para limpieza automática.
   */
  trackRegion(id: string): void {
    this.regionIds.add(id);
  }

  /**
   * Registra un State para limpieza automática.
   */
  trackState(id: string): void {
    this.stateIds.add(id);
  }

  /**
   * Registra un City para limpieza automática.
   */
  trackCity(id: string): void {
    this.cityIds.add(id);
  }

  /**
   * Registra un Locality para limpieza automática.
   */
  trackLocality(id: string): void {
    this.localityIds.add(id);
  }

  /**
   * Registra un Neighborhood para limpieza automática.
   */
  trackNeighborhood(id: string): void {
    this.neighborhoodIds.add(id);
  }

  /**
   * Registra un Timezone para limpieza automática.
   */
  trackTimezone(id: string): void {
    this.timezoneIds.add(id);
  }

  /**
   * Limpia todos los recursos registrados en orden inverso de dependencias.
   * Orden: Neighborhood -> Locality -> City -> State -> Country -> Region, Currency, Timezone
   */
  async cleanupAll(api: APIRequestContext): Promise<void> {
    // Eliminar Neighborhoods primero (dependen de City)
    for (const id of this.neighborhoodIds) {
      try {
        await api.delete(apiPath(`/api/neighborhood/${id}`));
      } catch (error) {
        console.warn(`⚠️ No se pudo eliminar Neighborhood ${id}:`, error);
      }
    }

    // Eliminar Localities (dependen de City)
    for (const id of this.localityIds) {
      try {
        await api.delete(apiPath(`/api/locality/${id}`));
      } catch (error) {
        console.warn(`⚠️ No se pudo eliminar Locality ${id}:`, error);
      }
    }

    // Eliminar Cities (dependen de State)
    for (const id of this.cityIds) {
      try {
        await api.delete(apiPath(`/api/city/${id}`));
      } catch (error) {
        console.warn(`⚠️ No se pudo eliminar City ${id}:`, error);
      }
    }

    // Eliminar States (dependen de Country)
    for (const id of this.stateIds) {
      try {
        await api.delete(apiPath(`/api/state/${id}`));
      } catch (error) {
        console.warn(`⚠️ No se pudo eliminar State ${id}:`, error);
      }
    }

    // Eliminar Countries (dependen de Currency)
    for (const id of this.countryIds) {
      try {
        await api.delete(apiPath(`/api/country/${id}`));
      } catch (error) {
        console.warn(`⚠️ No se pudo eliminar Country ${id}:`, error);
      }
    }

    // Eliminar Regions (independientes)
    for (const id of this.regionIds) {
      try {
        await api.delete(apiPath(`/api/region/${id}`));
      } catch (error) {
        console.warn(`⚠️ No se pudo eliminar Region ${id}:`, error);
      }
    }

    // Eliminar Currencies (independientes)
    for (const id of this.currencyIds) {
      try {
        await api.delete(apiPath(`/api/currency/${id}`));
      } catch (error) {
        console.warn(`⚠️ No se pudo eliminar Currency ${id}:`, error);
      }
    }

    // Eliminar Timezones (independientes)
    for (const id of this.timezoneIds) {
      try {
        await api.delete(apiPath(`/api/timezone/${id}`));
      } catch (error) {
        console.warn(`⚠️ No se pudo eliminar Timezone ${id}:`, error);
      }
    }

    this.reset();
  }

  /**
   * Reinicia el tracker (útil para tests beforeAll/afterAll).
   */
  reset(): void {
    this.currencyIds.clear();
    this.countryIds.clear();
    this.regionIds.clear();
    this.stateIds.clear();
    this.cityIds.clear();
    this.localityIds.clear();
    this.neighborhoodIds.clear();
    this.timezoneIds.clear();
  }
}

export const cleanupTracker = new CleanupTracker();
