package gov.pap.dto;

import gov.pap.domain.ComplaintStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public class OperationsDtos {
  public record ComplaintRequest(@NotNull UUID assetId, @NotBlank String citizenName, @NotBlank String description) {}
  public record ComplaintResponse(UUID id, UUID assetId, String citizenName, String description, ComplaintStatus status, int priority) {}
  public record InspectionRequest(@NotNull UUID assetId, @NotNull LocalDate inspectedOn, @Min(0) @Max(100) int conditionScore, @NotBlank String notes) {}
  public record InspectionResponse(UUID id, UUID assetId, LocalDate inspectedOn, int conditionScore, String notes, String documentObjectKey) {}
  public record WorkOrderRequest(@NotNull UUID assetId, @NotBlank String contractorName, @NotNull LocalDate scheduledDate, @NotNull BigDecimal budgetAmount) {}
  public record WorkOrderResponse(UUID id, UUID assetId, String contractorName, LocalDate scheduledDate, BigDecimal budgetAmount, String status) {}
  public record DashboardResponse(long assets, long complaints, long inspections, long workOrders, Object categorySummary, Object complaintSummary, Object contractorSummary) {}
  public record PredictionResponse(String type, double score, String recommendation) {}
  public record RoutePoint(double latitude, double longitude) {}
  public record RouteAdvisoryRequest(@NotBlank String source, @NotBlank String destination, @NotNull List<RoutePoint> route, double distanceKm, double durationMinutes, String language) {}
  public record RouteAssetSummary(UUID id, String assetCode, String name, String category, double latitude, double longitude, double healthScore, long activeComplaints, long ongoingMaintenance, String inspectionStatus, String warrantyStatus, String riskLevel) {}
  public record RouteAlternative(String label, double extraMinutes, int riskScore, String reason) {}
  public record RouteAdvisoryResponse(int routeHealthScore, int routeRiskScore, double estimatedDelayMinutes, int affectedAssets, List<String> criticalAlerts, List<RouteAssetSummary> assets, RouteAlternative alternativeRoute, String infrastructureSummary, String recommendation) {}
}
