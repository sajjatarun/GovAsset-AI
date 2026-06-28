package gov.pap.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "inspections")
public class Inspection extends BaseEntity {
  @ManyToOne(optional = false)
  private Asset asset;
  @Column(nullable = false)
  private LocalDate inspectedOn;
  @Column(nullable = false)
  private int conditionScore;
  @Column(nullable = false)
  private String notes;
  private String documentObjectKey;
  public Asset getAsset() { return asset; }
  public void setAsset(Asset asset) { this.asset = asset; }
  public LocalDate getInspectedOn() { return inspectedOn; }
  public void setInspectedOn(LocalDate inspectedOn) { this.inspectedOn = inspectedOn; }
  public int getConditionScore() { return conditionScore; }
  public void setConditionScore(int conditionScore) { this.conditionScore = conditionScore; }
  public String getNotes() { return notes; }
  public void setNotes(String notes) { this.notes = notes; }
  public String getDocumentObjectKey() { return documentObjectKey; }
  public void setDocumentObjectKey(String documentObjectKey) { this.documentObjectKey = documentObjectKey; }
}
