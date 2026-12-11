//
//package com.edutwin.repository;
//
//import com.edutwin.entity.StudySession;
//import org.springframework.data.jpa.repository.JpaRepository;
//import org.springframework.data.jpa.repository.Query;
//import org.springframework.data.repository.query.Param;
//
//import java.time.LocalDate;
//import java.util.List;
//
//public interface StudySessionRepository
//        extends JpaRepository<StudySession, Long> {
//
//    List<StudySession>
//    findByStudentIdAndStudyDateOrderByIdDesc(
//            Long studentId,
//            LocalDate studyDate
//    );
//
//    @Query("""
//        SELECT COALESCE(SUM(s.durationSeconds), 0)
//        FROM StudySession s
//        WHERE s.studentId = :studentId
//        AND s.studyDate = :studyDate
//        """)
//    Long getTotalSecondsForDay(
//            @Param("studentId") Long studentId,
//            @Param("studyDate") LocalDate studyDate
//    );
//}



package com.edutwin.repository;

import com.edutwin.entity.StudySession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface StudySessionRepository
        extends JpaRepository<StudySession, Long> {

    // Get all sessions for a particular day
    List<StudySession>
    findByStudentIdAndStudyDateOrderByIdDesc(
            Long studentId,
            LocalDate studyDate
    );

    // Get all sessions between two dates
    List<StudySession>
    findByStudentIdAndStudyDateBetweenOrderByStudyDateAscIdDesc(
            Long studentId,
            LocalDate startDate,
            LocalDate endDate
    );

    // Calculate total actual study seconds for one day
    @Query("""
        SELECT COALESCE(SUM(s.durationSeconds), 0)
        FROM StudySession s
        WHERE s.studentId = :studentId
        AND s.studyDate = :studyDate
        """)
    Long getTotalSecondsForDay(
            @Param("studentId") Long studentId,
            @Param("studyDate") LocalDate studyDate
    );

    // Calculate total actual study seconds between two dates
    @Query("""
        SELECT COALESCE(SUM(s.durationSeconds), 0)
        FROM StudySession s
        WHERE s.studentId = :studentId
        AND s.studyDate BETWEEN :startDate AND :endDate
        """)
    Long getTotalSecondsBetweenDates(
            @Param("studentId") Long studentId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
