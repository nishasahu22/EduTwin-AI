package com.edutwin.service;

import com.edutwin.entity.Attendance;
import com.edutwin.repository.AttendanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AttendanceService {

    @Autowired
    private AttendanceRepository repository;

    public List<Attendance> getAllAttendance() {
        return repository.findAll();
    }

    public Attendance saveAttendance(Attendance attendance) {
        return repository.save(attendance);
    }

    public Attendance getAttendanceById(Long id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteAttendance(Long id) {
        repository.deleteById(id);
    }
}