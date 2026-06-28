package gov.pap.dto;

import gov.pap.domain.AssetStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.UUID;

public class AssetDtos {
  public record AssetRequest(@NotBlank String assetCode, @NotBlank String name, @NotBlank String category, @NotNull BigDecimal replacementValue, @DecimalMin("-90") double latitude, @DecimalMin("-180") double longitude, String ward) {}
  public record AssetResponse(UUID id, String assetCode, String name, String category, AssetStatus status, BigDecimal replacementValue, double latitude, double longitude, double healthScore, String ward, String qrObjectKey) {}
}
