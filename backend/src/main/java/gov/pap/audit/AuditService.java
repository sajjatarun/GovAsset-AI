package gov.pap.audit;

import gov.pap.domain.AuditLog;
import gov.pap.repository.AuditLogRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class AuditService {
  private final AuditLogRepository logs;
  public AuditService(AuditLogRepository logs) { this.logs = logs; }
  public void record(String action, String resourceType, String resourceId, String metadata) {
    var auth = SecurityContextHolder.getContext().getAuthentication();
    var log = new AuditLog();
    log.setActor(auth == null ? "system" : auth.getName());
    log.setAction(action);
    log.setResourceType(resourceType);
    log.setResourceId(resourceId);
    log.setMetadata(metadata == null ? "{}" : metadata);
    logs.save(log);
  }
}
