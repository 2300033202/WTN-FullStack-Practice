package com.gadapa.property.config;

import com.gadapa.property.entity.*;
import com.gadapa.property.repository.PropertyRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

/**
 * Seeds 20 realistic properties across Vijayawada, Guntur, and Hyderabad on first startup.
 */
@Component
public class PropertyDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(PropertyDataSeeder.class);

    private final PropertyRepository repository;

    @Value("${app.demo-agent-email:ravi.agent@gadapa.local}")
    private String agentEmail;

    @Value("${app.demo-agent-name:Ravi Teja}")
    private String agentName;

    public PropertyDataSeeder(PropertyRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {
        if (repository.count() > 0) {
            return;
        }

        List<Property> samples = List.of(
                // === VIJAYAWADA (8 properties) ===
                make("Sunlit 2 BHK near Benz Circle", "Bright corner flat with cross ventilation, modular kitchen, and quick access to MG Road and schools.",
                        ListingType.SALE, PropertyType.APARTMENT, PropertyStatus.AVAILABLE, 6800000, 2, 2, 1150, "3rd", 5, "East", FurnishingStatus.FURNISHED,
                        "Vijayawada", "Benz Circle", "Door 40-1-22, Near Benz Circle Flyover", "520010", 16.4971, 80.6533, true, true,
                        "Parking,Lift,Power Backup,Security,Water Storage", 42),
                make("Spacious 3 BHK in Patamata", "Family-friendly home overlooking a quiet park lane, close to supermarkets and hospitals.",
                        ListingType.SALE, PropertyType.APARTMENT, PropertyStatus.AVAILABLE, 8200000, 3, 3, 1580, "2nd", 5, "North", FurnishingStatus.SEMI_FURNISHED,
                        "Vijayawada", "Patamata", "Plot 14, Gayathri Nagar Road", "520010", 16.4945, 80.6650, true, true,
                        "Parking,Lift,CCTV,Intercom,Gym", 35),
                make("Cozy 2 BHK for Rent in Moghalrajpuram", "Walking distance to Siddhartha College and bus corridor. Ideal for working professionals or families.",
                        ListingType.RENT, PropertyType.APARTMENT, PropertyStatus.AVAILABLE, 22000, 2, 2, 1080, "1st", 4, "East", FurnishingStatus.FURNISHED,
                        "Vijayawada", "Moghalrajpuram", "Flat 102, Srinivasa Residency", "520010", 16.5062, 80.6480, true, true,
                        "Parking,Lift,Power Backup,Wi-Fi Ready", 58),
                make("Independent 3 BHK Villa in Poranki", "Gated enclave villa with private sit-out, rainwater harvesting, and shaded car porch.",
                        ListingType.SALE, PropertyType.VILLA, PropertyStatus.AVAILABLE, 11500000, 3, 3, 2100, "Ground", 2, "East", FurnishingStatus.SEMI_FURNISHED,
                        "Vijayawada", "Poranki", "Villa 7, Haritha Gardens", "521137", 16.4730, 80.7082, true, false,
                        "Parking,Garden,Security,Solar Water Heater", 27),
                make("Modern 2 BHK Flat in Gollapudi", "Well-maintained apartment near NH-65 with calm surroundings and good daylight.",
                        ListingType.SALE, PropertyType.APARTMENT, PropertyStatus.AVAILABLE, 5400000, 2, 2, 1090, "4th", 5, "West", FurnishingStatus.SEMI_FURNISHED,
                        "Vijayawada", "Gollapudi", "Sai Towers, One Center Road", "521225", 16.5284, 80.5882, true, true,
                        "Parking,Lift,Power Backup", 19),
                make("Affordable 1 BHK Rent near Gunadala", "Neat single-bedroom home suited for students or young couples near Gunadala station.",
                        ListingType.RENT, PropertyType.HOUSE, PropertyStatus.AVAILABLE, 13500, 1, 1, 680, "Ground", 2, "North", FurnishingStatus.UNFURNISHED,
                        "Vijayawada", "Gunadala", "Lane 3, Gunadala Main Road", "520004", 16.5191, 80.6625, false, false,
                        "Water Storage,Balcony", 14),
                make("Corner 3 BHK Penthouse in Auto Nagar", "Wide terrace view, marble flooring, and generous dining hall for larger families.",
                        ListingType.SALE, PropertyType.APARTMENT, PropertyStatus.AVAILABLE, 9400000, 3, 3, 1790, "5th", 5, "East", FurnishingStatus.FURNISHED,
                        "Vijayawada", "Auto Nagar", "Top Floor, Krishna Crest", "520007", 16.4910, 80.6805, true, true,
                        "Parking,Lift,Terrace,Power Backup,Security", 31),
                make("New 2 BHK Home in Bhavanipuram", "Freshly painted listing waiting for admin approval, near Krishna riverfront road.",
                        ListingType.SALE, PropertyType.APARTMENT, PropertyStatus.PENDING, 5800000, 2, 2, 1120, "2nd", 4, "East", FurnishingStatus.SEMI_FURNISHED,
                        "Vijayawada", "Bhavanipuram", "River Breeze Enclave", "520012", 16.5256, 80.5999, true, true,
                        "Parking,Lift,CCTV", 6),

                // === GUNTUR (6 properties) ===
                make("Classic 3 BHK in Brodipet", "Prime Brodipet lane close to colleges, bakeries, and city clinics. Ready to move in.",
                        ListingType.SALE, PropertyType.APARTMENT, PropertyStatus.AVAILABLE, 8500000, 3, 3, 1650, "2nd", 5, "East", FurnishingStatus.FURNISHED,
                        "Guntur", "Brodipet", "4th Lane, Brodipet", "522002", 16.3067, 80.4365, true, true,
                        "Parking,Lift,Power Backup,Security,Clubhouse", 51),
                make("Airy 2 BHK Apartment in Lakshmipuram", "Quiet residential street with wide balconies and teak wood doors.",
                        ListingType.SALE, PropertyType.APARTMENT, PropertyStatus.AVAILABLE, 6200000, 2, 2, 1210, "3rd", 5, "North", FurnishingStatus.SEMI_FURNISHED,
                        "Guntur", "Lakshmipuram", "Main Road, Lakshmipuram", "522007", 16.3142, 80.4278, true, true,
                        "Parking,Lift,Intercom,Security", 29),
                make("Family 2 BHK for Rent in Arundelpet", "Clean apartment near shops and bus stand with 24/7 municipal water.",
                        ListingType.RENT, PropertyType.APARTMENT, PropertyStatus.AVAILABLE, 18000, 2, 2, 1020, "1st", 3, "East", FurnishingStatus.SEMI_FURNISHED,
                        "Guntur", "Arundelpet", "8th Lane, Arundelpet", "522002", 16.3029, 80.4404, true, false,
                        "Parking,Water Storage,CCTV", 22),
                make("Duplex 4 BHK Villa in Gorantla", "Independent gated villa with courtyard, study room, and two covered parking bays.",
                        ListingType.SALE, PropertyType.VILLA, PropertyStatus.AVAILABLE, 14200000, 4, 4, 2600, "Ground", 2, "East", FurnishingStatus.FURNISHED,
                        "Guntur", "Gorantla", "Green Meadows Layout, Gorantla", "522034", 16.3292, 80.4150, true, false,
                        "Parking,Garden,Gym,Security,Solar", 38),
                make("Neat 2 BHK for Rent in Pattabhipuram", "Peaceful top-floor breeze with lift access and shaded terrace.",
                        ListingType.RENT, PropertyType.APARTMENT, PropertyStatus.AVAILABLE, 16500, 2, 2, 990, "3rd", 4, "South", FurnishingStatus.UNFURNISHED,
                        "Guntur", "Pattabhipuram", "Sri Sai Krupa, Pattabhipuram", "522006", 16.3198, 80.4310, true, true,
                        "Parking,Lift,Power Backup", 15),
                make("Compact 2 BHK Flat in Koretipadu", "Recently constructed apartment pending admin verification.",
                        ListingType.SALE, PropertyType.APARTMENT, PropertyStatus.PENDING, 4900000, 2, 2, 1040, "1st", 4, "West", FurnishingStatus.SEMI_FURNISHED,
                        "Guntur", "Koretipadu", "Plot 9, Koretipadu Extension", "522007", 16.3110, 80.4190, true, true,
                        "Parking,Lift", 4),

                // === HYDERABAD (6 properties) ===
                make("Furnished 2 BHK for Rent in Kondapur", "Bright IT-corridor home minutes from HITEC City, ready with wardrobes and AC.",
                        ListingType.RENT, PropertyType.APARTMENT, PropertyStatus.AVAILABLE, 24000, 2, 2, 1180, "4th", 7, "East", FurnishingStatus.FURNISHED,
                        "Hyderabad", "Kondapur", "Botanical Garden Road, Kondapur", "500084", 17.4600, 78.3652, true, true,
                        "Parking,Lift,Gym,Security,Power Backup", 64),
                make("Premium 3 BHK in Gachibowli", "Gated high-rise with jogging track, children's play area, and clubhouse.",
                        ListingType.SALE, PropertyType.APARTMENT, PropertyStatus.AVAILABLE, 12800000, 3, 3, 1740, "6th", 12, "East", FurnishingStatus.SEMI_FURNISHED,
                        "Hyderabad", "Gachibowli", "Financial District Link Road", "500032", 17.4401, 78.3489, true, true,
                        "Parking,Lift,Gym,Pool,Clubhouse,Security", 73),
                make("Chic 2 BHK near Madhapur Metro", "Walkable to metro station, cafes, and tech parks. Great rental yield.",
                        ListingType.SALE, PropertyType.APARTMENT, PropertyStatus.AVAILABLE, 9600000, 2, 2, 1260, "3rd", 6, "North", FurnishingStatus.FURNISHED,
                        "Hyderabad", "Madhapur", "Kavuri Hills Lane 2", "500081", 17.4483, 78.3915, true, true,
                        "Parking,Lift,Power Backup,CCTV,Gym", 49),
                make("Spacious 3 BHK Rent in Kukatpally", "Ideal for families near KPHB metro, malls, and reputed schools.",
                        ListingType.RENT, PropertyType.APARTMENT, PropertyStatus.AVAILABLE, 31000, 3, 3, 1490, "2nd", 5, "East", FurnishingStatus.SEMI_FURNISHED,
                        "Hyderabad", "Kukatpally", "Phase 3, KPHB Colony", "500072", 17.4948, 78.3996, true, true,
                        "Parking,Lift,Power Backup,Security", 37),
                make("Heritage 4 BHK Villa in Banjara Hills", "Tree-lined private lane villa with landscaped garden and sunlit foyer.",
                        ListingType.SALE, PropertyType.VILLA, PropertyStatus.AVAILABLE, 18500000, 4, 4, 3100, "Ground", 2, "North", FurnishingStatus.FURNISHED,
                        "Hyderabad", "Banjara Hills", "Road No. 12, Banjara Hills", "500034", 17.4156, 78.4347, true, false,
                        "Parking,Garden,Security,Solar,Power Backup", 81),
                make("Calm 2 BHK Home in Miyapur", "Value home inside a clean gated community with supermarket on campus.",
                        ListingType.SALE, PropertyType.APARTMENT, PropertyStatus.AVAILABLE, 6400000, 2, 2, 1130, "5th", 8, "West", FurnishingStatus.UNFURNISHED,
                        "Hyderabad", "Miyapur", "Bollaram Road, Miyapur", "500049", 17.4969, 78.3614, true, true,
                        "Parking,Lift,Play Area,Security", 24)
        );

        repository.saveAll(samples);
        log.info("Seeded {} sample properties across Vijayawada, Guntur, and Hyderabad.", samples.size());
    }

    private Property make(String title, String description, ListingType listingType, PropertyType propertyType,
                          PropertyStatus status, long price, int bhk, int bathrooms, int areaSqft,
                          String floor, int totalFloors, String facing, FurnishingStatus furnishing,
                          String city, String locality, String address, String pincode,
                          double lat, double lng, boolean parking, boolean lift,
                          String amenities, long views) {
        Property p = new Property();
        p.setTitle(title);
        p.setDescription(description);
        p.setListingType(listingType);
        p.setPropertyType(propertyType);
        p.setStatus(status);
        p.setPrice(BigDecimal.valueOf(price));
        p.setBhk(bhk);
        p.setBathrooms(bathrooms);
        p.setAreaSqft(areaSqft);
        p.setFloorNumber(floor);
        p.setTotalFloors(totalFloors);
        p.setFacing(facing);
        p.setFurnishing(furnishing);
        p.setCity(city);
        p.setLocality(locality);
        p.setAddress(address);
        p.setPincode(pincode);
        p.setLatitude(lat);
        p.setLongitude(lng);
        p.setParking(parking);
        p.setLift(lift);
        p.setAmenities(amenities);
        p.setAgentId(2L);
        p.setAgentName(agentName);
        p.setAgentEmail(agentEmail);
        p.setViewsCount(views);
        return p;
    }
}
