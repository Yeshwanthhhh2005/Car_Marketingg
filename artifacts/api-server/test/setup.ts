// Force in-memory cache + dev JWT secrets for the test run.
process.env.NODE_ENV ??= "test";
process.env.JWT_SECRET ??= "test-secret-change-in-production-test-secret-change-in-production";
process.env.JWT_REFRESH_SECRET ??= "test-refresh-change-in-production-test-refresh-change-in-production";
delete process.env.REDIS_URL;
