package gov.pap.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "complaints")
public class Complaint extends BaseEntity {
  @ManyToOne(optional = false)
  private Asset asset;
  @Column(nullable = false)
  private String citizenName;
  @Column(nullable = false)
  private String description;
  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  private ComplaintStatus status = ComplaintStatus.OPEN;
  @Column(nullable = false)
  private int priority = 3;
  public Asset getAsset() { return asset; }
  public void setAsset(Asset asset) { this.asset = asset; }
  public String getCitizenName() { return citizenName; }
  public void setCitizenName(String citizenName) { this.citizenName = citizenName; }
  public String getDescription() { return description; }
  public void setDescription(String description) { this.description = description; }
  public ComplaintStatus getStatus() { return status; }
  public void setStatus(ComplaintStatus status) { this.status = status; }
  public int getPriority() { return priority; }
  public void setPriority(int priority) { this.priority = priority; }
}
