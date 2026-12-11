package com.edutwin.controller;

import com.edutwin.entity.Performance;
import com.edutwin.service.PerformanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/performance")
@CrossOrigin("*")
public class PerformanceController {

    @Autowired
    private PerformanceService service;

    @GetMapping
    public List<Performance> getAllPerformances() {
        return service.getAllPerformances();
    }

    @GetMapping("/student/{studentId}")
    public List<Performance> getStudentPerformances(
            @PathVariable Long studentId) {

        return service.getStudentPerformances(studentId);
    }

    @PostMapping
    public Performance addPerformance(
            @RequestBody Performance performance) {

        return service.savePerformance(performance);
    }

    @GetMapping("/{id}")
    public Performance getPerformance(
            @PathVariable Long id) {

        return service.getPerformanceById(id);
    }

    @DeleteMapping("/{id}")
    public String deletePerformance(
            @PathVariable Long id) {

        service.deletePerformance(id);

        return "Performance Deleted";
    }
}