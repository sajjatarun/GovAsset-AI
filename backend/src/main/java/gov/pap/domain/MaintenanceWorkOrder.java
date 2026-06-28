package gov.pap.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "maintenance_work_orders")
public class MaintenanceWorkOrder extends BaseEntity {
  @ManyToOne(optional = false)
  private Asset asset;
  @Column(nullable = false)
  private String contractorName;
  @Column(nullable = false)
  private LocalDate scheduledDate;
  @Column(nullable = false)
  private BigDecimal budgetAmount;
  @Column(nullable = false)
  private String status = "SCHEDULED";
  public Asset getAsset() { return asset; }
  public void setAsset(Asset asset) { this.asset = asset; }
  public String getContractorName() { return contractorName; }
  public void setContractorName(String contractorName) { this.contractorName = contractorName; }
  public LocalDate getScheduledDate() { return scheduledDate; }
  public void setScheduledDate(LocalDate scheduledDate) { this.scheduledDate = scheduledDate; }
  public BigDecimal getBudgetAmount() { return budgetAmount; }
  public void setBudgetAmount(BigDecimal budgetAmount) { this.budgetAmount = budgetAmount; }
  public String getStatus() { return status; }
  public void setStatus(String status) { this.status = status; }
}
