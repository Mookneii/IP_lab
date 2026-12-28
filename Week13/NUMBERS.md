# Week 13 Measurements

## Part A - Before optimization

### Events list (/)
- Performance: 80
- Accessibility: 84
- Best Practices: 96
- SEO: 75
- LCP: 3.4s
- CLS: 0.07

### Event detail (/events/2)
- Performance: 82
- Accessibility: 96
- Best Practices: 96
- SEO: 93
- LCP: 3.2s
- CLS: 0

### JavaScript bundle
- Main JS file: index-aNYgVi_X.js
- Original size: 162.22 kB
- Gzip size: 58.14 kB

### API response
- Without compression: 2743 bytes
- With gzip requested: 2743 bytes
- Content-Encoding header: Not present

## Part B — API optimization

### P1: N+1 problem
- Before: 5 queries (expected for 4 bookings)
- After: 1 query

### P2: Compression
- Without gzip: 2743 bytes
- With gzip: 481 bytes
- Content-Encoding: gzip
- Size reduction: 82.5%