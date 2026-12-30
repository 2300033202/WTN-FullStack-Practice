# Day 12 — Event-Driven Microservices using Apache Kafka

Workflow:
`Student Registration` → `Kafka Producer` → `student-events` topic → `Kafka Consumer` → `Marks Service`

1. Ensure Kafka (KRaft) is running on `localhost:9092`.
2. Create topic: `kafka-topics.bat --create --if-not-exists --topic student-events --bootstrap-server localhost:9092`
3. Run `mvn spring-boot:run` and test `POST http://localhost:8098/events/register?name=Aarav&dept=CSE` and `GET http://localhost:8098/events/received`.
