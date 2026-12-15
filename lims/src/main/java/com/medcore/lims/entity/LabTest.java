package com.medcore.lims.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "lab_tests")
public class LabTest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long testId;

    private String testCode;
    private String testName;
    private String category;
    private Double price;
    private String unit;
    private Double minNormal;
    private Double maxNormal;

    public Long getTestId() { return testId; }
    public void setTestId(Long testId) { this.testId = testId; }

    public String getTestCode() { return testCode; }
    public void setTestCode(String testCode) { this.testCode = testCode; }

    public String getTestName() { return testName; }
    public void setTestName(String testName) { this.testName = testName; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }

    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }

    public Double getMinNormal() { return minNormal; }
    public void setMinNormal(Double minNormal) { this.minNormal = minNormal; }

    public Double getMaxNormal() { return maxNormal; }
    public void setMaxNormal(Double maxNormal) { this.maxNormal = maxNormal; }
}