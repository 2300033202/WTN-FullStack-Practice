package com.wipro.lab.day12;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@SpringBootApplication
@RestController
@RequestMapping("/events")
public class Day12KafkaApp {
    private static final Logger log = LoggerFactory.getLogger(Day12KafkaApp.class);
    private static final String TOPIC = "student-events";

    private final KafkaTemplate<String, String> kafka;
    private final List<String> received = new CopyOnWriteArrayList<>();

    public Day12KafkaApp(KafkaTemplate<String, String> kafka) {
        this.kafka = kafka;
    }

    public static void main(String[] args) { SpringApplication.run(Day12KafkaApp.class, args); }

    @PostMapping("/register")
    public String register(@RequestParam String name, @RequestParam String dept) {
        String event = "StudentRegistered:" + name + ":" + dept;
        kafka.send(TOPIC, name, event);
        return "Published to Kafka topic '" + TOPIC + "': " + event;
    }

    @KafkaListener(topics = TOPIC, groupId = "student-marks-group")
    public void onStudentRegistered(String message) {
        log.info("MarksService received Kafka event -> {}", message);
        received.add(message);
    }

    @GetMapping("/received")
    public List<String> receivedEvents() { return received; }
}
