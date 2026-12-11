//
//package com.edutwin.service;
//
//import com.edutwin.entity.PredictionHistory;
//import com.edutwin.entity.Performance;
//import com.edutwin.repository.PredictionHistoryRepository;
//import com.edutwin.repository.PerformanceRepository;
//import com.fasterxml.jackson.databind.JsonNode;
//import com.fasterxml.jackson.databind.ObjectMapper;
//
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.http.HttpEntity;
//import org.springframework.http.HttpHeaders;
//import org.springframework.http.HttpMethod;
//import org.springframework.http.MediaType;
//import org.springframework.http.ResponseEntity;
//import org.springframework.stereotype.Service;
//import org.springframework.web.client.RestTemplate;
//
//import java.util.List;
//import java.util.Map;
//import java.util.HashMap;
//
//@Service
//public class AIService {
//
//    private final String AI_API_URL =
//            "http://127.0.0.1:8000/predict";
//
//    @Autowired
//    private PredictionHistoryRepository predictionRepository;
//
//    @Autowired
//    private PerformanceRepository performanceRepository;
//
//    private final ObjectMapper objectMapper = new ObjectMapper();
//
//    public String getPrediction(String requestBody) {
//        return getPrediction(requestBody, null);
//    }
//
//    public String getPrediction(String requestBody, Long studentId) {
//
//        try {
//            // Fetch actual subject marks from MySQL
//            List<Performance> performances =
//                    studentId != null
//                            ? performanceRepository.findByStudentId(studentId)
//                            : List.of();
//
//            double totalMarks = 0;
//            String weakestSubject = "Not available";
//            double lowestMarks = Double.MAX_VALUE;
//
//            for (Performance performance : performances) {
//
//                double marks = performance.getMarks() != null
//                        ? performance.getMarks()
//                        : 0;
//
//                totalMarks += marks;
//
//                if (marks < lowestMarks) {
//                    lowestMarks = marks;
//                    weakestSubject = performance.getSubject();
//                }
//            }
//
//            double averageMarks = performances.isEmpty()
//                    ? 0
//                    : totalMarks / performances.size();
//
//            // Prepare request for Python API
//            JsonNode originalInput =
//                    objectMapper.readTree(requestBody);
//
//            Map<String, Object> pythonInput = new HashMap<>();
//
//            pythonInput.put(
//                    "attendance",
//                    originalInput.path("attendance").asDouble()
//            );
//
//            pythonInput.put(
//                    "previous_marks",
//                    performances.isEmpty()
//                            ? originalInput.path("previous_marks").asDouble()
//                            : averageMarks
//            );
//
//            pythonInput.put(
//                    "study_hours",
//                    originalInput.path("study_hours").asDouble()
//            );
//
//            String updatedRequest =
//                    objectMapper.writeValueAsString(pythonInput);
//
//            RestTemplate restTemplate = new RestTemplate();
//
//            HttpHeaders headers = new HttpHeaders();
//            headers.setContentType(MediaType.APPLICATION_JSON);
//
//            HttpEntity<String> entity =
//                    new HttpEntity<>(updatedRequest, headers);
//
//            ResponseEntity<String> response =
//                    restTemplate.exchange(
//                            AI_API_URL,
//                            HttpMethod.POST,
//                            entity,
//                            String.class
//                    );
//
//            String responseBody = response.getBody();
//
//            if (responseBody == null) {
//                throw new RuntimeException("Empty AI response");
//            }
//
//            JsonNode output =
//                    objectMapper.readTree(responseBody);
//
//            // Save prediction history
//            if (studentId != null) {
//
//                PredictionHistory history =
//                        new PredictionHistory();
//
//                history.setStudentId(studentId);
//
//                history.setAttendance(
//                        pythonInput.get("attendance") instanceof Number
//                                ? ((Number) pythonInput.get("attendance")).doubleValue()
//                                : 0
//                );
//
//                history.setPreviousMarks(averageMarks > 0
//                        ? averageMarks
//                        : originalInput.path("previous_marks").asDouble());
//
//                history.setStudyHours(
//                        originalInput.path("study_hours").asDouble()
//                );
//
//                history.setPredictedMarks(
//                        output.path("predictedMarks").asDouble()
//                );
//
//                history.setRiskLevel(
//                        output.path("riskLevel").asText()
//                );
//
//                history.setRecommendation(
//                        output.path("recommendation").asText()
//                );
//
//                history.setModelType(
//                        output.path("modelType").asText()
//                );
//
//                predictionRepository.save(history);
//            }
//
//            // Add actual academic analysis to AI response
//            Map<String, Object> finalOutput =
//                    objectMapper.convertValue(
//                            output,
//                            Map.class
//                    );
//
//            finalOutput.put("averageMarks", Math.round(averageMarks * 10.0) / 10.0);
//            finalOutput.put("weakestSubject", weakestSubject);
//            finalOutput.put("totalSubjects", performances.size());
//
//            return objectMapper.writeValueAsString(finalOutput);
//
//        } catch (Exception e) {
//            throw new RuntimeException(
//                    "AI prediction failed: " + e.getMessage(), e
//            );
//        }
//    }
//}



package com.edutwin.service;

import com.edutwin.entity.PredictionHistory;
import com.edutwin.entity.Performance;
import com.edutwin.repository.PredictionHistoryRepository;
import com.edutwin.repository.PerformanceRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;

@Service
public class AIService {

    private final String AI_API_URL =
            "http://127.0.0.1:8000/predict";

    @Autowired
    private PredictionHistoryRepository predictionRepository;

    @Autowired
    private PerformanceRepository performanceRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public String getPrediction(String requestBody) {
        return getPrediction(requestBody, null);
    }

    public String getPrediction(String requestBody, Long studentId) {

        try {
            List<Performance> performances =
                    studentId != null
                            ? performanceRepository.findByStudentId(studentId)
                            : List.of();

            double totalMarks = 0;

            String weakestSubject = "Not available";
            double lowestMarks = Double.MAX_VALUE;

            List<Map<String, Object>> subjects = new ArrayList<>();

            for (Performance performance : performances) {

                double marks = performance.getMarks() != null
                        ? performance.getMarks()
                        : 0;

                totalMarks += marks;

                if (marks < lowestMarks) {
                    lowestMarks = marks;
                    weakestSubject = performance.getSubject();
                }

                Map<String, Object> subjectData = new HashMap<>();

                subjectData.put("subject", performance.getSubject());
                subjectData.put("marks", marks);

                subjects.add(subjectData);
            }

            double averageMarks = performances.isEmpty()
                    ? 0
                    : totalMarks / performances.size();

            JsonNode originalInput =
                    objectMapper.readTree(requestBody);

            Map<String, Object> pythonInput = new HashMap<>();

            pythonInput.put(
                    "attendance",
                    originalInput.path("attendance").asDouble()
            );

            pythonInput.put(
                    "previous_marks",
                    performances.isEmpty()
                            ? originalInput.path("previous_marks").asDouble()
                            : averageMarks
            );

            pythonInput.put(
                    "study_hours",
                    originalInput.path("study_hours").asDouble()
            );

            pythonInput.put("subjects", subjects);

            String updatedRequest =
                    objectMapper.writeValueAsString(pythonInput);

            RestTemplate restTemplate = new RestTemplate();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<String> entity =
                    new HttpEntity<>(updatedRequest, headers);

            ResponseEntity<String> response =
                    restTemplate.exchange(
                            AI_API_URL,
                            HttpMethod.POST,
                            entity,
                            String.class
                    );

            String responseBody = response.getBody();

            if (responseBody == null) {
                throw new RuntimeException("Empty AI response");
            }

            JsonNode output =
                    objectMapper.readTree(responseBody);

            if (studentId != null) {

                PredictionHistory history =
                        new PredictionHistory();

                history.setStudentId(studentId);

                history.setAttendance(
                        originalInput.path("attendance").asDouble()
                );

                history.setPreviousMarks(
                        performances.isEmpty()
                                ? originalInput.path("previous_marks").asDouble()
                                : averageMarks
                );

                history.setStudyHours(
                        originalInput.path("study_hours").asDouble()
                );

                history.setPredictedMarks(
                        output.path("predictedMarks").asDouble()
                );

                history.setRiskLevel(
                        output.path("riskLevel").asText()
                );

                history.setRecommendation(
                        output.path("recommendation").asText()
                );

                history.setModelType(
                        output.path("modelType").asText()
                );

                predictionRepository.save(history);
            }

            Map<String, Object> finalOutput =
                    objectMapper.convertValue(output, Map.class);

            finalOutput.put(
                    "averageMarks",
                    Math.round(averageMarks * 10.0) / 10.0
            );

            finalOutput.put("weakestSubject", weakestSubject);
            finalOutput.put("totalSubjects", performances.size());

            return objectMapper.writeValueAsString(finalOutput);

        } catch (Exception e) {
            throw new RuntimeException(
                    "AI prediction failed: " + e.getMessage(), e
            );
        }
    }
}
