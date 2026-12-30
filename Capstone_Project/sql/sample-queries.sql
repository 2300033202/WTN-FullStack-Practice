-- Useful SQL queries for Gadapa viva demo and database verification

-- 1. Row counts across all 6 microservice schemas
SELECT 'gadapa_auth.user_accounts' AS table_name, COUNT(*) AS rows_count FROM gadapa_auth.user_accounts
UNION ALL SELECT 'gadapa_user.user_profiles', COUNT(*) FROM gadapa_user.user_profiles
UNION ALL SELECT 'gadapa_property.properties', COUNT(*) FROM gadapa_property.properties
UNION ALL SELECT 'gadapa_enquiry.enquiries', COUNT(*) FROM gadapa_enquiry.enquiries
UNION ALL SELECT 'gadapa_visit.site_visits', COUNT(*) FROM gadapa_visit.site_visits
UNION ALL SELECT 'gadapa_notification.notifications', COUNT(*) FROM gadapa_notification.notifications;

-- 2. Properties by city and listing type
SELECT city, listing_type, status, COUNT(*) AS total
FROM gadapa_property.properties
GROUP BY city, listing_type, status
ORDER BY city, listing_type;

-- 3. Average price per sq.ft for SALE properties by city & locality
SELECT city, locality,
       COUNT(*) AS homes,
       ROUND(AVG(price / area_sqft), 0) AS avg_price_per_sqft
FROM gadapa_property.properties
WHERE listing_type = 'SALE' AND status = 'AVAILABLE'
GROUP BY city, locality
ORDER BY city, avg_price_per_sqft DESC;

-- 4. Listings waiting for Admin approval
SELECT id, title, city, locality, price, agent_email, status
FROM gadapa_property.properties
WHERE status = 'PENDING';

-- 5. Active site visit slots (double-booking protection check)
SELECT property_id, property_title, visit_date, time_slot, customer_email, status
FROM gadapa_visit.site_visits
WHERE status IN ('REQUESTED', 'CONFIRMED')
ORDER BY visit_date, time_slot;

-- 6. Unread Kafka-delivered notifications
SELECT id, event_type, recipient_email, title, read_flag, created_at
FROM gadapa_notification.notifications
ORDER BY created_at DESC;
