# Design

## Context

See `proposal.md` for motivation and the specs for observable behavior. The current `src/App.tsx` is a single static page: the amount field and calculation button are disabled, and no frontend service or shared exchange-rate type exists. After pulling SCRUM-11, `GET /api/exchange-rate` returns a normalized quote with the sale indicator, rate, `effectiveDate` and `fetchedAt`, but does not yet expose freshness. The endpoint queries the current Costa Rica date, uses no cache or fallback, and returns a controlled error when it cannot obtain valid BCCR data. The project uses React, TypeScript and Vite; this change has added the Vitest/Testing Library test setup.

## Goals / Non-Goals

**Goals:**

- Keep the HTTP boundary and response validation separate from presentation.
- Expose a server-authoritative freshness marker with the quote.
- Give the page one source of truth for quote data and its loading, error, valid and stale states.
- Reuse the validated quote for display and dependent actions without duplicating requests.
- Add automated coverage for response validation and the user-visible states.

**Non-Goals:**

- Call the BCCR from the browser, change the BCCR integration, or expose server credentials.
- Add a cached/fallback rate or allow stale data for calculation/contact.
- Implement exchange transactions, a custom margin, or a new contact channel.

## Decisions

### Isolate the endpoint contract in a typed frontend service

Add a small service under `src/services/` that requests only `GET /api/exchange-rate`, validates the response at runtime, and returns a normalized quote type from `src/types/`. Components will not parse raw JSON or make their own requests. This uses the browser's existing `fetch` API rather than adding a data-fetching dependency; there is one page and one endpoint, so a client library would add configuration without removing meaningful complexity.

The service will adapt the SCRUM-11 wire format into the frontend model and reject missing or invalid currency, sale-indicator, rate, effective-date, or `stale` data. `fetchedAt` remains optional for display. It will use the server-provided marker rather than re-evaluating freshness in the browser.

### Mark older effective dates on the server

Add a boolean `stale` to successful endpoint responses. The server compares `effectiveDate` with the current calendar date in `America/Costa_Rica`: earlier dates are stale; the same or a future date is not. Keep the existing no-cache/no-fallback behavior when BCCR requests fail. Computing the marker once on the server avoids divergent client rules; adding a cached last-known value was rejected because it needs a separate retention policy and changes the existing error contract.

### Own request lifecycle once, outside the view

Use a focused `useExchangeRate` hook to load the quote on page entry and expose a single state (`loading`, `success`, `stale`, or `error`) plus a retry action. The hook calls the service, and `App` renders that state. This keeps the current single-page structure while avoiding duplicated fetch and retry logic in the quote card, calculator, and contact control. A retry repeats the same endpoint request; failures show a safe message and never substitute a value.

### Gate dependent actions on a current validated quote

The UI may show a stale quote with its effective date and a clear stale label, but only a successful, non-stale quote is passed to calculation/contact actions. The current page has no contact channel yet; this change will preserve the gate for any dependent control integrated on this branch, without implementing a separate contact flow.

### Add focused automated tests with the Vite-compatible test stack

Use the Vitest and React Testing Library setup configured for this change to cover service validation, loading/success/error/retry/stale rendering, and disabled dependent actions. Mock `fetch`; tests must not call the BCCR or send contact messages. This fits the existing Vite setup and keeps test tooling out of the production bundle.

## Risks / Trade-offs

- **A previous business day's quote can be returned on weekends or holidays →** mark it stale, display its effective date, and keep dependent actions disabled as specified.
- **The endpoint may be unavailable or return malformed data →** show an error, offer retry, and keep dependent actions disabled; do not fall back to a sample or cached client value.
- **Adding a test runner expands development dependencies →** keep all test packages out of the production bundle and limit the setup to the client/service behavior in this change.
- **A response can change after the frontend is built →** keep wire-format adaptation in the service and test rejection of malformed responses.

## Migration Plan

No persisted data or database migration is involved. Deploy the frontend only when `GET /api/exchange-rate` returns the updated contract including `stale`. If the integration needs rollback, revert the frontend change; the page returns to its existing disabled controls and does not expose a fabricated rate.

