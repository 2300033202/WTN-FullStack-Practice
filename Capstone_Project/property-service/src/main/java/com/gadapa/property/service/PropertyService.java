package com.gadapa.property.service;

import com.gadapa.property.dto.PropertyInsightsResponse;
import com.gadapa.property.dto.PropertyRequest;
import com.gadapa.property.dto.PropertyResponse;
import com.gadapa.property.entity.*;
import com.gadapa.property.repository.PropertyReportRepository;
import com.gadapa.property.repository.PropertyRepository;
import com.gadapa.property.security.AuthenticatedUser;
import jakarta.persistence.criteria.Predicate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.*;

@Service
public class PropertyService {

    private static final Logger log = LoggerFactory.getLogger(PropertyService.class);
    private final PropertyRepository repository;
    private final PropertyReportRepository reportRepository;
    private final FileStorageService fileStorageService;

    public PropertyService(PropertyRepository repository,
                           PropertyReportRepository reportRepository,
                           FileStorageService fileStorageService) {
        this.repository = repository;
        this.reportRepository = reportRepository;
        this.fileStorageService = fileStorageService;
    }

    public List<PropertyResponse> listProperties(
            ListingType listingType,
            PropertyType propertyType,
            Integer bhk,
            String city,
            String locality,
            BigDecimal maxPrice,
            BigDecimal minPrice,
            FurnishingStatus furnishing,
            Boolean parking,
            Boolean lift,
            boolean includeAll,
            AuthenticatedUser currentUser) {

        boolean canSeeAll = includeAll && currentUser != null && currentUser.isAdmin();

        Specification<Property> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (!canSeeAll) {
                predicates.add(cb.equal(root.get("status"), PropertyStatus.AVAILABLE));
            }
            if (listingType != null) {
                predicates.add(cb.equal(root.get("listingType"), listingType));
            }
            if (propertyType != null) {
                predicates.add(cb.equal(root.get("propertyType"), propertyType));
            }
            if (bhk != null) {
                predicates.add(cb.equal(root.get("bhk"), bhk));
            }
            if (city != null && !city.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("city")), city.trim().toLowerCase()));
            }
            if (locality != null && !locality.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("locality")), "%" + locality.trim().toLowerCase() + "%"));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }
            if (furnishing != null) {
                predicates.add(cb.equal(root.get("furnishing"), furnishing));
            }
            if (Boolean.TRUE.equals(parking)) {
                predicates.add(cb.isTrue(root.get("parking")));
            }
            if (Boolean.TRUE.equals(lift)) {
                predicates.add(cb.isTrue(root.get("lift")));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return repository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .map(PropertyResponse::from)
                .toList();
    }

    @Transactional
    public PropertyResponse getById(Long id) {
        Property property = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Property not found with id " + id));
        property.setViewsCount(property.getViewsCount() + 1);
        return PropertyResponse.from(repository.save(property));
    }

    public List<PropertyResponse> getMyProperties(AuthenticatedUser user) {
        if (user.isAdmin()) {
            return repository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                    .stream().map(PropertyResponse::from).toList();
        }
        return repository.findByAgentEmailIgnoreCaseOrderByCreatedAtDesc(user.email())
                .stream().map(PropertyResponse::from).toList();
    }

    @Transactional
    public PropertyResponse create(PropertyRequest req, AuthenticatedUser user) {
        Property property = new Property();
        applyRequest(property, req);
        property.setAgentId(user.userId());
        property.setAgentName(user.name());
        property.setAgentEmail(user.email());
        // Agents create PENDING listings for admin approval; Admin listings go live right away
        property.setStatus(user.isAdmin() ? PropertyStatus.AVAILABLE : PropertyStatus.PENDING);

        Property saved = repository.save(property);
        log.info("Created property id={} title='{}' status={} by {}", saved.getId(), saved.getTitle(), saved.getStatus(), user.email());
        return PropertyResponse.from(saved);
    }

    @Transactional
    public PropertyResponse update(Long id, PropertyRequest req, AuthenticatedUser user) {
        Property property = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Property not found with id " + id));
        ensureOwnerOrAdmin(property, user);

        applyRequest(property, req);
        Property saved = repository.save(property);
        log.info("Updated property id={} by {}", saved.getId(), user.email());
        return PropertyResponse.from(saved);
    }

    @Transactional
    public void delete(Long id, AuthenticatedUser user) {
        Property property = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Property not found with id " + id));
        ensureOwnerOrAdmin(property, user);
        repository.delete(property);
        log.info("Deleted property id={} by {}", id, user.email());
    }

    @Transactional
    public PropertyResponse updateStatus(Long id, PropertyStatus newStatus, AuthenticatedUser user) {
        Property property = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Property not found with id " + id));
        ensureOwnerOrAdmin(property, user);

        PropertyStatus current = property.getStatus();
        if (!user.isAdmin()) {
            // Agents cannot self-approve PENDING/REJECTED listings
            if (current == PropertyStatus.PENDING || current == PropertyStatus.REJECTED) {
                throw new AccessDeniedException("Only an Admin can approve or reject pending listings.");
            }
            if (newStatus == PropertyStatus.PENDING || newStatus == PropertyStatus.REJECTED) {
                throw new AccessDeniedException("Only an Admin can set a listing to PENDING or REJECTED.");
            }
        }
        if (newStatus == PropertyStatus.SOLD && property.getListingType() != ListingType.SALE) {
            throw new IllegalArgumentException("Only SALE properties can be marked SOLD.");
        }
        if (newStatus == PropertyStatus.RENTED && property.getListingType() != ListingType.RENT) {
            throw new IllegalArgumentException("Only RENT properties can be marked RENTED.");
        }

        property.setStatus(newStatus);
        Property saved = repository.save(property);
        log.info("Property id={} status changed {} -> {} by {}", id, current, newStatus, user.email());
        return PropertyResponse.from(saved);
    }

    @Transactional
    public PropertyResponse addImages(Long id, List<MultipartFile> files, AuthenticatedUser user) {
        Property property = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Property not found with id " + id));
        ensureOwnerOrAdmin(property, user);

        List<String> existing = new ArrayList<>();
        if (property.getImageUrls() != null && !property.getImageUrls().isBlank()) {
            Arrays.stream(property.getImageUrls().split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .forEach(existing::add);
        }

        for (MultipartFile file : files) {
            String urlPath = fileStorageService.storeImage(file);
            existing.add(urlPath);
        }
        property.setImageUrls(String.join(",", existing));
        Property saved = repository.save(property);
        log.info("Attached {} image(s) to property id={}", files.size(), id);
        return PropertyResponse.from(saved);
    }

    public List<PropertyResponse> getAllForAdmin() {
        return repository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream().map(PropertyResponse::from).toList();
    }

    /**
     * Rule-based Listing Trust Score (0-100) + price/sq.ft vs locality/city average.
     * Transparent, explainable rules (no AI).
     */
    public PropertyInsightsResponse getInsights(Long id) {
        Property p = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Property not found with id " + id));

        long pricePerSqft = p.getAreaSqft() > 0 ? Math.round(p.getPrice().doubleValue() / p.getAreaSqft()) : 0L;

        List<Property> sameType = repository.findAll().stream()
                .filter(other -> other.getListingType() == p.getListingType() && other.getAreaSqft() > 0)
                .toList();

        List<Property> localityPeers = sameType.stream()
                .filter(other -> other.getCity().equalsIgnoreCase(p.getCity())
                        && other.getLocality().equalsIgnoreCase(p.getLocality()))
                .toList();

        List<Property> cityPeers = sameType.stream()
                .filter(other -> other.getCity().equalsIgnoreCase(p.getCity()))
                .toList();

        long localityAvg = averagePsf(localityPeers, pricePerSqft);
        long cityAvg = averagePsf(cityPeers, pricePerSqft);
        String scope = localityPeers.size() >= 2 ? p.getLocality() + " average" : p.getCity() + " city average";

        boolean verified = p.getStatus() == PropertyStatus.AVAILABLE;
        boolean hasPhotos = p.getImageUrls() != null && !p.getImageUrls().isBlank();
        int photoCount = hasPhotos
                ? (int) Arrays.stream(p.getImageUrls().split(",")).filter(s -> !s.isBlank()).count()
                : 0;

        boolean completeDetails = notBlank(p.getDescription())
                && notBlank(p.getAddress())
                && notBlank(p.getPincode())
                && notBlank(p.getFacing())
                && notBlank(p.getFloorNumber())
                && notBlank(p.getAmenities());

        boolean possibleDuplicate = repository.findAll().stream()
                .anyMatch(other -> !other.getId().equals(p.getId())
                        && other.getCity().equalsIgnoreCase(p.getCity())
                        && other.getLocality().equalsIgnoreCase(p.getLocality())
                        && other.getBhk() == p.getBhk()
                        && other.getListingType() == p.getListingType()
                        && other.getPrice().compareTo(p.getPrice()) == 0);

        long reportCount = reportRepository.countByPropertyId(p.getId());

        int score = 0;
        List<String> reasons = new ArrayList<>();

        if (verified) {
            score += 30;
            reasons.add("Verified by Admin (+30)");
        } else {
            reasons.add("Waiting for Admin verification (+0)");
        }

        if (photoCount >= 2) {
            score += 20;
            reasons.add(photoCount + " real photos uploaded (+20)");
        } else if (photoCount == 1) {
            score += 12;
            reasons.add("1 real photo uploaded (+12)");
        } else {
            score += 5;
            reasons.add("No photos uploaded yet (+5)");
        }

        if (completeDetails) {
            score += 30;
            reasons.add("All key details filled (+30)");
        } else {
            score += 15;
            reasons.add("Some optional details missing (+15)");
        }

        if (possibleDuplicate) {
            score -= 20;
            reasons.add("Possible duplicate price/BHK in same locality (-20)");
        } else {
            score += 20;
            reasons.add("No duplicate listing detected (+20)");
        }

        if (reportCount > 0) {
            int penalty = (int) Math.min(45, reportCount * 15);
            score -= penalty;
            reasons.add(reportCount + " user report(s) under review (-" + penalty + ")");
        }

        score = Math.max(0, Math.min(100, score));

        return new PropertyInsightsResponse(
                p.getId(), verified, pricePerSqft, localityAvg, cityAvg, scope,
                score, reasons, possibleDuplicate, reportCount
        );
    }

    public List<PropertyResponse> getSimilar(Long id) {
        Property p = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Property not found with id " + id));
        return repository.findAll().stream()
                .filter(other -> !other.getId().equals(id))
                .filter(other -> other.getStatus() == PropertyStatus.AVAILABLE)
                .filter(other -> other.getListingType() == p.getListingType())
                .sorted(Comparator.comparingInt(other -> {
                    int dist = Math.abs(other.getBhk() - p.getBhk()) * 10;
                    if (!other.getCity().equalsIgnoreCase(p.getCity())) dist += 50;
                    if (!other.getLocality().equalsIgnoreCase(p.getLocality())) dist += 5;
                    return dist;
                }))
                .limit(3)
                .map(PropertyResponse::from)
                .toList();
    }

    @Transactional
    public PropertyReport submitReport(Long id, String reason, AuthenticatedUser user) {
        Property p = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Property not found with id " + id));
        PropertyReport report = new PropertyReport();
        report.setPropertyId(p.getId());
        report.setPropertyTitle(p.getTitle());
        report.setReporterEmail(user.email());
        report.setReason(reason.trim());
        PropertyReport saved = reportRepository.save(report);
        log.warn("Property id={} reported by {}: {}", id, user.email(), reason);
        return saved;
    }

    public List<PropertyReport> getAllReports() {
        return reportRepository.findAllByOrderByCreatedAtDesc();
    }

    private long averagePsf(List<Property> list, long fallback) {
        if (list.isEmpty()) return fallback;
        double avg = list.stream()
                .mapToDouble(p -> p.getPrice().doubleValue() / p.getAreaSqft())
                .average()
                .orElse(fallback);
        return Math.round(avg);
    }

    private boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }

    public Map<String, List<String>> getCityLocalities() {
        Map<String, List<String>> result = new LinkedHashMap<>();
        for (String city : repository.findDistinctCities()) {
            result.put(city, repository.findDistinctLocalitiesByCity(city));
        }
        return result;
    }

    private void ensureOwnerOrAdmin(Property property, AuthenticatedUser user) {
        boolean isOwner = property.getAgentEmail() != null
                && property.getAgentEmail().equalsIgnoreCase(user.email());
        if (!user.isAdmin() && !isOwner) {
            throw new AccessDeniedException("You can only edit or delete your own properties.");
        }
    }

    private void applyRequest(Property property, PropertyRequest req) {
        property.setTitle(req.title().trim());
        property.setDescription(req.description() != null ? req.description().trim() : null);
        property.setListingType(req.listingType());
        property.setPropertyType(req.propertyType());
        property.setPrice(req.price());
        property.setBhk(req.bhk());
        property.setBathrooms(req.bathrooms());
        property.setAreaSqft(req.areaSqft());
        property.setFloorNumber(req.floorNumber() != null ? req.floorNumber().trim() : null);
        property.setTotalFloors(req.totalFloors());
        property.setFacing(req.facing() != null ? req.facing().trim() : null);
        property.setFurnishing(req.furnishing());
        property.setCity(req.city().trim());
        property.setLocality(req.locality().trim());
        property.setAddress(req.address() != null ? req.address().trim() : null);
        property.setPincode(req.pincode() != null ? req.pincode().trim() : null);
        property.setLatitude(req.latitude());
        property.setLongitude(req.longitude());
        property.setParking(req.parking());
        property.setLift(req.lift());
        property.setAmenities(req.amenities() != null ? req.amenities().trim() : null);
    }
}
