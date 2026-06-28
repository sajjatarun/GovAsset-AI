package gov.pap.repository;

import gov.pap.domain.Asset;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;

public interface AssetRepository extends JpaRepository<Asset, UUID> {
  @Query("select a.category, count(a), avg(a.healthScore), sum(a.replacementValue) from Asset a group by a.category")
  List<Object[]> summarizeByCategory();
  @Query(value = "select * from assets where ST_DWithin(location::geography, ST_SetSRID(ST_MakePoint(:longitude,:latitude),4326)::geography, :meters)", nativeQuery = true)
  List<Asset> findNear(@Param("latitude") double latitude, @Param("longitude") double longitude, @Param("meters") double meters);
}
