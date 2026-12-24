package com.campusiq.gateway.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

import java.net.InetSocketAddress;
import java.net.Socket;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/gateway")
public class HealthController {

    @Value("${AUTH_SERVICE_HOST:localhost}")
    private String authHost;
    @Value("${CONTEST_SERVICE_HOST:localhost}")
    private String contestHost;
    @Value("${SUBMISSION_SERVICE_HOST:localhost}")
    private String submissionHost;
    @Value("${EVALUATION_SERVICE_HOST:localhost}")
    private String evaluationHost;
    @Value("${LEADERBOARD_SERVICE_HOST:localhost}")
    private String leaderboardHost;
    @Value("${ANALYTICS_SERVICE_HOST:localhost}")
    private String analyticsHost;
    @Value("${NOTIFICATION_SERVICE_HOST:localhost}")
    private String notificationHost;
    @Value("${POSTGRES_HOST:postgres}")
    private String postgresHost;
    @Value("${REDIS_HOST:redis}")
    private String redisHost;
    @Value("${KAFKA_HOST:kafka}")
    private String kafkaHost;

    public record NodeHealth(String name, String port, String tech, String status, long latencyMs) {}

    @GetMapping("/health")
    public Mono<ResponseEntity<List<NodeHealth>>> getClusterHealth() {
        return Mono.fromCallable(() -> {
            List<NodeHealth> nodes = List.of(
                    new NodeHealth("API Gateway", ":8080", "Spring Cloud Gateway", "ONLINE", 1L),
                    probe("Auth Service", authHost, 8081, "Spring Security · JWT"),
                    probe("Contest Service", contestHost, 8082, "Spring Data JPA"),
                    probe("Submission Service", submissionHost, 8083, "Kafka Producer"),
                    probe("Evaluation Service", evaluationHost, 8084, "Multi-Lang Sandbox"),
                    probe("Leaderboard Service", leaderboardHost, 8085, "Redis ZSet · STOMP"),
                    probe("Analytics Service", analyticsHost, 8086, "Kafka Aggregator"),
                    probe("Notification Service", notificationHost, 8087, "STOMP Alerts"),
                    probe("PostgreSQL DB", postgresHost, 5432, "PostgreSQL 16"),
                    probe("Redis Cache", redisHost, 6379, "Redis 7 Alpine"),
                    probe("Apache Kafka Bus", kafkaHost, 9092, "Confluent 7.6")
            );
            return ResponseEntity.ok(nodes);
        }).subscribeOn(Schedulers.boundedElastic());
    }

    private NodeHealth probe(String name, String host, int port, String tech) {
        long start = System.currentTimeMillis();
        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress(host, port), 350);
            long latency = Math.max(1L, System.currentTimeMillis() - start);
            return new NodeHealth(name, ":" + port, tech, "ONLINE", latency);
        } catch (Exception e) {
            long latency = Math.max(1L, System.currentTimeMillis() - start);
            return new NodeHealth(name, ":" + port, tech, "OFFLINE", latency);
        }
    }
}
