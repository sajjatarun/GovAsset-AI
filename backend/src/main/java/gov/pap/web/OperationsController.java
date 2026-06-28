package gov.pap.web;

import gov.pap.dto.OperationsDtos.*;
import gov.pap.service.OperationsService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class OperationsController {
  private final OperationsService operations;
  public OperationsController(OperationsService operations) { this.operations = operations; }
  @GetMapping("/complaints") List<ComplaintResponse> complaints() { return operations.complaints(); }
  @PostMapping("/citizen/complaints") ComplaintResponse citizenComplaint(@Valid @RequestBody ComplaintRequest request) { return operations.createComplaint(request); }
  @PostMapping("/complaints") ComplaintResponse complaint(@Valid @RequestBody ComplaintRequest request) { return operations.createComplaint(request); }
  @GetMapping("/inspections") List<InspectionResponse> inspections() { return operations.inspections(); }
  @PostMapping("/inspections") @PreAuthorize("hasAnyRole('ADMIN','INSPECTOR','ASSET_MANAGER')") InspectionResponse inspection(@Valid @RequestBody InspectionRequest request) { return operations.createInspection(request); }
  @GetMapping("/maintenance") List<WorkOrderResponse> workOrders() { return operations.workOrders(); }
  @PostMapping("/maintenance") @PreAuthorize("hasAnyRole('ADMIN','ASSET_MANAGER')") WorkOrderResponse workOrder(@Valid @RequestBody WorkOrderRequest request) { return operations.createWorkOrder(request); }
  @GetMapping("/dashboards/executive") DashboardResponse executive() { return operations.dashboard(); }
  @GetMapping("/dashboards/analytics") DashboardResponse analytics() { return operations.dashboard(); }
  @PostMapping("/ai/{type}/{assetId}") PredictionResponse predict(@PathVariable("type") String type, @PathVariable("assetId") UUID assetId) { return operations.prediction(type, assetId); }
  @PostMapping("/routes/advisory") RouteAdvisoryResponse routeAdvisory(@Valid @RequestBody RouteAdvisoryRequest request) { return operations.routeAdvisory(request); }
}
