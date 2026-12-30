-- Gadapa Real Estate Property Management System
-- One MySQL schema per microservice (database-per-service pattern)

CREATE DATABASE IF NOT EXISTS gadapa_auth CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS gadapa_user CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS gadapa_property CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS gadapa_enquiry CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS gadapa_visit CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS gadapa_notification CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Note: search-service is stateless (calls property-service via OpenFeign with Resilience4j).
-- Note: eureka-server and api-gateway do not need a database.
