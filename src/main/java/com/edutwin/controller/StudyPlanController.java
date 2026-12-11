//
//
//
//package com.edutwin.controller;
//
//import com.edutwin.entity.StudyPlan;
//import com.edutwin.entity.Student;
//import com.edutwin.repository.StudyPlanRepository;
//import com.edutwin.repository.StudentRepository;
//import com.edutwin.repository.SubjectPlanSummary;
//
//import org.springframework.format.annotation.DateTimeFormat;
//import org.springframework.http.HttpStatus;
//import org.springframework.web.bind.annotation.*;
//import org.springframework.web.server.ResponseStatusException;
//
//import java.time.LocalDate;
//import java.time.DayOfWeek;
//import java.util.List;
//import java.util.Map;
//import java.util.LinkedHashMap;
//
//@RestController
//@RequestMapping("/api/study-plans")
//@CrossOrigin("*")
//public class StudyPlanController {
//
//    private final StudyPlanRepository studyPlanRepository;
//    private final StudentRepository studentRepository;
//
//    public StudyPlanController(
//            StudyPlanRepository studyPlanRepository,
//            StudentRepository studentRepository) {
//        this.studyPlanRepository = studyPlanRepository;
//        this.studentRepository = studentRepository;
//    }
//
//    private Student findStudent(String email) {
//        if (email == null || email.isBlank()) {
//            throw new ResponseStatusException(
//                    HttpStatus.BAD_REQUEST,
//                    "Student email is required.");
//        }
//
//        return studentRepository.findByEmail(email.trim())
//                .orElseThrow(() -> new ResponseStatusException(
//                        HttpStatus.NOT_FOUND,
//                        "Student not found."));
//    }
//
//    // Get all study plans or plans for a specific date
//    @GetMapping
//    public List<StudyPlan> getPlans(
//            @RequestParam String email,
//            @RequestParam(required = false)
//            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
//            LocalDate date) {
//
//        Student student = findStudent(email);
//
//        if (date != null) {
//            return studyPlanRepository
//                    .findByStudentIdAndStudyDateOrderByIdAsc(
//                            student.getId(), date);
//        }
//
//        return studyPlanRepository
//                .findByStudentIdOrderByStudyDateAscIdAsc(
//                        student.getId());
//    }
//
//    // Create a new study plan
//    @PostMapping
//    @ResponseStatus(HttpStatus.CREATED)
//    public StudyPlan createPlan(
//            @RequestParam String email,
//            @RequestBody StudyPlan request) {
//
//        Student student = findStudent(email);
//        validatePlan(request);
//
//        StudyPlan plan = new StudyPlan();
//        plan.setStudentId(student.getId());
//        plan.setSubject(request.getSubject().trim());
//        plan.setStudyDate(request.getStudyDate());
//        plan.setDurationMinutes(request.getDurationMinutes());
//        plan.setCompleted(false);
//
//        return studyPlanRepository.save(plan);
//    }
//
//    // Update an existing study plan
//    @PutMapping("/{id}")
//    public StudyPlan updatePlan(
//            @PathVariable Long id,
//            @RequestParam String email,
//            @RequestBody StudyPlan request) {
//
//        Student student = findStudent(email);
//
//        StudyPlan existingPlan = studyPlanRepository
//                .findByIdAndStudentId(id, student.getId())
//                .orElseThrow(() -> new ResponseStatusException(
//                        HttpStatus.NOT_FOUND,
//                        "Study plan not found."));
//
//        validatePlan(request);
//
//        existingPlan.setSubject(request.getSubject().trim());
//        existingPlan.setStudyDate(request.getStudyDate());
//        existingPlan.setDurationMinutes(
//                request.getDurationMinutes());
//
//        // Preserve existing ID and completion status
//        return studyPlanRepository.save(existingPlan);
//    }
//
//    // Mark a plan completed or undo completion
//    @PutMapping("/{id}/complete")
//    public StudyPlan updateCompletion(
//            @PathVariable Long id,
//            @RequestParam String email,
//            @RequestParam boolean completed) {
//
//        Student student = findStudent(email);
//
//        StudyPlan plan = studyPlanRepository
//                .findByIdAndStudentId(id, student.getId())
//                .orElseThrow(() -> new ResponseStatusException(
//                        HttpStatus.NOT_FOUND,
//                        "Study plan not found."));
//
//        plan.setCompleted(completed);
//
//        return studyPlanRepository.save(plan);
//    }
//
//    // Delete a study plan
//    @DeleteMapping("/{id}")
//    @ResponseStatus(HttpStatus.NO_CONTENT)
//    public void deletePlan(
//            @PathVariable Long id,
//            @RequestParam String email) {
//
//        Student student = findStudent(email);
//
//        StudyPlan plan = studyPlanRepository
//                .findByIdAndStudentId(id, student.getId())
//                .orElseThrow(() -> new ResponseStatusException(
//                        HttpStatus.NOT_FOUND,
//                        "Study plan not found."));
//
//        studyPlanRepository.delete(plan);
//    }
//
//    // Get weekly study summary
//    @GetMapping("/weekly-summary")
//    public Map<String, Object> getWeeklySummary(
//            @RequestParam String email,
//            @RequestParam(required = false)
//            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
//            LocalDate weekStart) {
//
//        Student student = findStudent(email);
//
//        // Use the requested week's Monday, or the current week's Monday
//        LocalDate startDate = weekStart == null
//                ? LocalDate.now().with(DayOfWeek.MONDAY)
//                : weekStart.with(DayOfWeek.MONDAY);
//
//        LocalDate endDate = startDate.plusDays(6);
//
//        List<StudyPlan> plans = studyPlanRepository
//                .findByStudentIdAndStudyDateBetweenOrderByStudyDateAscIdAsc(
//                        student.getId(),
//                        startDate,
//                        endDate);
//
//        int plannedMinutes = 0;
//        int completedMinutes = 0;
//        int completedSessions = 0;
//
//        for (StudyPlan plan : plans) {
//            int duration = plan.getDurationMinutes();
//
//            plannedMinutes += duration;
//
//            if (plan.isCompleted()) {
//                completedMinutes += duration;
//                completedSessions++;
//            }
//        }
//
//        int totalSessions = plans.size();
//        int pendingSessions = totalSessions - completedSessions;
//
//        double completionPercentage = plannedMinutes == 0
//                ? 0.0
//                : Math.round(
//                completedMinutes * 10000.0 / plannedMinutes
//        ) / 100.0;
//
//        Map<String, Object> summary = new LinkedHashMap<>();
//
//        summary.put("studentName", student.getName());
//        summary.put("weekStart", startDate);
//        summary.put("weekEnd", endDate);
//        summary.put("totalSessions", totalSessions);
//        summary.put("completedSessions", completedSessions);
//        summary.put("pendingSessions", pendingSessions);
//        summary.put("plannedMinutes", plannedMinutes);
//        summary.put("completedMinutes", completedMinutes);
//        summary.put("completionPercentage", completionPercentage);
//
//        return summary;
//    }
//
//
//
//    // Get subject-wise progress analytics
//    @GetMapping("/subject-analytics")
//    public List<Map<String, Object>> getSubjectAnalytics(
//            @RequestParam String email) {
//
//        Student student = findStudent(email);
//
//        List<SubjectPlanSummary> summaries =
//                studyPlanRepository.getSubjectPlanSummary(
//                        student.getId());
//
//        List<Map<String, Object>> result = new java.util.ArrayList<>();
//
//        for (SubjectPlanSummary item : summaries) {
//
//            long totalPlans = item.getTotalPlans() == null
//                    ? 0L : item.getTotalPlans();
//
//            long completedPlans = item.getCompletedPlans() == null
//                    ? 0L : item.getCompletedPlans();
//
//            long plannedMinutes = item.getPlannedMinutes() == null
//                    ? 0L : item.getPlannedMinutes();
//
//            long pendingPlans = totalPlans - completedPlans;
//
//            double completionPercentage = totalPlans == 0
//                    ? 0.0
//                    : Math.round(
//                    completedPlans * 10000.0 / totalPlans
//            ) / 100.0;
//
//            Map<String, Object> subjectData = new LinkedHashMap<>();
//
//            subjectData.put("subject", item.getSubject());
//            subjectData.put("totalPlans", totalPlans);
//            subjectData.put("completedPlans", completedPlans);
//            subjectData.put("pendingPlans", pendingPlans);
//            subjectData.put("plannedMinutes", plannedMinutes);
//            subjectData.put("completionPercentage",
//                    completionPercentage);
//
//            result.add(subjectData);
//        }
//
//        return result;
//    }
//
//
//
//
//    // Validate study plan data
//    private void validatePlan(StudyPlan request) {
//
//        if (request == null
//                || request.getSubject() == null
//                || request.getSubject().isBlank()
//                || request.getSubject().trim().length() > 100) {
//
//            throw new ResponseStatusException(
//                    HttpStatus.BAD_REQUEST,
//                    "Enter a valid subject name (up to 100 characters).");
//        }
//
//        if (request.getStudyDate() == null) {
//            throw new ResponseStatusException(
//                    HttpStatus.BAD_REQUEST,
//                    "Study date is required.");
//        }
//
//        if (request.getDurationMinutes() == null
//                || request.getDurationMinutes() < 1
//                || request.getDurationMinutes() > 1440) {
//
//            throw new ResponseStatusException(
//                    HttpStatus.BAD_REQUEST,
//                    "Duration must be between 1 and 1440 minutes.");
//        }
//    }
//}
//
//


package com.edutwin.controller;

import com.edutwin.entity.Prediction;
import com.edutwin.service.PredictionService;
import com.edutwin.entity.Performance;
import com.edutwin.entity.StudyPlan;
import com.edutwin.entity.Student;
import com.edutwin.repository.PerformanceRepository;
import com.edutwin.repository.StudentRepository;
import com.edutwin.repository.StudyPlanRepository;
import com.edutwin.repository.SubjectPlanSummary;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.DayOfWeek;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;

@RestController
@RequestMapping("/api/study-plans")
@CrossOrigin("*")
public class StudyPlanController {

    private final StudyPlanRepository studyPlanRepository;
    private final StudentRepository studentRepository;
    private final PerformanceRepository performanceRepository;
    private final PredictionService predictionService;

    public StudyPlanController(
            StudyPlanRepository studyPlanRepository,
            StudentRepository studentRepository,
            PerformanceRepository performanceRepository,
            PredictionService predictionService) {

        this.studyPlanRepository = studyPlanRepository;
        this.studentRepository = studentRepository;
        this.performanceRepository = performanceRepository;
        this.predictionService = predictionService;
    }

    // Find student using email
    private Student findStudent(String email) {

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Student email is required."
            );
        }

        return studentRepository.findByEmail(email.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Student not found."
                ));
    }

    // Get all study plans or plans for a specific date
    @GetMapping
    public List<StudyPlan> getPlans(
            @RequestParam String email,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date) {

        Student student = findStudent(email);

        if (date != null) {
            return studyPlanRepository
                    .findByStudentIdAndStudyDateOrderByIdAsc(
                            student.getId(), date
                    );
        }

        return studyPlanRepository
                .findByStudentIdOrderByStudyDateAscIdAsc(
                        student.getId()
                );
    }

    // Create a new study plan
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StudyPlan createPlan(
            @RequestParam String email,
            @RequestBody StudyPlan request) {

        Student student = findStudent(email);
        validatePlan(request);

        StudyPlan plan = new StudyPlan();
        plan.setStudentId(student.getId());
        plan.setSubject(request.getSubject().trim());
        plan.setStudyDate(request.getStudyDate());
        plan.setDurationMinutes(request.getDurationMinutes());
        plan.setCompleted(false);

        return studyPlanRepository.save(plan);
    }

    // Update an existing study plan
    @PutMapping("/{id}")
    public StudyPlan updatePlan(
            @PathVariable Long id,
            @RequestParam String email,
            @RequestBody StudyPlan request) {

        Student student = findStudent(email);

        StudyPlan existingPlan = studyPlanRepository
                .findByIdAndStudentId(id, student.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Study plan not found."
                ));

        validatePlan(request);

        existingPlan.setSubject(request.getSubject().trim());
        existingPlan.setStudyDate(request.getStudyDate());
        existingPlan.setDurationMinutes(request.getDurationMinutes());

        // Preserve the ID and completion status.
        return studyPlanRepository.save(existingPlan);
    }

    // Mark a plan completed or undo completion
    @PutMapping("/{id}/complete")
    public StudyPlan updateCompletion(
            @PathVariable Long id,
            @RequestParam String email,
            @RequestParam boolean completed) {

        Student student = findStudent(email);

        StudyPlan plan = studyPlanRepository
                .findByIdAndStudentId(id, student.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Study plan not found."
                ));

        plan.setCompleted(completed);

        return studyPlanRepository.save(plan);
    }

    // Delete a study plan
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePlan(
            @PathVariable Long id,
            @RequestParam String email) {

        Student student = findStudent(email);

        StudyPlan plan = studyPlanRepository
                .findByIdAndStudentId(id, student.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Study plan not found."
                ));

        studyPlanRepository.delete(plan);
    }

    // Get weekly study summary
    @GetMapping("/weekly-summary")
    public Map<String, Object> getWeeklySummary(
            @RequestParam String email,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate weekStart) {

        Student student = findStudent(email);

        LocalDate startDate = weekStart == null
                ? LocalDate.now().with(DayOfWeek.MONDAY)
                : weekStart.with(DayOfWeek.MONDAY);

        LocalDate endDate = startDate.plusDays(6);

        List<StudyPlan> plans = studyPlanRepository
                .findByStudentIdAndStudyDateBetweenOrderByStudyDateAscIdAsc(
                        student.getId(),
                        startDate,
                        endDate
                );

        int plannedMinutes = 0;
        int completedMinutes = 0;
        int completedSessions = 0;

        for (StudyPlan plan : plans) {
            int duration = plan.getDurationMinutes();

            plannedMinutes += duration;

            if (plan.isCompleted()) {
                completedMinutes += duration;
                completedSessions++;
            }
        }

        int totalSessions = plans.size();
        int pendingSessions = totalSessions - completedSessions;

        double completionPercentage = plannedMinutes == 0
                ? 0.0
                : Math.round(
                completedMinutes * 10000.0 / plannedMinutes
        ) / 100.0;

        Map<String, Object> summary = new LinkedHashMap<>();

        summary.put("studentName", student.getName());
        summary.put("weekStart", startDate);
        summary.put("weekEnd", endDate);
        summary.put("totalSessions", totalSessions);
        summary.put("completedSessions", completedSessions);
        summary.put("pendingSessions", pendingSessions);
        summary.put("plannedMinutes", plannedMinutes);
        summary.put("completedMinutes", completedMinutes);
        summary.put("completionPercentage", completionPercentage);

        return summary;
    }

    // Get subject-wise progress analytics
    @GetMapping("/subject-analytics")
    public List<Map<String, Object>> getSubjectAnalytics(
            @RequestParam String email) {

        Student student = findStudent(email);

        List<SubjectPlanSummary> summaries =
                studyPlanRepository.getSubjectPlanSummary(
                        student.getId()
                );

        List<Map<String, Object>> result = new ArrayList<>();

        for (SubjectPlanSummary item : summaries) {

            long totalPlans = item.getTotalPlans() == null
                    ? 0L : item.getTotalPlans();

            long completedPlans = item.getCompletedPlans() == null
                    ? 0L : item.getCompletedPlans();

            long plannedMinutes = item.getPlannedMinutes() == null
                    ? 0L : item.getPlannedMinutes();

            long pendingPlans = totalPlans - completedPlans;

            double completionPercentage = totalPlans == 0
                    ? 0.0
                    : Math.round(
                    completedPlans * 10000.0 / totalPlans
            ) / 100.0;

            Map<String, Object> subjectData = new LinkedHashMap<>();

            subjectData.put("subject", item.getSubject());
            subjectData.put("totalPlans", totalPlans);
            subjectData.put("completedPlans", completedPlans);
            subjectData.put("pendingPlans", pendingPlans);
            subjectData.put("plannedMinutes", plannedMinutes);
            subjectData.put("completionPercentage",
                    completionPercentage);

            result.add(subjectData);
        }

        return result;
    }

    // Generate personalized study plan suggestions from recorded marks

    @GetMapping("/generate")
    public Map<String, Object> generateStudyPlan(
            @RequestParam String email) {

        Student student = findStudent(email);

        // Step 1: Try to get the overall AI performance prediction.
        Prediction prediction = null;
        String predictionStatus = "unavailable";

        try {
            prediction = predictionService.generatePrediction(email);
            predictionStatus = "available";
        } catch (ResponseStatusException exception) {
            // Continue with the existing rule-based study plan
            // even if prediction cannot be generated.
        }

        String riskLevel = prediction == null
                || prediction.getRiskLevel() == null
                ? "Unknown"
                : prediction.getRiskLevel().trim();

        // Step 2: Read recorded subject marks.
        List<Performance> performances =
                performanceRepository.findByStudentId(student.getId());

        Map<String, List<Double>> marksBySubject =
                new TreeMap<>(String.CASE_INSENSITIVE_ORDER);

        for (Performance performance : performances) {

            if (performance.getSubject() != null
                    && !performance.getSubject().isBlank()
                    && performance.getMarks() != null
                    && Double.isFinite(performance.getMarks())
                    && performance.getMarks() >= 0
                    && performance.getMarks() <= 100) {

                String subjectName = performance.getSubject().trim();

                marksBySubject
                        .computeIfAbsent(subjectName,
                                key -> new ArrayList<>())
                        .add(performance.getMarks());
            }
        }

        // Step 3: Generate subject-wise suggestions.
        List<Map<String, Object>> subjects = new ArrayList<>();

        for (Map.Entry<String, List<Double>> entry
                : marksBySubject.entrySet()) {

            String subjectName = entry.getKey();

            double averageMarks = entry.getValue().stream()
                    .mapToDouble(Double::doubleValue)
                    .average()
                    .orElse(0.0);

            double roundedAverage =
                    Math.round(averageMarks * 100.0) / 100.0;

            int durationMinutes;
            String priority;
            String task;

            if (averageMarks < 60) {
                priority = "High";
                durationMinutes = 60;
                task = "Revise fundamentals and solve practice questions";

            } else if (averageMarks < 75) {
                priority = "Medium";
                durationMinutes = 45;
                task = "Revise important concepts and solve a practice test";

            } else {
                priority = "Low";
                durationMinutes = 30;
                task = "Practise advanced questions and revise key concepts";
            }

            // Step 4: Adjust study time using the overall AI risk.
            // Subject priority itself remains based on actual subject marks.
            if ("High".equalsIgnoreCase(riskLevel)) {
                durationMinutes = Math.min(durationMinutes + 15, 90);

            } else if ("Medium".equalsIgnoreCase(riskLevel)) {
                durationMinutes = Math.min(durationMinutes + 10, 90);
            }

            Map<String, Object> subject = new LinkedHashMap<>();

            subject.put("subject", subjectName);
            subject.put("averageMarks", roundedAverage);
            subject.put("priority", priority);
            subject.put("durationMinutes", durationMinutes);
            subject.put("task", task);

            subjects.add(subject);
        }

        // Step 5: Schedule weakest subjects first over the next seven days.
        subjects.sort(
                Comparator.comparingDouble(
                        item -> ((Number) item.get("averageMarks"))
                                .doubleValue()
                )
        );

        List<Map<String, Object>> suggestions = new ArrayList<>();
        LocalDate startDate = LocalDate.now();

        for (int i = 0; i < subjects.size(); i++) {

            Map<String, Object> subject = subjects.get(i);
            Map<String, Object> suggestion = new LinkedHashMap<>();

            suggestion.put("subject", subject.get("subject"));
            suggestion.put("averageMarks", subject.get("averageMarks"));
            suggestion.put("priority", subject.get("priority"));
            suggestion.put("task", subject.get("task"));
            suggestion.put("durationMinutes", subject.get("durationMinutes"));
            suggestion.put("studyDate", startDate.plusDays(i % 7));

            suggestions.add(suggestion);
        }

        // Step 6: Return study plan and AI prediction insights.
        Map<String, Object> response = new LinkedHashMap<>();

        response.put("studentName", student.getName());
        response.put("planStartDate", startDate);
        response.put("suggestions", suggestions);

        response.put("predictionStatus", predictionStatus);
        response.put("riskLevel", riskLevel);

        if (prediction != null) {
            response.put("predictedMarks", prediction.getPredictedMarks());
            response.put(
                    "predictionRecommendation",
                    prediction.getRecommendation()
            );
        } else {
            response.put("predictedMarks", null);
            response.put(
                    "predictionRecommendation",
                    "AI prediction unavailable. Study plan uses recorded subject marks."
            );
        }

        response.put(
                "message",
                suggestions.isEmpty()
                        ? "Add valid subject marks to generate a personalized study plan."
                        : "Study suggestions combine recorded subject marks with AI risk insights when available."
        );

        response.put(
                "basis",
                "Subject priorities use recorded marks. Study duration is adjusted using overall AI risk when available."
        );

        response.put(
                "predictionDisclaimer",
                "Predicted marks are experimental estimates, not guaranteed results."
        );

        return response;
    }

    // Validate study plan data
    private void validatePlan(StudyPlan request) {

        if (request == null
                || request.getSubject() == null
                || request.getSubject().isBlank()
                || request.getSubject().trim().length() > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a valid subject name (up to 100 characters)."
            );
        }

        if (request.getStudyDate() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Study date is required."
            );
        }

        if (request.getDurationMinutes() == null
                || request.getDurationMinutes() < 1
                || request.getDurationMinutes() > 1440) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Duration must be between 1 and 1440 minutes."
            );
        }
    }
}
