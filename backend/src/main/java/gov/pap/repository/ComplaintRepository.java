package gov.pap.repository;

import gov.pap.domain.Complaint;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ComplaintRepository extends JpaRepository<Complaint, UUID> {
  @Query("select c.status, count(c) from Complaint c group by c.status")
  List<Object[]> summarizeByStatus();
  List<Complaint> findByAssetId(UUID assetId);
}
