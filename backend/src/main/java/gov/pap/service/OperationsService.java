package gov.pap.service;

import gov.pap.ai.AiClient;
import gov.pap.audit.AuditService;
import gov.pap.domain.Complaint;
import gov.pap.domain.ComplaintStatus;
import gov.pap.domain.Inspection;
import gov.pap.domain.MaintenanceWorkOrder;
import gov.pap.dto.OperationsDtos.*;
import gov.pap.repository.AssetRepository;
import gov.pap.repository.ComplaintRepository;
import gov.pap.repository.InspectionRepository;
import gov.pap.repository.MaintenanceRepository;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class OperationsService {
  private final AssetService assetService;
  private final AssetRepository assets;
  private final ComplaintRepository complaints;
  private final InspectionRepository inspections;
  private final MaintenanceRepository maintenance;
  private final AuditService audit;
  private final AiClient ai;
  public OperationsService(AssetService assetService, AssetRepository assets, ComplaintRepository complaints, InspectionRepository inspections, MaintenanceRepository maintenance, AuditService audit, AiClient ai) {
    this.assetService = assetService; this.assets = assets; this.complaints = complaints; this.inspections = inspections; this.maintenance = maintenance; this.audit = audit; this.ai = ai;
  }
  public ComplaintResponse createComplaint(ComplaintRequest request) {
    var c = new Complaint();
    c.setAsset(assetService.entity(request.assetId()));
    c.setCitizenName(request.citizenName());
    c.setDescription(request.description());
    var prediction = ai.predict("/v1/complaints/priority", Map.of("description", request.description()));
    c.setPriority((int) Math.round(prediction.score()));
    complaints.save(c);
    audit.record("CREATE", "Complaint", c.getId().toString(), c.getDescription());
    return new ComplaintResponse(c.getId(), c.getAsset().getId(), c.getCitizenName(), c.getDescription(), c.getStatus(), c.getPriority());
  }
  public java.util.List<ComplaintResponse> complaints() { return complaints.findAll().stream().map(c -> new ComplaintResponse(c.getId(), c.getAsset().getId(), c.getCitizenName(), c.getDescription(), c.getStatus(), c.getPriority())).toList(); }
  public InspectionResponse createInspection(InspectionRequest request) {
    var i = new Inspection();
    var asset = assetService.entity(request.assetId());
    i.setAsset(asset);
    i.setInspectedOn(request.inspectedOn());
    i.setConditionScore(request.conditionScore());
    i.setNotes(request.notes());
    inspections.save(i);
    asset.setHealthScore((asset.getHealthScore() * 0.6) + (request.conditionScore() * 0.4));
    assets.save(asset);
    audit.record("CREATE", "Inspection", i.getId().toString(), i.getNotes());
    return new InspectionResponse(i.getId(), asset.getId(), i.getInspectedOn(), i.getConditionScore(), i.getNotes(), i.getDocumentObjectKey());
  }
  public java.util.List<InspectionResponse> inspections() { return inspections.findAll().stream().map(i -> new InspectionResponse(i.getId(), i.getAsset().getId(), i.getInspectedOn(), i.getConditionScore(), i.getNotes(), i.getDocumentObjectKey())).toList(); }
  public WorkOrderResponse createWorkOrder(WorkOrderRequest request) {
    var w = new MaintenanceWorkOrder();
    w.setAsset(assetService.entity(request.assetId()));
    w.setContractorName(request.contractorName());
    w.setScheduledDate(request.scheduledDate());
    w.setBudgetAmount(request.budgetAmount());
    maintenance.save(w);
    audit.record("CREATE", "WorkOrder", w.getId().toString(), w.getContractorName());
    return new WorkOrderResponse(w.getId(), w.getAsset().getId(), w.getContractorName(), w.getScheduledDate(), w.getBudgetAmount(), w.getStatus());
  }
  public java.util.List<WorkOrderResponse> workOrders() { return maintenance.findAll().stream().map(w -> new WorkOrderResponse(w.getId(), w.getAsset().getId(), w.getContractorName(), w.getScheduledDate(), w.getBudgetAmount(), w.getStatus())).toList(); }
  public DashboardResponse dashboard() {
    return new DashboardResponse(assets.count(), complaints.count(), inspections.count(), maintenance.count(), assets.summarizeByCategory(), complaints.summarizeByStatus(), maintenance.contractorPerformance());
  }
  public PredictionResponse prediction(String type, UUID assetId) {
    var asset = assetService.entity(assetId);
    return ai.predict("/v1/predict/" + type, Map.of("assetId", asset.getId().toString(), "category", asset.getCategory(), "healthScore", asset.getHealthScore(), "value", asset.getReplacementValue()));
  }
  public RouteAdvisoryResponse routeAdvisory(RouteAdvisoryRequest request) {
    var routeAssets = new LinkedHashMap<UUID, RouteAssetSummary>();
    var points = request.route() == null ? List.<RoutePoint>of() : request.route();
    var stride = Math.max(1, points.size() / 40);
    for (int i = 0; i < points.size(); i += stride) {
      var point = points.get(i);
      assets.findNear(point.latitude(), point.longitude(), 350).forEach(asset -> {
        var activeComplaints = complaints.findByAssetId(asset.getId()).stream()
          .filter(c -> c.getStatus() != ComplaintStatus.RESOLVED && c.getStatus() != ComplaintStatus.REJECTED)
          .count();
        var ongoingMaintenance = maintenance.findByAssetId(asset.getId()).stream()
          .filter(m -> !"COMPLETED".equalsIgnoreCase(m.getStatus()))
          .count();
        var inspectionStatus = inspections.findByAssetIdOrderByInspectedOnDesc(asset.getId()).stream()
          .findFirst()
          .map(i2 -> i2.getConditionScore() < 60 ? "attention-required" : "inspected")
          .orElse("inspection-pending");
        var risk = asset.getHealthScore() < 55 || activeComplaints >= 3 ? "critical" : asset.getHealthScore() < 75 || ongoingMaintenance > 0 ? "elevated" : "normal";
        routeAssets.put(asset.getId(), new RouteAssetSummary(asset.getId(), asset.getAssetCode(), asset.getName(), asset.getCategory(), asset.getLocation().getY(), asset.getLocation().getX(), asset.getHealthScore(), activeComplaints, ongoingMaintenance, inspectionStatus, "standard-civic-warranty", risk));
      });
    }
    var summaries = new ArrayList<>(routeAssets.values());
    var criticalAlerts = summaries.stream()
      .filter(asset -> "critical".equals(asset.riskLevel()) || asset.ongoingMaintenance() > 0 || asset.activeComplaints() > 0)
      .sorted(Comparator.comparing(RouteAssetSummary::riskLevel))
      .map(asset -> asset.name() + ": " + asset.activeComplaints() + " active complaints, " + asset.ongoingMaintenance() + " maintenance works, health " + Math.round(asset.healthScore()))
      .limit(8)
      .toList();
    var aiResponse = ai.routeAdvisory(Map.of(
      "source", request.source(),
      "destination", request.destination(),
      "distanceKm", request.distanceKm(),
      "durationMinutes", request.durationMinutes(),
      "language", request.language() == null ? "en" : request.language(),
      "assets", summaries,
      "criticalAlerts", criticalAlerts
    ));
    return new RouteAdvisoryResponse(aiResponse.routeHealthScore(), aiResponse.routeRiskScore(), aiResponse.estimatedDelayMinutes(), summaries.size(), criticalAlerts, summaries, aiResponse.alternativeRoute(), aiResponse.infrastructureSummary(), aiResponse.recommendation());
  }
}
