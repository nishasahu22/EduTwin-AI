//
//
//package com.edutwin.service;
//
//import com.edutwin.entity.Performance;
//import com.edutwin.entity.Student;
//import com.edutwin.entity.StudyPlan;
//import com.edutwin.repository.PerformanceRepository;
//import com.edutwin.repository.StudentRepository;
//import com.edutwin.repository.StudySessionRepository;
//import com.edutwin.repository.StudyPlanRepository;
//
//import org.springframework.http.HttpStatus;
//import org.springframework.stereotype.Service;
//import org.springframework.web.server.ResponseStatusException;
//
//import java.time.LocalDate;
//import java.time.DayOfWeek;
//import java.time.temporal.TemporalAdjusters;
//import java.util.ArrayList;
//import java.util.Comparator;
//import java.util.LinkedHashMap;
//import java.util.List;
//import java.util.Locale;
//import java.util.Map;
//import java.util.TreeMap;
//
//@Service
//public class RecommendationService {
//
//    private final StudentRepository studentRepository;
//    private final PerformanceRepository performanceRepository;
//    private final StudySessionRepository studySessionRepository;
//    private final StudyPlanRepository studyPlanRepository;
//
//    public RecommendationService(
//            StudentRepository studentRepository,
//            PerformanceRepository performanceRepository,
//            StudySessionRepository studySessionRepository,
//            StudyPlanRepository studyPlanRepository) {
//
//        this.studentRepository = studentRepository;
//        this.performanceRepository = performanceRepository;
//        this.studySessionRepository = studySessionRepository;
//        this.studyPlanRepository = studyPlanRepository;
//    }
//
//    public Map<String, Object> generateRecommendations(String email) {
//
//        if (email == null || email.isBlank()) {
//            throw new ResponseStatusException(
//                    HttpStatus.BAD_REQUEST,
//                    "Student email is required."
//            );
//        }
//
//        Student student = studentRepository
//                .findByEmail(email.trim())
//                .orElseThrow(() -> new ResponseStatusException(
//                        HttpStatus.NOT_FOUND,
//                        "Student not found for this email."
//                ));
//
//        List<Performance> performances =
//                performanceRepository.findByStudentId(student.getId());
//
//        List<Performance> validPerformances = performances.stream()
//                .filter(p -> p.getSubject() != null
//                        && !p.getSubject().isBlank()
//                        && p.getMarks() != null
//                        && Double.isFinite(p.getMarks())
//                        && p.getMarks() >= 0
//                        && p.getMarks() <= 100)
//                .toList();
//
//        List<Map<String, Object>> subjectInsights = new ArrayList<>();
//        List<String> recommendations = new ArrayList<>();
//
//        // 1. Group marks by subject.
//        Map<String, List<Double>> subjectMarks =
//                new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
//
//        for (Performance performance : validPerformances) {
//            String subjectName = performance.getSubject().trim();
//
//            subjectMarks.computeIfAbsent(
//                    subjectName,
//                    key -> new ArrayList<>()
//            ).add(performance.getMarks());
//        }
//
//        // 2. Generate personalized subject recommendations and tasks.
//        for (Map.Entry<String, List<Double>> entry
//                : subjectMarks.entrySet()) {
//
//            String subjectName = entry.getKey();
//            List<Double> marksList = entry.getValue();
//
//            double averageMarks = marksList.stream()
//                    .mapToDouble(Double::doubleValue)
//                    .average()
//                    .orElse(0.0);
//
//            Map<String, Object> subject = getStringObjectMap(averageMarks, subjectName, marksList);
//            subjectInsights.add(subject);
//        }
//
//        // 3. Show the weakest subject first.
//        subjectInsights.sort(
//                Comparator.comparingDouble(
//                        item -> ((Number) item.get("marks")).doubleValue()
//                )
//        );
//
//        if (!subjectInsights.isEmpty()) {
//
//            Map<String, Object> weakest = subjectInsights.get(0);
//
//            recommendations.add(
//                    "First priority: focus on "
//                            + weakest.get("subject")
//                            + ", where your average recorded marks are "
//                            + weakest.get("marks") + "/100."
//            );
//
//            recommendations.add(
//                    "Today's task: "
//                            + weakest.get("subject")
//                            + " - "
//                            + weakest.get("studyTask")
//            );
//
//        } else {
//
//            recommendations.add(
//                    "Add valid subject marks to receive subject-specific advice."
//            );
//        }
//
//        // 4. Attendance-based recommendation.
//        Integer attendance = student.getAttendance();
//
//        if (attendance == null || attendance < 0 || attendance > 100) {
//
//            recommendations.add(
//                    "Update your attendance record to get an attendance-based recommendation."
//            );
//
//        } else if (attendance < 75) {
//
//            recommendations.add(
//                    "Your recorded attendance is below 75%. "
//                            + "Attend classes regularly and check your institution's requirements."
//            );
//
//        } else {
//
//            recommendations.add(
//                    "Keep attending classes regularly to maintain your attendance."
//            );
//        }
//
//        // 5. Weekly study planner progress.
//        LocalDate today = LocalDate.now();
//
//        LocalDate monday = today.with(
//                TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)
//        );
//
//        LocalDate sunday = monday.plusDays(6);
//
//        List<StudyPlan> weeklyPlans =
//                studyPlanRepository
//                        .findByStudentIdAndStudyDateBetweenOrderByStudyDateAscIdAsc(
//                                student.getId(),
//                                monday,
//                                sunday
//                        );
//
//        int totalPlans = weeklyPlans.size();
//
//        long completedPlans = weeklyPlans.stream()
//                .filter(StudyPlan::isCompleted)
//                .count();
//
//        long pendingPlans = totalPlans - completedPlans;
//
//        int plannedMinutes = weeklyPlans.stream()
//                .filter(plan -> plan.getDurationMinutes() != null)
//                .mapToInt(StudyPlan::getDurationMinutes)
//                .sum();
//
//        int completedMinutes = weeklyPlans.stream()
//                .filter(StudyPlan::isCompleted)
//                .filter(plan -> plan.getDurationMinutes() != null)
//                .mapToInt(StudyPlan::getDurationMinutes)
//                .sum();
//
//        int sessionCompletionRate = totalPlans > 0
//                ? (int) Math.round(completedPlans * 100.0 / totalPlans)
//                : 0;
//
//        if (totalPlans == 0) {
//
//            recommendations.add(
//                    "No study plans found for this week. Create a weekly plan "
//                            + "with realistic subjects and study durations."
//            );
//
//        } else if (pendingPlans > 0) {
//
//            recommendations.add(
//                    "You have " + pendingPlans
//                            + " pending study sessions this week. "
//                            + "Prioritize completing them, starting with your weakest subject."
//            );
//
//        } else {
//
//            recommendations.add(
//                    "Great work! You have completed all "
//                            + totalPlans
//                            + " planned study sessions this week. "
//                            + "Continue your consistent routine."
//            );
//        }
//
//        // 6. Calculate actual study time over the last 7 days.
//        long totalSeconds = 0L;
//
//        for (int day = 0; day < 7; day++) {
//
//            Long seconds = studySessionRepository.getTotalSecondsForDay(
//                    student.getId(),
//                    today.minusDays(day)
//            );
//
//            if (seconds != null && seconds > 0) {
//                totalSeconds += seconds;
//            }
//        }
//
//        double totalHours = totalSeconds / 3600.0;
//        double averageHoursPerDay = totalHours / 7.0;
//
//        if (totalSeconds == 0L) {
//
//            recommendations.add(
//                    "No timer sessions were recorded in the last 7 days. "
//                            + "Try a short focused session and save it using Study Planner."
//            );
//
//        } else if (averageHoursPerDay < 1.0) {
//
//            recommendations.add(
//                    "Your recorded study time averages less than one hour per day "
//                            + "over the last 7 days. Try scheduling short, consistent sessions."
//            );
//
//        } else {
//
//            recommendations.add(
//                    "Your recorded study time averages "
//                            + String.format(
//                            Locale.ROOT,
//                            "%.1f",
//                            averageHoursPerDay
//                    )
//                            + " hours per day over the last 7 days. "
//                            + "Review your progress weekly and adjust your routine."
//            );
//        }
//
//        // 7. Build the API response.
//        Map<String, Object> response = new LinkedHashMap<>();
//
//        response.put("studentName", student.getName());
//        response.put("attendance", attendance);
//
//        response.put("totalWeeklyPlans", totalPlans);
//        response.put("completedWeeklyPlans", completedPlans);
//        response.put("pendingWeeklyPlans", pendingPlans);
//        response.put("plannedMinutes", plannedMinutes);
//        response.put("completedPlannedMinutes", completedMinutes);
//        response.put("sessionCompletionRate", sessionCompletionRate);
//
//        response.put(
//                "studyHoursLast7Days",
//                Math.round(totalHours * 100.0) / 100.0
//        );
//
//        response.put(
//                "averageStudyHoursPerDay",
//                Math.round(averageHoursPerDay * 100.0) / 100.0
//        );
//
//        response.put("subjectInsights", subjectInsights);
//        response.put("recommendations", recommendations);
//
//        response.put(
//                "basis",
//                "Recommendations are generated from recorded marks, attendance, "
//                        + "saved study sessions, and weekly planner progress using transparent rules."
//        );
//
//        return response;
//    }
//
//    private static Map<String, Object> getStringObjectMap(double averageMarks, String subjectName, List<Double> marksList) {
//        double roundedMarks =
//                Math.round(averageMarks * 100.0) / 100.0;
//
//        Map<String, Object> subject = new LinkedHashMap<>();
//
//        subject.put("subject", subjectName);
//        subject.put("marks", roundedMarks);
//        subject.put("recordsCount", marksList.size());
//
//        String studyTask;
//
//        if (averageMarks < 60) {
//
//            subject.put("priority", "High");
//            subject.put(
//                    "recommendation",
//                    "Revise core concepts in " + subjectName
//                            + " and solve practice questions daily."
//            );
//
//            studyTask = "Revise fundamental concepts of "
//                    + subjectName
//                    + " for 20 minutes, then solve 5 basic questions.";
//
//        } else if (averageMarks < 75) {
//
//            subject.put("priority", "Medium");
//            subject.put(
//                    "recommendation",
//                    "Improve " + subjectName
//                            + " through focused revision and weekly practice tests."
//            );
//
//            studyTask = "Revise important topics in "
//                    + subjectName
//                    + " for 15 minutes, then solve 5 practice questions.";
//
//        } else {
//
//            subject.put("priority", "Low");
//            subject.put(
//                    "recommendation",
//                    "Maintain your performance in " + subjectName
//                            + " through regular practice and advanced questions."
//            );
//
//            studyTask = "Practice 3 advanced questions in "
//                    + subjectName
//                    + " and revise mistakes from previous tests.";
//        }
//
//        subject.put("studyTask", studyTask);
//        return subject;
//    }
//}



package com.edutwin.service;

import com.edutwin.entity.Performance;
import com.edutwin.entity.Student;
import com.edutwin.entity.StudyPlan;
import com.edutwin.repository.PerformanceRepository;
import com.edutwin.repository.StudentRepository;
import com.edutwin.repository.StudySessionRepository;
import com.edutwin.repository.StudyPlanRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.DayOfWeek;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;

@Service
public class RecommendationService {

    private final StudentRepository studentRepository;
    private final PerformanceRepository performanceRepository;
    private final StudySessionRepository studySessionRepository;
    private final StudyPlanRepository studyPlanRepository;

    public RecommendationService(
            StudentRepository studentRepository,
            PerformanceRepository performanceRepository,
            StudySessionRepository studySessionRepository,
            StudyPlanRepository studyPlanRepository) {

        this.studentRepository = studentRepository;
        this.performanceRepository = performanceRepository;
        this.studySessionRepository = studySessionRepository;
        this.studyPlanRepository = studyPlanRepository;
    }

    public Map<String, Object> generateRecommendations(String email) {

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Student email is required."
            );
        }

        Student student = studentRepository
                .findByEmail(email.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Student not found for this email."
                ));

        LocalDate today = LocalDate.now();

        // 1. Read and validate subject marks.
        List<Performance> performances =
                performanceRepository.findByStudentId(student.getId());

        Map<String, List<Double>> subjectMarks =
                new TreeMap<>(String.CASE_INSENSITIVE_ORDER);

        for (Performance p : performances) {
            if (p.getSubject() == null
                    || p.getSubject().isBlank()
                    || p.getMarks() == null
                    || !Double.isFinite(p.getMarks())
                    || p.getMarks() < 0
                    || p.getMarks() > 100) {
                continue;
            }

            String subjectName = p.getSubject().trim();

            subjectMarks.computeIfAbsent(
                    subjectName,
                    key -> new ArrayList<>()
            ).add(p.getMarks());
        }

        List<Map<String, Object>> subjectInsights = new ArrayList<>();

        for (Map.Entry<String, List<Double>> entry
                : subjectMarks.entrySet()) {

            double average = entry.getValue()
                    .stream()
                    .mapToDouble(Double::doubleValue)
                    .average()
                    .orElse(0.0);

            subjectInsights.add(
                    createSubjectInsight(
                            entry.getKey(),
                            average,
                            entry.getValue().size()
                    )
            );
        }

        subjectInsights.sort(
                Comparator.comparingDouble(
                        item -> ((Number) item.get("marks")).doubleValue()
                )
        );

        List<String> recommendations = new ArrayList<>();
        List<String> priorityActions = new ArrayList<>();

        // 2. Read this week's study plans.
        LocalDate monday = today.with(
                TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)
        );
        LocalDate sunday = monday.plusDays(6);

        List<StudyPlan> weeklyPlans =
                studyPlanRepository
                        .findByStudentIdAndStudyDateBetweenOrderByStudyDateAscIdAsc(
                                student.getId(),
                                monday,
                                sunday
                        );

        long completedPlans = weeklyPlans.stream()
                .filter(StudyPlan::isCompleted)
                .count();

        long pendingPlans = weeklyPlans.size() - completedPlans;

        int plannedMinutes = weeklyPlans.stream()
                .filter(p -> p.getDurationMinutes() != null)
                .mapToInt(p -> Math.max(0, p.getDurationMinutes()))
                .sum();

        int completedMinutes = weeklyPlans.stream()
                .filter(StudyPlan::isCompleted)
                .filter(p -> p.getDurationMinutes() != null)
                .mapToInt(p -> Math.max(0, p.getDurationMinutes()))
                .sum();

        int sessionCompletionRate = weeklyPlans.isEmpty()
                ? 0
                : (int) Math.round(
                completedPlans * 100.0 / weeklyPlans.size()
        );

        // 3. Actual study time: today and last seven days.
        Long todaySecondsValue =
                studySessionRepository.getTotalSecondsForDay(
                        student.getId(),
                        today
                );

        long todaySeconds = todaySecondsValue == null
                ? 0L
                : Math.max(0L, todaySecondsValue);

        long totalSeconds = 0L;

        for (int day = 0; day < 7; day++) {
            Long seconds = studySessionRepository.getTotalSecondsForDay(
                    student.getId(),
                    today.minusDays(day)
            );

            if (seconds != null && seconds > 0) {
                totalSeconds += seconds;
            }
        }

        double totalHours = totalSeconds / 3600.0;
        double averageHoursPerDay = totalHours / 7.0;

        int todayStudyMinutes = (int) (todaySeconds / 60L);
        int averageStudyMinutesPerDay =
                (int) Math.round(totalSeconds / 7.0 / 60.0);

        // 4. Set a realistic daily target using recorded study time.
        int dailyTargetMinutes;

        if (averageStudyMinutesPerDay < 30) {
            dailyTargetMinutes = 30;
        } else if (averageStudyMinutesPerDay < 60) {
            dailyTargetMinutes = 45;
        } else {
            dailyTargetMinutes = Math.min(
                    120,
                    (int) Math.round(averageStudyMinutesPerDay * 1.1)
            );
        }

        int remainingTodayMinutes = Math.max(
                0,
                dailyTargetMinutes - todayStudyMinutes
        );

        // 5. Attendance-based advice.
        Integer attendance = student.getAttendance();

        if (attendance == null || attendance < 0 || attendance > 100) {
            recommendations.add(
                    "Update your attendance record to receive personalized attendance advice."
            );
        } else if (attendance < 75) {
            recommendations.add(
                    "Your recorded attendance is " + attendance
                            + "%. Prioritize attending upcoming classes and check your institution's attendance rules."
            );
            priorityActions.add(
                    "Attendance needs attention: attend your next scheduled classes."
            );
        } else if (attendance < 85) {
            recommendations.add(
                    "Your attendance is " + attendance
                            + "%. Attend classes consistently to maintain a good record."
            );
        } else {
            recommendations.add(
                    "Your attendance is " + attendance
                            + "%. Keep up your consistent class attendance."
            );
        }

        // 6. Weakest subject gets first priority.
        if (!subjectInsights.isEmpty()) {
            Map<String, Object> weakest = subjectInsights.get(0);

            String weakestSubject = String.valueOf(weakest.get("subject"));
            double weakestMarks =
                    ((Number) weakest.get("marks")).doubleValue();

            recommendations.add(
                    "Subject priority: " + weakestSubject
                            + " has the lowest recorded average ("
                            + weakestMarks + "/100). "
                            + weakest.get("recommendation")
            );

            priorityActions.add(
                    "Study " + weakestSubject + ": "
                            + weakest.get("studyTask")
            );
        } else {
            recommendations.add(
                    "Add subject marks to get recommendations tailored to your academic performance."
            );
        }

        // 7. Prioritize pending sessions, starting with today's or overdue work.
        List<StudyPlan> pendingStudyPlans = weeklyPlans.stream()
                .filter(p -> !p.isCompleted())
                .sorted(
                        Comparator
                                .comparing(
                                        StudyPlan::getStudyDate,
                                        Comparator.nullsLast(
                                                Comparator.naturalOrder()
                                        )
                                )
                                .thenComparing(
                                        StudyPlan::getDurationMinutes,
                                        Comparator.nullsLast(
                                                Comparator.reverseOrder()
                                        )
                                )
                )
                .toList();

        if (pendingStudyPlans.isEmpty() && weeklyPlans.isEmpty()) {
            recommendations.add(
                    "No study plans found for this week. Create a realistic plan with subjects and durations."
            );
        } else if (!pendingStudyPlans.isEmpty()) {
            StudyPlan nextPlan = pendingStudyPlans.get(0);

            String pendingSubject = nextPlan.getSubject() == null
                    ? "your planned subject"
                    : nextPlan.getSubject();

            int duration = nextPlan.getDurationMinutes() == null
                    ? 0
                    : Math.max(0, nextPlan.getDurationMinutes());

            String timing = nextPlan.getStudyDate() != null
                    && nextPlan.getStudyDate().isBefore(today)
                    ? "overdue"
                    : nextPlan.getStudyDate() != null
                    && nextPlan.getStudyDate().isEqual(today)
                    ? "scheduled for today"
                    : "coming up";

            recommendations.add(
                    "You have " + pendingPlans
                            + " pending session(s) this week. Start with "
                            + pendingSubject + " (" + timing + ")."
            );

            priorityActions.add(
                    "Complete " + pendingSubject
                            + (duration > 0 ? " for " + duration + " minutes." : ".")
            );
        } else {
            recommendations.add(
                    "Great work! All study sessions in this week's plan are completed."
            );
        }

        // 8. Use actual study time to suggest today's next action.
        if (todaySeconds == 0) {
            recommendations.add(
                    "No study time has been recorded today. Start a focused timer session and save it to track your progress."
            );
        } else {
            recommendations.add(
                    "You have studied for " + todayStudyMinutes
                            + " full minute(s) today. Your recorded daily target is "
                            + dailyTargetMinutes + " minutes."
            );
        }

        if (remainingTodayMinutes > 0) {
            priorityActions.add(
                    "Aim for another " + remainingTodayMinutes
                            + " minute(s) today to reach your suggested daily target."
            );
        } else {
            recommendations.add(
                    "You have reached your suggested study-time target for today. Take a break or review mistakes if needed."
            );
        }

        if (totalSeconds == 0) {
            recommendations.add(
                    "No timer sessions were recorded in the last seven days. Try short, consistent study sessions and save each timer session."
            );
        } else {
            recommendations.add(
                    String.format(
                            Locale.ROOT,
                            "Your recorded study-time average is %.1f minutes per day over the last seven days.",
                            totalSeconds / 7.0 / 60.0
                    )
            );
        }

        // 9. Preserve existing API fields and add new personalized metrics.
        Map<String, Object> response = new LinkedHashMap<>();

        response.put("studentName", student.getName());
        response.put("attendance", attendance);

        response.put("totalWeeklyPlans", weeklyPlans.size());
        response.put("completedWeeklyPlans", completedPlans);
        response.put("pendingWeeklyPlans", pendingPlans);
        response.put("plannedMinutes", plannedMinutes);
        response.put("completedPlannedMinutes", completedMinutes);
        response.put("sessionCompletionRate", sessionCompletionRate);

        response.put("todayStudySeconds", todaySeconds);
        response.put("todayStudyMinutes", todayStudyMinutes);
        response.put("dailyTargetMinutes", dailyTargetMinutes);
        response.put("remainingTodayMinutes", remainingTodayMinutes);

        response.put(
                "studyHoursLast7Days",
                Math.round(totalHours * 100.0) / 100.0
        );
        response.put(
                "averageStudyHoursPerDay",
                Math.round(averageHoursPerDay * 100.0) / 100.0
        );
        response.put("averageStudyMinutesPerDay", averageStudyMinutesPerDay);

        response.put("subjectInsights", subjectInsights);
        response.put("recommendations", recommendations);
        response.put("priorityActions", priorityActions);

        response.put(
                "basis",
                "Personalized rule-based recommendations use recorded subject marks, attendance, saved timer sessions, and weekly study-plan progress."
        );

        return response;
    }

    private static Map<String, Object> createSubjectInsight(
            String subjectName,
            double averageMarks,
            int recordsCount) {

        double roundedMarks = Math.round(averageMarks * 100.0) / 100.0;

        Map<String, Object> subject = new LinkedHashMap<>();

        subject.put("subject", subjectName);
        subject.put("marks", roundedMarks);
        subject.put("recordsCount", recordsCount);

        String recommendation;
        String studyTask;
        String priority;

        if (averageMarks < 60) {
            priority = "High";
            recommendation =
                    "Revise core concepts and practice basic questions regularly.";
            studyTask =
                    "Revise fundamentals for 20 minutes, then solve 5 basic questions.";
        } else if (averageMarks < 75) {
            priority = "Medium";
            recommendation =
                    "Review difficult topics and practise with a short test.";
            studyTask =
                    "Revise important topics for 15 minutes, then solve 5 questions.";
        } else if (averageMarks < 90) {
            priority = "Low";
            recommendation =
                    "Maintain your progress and practise questions on topics where you make mistakes.";
            studyTask =
                    "Practise 3 questions and review previous mistakes.";
        } else {
            priority = "Low";
            recommendation =
                    "Your recorded marks are strong. Maintain your understanding with revision and challenging questions.";
            studyTask =
                    "Try 3 advanced questions and explain the solutions in your own words.";
        }

        subject.put("priority", priority);
        subject.put("recommendation", recommendation);
        subject.put("studyTask", studyTask);

        return subject;
    }
}
