package com.gadapa.visit.repository;

import com.gadapa.visit.entity.SiteVisit;
import com.gadapa.visit.entity.VisitStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

public interface SiteVisitRepository extends JpaRepository<SiteVisit, Long> {
    List<SiteVisit> findByCustomerEmailIgnoreCaseOrderByVisitDateAscCreatedAtDesc(String customerEmail);
    List<SiteVisit> findByAgentEmailIgnoreCaseOrderByVisitDateAscCreatedAtDesc(String agentEmail);

    boolean existsByPropertyIdAndVisitDateAndTimeSlotAndStatusIn(
            Long propertyId, LocalDate visitDate, String timeSlot, Collection<VisitStatus> statuses);

    boolean existsByPropertyIdAndVisitDateAndTimeSlotAndStatusInAndIdNot(
            Long propertyId, LocalDate visitDate, String timeSlot, Collection<VisitStatus> statuses, Long excludeId);

    List<SiteVisit> findByPropertyIdAndVisitDateAndStatusIn(
            Long propertyId, LocalDate visitDate, Collection<VisitStatus> statuses);
}
