package com.edutwin.service;

import com.edutwin.repository.StudentRepository;
import com.edutwin.repository.AttendanceRepository;
import com.edutwin.repository.PerformanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AnalyticsService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private PerformanceRepository performanceRepository;

    public long getTotalStudents() {
        return studentRepository.count();
    }

    public long getTotalAttendanceRecords() {
        return attendanceRepository.count();
    }

    public long getTotalPerformanceRecords() {
        return performanceRepository.count();
    }
}