package com.edutwin.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class PythonPredictionResponse {

    private Double predictedMarks;
    private String riskLevel;
    private String recommendation;
    private String modelType;

    public Double getPredictedMarks() {
        return predictedMarks;
    }

    public void setPredictedMarks(Double predictedMarks) {
        this.predictedMarks = predictedMarks;
    }

    public String getRiskLevel() {
        return riskLevel;
    }

    public void setRiskLevel(String riskLevel) {
        this.riskLevel = riskLevel;
    }

    public String getRecommendation() {
        return recommendation;
    }

    public void setRecommendation(String recommendation) {
        this.recommendation = recommendation;
    }

    public String getModelType() {
        return modelType;
    }

    public void setModelType(String modelType) {
        this.modelType = modelType;
    }
}