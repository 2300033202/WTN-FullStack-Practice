package com.gadapa.property.repository;

import com.gadapa.property.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, Long>, JpaSpecificationExecutor<Property> {

    List<Property> findByAgentEmailIgnoreCaseOrderByCreatedAtDesc(String agentEmail);

    @Query("SELECT DISTINCT p.city FROM Property p ORDER BY p.city ASC")
    List<String> findDistinctCities();

    @Query("SELECT DISTINCT p.locality FROM Property p WHERE LOWER(p.city) = LOWER(:city) ORDER BY p.locality ASC")
    List<String> findDistinctLocalitiesByCity(String city);
}
