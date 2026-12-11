


package com.edutwin.repository;

import com.edutwin.entity.StudyPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface StudyPlanRepository
        extends JpaRepository<StudyPlan, Long> {

    // Get study plans for a student on a specific date
    List<StudyPlan> findByStudentIdAndStudyDateOrderByIdAsc(
            Long studentId,
            LocalDate studyDate
    );

    // Get all study plans for a student
    List<StudyPlan> findByStudentIdOrderByStudyDateAscIdAsc(
            Long studentId
    );

    // Find a particular plan belonging to a student
    Optional<StudyPlan> findByIdAndStudentId(
            Long id,
            Long studentId
    );

    // Fetch study plans within a date range
    List<StudyPlan> findByStudentIdAndStudyDateBetweenOrderByStudyDateAscIdAsc(
            Long studentId,
            LocalDate startDate,
            LocalDate endDate
    );

    // Subject-wise planned and completed study summary
    @Query("""
        SELECT
            sp.subject AS subject,
            COUNT(sp.id) AS totalPlans,
            SUM(
                CASE
                    WHEN sp.completed = true THEN 1
                    ELSE 0
                END
            ) AS completedPlans,
            SUM(sp.durationMinutes) AS plannedMinutes
        FROM StudyPlan sp
        WHERE sp.studentId = :studentId
        GROUP BY sp.subject
        ORDER BY sp.subject
        """)
    List<SubjectPlanSummary> getSubjectPlanSummary(
            @Param("studentId") Long studentId
    );
}
