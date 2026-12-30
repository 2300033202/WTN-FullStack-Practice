package com.gadapa.auth.entity;

/**
 * Roles supported by Gadapa:
 * - CUSTOMER: searches, views, enquires, and books site visits
 * - AGENT: property owner/agent who lists properties and manages visits/enquiries
 * - ADMIN: approves listings and manages the whole platform
 */
public enum Role {
    CUSTOMER,
    AGENT,
    ADMIN
}
