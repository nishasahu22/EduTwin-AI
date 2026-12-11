package com.edutwin.controller;

import com.edutwin.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin("*")
public class AnalyticsController {

    @Autowired
    private AnalyticsService service;

    @GetMapping("/total-students")
    public long totalStudents() {
        return service.getTotalStudents();
    }

    @GetMapping("/total-attendance")
    public long totalAttendance() {
        return service.getTotalAttendanceRecords();
    }

    @GetMapping("/total-performance")
    public long totalPerformance() {
        return service.getTotalPerformanceRecords();
    }
}