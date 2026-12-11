
package com.edutwin.controller;

import com.edutwin.entity.PredictionHistory;
import com.edutwin.service.PredictionHistoryService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/prediction-history")
@CrossOrigin(origins = "*")
public class PredictionHistoryController {

    private final PredictionHistoryService service;

    public PredictionHistoryController(
            PredictionHistoryService service) {
        this.service = service;
    }

    // Save a new AI prediction
    @PostMapping
    public ResponseEntity<PredictionHistory> savePrediction(
            @RequestBody PredictionHistory prediction) {

        PredictionHistory saved =
                service.savePrediction(prediction);

        return ResponseEntity.ok(saved);
    }

    // Get prediction history of a student
    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<PredictionHistory>> getStudentHistory(
            @PathVariable Long studentId) {

        List<PredictionHistory> history =
                service.getStudentHistory(studentId);

        return ResponseEntity.ok(history);
    }

    // Get a prediction using its ID
    @GetMapping("/{id}")
    public ResponseEntity<PredictionHistory> getPredictionById(
            @PathVariable Long id) {

        PredictionHistory prediction =
                service.getPredictionById(id);

        if (prediction == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(prediction);
    }
}
