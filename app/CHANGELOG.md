# BBterminal Improvements - Changelog

## [Unreleased]

### Added
- **Configuration System** (`src/config/thresholds.ts`)
  - Centralized all signal thresholds in a single configuration file
  - Added API, query, and UI configuration constants
  - Documented rationale for threshold values

- **Error Boundary Component** (`src/components/ui/ErrorBoundary.tsx`)
  - React Error Boundary to catch and display component errors gracefully
  - Prevents entire app from crashing when a single component fails
  - Includes retry functionality and optional custom fallback

- **Reusable Signal Components** (`src/components/signals/SignalComponents.tsx`)
  - Extracted `SignalRow`, `KV`, and `NoDataBlock` from INTEL.tsx
  - Promotes code reuse across different function components
  - Cleaner separation of concerns

- **Unit Tests** (`tests/signals.test.ts`)
  - Comprehensive test suite for signal functions using Vitest
  - Tests for sigMA, sigPE, sig52w, sigGrowth, sigDebtEquity, and tally
  - Covers edge cases and boundary conditions

- **Rate Limiting** (`src/lib/api.ts`)
  - Implemented RateLimiter class to prevent API abuse
  - Default limit: 10 requests per second
  - Sliding window algorithm for fair rate limiting

- **Query Caching Strategy** (`src/functions/INTEL.tsx`)
  - Configured staleTime for different data types:
    - Quotes: 5 seconds (real-time)
    - Profile/Income: 1 hour (slow-changing)
    - Metrics/Consensus: 5 minutes
    - News: 1 minute
  - Reduces unnecessary API calls and improves performance

- **Error Handling** (`src/functions/INTEL.tsx`)
  - Proper error state handling with ErrorBoundary
  - Loading states separated from error states
  - User-friendly error messages

### Changed
- **Signals Library** (`src/lib/signals.ts`)
  - Refactored all signal functions to use centralized thresholds
  - Added comprehensive JSDoc documentation to all exported functions
  - Improved type safety and null handling
  - Better code organization with clear function purposes

- **API Layer** (`src/lib/api.ts`)
  - Added name property to ApiError class for better error identification
  - Integrated rate limiting into all API calls
  - Added GetOptions interface for future extensibility

- **INTEL Component** (`src/functions/INTEL.tsx`)
  - Reduced from 320 lines to ~290 lines by extracting components
  - Moved loading/error handling before data processing
  - Uses imported SignalRow, KV, NoDataBlock components
  - Implements proper query caching configuration

### Documentation
- Added inline JSDoc comments to all public API functions
- Created CHANGELOG.md following Keep a Changelog format
- Documented threshold rationales in config file

---

## Previous Versions

### [0.1.0] - Initial Release
- Bloomberg-style terminal with multiple functions
- Stock intelligence scorecard (INTEL)
- Real-time quotes, charts, financials
- Analyst estimates and news integration
- Command-based navigation system
