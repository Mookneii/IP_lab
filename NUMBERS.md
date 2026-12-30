# Week 13 extra: my numbers

## Part A and Part E comparison

| What | How | Before | After |
|---|---|---:|---:|
| SQL queries for one `GET /books` | `X-Query-Count` header | 14 | 2 |
| Bytes of `GET /books?pageSize=50` without gzip | `curl` | 7,861 bytes | 7,861 bytes |
| Bytes of `GET /books?pageSize=50` with gzip | `curl` with `Accept-Encoding: gzip` | 7,861 bytes | 1,352 bytes |
| First JavaScript download | `npm run build` | 349.30 kB (60.14 kB gzip) | 102.06 kB (39.36 kB gzip) |
| Separate Help page JavaScript | `npm run build` | Included in original bundle | 249.58 kB (20.42 kB gzip) |

## SQL query execution plans and times

### Before

| Query | Execution plan | Time |
|---|---|---:|
| Q1 | SCAN books | 3.63 ms |
| Q2 | SCAN books + USE TEMP B-TREE FOR ORDER BY | 2.47 ms |
| Q3 | SCAN books + USE TEMP B-TREE FOR ORDER BY | 3.11 ms |
| Q4 | SCAN books | 4.35 ms |

### After

| Query | Execution plan | Time |
|---|---|---:|
| Q1 | SEARCH books USING COVERING INDEX books_genre_title | 0.19 ms |
| Q2 | SCAN books USING COVERING INDEX books_title | 0.02 ms |
| Q3 | SEARCH books USING COVERING INDEX books_genre_title | 0.01 ms |
| Q4 | SCAN books USING COVERING INDEX books_title | 2.54 ms |

## Lighthouse scores

| Page and category | Before | After |
|---|---:|---:|
| List page – Performance | 99 | 91 |
| List page – Accessibility | 80 | 100 |
| List page – Best Practices | 100 | 100 |
| List page – SEO | 83 | 100 |
| Book page – Performance | 100 | Not measured |
| Book page – Accessibility | 90 | Not measured |
| Book page – Best Practices | 100 | Not measured |
| Book page – SEO | 92 | Not measured |

### LCP / CLS

| Metric | Before | After |
|---|---:|---|
| LCP | 2.0 seconds | Not measured |
| CLS | 0.041 | Not measured |

## Problems Lighthouse showed on the list page (Part A)

1. Accessibility issues contributed to the original score of 80.
2. SEO issues contributed to the original score of 83.

*Add the exact Lighthouse audit names from your original report if available.*

# Week 13 extra: my numbers

## Part A and Part E comparison

| What | How | Before | After |
|---|---|---:|---:|
| SQL queries for one `GET /books` | `X-Query-Count` header | 14 | 2 |
| Bytes of `GET /books?pageSize=50` without gzip | `curl` | 7,861 bytes | 7,861 bytes |
| Bytes of `GET /books?pageSize=50` with gzip | `curl` with `Accept-Encoding: gzip` | 7,861 bytes | 1,352 bytes |
| First JavaScript download | `npm run build` | 349.30 kB (60.14 kB gzip) | 102.06 kB (39.36 kB gzip) |
| Separate Help page JavaScript | `npm run build` | Included in original bundle | 249.58 kB (20.42 kB gzip) |

## SQL query execution plans and times

### Before

| Query | Execution plan | Time |
|---|---|---:|
| Q1 | SCAN books | 3.63 ms |
| Q2 | SCAN books + USE TEMP B-TREE FOR ORDER BY | 2.47 ms |
| Q3 | SCAN books + USE TEMP B-TREE FOR ORDER BY | 3.11 ms |
| Q4 | SCAN books | 4.35 ms |

### After

| Query | Execution plan | Time |
|---|---|---:|
| Q1 | SEARCH books USING COVERING INDEX books_genre_title | 0.19 ms |
| Q2 | SCAN books USING COVERING INDEX books_title | 0.02 ms |
| Q3 | SEARCH books USING COVERING INDEX books_genre_title | 0.01 ms |
| Q4 | SCAN books USING COVERING INDEX books_title | 2.54 ms |

## Lighthouse scores

| Page and category | Before | After |
|---|---:|---:|
| List page – Performance | 99 | 91 |
| List page – Accessibility | 80 | 100 |
| List page – Best Practices | 100 | 100 |
| List page – SEO | 83 | 100 |
| Book page – Performance | 100 | Not measured |
| Book page – Accessibility | 90 | Not measured |
| Book page – Best Practices | 100 | Not measured |
| Book page – SEO | 92 | Not measured |

### LCP / CLS

| Metric | Before | After |
|---|---:|---|
| LCP | 2.0 seconds | Not measured |
| CLS | 0.041 | Not measured |

## Problems Lighthouse showed on the list page (Part A)

1. Accessibility issues contributed to the original score of 80.
2. SEO issues contributed to the original score of 83.

*Add the exact Lighthouse audit names from your original report if available.*

## Problems that only the keyboard test showed (Part E)

1. No major keyboard navigation problems were found. I could navigate through the website using Tab and Shift + Tab, and activate interactive elements using Enter and Space.
2. The visible focus indicator made it easier to identify the currently focused element. The skip-to-main link, search form, book links, reservation form, and notice close button were keyboard accessible. The page also remained usable at 200% zoom.


