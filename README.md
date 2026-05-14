# ms-locations-playwright

Playwright test suite for the Locations microservice REST API. This project provides comprehensive E2E, smoke, and regression tests for all location-related entities.

## Features

- **Automatic cleanup**: All test resources are automatically tracked and deleted after each test
- **Multi-environment**: Supports local and staging environments
- **Authentication**: Automatic token acquisition and caching from Azure AD
- **Comprehensive coverage**: Tests for all CRUD operations on all entities

## Entities Tested

- **Currency** - ISO 4217 currency codes
- **Region** - Geographic regions
- **Country** - Countries with full metadata
- **State** - States/provinces within countries
- **City** - Cities within states
- **Locality** - Localities within cities
- **Neighborhood** - Neighborhoods within localities (read-only tests)
- **Timezone** - Timezone information (read-only tests)

## Project Structure

```
ms-locations-playwright/
├── src/
│   ├── config/
│   │   └── environments.ts       # Environment configuration (local/staging)
│   ├── fixtures/
│   │   └── index.ts              # Playwright fixtures (api, anonApi, env)
│   ├── helpers/
│   │   ├── cleanup-tracker.ts    # Automatic resource cleanup system
│   │   ├── test-data.ts          # Test data generation and creation helpers
│   │   └── settings-cache.ts     # Auth token caching
│   ├── types/
│   │   └── index.ts              # TypeScript DTOs and types
│   └── tests/
│       ├── suites/               # CRUD test suites by entity
│       │   ├── currency-crud.spec.ts
│       │   ├── country-crud.spec.ts
│       │   ├── state-crud.spec.ts
│       │   ├── city-crud.spec.ts
│       │   ├── locality-crud.spec.ts
│       │   └── locations.spec.ts
│       └── flows/                # End-to-end flow tests
│           └── smoke.flow.ts
├── global-setup.ts               # Token acquisition before tests
├── playwright.config.ts          # Playwright configuration
├── .env.local                    # Local environment variables
├── .env.staging                  # Staging environment variables
└── package.json
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set environment variables in `.env.local` (for local testing):
   ```env
   ENV=local
   TOKEN_URL=<your-azure-ad-token-url>
   CLIENT_SECRET=<your-client-secret>
   TEST_USER=<your-test-user>
   TEST_PASSWORD=<your-test-password>
   ```

3. Start the Locations microservice locally:
   ```bash
   cd D:/ExcellenceForge/Microservices/CodeDesignPlus.Net.Microservice.Locations/src/entrypoints/CodeDesignPlus.Net.Microservice.Locations.Rest
   dotnet run
   ```

## Running Tests

### Run all tests (local environment)
```bash
npm test
```

### Run tests in staging
```bash
npm run test:staging
```

### Run smoke tests only
```bash
npm run test:smoke
```

### Run specific test suites
```bash
npm run test:suites
npm run test:flows
```

### Run with UI mode (debugging)
```bash
npm run test:ui
```

### Run with debug mode
```bash
npm run test:debug
```

## Test Patterns

### Helper Functions

All tests MUST use helper functions to create resources. This ensures automatic cleanup:

```typescript
// ✅ CORRECT: Uses helper (auto-cleanup)
const currencyId = await createTestCurrency(api);
const countryId = await createTestCountry(api, currencyId);
const stateId = await createTestState(api, countryId);

// ❌ WRONG: Manual creation (no cleanup)
await api.post('/api/currency', { data: {...} });
```

### Entity Dependencies

The helper functions handle dependencies correctly:

```typescript
// Create a complete hierarchy
const currencyId = await createTestCurrency(api);
const countryId = await createTestCountry(api, currencyId);  // requires currency
const stateId = await createTestState(api, countryId);       // requires country
const cityId = await createTestCity(api, stateId);           // requires state
const localityId = await createTestLocality(api, cityId);    // requires city
```

### Cleanup Order

Resources are deleted in reverse dependency order automatically:
1. Neighborhoods
2. Localities
3. Cities
4. States
5. Countries
6. Regions, Currencies, Timezones

## Test Results

**Total Tests**: 54  
**Passed**: 54  
**Failed**: 0  
**Pass Rate**: 100%

### Test Breakdown

- **Currency CRUD**: 9 tests
- **Country CRUD**: 7 tests
- **State CRUD**: 7 tests
- **City CRUD**: 7 tests
- **Locality CRUD**: 7 tests
- **Locations (Integration)**: 9 tests
- **Smoke Flows**: 4 tests (2 projects × 2 flows)

### Database Cleanup Verification

After all tests complete, the database contains:
- **Currencies**: 158 (pre-existing, ISO 4217 standard currencies)
- **Countries**: 5 (pre-existing, test data)
- **States**: 0 (all test data cleaned up)
- **Cities**: 0 (all test data cleaned up)
- **Localities**: 0 (all test data cleaned up)

✅ All test-created resources are successfully cleaned up!

## Configuration

### Environment Files

- `.env.local`: Local development (http://localhost:5000)
- `.env.staging`: Staging environment (https://services.kappali.com/ms-locations)

### Playwright Config

The `playwright.config.ts` defines three projects:
- **suites**: Runs all CRUD test suites
- **flows**: Runs end-to-end flow tests
- **smoke**: Runs tests tagged with @smoke

## Authentication

Tests use Azure AD authentication with the following flow:
1. `global-setup.ts` obtains a token before any tests run
2. Token is cached in `.settings-cache.json` with expiration
3. Token is reused across all tests (expires in ~1 hour)
4. Token is automatically refreshed if expired

## Reports

After test execution, view the HTML report:
```bash
npm run report
```

Reports are generated in:
- `reports/html/` - HTML report
- `reports/junit.xml` - JUnit XML (for CI)

## CI/CD

For CI environments:
```bash
npm run test:ci
```

This runs tests in staging with JUnit reporter for integration with CI systems.

## Troubleshooting

### Tests timing out
- Ensure the Locations microservice is running locally
- Check network connectivity to staging environment
- Verify authentication credentials are correct

### Cleanup not working
- Check that all test helpers use `autoCleanup: true` (default)
- Verify cleanup tracker is called in fixtures `afterEach`

### Token expired
- Delete `.settings-cache.json`
- Run tests again to obtain fresh token

## Contributing

When adding new tests:
1. Always use helper functions from `src/helpers/test-data.ts`
2. Ensure proper entity dependencies are maintained
3. Add cleanup tracking for any new entities
4. Update this README with new test counts

## License

Proprietary - CodeDesignPlus - ExcellenceForge
