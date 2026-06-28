package gov.pap.service;

import gov.pap.domain.DocumentRecord;
import gov.pap.dto.AssetDtos.AssetResponse;
import gov.pap.repository.DocumentRepository;
import gov.pap.storage.MinioStorageService;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class DocumentService {
  private final DocumentRepository documents;
  private final AssetService assets;
  private final MinioStorageService storage;
  public DocumentService(DocumentRepository documents, AssetService assets, MinioStorageService storage) { this.documents = documents; this.assets = assets; this.storage = storage; }
  public DocumentRecord upload(UUID assetId, MultipartFile file) {
    var asset = assets.entity(assetId);
    var key = storage.upload(file, "documents/" + assetId);
    var record = new DocumentRecord();
    record.setAsset(asset);
    record.setFilename(file.getOriginalFilename());
    record.setContentType(file.getContentType());
    record.setSizeBytes(file.getSize());
    record.setObjectKey(key);
    return documents.save(record);
  }
  public java.util.List<DocumentRecord> list() { return documents.findAll(); }
  public String url(UUID id) { return storage.signedUrl(documents.findById(id).orElseThrow().getObjectKey()); }
}
