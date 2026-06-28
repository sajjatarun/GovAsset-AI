package gov.pap.web;

import gov.pap.domain.AuditLog;
import gov.pap.repository.AuditLogRepository;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/audit")
public class AuditController {
  private final AuditLogRepository logs;
  public AuditController(AuditLogRepository logs) { this.logs = logs; }
  @GetMapping @PreAuthorize("hasRole('ADMIN')") List<AuditLog> list() { return logs.findAll(); }
}
