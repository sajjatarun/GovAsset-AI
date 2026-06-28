package gov.pap.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import org.locationtech.jts.geom.Point;

@Entity
@Table(name = "assets")
public class Asset extends BaseEntity {
  @Column(nullable = false, unique = true)
  private String assetCode;
  @Column(nullable = false)
  private String name;
  @Column(nullable = false)
  private String category;
  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  private AssetStatus status = AssetStatus.ACTIVE;
  @Column(nullable = false)
  private BigDecimal replacementValue;
  @Column(columnDefinition = "geometry(Point,4326)", nullable = false)
  private Point location;
  @Column(nullable = false)
  private double healthScore = 100;
  private String ward;
  private String qrObjectKey;
  public String getAssetCode() { return assetCode; }
  public void setAssetCode(String assetCode) { this.assetCode = assetCode; }
  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
  public String getCategory() { return category; }
  public void setCategory(String category) { this.category = category; }
  public AssetStatus getStatus() { return status; }
  public void setStatus(AssetStatus status) { this.status = status; }
  public BigDecimal getReplacementValue() { return replacementValue; }
  public void setReplacementValue(BigDecimal replacementValue) { this.replacementValue = replacementValue; }
  public Point getLocation() { return location; }
  public void setLocation(Point location) { this.location = location; }
  public double getHealthScore() { return healthScore; }
  public void setHealthScore(double healthScore) { this.healthScore = healthScore; }
  public String getWard() { return ward; }
  public void setWard(String ward) { this.ward = ward; }
  public String getQrObjectKey() { return qrObjectKey; }
  public void setQrObjectKey(String qrObjectKey) { this.qrObjectKey = qrObjectKey; }
}
