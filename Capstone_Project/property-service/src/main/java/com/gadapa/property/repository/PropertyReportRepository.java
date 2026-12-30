package com.gadapa.property.repository;

import com.gadapa.property.entity.PropertyReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PropertyReportRepository extends JpaRepository<PropertyReport, Long> {
    long countByPropertyId(Long propertyId);
    List<PropertyReport> findAllByOrderByCreatedAtDesc();
}
