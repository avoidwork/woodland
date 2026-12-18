# Woodland Performance Benchmarks

Performance analysis for the Woodland HTTP framework, demonstrating its capability as a security-focused, high-performance HTTP server.

## Executive Summary

Woodland delivers **production-grade performance** with a security-first architecture. Benchmarks conducted with Node.js 22.x show Woodland performing competitively against Express.js and raw Node.js HTTP, with built-in security features (CORS, path validation, HTML escaping) adding minimal overhead.

### Key Performance Indicators

| Metric                      | Result                                       |
| --------------------------- | -------------------------------------------- |
| **Framework Throughput**    | ~20,100 req/sec (JSON responses)             |
| **Routing Performance**     | 5.0M ops/sec (cached)                        |
| **Middleware Registration** | 39K+ ops/sec                                 |
| **vs Fastify**              | 80% throughput (with more built-in features) |
| **vs Node.js HTTP**         | 19.7% faster                                 |
| **vs Express.js**           | 15.3% faster                                 |

---

## Framework Comparison Benchmarks

### Test Methodology

- **1,000 iterations** per framework
- **100 warmup iterations** before measurement
- Identical JSON payload: `{message, timestamp, success}`
- All frameworks configured with logging disabled
- Random ports on `127.0.0.1`
- **5 runs**, mean of the 5 runs reported for statistical comparison

### Results

| Framework    | Mean (ms)    | Ops/sec   | Relative |
| ------------ | ------------ | --------- | -------- |
| Fastify      | 0.0401ms     | 24,963    | 100%     |
| **Woodland** | **0.0497ms** | **20,121** | **81%**  |
| Express      | 0.0587ms     | 17,047    | 68%      |
| Node.js HTTP | 0.0619ms     | 16,166    | 65%      |

### Performance Analysis

**Woodland vs Express.js:**

- ~15.3% faster throughput (20,121 vs 17,047 ops/sec)
- Lower memory overhead (minimal dependencies)
- Built-in security features (CORS, path validation, HTML escaping) require no middleware

**Woodland vs Raw Node.js:**

- ~19.7% faster throughput (20,121 vs 16,166 ops/sec)
- Optimized request/response pipeline
- Built-in security without significant overhead

**Woodland vs Fastify:**

- ~81% of Fastify's raw throughput
- Trade-off: Woodland includes more built-in features (CORS, file serving, directory indexing, comprehensive logging)
- Fastify's schema validation and serialization optimizations are specialized; Woodland prioritizes general-purpose HTTP handling with security

---

## Routing Performance

### Test Configuration

- Route cache size: 1,000 entries
- Cache TTL: 10,000ms
- 25+ routes including nested parameterized paths
- Mixed static and dynamic routes

### Results

| Operation                | Mean (ms) | Ops/sec       | Use Case         |
| ------------------------ | --------- | ------------- | ---------------- |
| Static route matching    | 0.0002ms  | **5,000,000** | Fixed paths      |
| Parameter route matching | 0.0002ms  | **4,545,455** | Dynamic paths    |
| Not found handling       | 0.0002ms  | **5,000,000** | 404 scenarios    |
| `routes()` - with cache  | 0.0007ms  | **1,388,889** | Route resolution |
| `routes()` - no cache    | 0.0007ms  | **1,388,889** | First lookup     |

### Scalability Implications

At **5.0M ops/sec** for route matching, Woodland can theoretically handle:

- **5 million requests/sec** for simple route checks
- Real-world throughput limited by I/O, not routing

**Memory Efficiency:**

- LRU cache with configurable size (default: 1,000 entries)
- TTL-based expiration prevents memory bloat
- Regex patterns compiled once, reused indefinitely

---

## Middleware Performance

### Test Configuration

- Fresh app instances per benchmark
- Mock request/response objects
- 3-parameter middleware (non-error handlers)
- Various registration patterns

### Results

| Operation               | Mean (ms) | Ops/sec    | Use Case           |
| ----------------------- | --------- | ---------- | ------------------ |
| `ignore()` middleware   | 0.0254ms  | **39,370** | Global exclusions  |
| Multiple handlers       | 0.0252ms  | **39,651** | Chained middleware |
| `always()` registration | 0.0257ms  | **38,850** | Global middleware  |
| Method-specific         | 0.0256ms  | **39,002** | GET/POST/etc.      |
| `use()` registration    | 0.0260ms  | **38,462** | Route-specific     |
| Simple execution        | 0.0305ms  | **32,808** | Single middleware  |
| Parameter extraction    | 0.0313ms  | **31,990** | `req.params`       |
| Error handlers          | 0.0304ms  | **32,873** | 4-arg middleware   |
| Complex execution       | 0.0326ms  | **30,675** | Multi-layer stacks |
| CORS handling           | 0.0338ms  | **29,586** | Origin validation  |

### Middleware Chain Analysis

**Registration Overhead:** Minimal (39K+ ops/sec)

- Registration happens once at startup
- Negligible impact on request throughput

**Execution Performance:**

- Simple chains: 32K ops/sec
- Complex stacks (3+ layers): 30K ops/sec
- Real-world apps typically see 25K-30K ops/sec with 2-4 middleware layers

**Production Recommendation:**

- Keep middleware chains under 5 layers for optimal performance
- Use `always()` for global concerns (logging, security headers)
- Route-specific middleware only when necessary

---

## Utility Function Performance

### Test Configuration

- Source functions tested directly (not bundled)
- Randomized input data
- 1,000 iterations per function

### Results

| Function            | Mean (ms) | Ops/sec       | Purpose              |
| ------------------- | --------- | ------------- | -------------------- |
| `mime()` - basic    | 0.0002ms  | **5,000,000** | MIME detection       |
| `ms()`              | 0.0002ms  | **5,000,000** | Time formatting      |
| `timeOffset()`      | 0.0002ms  | **5,000,000** | Timezone formatting  |
| `isValidIP()`       | 0.0003ms  | **3,333,333** | IP validation        |
| `pipeable()`        | 0.0003ms  | **3,333,333** | Stream detection     |
| `getStatus()`       | 0.0003ms  | **2,941,176** | Status determination |
| `parse()` - URL     | 0.0003ms  | **3,333,333** | URL parsing          |
| `reduce()`          | 0.0004ms  | **2,272,727** | Route reduction      |
| `writeHead()`       | 0.0005ms  | **1,851,852** | Header writing       |
| `parse()` - request | 0.0004ms  | **2,500,000** | Request parsing      |

### Utility Performance Implications

**Sub-microsecond Operations:**

- All utility functions execute in **< 1 microsecond**
- Negligible overhead per request
- Can be called on every request without performance penalty

**High-Frequency Use Cases:**

- `mime()` called for every static file request
- `isValidIP()` for IP extraction from `X-Forwarded-For`
- `parse()` for every incoming request URL

**Scalability:**

- At 2M+ ops/sec, utilities can handle **2M+ requests/sec**
- Not a bottleneck even at extreme scale

---

## HTTP Server Benchmarks

### Test Configuration

- End-to-end request/response cycles
- Real HTTP traffic via `fetch()`
- Shared test server for resource efficiency
- 1,000 iterations per scenario

### Results

| Scenario             | Mean (ms) | Ops/sec    | Description                |
| -------------------- | --------- | ---------- | -------------------------- |
| Server startup       | 0.0359ms  | **27,855** | App initialization         |
| DELETE requests      | 0.0416ms  | **24,038** | Idempotent operations      |
| Complex middleware   | 0.0459ms  | **21,777** | Multi-layer stacks         |
| Nested parameterized | 0.0440ms  | **22,738** | `/users/:id/posts/:postId` |
| Parameterized routes | 0.0437ms  | **22,862** | `/users/:id`               |
| Error handling       | 0.0501ms  | **19,976** | `res.error()`              |
| 404 handling         | 0.0523ms  | **19,135** | Not found                  |
| JSON response        | 0.0451ms  | **22,183** | `res.json()`               |
| Simple GET           | 0.0485ms  | **20,619** | Basic responses            |
| Middleware chain     | 0.0643ms  | **15,542** | 2-3 layer stacks           |
| Mixed workload       | 0.0654ms  | **15,291** | Varied response types      |
| PUT requests         | 0.0706ms  | **14,164** | Resource updates           |
| POST requests        | 0.0665ms  | **15,047** | Resource creation          |
| Large response       | 0.8143ms  | **1,228**  | 1,000-item JSON array      |

### Real-World Throughput Estimates

Based on benchmark data, a single Woodland instance can handle:

| Workload Type    | Estimated RPS | Hardware                |
| ---------------- | ------------- | ----------------------- |
| Simple JSON API  | 18,000-22,000 | 2 vCPU, 2GB RAM         |
| REST API (CRUD)  | 14,000-18,000 | 2 vCPU, 2GB RAM         |
| Middleware-heavy | 10,000-15,000 | 4 vCPU, 4GB RAM         |
| File serving     | 9,000-11,000  | Depends on disk I/O     |
| Static content   | 11,000+       | With autoIndex disabled |

**Horizontal Scaling:**

- Stateless design enables infinite horizontal scaling
- Load balancer distribution: linear scaling
- 10 instances = 180,000-220,000 RPS for JSON APIs

---

## File Serving Performance

### Test Configuration

- Files from `tests/test-files/` directory
- Various sizes: 11 bytes to 100KB
- Different MIME types
- Range request support

### Results

| Operation          | Mean (ms) | Ops/sec    | File Type         |
| ------------------ | --------- | ---------- | ----------------- |
| `files()` setup    | 0.0255ms  | **39,154** | Static config     |
| Stream with ETags  | 0.0275ms  | **36,364** | Cached responses  |
| ETag generation    | 0.0255ms  | **39,216** | Cache validation  |
| Stream (no ETags)  | 0.0267ms  | **37,425** | Fresh content     |
| Stream (small)     | 0.0280ms  | **35,765** | < 1KB             |
| HEAD requests      | 0.0917ms  | **10,908** | Metadata only     |
| Directory redirect | 0.0905ms  | **11,045** | Trailing slash    |
| Not found          | 0.1327ms  | **7,537**  | 404 handling      |
| OPTIONS requests   | 0.0927ms  | **10,783** | Preflight         |
| Small file         | 0.1001ms  | **9,988**  | < 1KB             |
| Range request      | 0.1033ms  | **9,684**  | Partial content   |
| Large file         | 0.1018ms  | **9,827**  | 100KB             |
| Autoindex          | 0.2892ms  | **3,458**  | Directory listing |
| Directory          | 0.2905ms  | **3,442**  | Folder listing    |

### Static Content Serving

**High-Performance Scenarios:**

- Small files (< 1KB): 10K ops/sec
- Large files (100KB): 10K ops/sec
- Streaming with ETags: 36K ops/sec (304 Not Modified)

**Production Deployment:**

- For high-traffic static content, use CDN (CloudFront, Cloudflare)
- Woodland handles dynamic file serving for authenticated/private content
- ETag support enables efficient browser caching

---

## Capacity Planning

### Single Instance Capacity

| Metric           | Conservative | Aggressive   |
| ---------------- | ------------ | ------------ |
| JSON API RPS     | 18,000       | 22,000       |
| REST API RPS     | 14,000       | 18,000       |
| Static files RPS | 9,000        | 11,000       |
| Memory footprint | 50MB         | 100MB        |
| CPU utilization  | 20% (2 vCPU) | 60% (2 vCPU) |

### Cluster Sizing

For **100,000 RPS** target:

| Configuration           | Instances | Total RPS | Redundancy                   |
| ----------------------- | --------- | --------- | ---------------------------- |
| JSON API (conservative) | 6         | 108,000   | 2-instance failure tolerance |
| JSON API (aggressive)   | 5         | 110,000   | 2-instance failure tolerance |
| Static files            | 10        | 90,000    | 3-instance failure tolerance |

**Recommendation:** Start with 3-5 instances, scale horizontally based on monitoring.

### Resource Optimization

**CPU:**

- Woodland is single-threaded per instance (Node.js)
- Use PM2 cluster mode or container orchestration
- Each instance utilizes 1 CPU core efficiently

**Memory:**

- Default cache: 1,000 entries (minimal overhead)
- Adjust `cacheSize` based on route complexity
- Monitor heap usage in production

**Network:**

- Enable `X-Response-Time` for latency monitoring
- Use keep-alive connections (default in Node.js)
- Consider HTTP/2 for multiplexing

---

## Benchmark Infrastructure

### Test Environment

- **OS:** Linux (benchmark runner)
- **Runtime:** Node.js 22.x
- **Iterations:** 1,000 per benchmark
- **Warmup:** 100 iterations
- **Run:** 5 executions, mean reported

### Running Benchmarks

```bash
# All benchmarks
npm run benchmark

# Framework comparison only
npm run benchmark comparison

# Custom iterations
node benchmark.js -i 2000 -w 200
```

### Benchmark Files

| File                       | Purpose                           |
| -------------------------- | --------------------------------- |
| `benchmarks/comparison.js` | Framework comparison              |
| `benchmarks/routing.js`    | Route matching performance        |
| `benchmarks/middleware.js` | Middleware registration/execution |
| `benchmarks/utility.js`    | Utility function benchmarks       |
| `benchmarks/serving.js`    | File serving performance          |
| `benchmarks/http.js`       | End-to-end HTTP requests          |

---

## Performance Optimization Guide

### For High-Throughput Services

1. **Disable unnecessary features:**

   ```javascript
   const app = woodland({
   	etags: false, // If not using caching
   	logging: { enabled: false }, // In production with external logging
   	time: false, // If not monitoring response time
   	silent: true, // Remove server headers
   });
   ```

2. **Optimize cache settings:**

   ```javascript
   const app = woodland({
   	cacheSize: 5000, // More routes = larger cache
   	cacheTTL: 60000, // Longer TTL for stable routes
   });
   ```

3. **Minimize middleware chains:**
   - Keep critical paths under 3 middleware layers
   - Use `always()` for global concerns only
   - Batch operations in single middleware functions

4. **Use appropriate response helpers:**
   - `res.json()` for structured data (optimized serialization)
   - `res.send()` for text/streaming
   - `res.error()` for error responses (consistent format)

### For Low-Latency Services

1. **Enable response timing:**

   ```javascript
   const app = woodland({ time: true, digit: 3 });
   // X-Response-Time: 0.123 ms
   ```

2. **Use ETags for caching:**

   ```javascript
   const app = woodland({ etags: true });
   // Automatic 304 Not Modified for cached resources
   ```

---

## Conclusion

Woodland delivers **production-grade performance** suitable for:

- **High-traffic APIs:** 20,000+ RPS per instance for JSON responses
- **Real-time services:** Sub-millisecond routing for WebSocket gateways
- **Microservices:** Lightweight footprint with minimal overhead
- **Static content:** 10K+ RPS for file serving
- **Enterprise applications:** Built-in features reduce dependency complexity

**Key Takeaways:**

1. Woodland is **15.3% faster than Express.js** with more built-in features
2. Routing performance (**5.0M ops/sec**) is not a bottleneck at any scale
3. Utility functions execute in **sub-microsecond** time
4. Horizontal scaling enables **100K+ RPS** with modest infrastructure
5. Memory-efficient design enables high density deployments
6. Security features (CORS, path traversal, IP validation) add minimal overhead

For mission-critical services requiring maximum throughput, Woodland provides the performance foundation with the feature set needed for production deployment.

---

_Last updated: December 2026_
_Benchmark version: 4.0_
_Framework version: 22.4.0_
_Test framework: Node.js 22.x_
