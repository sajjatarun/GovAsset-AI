package gov.pap.config;

import gov.pap.domain.AppUser;
import gov.pap.domain.Asset;
import gov.pap.domain.Complaint;
import gov.pap.domain.Inspection;
import gov.pap.domain.MaintenanceWorkOrder;
import gov.pap.domain.Role;
import gov.pap.repository.AppUserRepository;
import gov.pap.repository.AssetRepository;
import gov.pap.repository.ComplaintRepository;
import gov.pap.repository.InspectionRepository;
import gov.pap.repository.MaintenanceRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class SeedDataRunner {
  @Bean
  CommandLineRunner seed(AppUserRepository users, AssetRepository assets, ComplaintRepository complaints, InspectionRepository inspections, MaintenanceRepository workOrders, PasswordEncoder encoder) {
    return args -> {
      if (users.count() == 0) {
        for (Role role : Role.values()) {
          var user = new AppUser();
          user.setEmail(role.name().toLowerCase() + "@pap.gov");
          user.setFullName(role.name().replace('_', ' ') + " User");
          user.setRole(role);
          user.setPasswordHash(encoder.encode("Password123!"));
          users.save(user);
        }
      }
      if (assets.count() == 0) {
        var geometry = new GeometryFactory(new PrecisionModel(), 4326);
        var road = asset("PAP-ROAD-001", "Central Civic Road", "Road", "Ward 1", 12.9716, 77.5946, new BigDecimal("2500000"), geometry);
        var bridge = asset("PAP-BRDG-002", "River Link Bridge", "Bridge", "Ward 2", 12.9760, 77.5990, new BigDecimal("12800000"), geometry);
        var lamp = asset("PAP-LAMP-003", "Market Street Lighting", "Streetlight", "Ward 3", 12.9680, 77.5900, new BigDecimal("740000"), geometry);
        assets.save(road); assets.save(bridge); assets.save(lamp);
        var complaint = new Complaint();
        complaint.setAsset(road);
        complaint.setCitizenName("Anika Rao");
        complaint.setDescription("Large pothole near the bus stop is affecting traffic flow.");
        complaint.setPriority(5);
        complaints.save(complaint);
        var inspection = new Inspection();
        inspection.setAsset(bridge);
        inspection.setInspectedOn(LocalDate.now().minusDays(7));
        inspection.setConditionScore(78);
        inspection.setNotes("Expansion joints need planned maintenance before monsoon.");
        inspections.save(inspection);
        var work = new MaintenanceWorkOrder();
        work.setAsset(lamp);
        work.setContractorName("Civic Grid Works");
        work.setScheduledDate(LocalDate.now().plusDays(14));
        work.setBudgetAmount(new BigDecimal("185000"));
        workOrders.save(work);
      }
    };
  }
  private Asset asset(String code, String name, String category, String ward, double lat, double lon, BigDecimal value, GeometryFactory geometry) {
    var asset = new Asset();
    asset.setAssetCode(code);
    asset.setName(name);
    asset.setCategory(category);
    asset.setWard(ward);
    asset.setReplacementValue(value);
    asset.setLocation(geometry.createPoint(new Coordinate(lon, lat)));
    asset.setHealthScore(82);
    return asset;
  }
}
