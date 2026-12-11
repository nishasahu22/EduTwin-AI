package com.edutwin.service;

import com.edutwin.entity.Performance;
import com.edutwin.repository.PerformanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PerformanceService {

    @Autowired
    private PerformanceRepository repository;

    public List<Performance> getAllPerformances() {
        return repository.findAll();
    }


    public List<Performance> getStudentPerformances(Long studentId) {
        return repository.findByStudentId(studentId);
    }

    public Performance savePerformance(Performance performance) {
        return repository.save(performance);
    }

    public Performance getPerformanceById(Long id) {
        return repository.findById(id).orElse(null);
    }

    public void deletePerformance(Long id) {
        repository.deleteById(id);
    }
}