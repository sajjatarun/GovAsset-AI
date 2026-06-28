package gov.pap.web;

import gov.pap.domain.DocumentRecord;
import gov.pap.service.DocumentService;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/documents")
public class DocumentController {
  private final DocumentService documents;
  public DocumentController(DocumentService documents) { this.documents = documents; }
  @GetMapping List<DocumentRecord> list() { return documents.list(); }
  @PostMapping("/asset/{assetId}") DocumentRecord upload(@PathVariable("assetId") UUID assetId, @RequestParam("file") MultipartFile file) { return documents.upload(assetId, file); }
  @GetMapping("/{id}/url") Map<String, String> url(@PathVariable("id") UUID id) { return Map.of("url", documents.url(id)); }
}
