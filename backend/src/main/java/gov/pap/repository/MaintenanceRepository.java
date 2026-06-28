package gov.pap.repository;

import gov.pap.domain.MaintenanceWorkOrder;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface MaintenanceRepository extends JpaRepository<MaintenanceWorkOrder, UUID> {
  @Query("select m.contractorName, count(m), sum(m.budgetAmount) from MaintenanceWorkOrder m group by m.contractorName")
  List<Object[]> contractorPerformance();
  List<MaintenanceWorkOrder> findByAssetId(UUID assetId);
}
