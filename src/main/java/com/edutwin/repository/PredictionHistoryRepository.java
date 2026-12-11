
package com.edutwin.repository;

import com.edutwin.entity.PredictionHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PredictionHistoryRepository
        extends JpaRepository<PredictionHistory, Long> {

    // Fetch all predictions of a particular student
    List<PredictionHistory> findByStudentIdOrderByPredictionDateDesc(
            Long studentId
    );
}
