
package com.edutwin.controller;

import com.edutwin.entity.Student;
import com.edutwin.entity.StudySession;
import com.edutwin.repository.StudentRepository;
import com.edutwin.repository.StudySessionRepository;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/study-sessions")
@CrossOrigin(origins = "http://localhost:5173")
public class StudySessionController {

    private final StudySessionRepository studySessionRepository;
    private final StudentRepository studentRepository;

    public StudySessionController(
            StudySessionRepository studySessionRepository,
            StudentRepository studentRepository) {
        this.studySessionRepository = studySessionRepository;
        this.studentRepository = studentRepository;
    }

    // Save actual timer seconds
    @PostMapping
    public StudySession saveSession(
            @RequestParam String email,
            @RequestBody SessionRequest request) {

        if (request.getDurationSeconds() == null
                || request.getDurationSeconds() < 1
                || request.getDurationSeconds() > 86400) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Duration must be between 1 and 86400 seconds"
            );
        }

        Student student = studentRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Student not found"
                ));

        StudySession session = new StudySession();
        session.setStudentId(student.getId());
        session.setStudyDate(
                request.getStudyDate() != null
                        ? request.getStudyDate()
                        : LocalDate.now()
        );
        session.setDurationSeconds(request.getDurationSeconds());

        return studySessionRepository.save(session);
    }

    // Get all study sessions for a date
    @GetMapping
    public List<StudySession> getSessions(
            @RequestParam String email,
            @RequestParam(required = false) LocalDate date) {

        Student student = studentRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Student not found"
                ));

        LocalDate studyDate = date != null ? date : LocalDate.now();

        return studySessionRepository
                .findByStudentIdAndStudyDateOrderByIdDesc(
                        student.getId(), studyDate
                );
    }

    // Get total actual study time for a date
    @GetMapping("/summary")
    public Map<String, Object> getDailySummary(
            @RequestParam String email,
            @RequestParam(required = false) LocalDate date) {

        Student student = studentRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Student not found"
                ));

        LocalDate studyDate = date != null ? date : LocalDate.now();

        Long totalSeconds =
                studySessionRepository.getTotalSecondsForDay(
                        student.getId(), studyDate
                );

        return Map.of(
                "studyDate", studyDate,
                "totalSeconds", totalSeconds != null ? totalSeconds : 0L,
                "totalMinutes", (totalSeconds != null ? totalSeconds : 0L) / 60.0
        );
    }


    @GetMapping("/weekly-summary")
    public Map<String, Object> getWeeklySummary(
            @RequestParam String email,
            @RequestParam(required = false)
            @org.springframework.format.annotation.DateTimeFormat(
                    iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE
            )
            LocalDate weekStart) {

        Student student = studentRepository.findByEmail(email.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Student not found"
                ));

        LocalDate startDate = weekStart == null
                ? LocalDate.now().with(
                java.time.DayOfWeek.MONDAY)
                : weekStart.with(java.time.DayOfWeek.MONDAY);

        LocalDate endDate = startDate.plusDays(6);

        Long totalSeconds =
                studySessionRepository.getTotalSecondsBetweenDates(
                        student.getId(),
                        startDate,
                        endDate
                );

        long seconds = totalSeconds == null ? 0L : totalSeconds;

        return Map.of(
                "weekStart", startDate,
                "weekEnd", endDate,
                "totalSeconds", seconds,
                "totalMinutes", seconds / 60.0
        );
    }


    public static class SessionRequest {

        private Integer durationSeconds;
        private LocalDate studyDate;

        public Integer getDurationSeconds() {
            return durationSeconds;
        }

        public void setDurationSeconds(Integer durationSeconds) {
            this.durationSeconds = durationSeconds;
        }

        public LocalDate getStudyDate() {
            return studyDate;
        }

        public void setStudyDate(LocalDate studyDate) {
            this.studyDate = studyDate;
        }
    }
}
