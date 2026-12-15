package com.sarvesh.gatekeeper.controller;

import com.sarvesh.gatekeeper.dto.ConfigEvent;
import com.sarvesh.gatekeeper.service.ConfigEventPublisher;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final ConfigEventPublisher eventPublisher;

    public EventController(ConfigEventPublisher eventPublisher) {
        this.eventPublisher = eventPublisher;
    }

    @GetMapping
    public List<ConfigEvent> recent() {
        return eventPublisher.recent();
    }
}
