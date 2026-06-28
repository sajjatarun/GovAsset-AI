package gov.pap.repository;

import gov.pap.domain.Inspection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InspectionRepository extends JpaRepository<Inspection, UUID> {
  List<Inspection> findByAssetIdOrderByInspectedOnDesc(UUID assetId);
}
