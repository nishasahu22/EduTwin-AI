package com.edutwin.entity;

public class Prediction {

    private String studentName;
    private Double predictedMarks;
    private String riskLevel;
    private String recommendation;

    public Prediction() {
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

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
}