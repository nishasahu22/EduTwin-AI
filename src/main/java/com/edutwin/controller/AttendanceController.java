package com.edutwin.controller;

import com.edutwin.entity.Attendance;
import com.edutwin.service.AttendanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin("*")
public class AttendanceController {

    @Autowired
    private AttendanceService service;

    @GetMapping
    public List<Attendance> getAllAttendance() {
        return service.getAllAttendance();
    }

    @PostMapping
    public Attendance addAttendance(
            @RequestBody Attendance attendance) {

        return service.saveAttendance(attendance);
    }

    @GetMapping("/{id}")
    public Attendance getAttendance(
            @PathVariable Long id) {

        return service.getAttendanceById(id);
    }

    @DeleteMapping("/{id}")
    public String deleteAttendance(
            @PathVariable Long id) {

        service.deleteAttendance(id);

        return "Attendance Deleted";
    }
}