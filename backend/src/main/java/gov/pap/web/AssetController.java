package gov.pap.web;

import gov.pap.dto.AssetDtos.*;
import gov.pap.service.AssetService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/assets")
public class AssetController {
  private final AssetService assets;
  public AssetController(AssetService assets) { this.assets = assets; }
  @GetMapping List<AssetResponse> list() { return assets.list(); }
  @GetMapping("/{id}") AssetResponse get(@PathVariable("id") UUID id) { return assets.get(id); }
  @GetMapping("/near") List<AssetResponse> near(@RequestParam("lat") double lat, @RequestParam("lon") double lon, @RequestParam(name = "meters", defaultValue = "5000") double meters) { return assets.near(lat, lon, meters); }
  @PostMapping @PreAuthorize("hasAnyRole('ADMIN','ASSET_MANAGER')") AssetResponse create(@Valid @RequestBody AssetRequest request) { return assets.create(request); }
  @PutMapping("/{id}") @PreAuthorize("hasAnyRole('ADMIN','ASSET_MANAGER')") AssetResponse update(@PathVariable("id") UUID id, @Valid @RequestBody AssetRequest request) { return assets.update(id, request); }
  @DeleteMapping("/{id}") @PreAuthorize("hasRole('ADMIN')") void delete(@PathVariable("id") UUID id) { assets.delete(id); }
}
