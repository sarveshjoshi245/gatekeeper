package com.sarvesh.gatekeeper.service;

import com.sarvesh.gatekeeper.dto.ConfigEvent;
import com.sarvesh.gatekeeper.entity.ApiRoute;
import com.sarvesh.gatekeeper.entity.Tenant;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import tools.jackson.databind.json.JsonMapper;

import java.time.Instant;
import java.util.Deque;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ConcurrentLinkedDeque;

/**
 * Publishes configuration change events.
 *
 * <p>Every event is kept in a bounded in-memory buffer (exposed for the demo UI).
 * When {@code app.kafka.enabled=true} the same event is also produced to Kafka on
 * the configured topic, so the platform can run with or without a broker.</p>
 */
@Service
@Slf4j
public class ConfigEventPublisher {

    private static final int MAX_RECENT = 200;

    private final ObjectProvider<KafkaTemplate> kafkaTemplateProvider;
    private final JsonMapper jsonMapper;
    private final boolean kafkaEnabled;
    private final String topic;
    private final Deque<ConfigEvent> recent = new ConcurrentLinkedDeque<>();

    public ConfigEventPublisher(ObjectProvider<KafkaTemplate> kafkaTemplateProvider,
                                JsonMapper jsonMapper,
                                @Value("${app.kafka.enabled:false}") boolean kafkaEnabled,
                                @Value("${app.kafka.topic:gatekeeper.config-events}") String topic) {
        this.kafkaTemplateProvider = kafkaTemplateProvider;
        this.jsonMapper = jsonMapper;
        this.kafkaEnabled = kafkaEnabled;
        this.topic = topic;
    }

    public ConfigEvent publish(String action,
                               Tenant tenant,
                               ApiRoute route,
                               int version,
                               String actor,
                               String detail) {
        ConfigEvent event = new ConfigEvent(
                UUID.randomUUID().toString(),
                "CONFIG_CHANGED",
                action,
                tenant != null ? tenant.getId() : null,
                tenant != null ? tenant.getSlug() : null,
                route != null ? route.getId() : null,
                route != null ? route.getName() : null,
                version,
                actor == null || actor.isBlank() ? "system" : actor,
                detail,
                Instant.now()
        );

        recent.addFirst(event);
        while (recent.size() > MAX_RECENT) {
            recent.removeLast();
        }

        if (kafkaEnabled) {
            try {
                KafkaTemplate template = kafkaTemplateProvider.getIfAvailable();
                if (template != null) {
                    String key = event.tenantSlug() != null ? event.tenantSlug() : "gatekeeper";
                    template.send(topic, key, jsonMapper.writeValueAsString(event));
                    log.info("Published config event to Kafka topic {}: action={} route={} v{}",
                            topic, action, event.routeName(), version);
                } else {
                    log.warn("Kafka is enabled but no KafkaTemplate is available; event kept in memory only");
                }
            } catch (Exception ex) {
                log.warn("Kafka publish failed for {} ({}); event kept in memory: {}",
                        action, event.tenantSlug(), ex.getMessage());
            }
        }

        return event;
    }

    public List<ConfigEvent> recent() {
        return List.copyOf(recent);
    }

    public long recentCount() {
        return recent.size();
    }

    public boolean isKafkaEnabled() {
        return kafkaEnabled;
    }
}
