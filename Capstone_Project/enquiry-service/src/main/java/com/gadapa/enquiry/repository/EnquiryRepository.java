package com.gadapa.enquiry.repository;

import com.gadapa.enquiry.entity.Enquiry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    List<Enquiry> findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(String customerEmail);
    List<Enquiry> findByAgentEmailIgnoreCaseOrderByCreatedAtDesc(String agentEmail);
}
