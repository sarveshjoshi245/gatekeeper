package com.sarvesh.gatekeeper.repository;

import com.sarvesh.gatekeeper.entity.RouteVersion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RouteVersionRepository extends JpaRepository<RouteVersion, Long> {

    List<RouteVersion> findByRoute_IdOrderByVersionNumberDesc(Long routeId);

    void deleteByRoute_Id(Long routeId);
}
