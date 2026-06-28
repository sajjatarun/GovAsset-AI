package gov.pap.repository;

import gov.pap.domain.DocumentRecord;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentRepository extends JpaRepository<DocumentRecord, UUID> {}
