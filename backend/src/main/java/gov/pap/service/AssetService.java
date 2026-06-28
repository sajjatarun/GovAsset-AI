package gov.pap.service;

import gov.pap.audit.AuditService;
import gov.pap.domain.Asset;
import gov.pap.dto.AssetDtos.AssetRequest;
import gov.pap.dto.AssetDtos.AssetResponse;
import gov.pap.exception.ApiException;
import gov.pap.repository.AssetRepository;
import gov.pap.storage.MinioStorageService;
import java.util.List;
import java.util.UUID;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class AssetService {
  private final AssetRepository assets;
  private final GeometryFactory geometry = new GeometryFactory(new PrecisionModel(), 4326);
  private final QrCodeService qrCode;
  private final MinioStorageService storage;
  private final AuditService audit;
  public AssetService(AssetRepository assets, QrCodeService qrCode, MinioStorageService storage, AuditService audit) {
    this.assets = assets; this.qrCode = qrCode; this.storage = storage; this.audit = audit;
  }
  public List<AssetResponse> list() { return assets.findAll().stream().map(this::dto).toList(); }
  public AssetResponse get(UUID id) { return dto(entity(id)); }
  public AssetResponse create(AssetRequest request) {
    var asset = new Asset();
    apply(asset, request);
    assets.save(asset);
    var key = storage.put("qr/" + asset.getId() + ".png", qrCode.png("PAP:" + asset.getId()), "image/png");
    asset.setQrObjectKey(key);
    assets.save(asset);
    audit.record("CREATE", "Asset", asset.getId().toString(), asset.getAssetCode());
    return dto(asset);
  }
  public AssetResponse update(UUID id, AssetRequest request) {
    var asset = entity(id);
    apply(asset, request);
    audit.record("UPDATE", "Asset", id.toString(), request.name());
    return dto(assets.save(asset));
  }
  public void delete(UUID id) {
    var asset = entity(id);
    assets.delete(asset);
    audit.record("DELETE", "Asset", id.toString(), asset.getAssetCode());
  }
  public List<AssetResponse> near(double lat, double lon, double meters) { return assets.findNear(lat, lon, meters).stream().map(this::dto).toList(); }
  Asset entity(UUID id) { return assets.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Asset not found")); }
  private void apply(Asset asset, AssetRequest request) {
    asset.setAssetCode(request.assetCode());
    asset.setName(request.name());
    asset.setCategory(request.category());
    asset.setReplacementValue(request.replacementValue());
    asset.setWard(request.ward());
    asset.setLocation(geometry.createPoint(new Coordinate(request.longitude(), request.latitude())));
  }
  private AssetResponse dto(Asset asset) {
    return new AssetResponse(asset.getId(), asset.getAssetCode(), asset.getName(), asset.getCategory(), asset.getStatus(), asset.getReplacementValue(), asset.getLocation().getY(), asset.getLocation().getX(), asset.getHealthScore(), asset.getWard(), asset.getQrObjectKey());
  }
}
