////
////package com.edutwin.service;
////
////import com.edutwin.dto.PythonPredictionRequest;
////import com.edutwin.dto.PythonPredictionResponse;
////import com.edutwin.entity.Performance;
////import com.edutwin.entity.Prediction;
////import com.edutwin.entity.Student;
////import com.edutwin.repository.PerformanceRepository;
////import com.edutwin.repository.StudentRepository;
////
////import org.springframework.http.HttpStatus;
////import org.springframework.stereotype.Service;
////import org.springframework.web.client.RestClientException;
////import org.springframework.web.client.RestTemplate;
////import org.springframework.web.server.ResponseStatusException;
////
////import java.util.List;
////
////@Service
////public class PredictionService {
////
////    private final StudentRepository studentRepository;
////    private final PerformanceRepository performanceRepository;
////    private final RestTemplate restTemplate;
////
////    private static final String PYTHON_URL =
////            "http://127.0.0.1:8000/predict";
////
////    public PredictionService(
////            StudentRepository studentRepository,
////            PerformanceRepository performanceRepository) {
////
////        this.studentRepository = studentRepository;
////        this.performanceRepository = performanceRepository;
////        this.restTemplate = new RestTemplate();
////    }
////
////    public Prediction generatePrediction() {
////
////        Prediction prediction = new Prediction();
////
////        // 1. Fetch the student from MySQL.
////        Student student = studentRepository.findAll()
////                .stream()
////                .findFirst()
////                .orElse(null);
////
////        if (student == null) {
////            prediction.setStudentName("Student not found");
////            prediction.setPredictedMarks(0.0);
////            prediction.setRiskLevel("Unknown");
////            prediction.setRecommendation(
////                    "Add student data to generate a prediction.");
////            return prediction;
////        }
////
////        prediction.setStudentName(student.getName());
////
////        // 2. Fetch performance records.
////        List<Performance> performances =
////                performanceRepository.findAll();
////
////        if (performances.isEmpty()) {
////            prediction.setPredictedMarks(0.0);
////            prediction.setRiskLevel("Unknown");
////            prediction.setRecommendation(
////                    "Add subject marks to generate a prediction.");
////            return prediction;
////        }
////
////        // 3. Calculate average marks.
////        double averageMarks = performances.stream()
////                .mapToDouble(Performance::getMarks)
////                .average()
////                .orElse(0.0);
////
////        // 4. Read attendance from MySQL.
////        Integer studentAttendance = student.getAttendance();
////
////        double attendance = studentAttendance == null
////                ? 0.0
////                : studentAttendance.doubleValue();
////
////        // 5. Read actual study hours from MySQL.
////        Double savedStudyHours = student.getStudyHours();
////
////        if (savedStudyHours == null) {
////            throw new ResponseStatusException(
////                    HttpStatus.BAD_REQUEST,
////                    "Study hours are missing for this student. "
////                            + "Please save study hours in MySQL first.");
////        }
////
////        if (!Double.isFinite(savedStudyHours)
////                || savedStudyHours < 0) {
////            throw new ResponseStatusException(
////                    HttpStatus.BAD_REQUEST,
////                    "Study hours must be a valid, non-negative number.");
////        }
////
////        double studyHours = savedStudyHours;
////
////        // 6. Prepare the Python AI request.
////        PythonPredictionRequest request =
////                new PythonPredictionRequest(
////                        attendance,
////                        averageMarks,
////                        studyHours);
////
////        // 7. Call Python and map its response.
////        try {
////            PythonPredictionResponse aiResponse =
////                    restTemplate.postForObject(
////                            PYTHON_URL,
////                            request,
////                            PythonPredictionResponse.class);
////
////            if (aiResponse == null
////                    || aiResponse.getPredictedMarks() == null) {
////                throw new ResponseStatusException(
////                        HttpStatus.BAD_GATEWAY,
////                        "Python AI returned an empty prediction.");
////            }
////
////            prediction.setPredictedMarks(
////                    aiResponse.getPredictedMarks());
////
////            prediction.setRiskLevel(
////                    aiResponse.getRiskLevel());
////
////            prediction.setRecommendation(
////                    aiResponse.getRecommendation());
////
////            return prediction;
////
////        } catch (RestClientException exception) {
////            throw new ResponseStatusException(
////                    HttpStatus.SERVICE_UNAVAILABLE,
////                    "Could not communicate with the Python AI service. "
////                            + "Check that it is running on port 8000 "
////                            + "and verify the request/response format.",
////                    exception);
////        }
////    }
////}
//
//
//package com.edutwin.service;
//
//import com.edutwin.dto.PythonPredictionRequest;
//import com.edutwin.dto.PythonPredictionResponse;
//import com.edutwin.entity.Performance;
//import com.edutwin.entity.Prediction;
//import com.edutwin.entity.Student;
//import com.edutwin.repository.PerformanceRepository;
//import com.edutwin.repository.StudentRepository;
//
//import org.springframework.http.HttpStatus;
//import org.springframework.stereotype.Service;
//import org.springframework.web.client.RestClientException;
//import org.springframework.web.client.RestTemplate;
//import org.springframework.web.server.ResponseStatusException;
//
//import java.util.List;
//
//@Service
//public class PredictionService {
//
//    private final StudentRepository studentRepository;
//    private final PerformanceRepository performanceRepository;
//    private final RestTemplate restTemplate;
//
//    private static final String PYTHON_URL =
//            "http://127.0.0.1:8000/predict";
//
//    public PredictionService(
//            StudentRepository studentRepository,
//            PerformanceRepository performanceRepository) {
//
//        this.studentRepository = studentRepository;
//        this.performanceRepository = performanceRepository;
//        this.restTemplate = new RestTemplate();
//    }
//
//    public Prediction generatePrediction(String email) {
//
//        if (email == null || email.isBlank()) {
//            throw new ResponseStatusException(
//                    HttpStatus.BAD_REQUEST,
//                    "Student email is required.");
//        }
//
//        // 1. Find the logged-in student's record.
//        Student student = studentRepository
//                .findByEmail(email.trim())
//                .orElseThrow(() -> new ResponseStatusException(
//                        HttpStatus.NOT_FOUND,
//                        "No student record found for this email. "
//                                + "Ensure the logged-in user has a "
//                                + "matching record in the students table."));
//
//        Prediction prediction = new Prediction();
//        prediction.setStudentName(student.getName());
//
//        // 2. Fetch only this student's performance records.
//        List<Performance> performances =
//                performanceRepository.findByStudentId(student.getId());
//
//        // Ignore records with missing marks.
//        double[] validMarks = performances.stream()
//                .map(Performance::getMarks)
//                .filter(marks -> marks != null
//                        && Double.isFinite(marks)
//                        && marks >= 0
//                        && marks <= 100)
//                .mapToDouble(Double::doubleValue)
//                .toArray();
//
//        if (validMarks.length == 0) {
//            throw new ResponseStatusException(
//                    HttpStatus.BAD_REQUEST,
//                    "No valid subject marks found for this student.");
//        }
//
//        // 3. Calculate this student's average marks.
//        double averageMarks = 0.0;
//
//        for (double marks : validMarks) {
//            averageMarks += marks;
//        }
//
//        averageMarks /= validMarks.length;
//
//        // 4. Read this student's attendance.
//        Integer savedAttendance = student.getAttendance();
//
//        if (savedAttendance == null
//                || savedAttendance < 0
//                || savedAttendance > 100) {
//            throw new ResponseStatusException(
//                    HttpStatus.BAD_REQUEST,
//                    "Attendance must be between 0 and 100.");
//        }
//
//        double attendance = savedAttendance.doubleValue();
//
//        // 5. Read this student's saved study hours.
//        Double studyHours = student.getStudyHours();
//
//        if (studyHours == null
//                || !Double.isFinite(studyHours)
//                || studyHours < 0) {
//            throw new ResponseStatusException(
//                    HttpStatus.BAD_REQUEST,
//                    "Please save valid study hours for this student "
//                            + "in MySQL first.");
//        }
//
//        // 6. Prepare the request for the Python AI service.
//        PythonPredictionRequest request =
//                new PythonPredictionRequest(
//                        attendance,
//                        averageMarks,
//                        studyHours);
//
//        // 7. Call the Python prediction API.
//        try {
//            PythonPredictionResponse aiResponse =
//                    restTemplate.postForObject(
//                            PYTHON_URL,
//                            request,
//                            PythonPredictionResponse.class);
//
//            if (aiResponse == null
//                    || aiResponse.getPredictedMarks() == null) {
//                throw new ResponseStatusException(
//                        HttpStatus.BAD_GATEWAY,
//                        "Python AI returned an empty prediction.");
//            }
//
//            prediction.setPredictedMarks(
//                    aiResponse.getPredictedMarks());
//
//            prediction.setRiskLevel(
//                    aiResponse.getRiskLevel());
//
//            prediction.setRecommendation(
//                    aiResponse.getRecommendation());
//
//            return prediction;
//
//        } catch (RestClientException exception) {
//            throw new ResponseStatusException(
//                    HttpStatus.SERVICE_UNAVAILABLE,
//                    "Python AI service is unavailable. "
//                            + "Make sure it is running on port 8000 "
//                            + "and check the request/response format.",
//                    exception);
//        }
//    }
//}





package com.edutwin.service;

import com.edutwin.dto.PythonPredictionRequest;
import com.edutwin.dto.PythonPredictionResponse;
import com.edutwin.entity.Performance;
import com.edutwin.entity.Prediction;
import com.edutwin.entity.Student;
import com.edutwin.repository.PerformanceRepository;
import com.edutwin.repository.StudentRepository;
import com.edutwin.repository.StudySessionRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class PredictionService {

    private final StudentRepository studentRepository;
    private final PerformanceRepository performanceRepository;
    private final StudySessionRepository studySessionRepository;
    private final RestTemplate restTemplate;

    private static final String PYTHON_URL =
            "http://127.0.0.1:8000/predict";

    public PredictionService(
            StudentRepository studentRepository,
            PerformanceRepository performanceRepository,
            StudySessionRepository studySessionRepository) {

        this.studentRepository = studentRepository;
        this.performanceRepository = performanceRepository;
        this.studySessionRepository = studySessionRepository;
        this.restTemplate = new RestTemplate();
    }

    public Prediction generatePrediction(String email) {

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Student email is required.");
        }

        Student student = studentRepository
                .findByEmail(email.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "No student record found for this email."));

        Prediction prediction = new Prediction();
        prediction.setStudentName(student.getName());

        // Calculate this student's average subject marks.
        List<Performance> performances =
                performanceRepository.findByStudentId(student.getId());

        double[] validMarks = performances.stream()
                .map(Performance::getMarks)
                .filter(marks -> marks != null
                        && Double.isFinite(marks)
                        && marks >= 0
                        && marks <= 100)
                .mapToDouble(Double::doubleValue)
                .toArray();

        if (validMarks.length == 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No valid subject marks found for this student.");
        }

        double averageMarks = 0.0;

        for (double marks : validMarks) {
            averageMarks += marks;
        }

        averageMarks /= validMarks.length;

        // Validate attendance.
        Integer savedAttendance = student.getAttendance();

        if (savedAttendance == null
                || savedAttendance < 0
                || savedAttendance > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Attendance must be between 0 and 100.");
        }

        double attendance = savedAttendance.doubleValue();

        // Calculate actual study time over the last 7 calendar days,
        // including today.
        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(6);

        long totalSeconds = 0L;

        for (int day = 0; day < 7; day++) {
            LocalDate date = startDate.plusDays(day);

            Long seconds = studySessionRepository.getTotalSecondsForDay(
                    student.getId(), date);

            if (seconds != null && seconds > 0) {
                totalSeconds += seconds;
            }
        }

        // Convert the 7-day total into average study hours per day.
        double averageStudyHours = totalSeconds / 3600.0 / 7.0;

        // If no timer sessions exist, use the student's saved study hours.
        if (totalSeconds == 0L) {
            Double savedStudyHours = student.getStudyHours();

            if (savedStudyHours == null
                    || !Double.isFinite(savedStudyHours)
                    || savedStudyHours < 0
                    || savedStudyHours > 24) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "No valid study sessions found. Please save valid "
                                + "study hours in MySQL first.");
            }

            averageStudyHours = savedStudyHours;
        }

        PythonPredictionRequest request =
                new PythonPredictionRequest(
                        attendance,
                        averageMarks,
                        averageStudyHours);

        try {
            PythonPredictionResponse aiResponse =
                    restTemplate.postForObject(
                            PYTHON_URL,
                            request,
                            PythonPredictionResponse.class);

            if (aiResponse == null
                    || aiResponse.getPredictedMarks() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Python AI returned an empty prediction.");
            }

            prediction.setPredictedMarks(
                    aiResponse.getPredictedMarks());

            prediction.setRiskLevel(
                    aiResponse.getRiskLevel());

            prediction.setRecommendation(
                    aiResponse.getRecommendation());

            return prediction;

        } catch (RestClientException exception) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Python AI service is unavailable. Make sure it is "
                            + "running on port 8000.",
                    exception);
        }
    }
}
