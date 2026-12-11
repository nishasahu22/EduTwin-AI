
package com.edutwin.service;

import com.edutwin.entity.PredictionHistory;
import com.edutwin.repository.PredictionHistoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PredictionHistoryService {

    private final PredictionHistoryRepository repository;

    public PredictionHistoryService(
            PredictionHistoryRepository repository) {
        this.repository = repository;
    }

    // Save AI prediction in MySQL
    public PredictionHistory savePrediction(
            PredictionHistory prediction) {
        return repository.save(prediction);
    }

    // Get all predictions of a student
    public List<PredictionHistory> getStudentHistory(
            Long studentId) {
        return repository
                .findByStudentIdOrderByPredictionDateDesc(studentId);
    }

    // Get all prediction records
    public List<PredictionHistory> getAllPredictions() {
        return repository.findAll();
    }

    // Get prediction by ID
    public PredictionHistory getPredictionById(Long id) {
        return repository.findById(id).orElse(null);
    }
}
