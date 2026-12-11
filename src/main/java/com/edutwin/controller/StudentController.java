//package com.edutwin.controller;
//
//import com.edutwin.entity.Student;
//import com.edutwin.service.StudentService;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.web.bind.annotation.*;
//
//import java.util.List;
//
//@RestController
//@RequestMapping("/api/students")
//@CrossOrigin("*")
//public class StudentController {
//
//    @Autowired
//    private StudentService service;
//
//    @GetMapping
//    public List<Student> getStudents() {
//        return service.getAllStudents();
//    }
//
//    @PostMapping
//    public Student addStudent(@RequestBody Student student) {
//        return service.saveStudent(student);
//    }
//
//    // Get Student By Id
//    @GetMapping("/{id}")
//    public Student getStudent(@PathVariable Long id) {
//        return service.getStudentById(id);
//    }
//
//    // Delete Student
//    @DeleteMapping("/{id}")
//    public String deleteStudent(@PathVariable Long id) {
//        service.deleteStudent(id);
//        return "Student Deleted";
//    }
//    @PutMapping("/{id}")
//    public Student updateStudent(@PathVariable Long id,
//                                 @RequestBody Student student) {
//
//        return service.updateStudent(id, student);
//    }
//}


package com.edutwin.controller;

import com.edutwin.entity.Student;
import com.edutwin.service.StudentService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/students")
@CrossOrigin("*")
public class StudentController {

    @Autowired
    private StudentService service;

    // Get all students
    @GetMapping
    public List<Student> getStudents() {
        return service.getAllStudents();
    }

    // Add a new student
    @PostMapping
    public Student addStudent(@RequestBody Student student) {
        return service.saveStudent(student);
    }

    // Get student by ID
    @GetMapping("/{id}")
    public Student getStudent(@PathVariable Long id) {
        return service.getStudentById(id);
    }

    // Delete student
    @DeleteMapping("/{id}")
    public String deleteStudent(@PathVariable Long id) {
        service.deleteStudent(id);
        return "Student Deleted";
    }

    // Update student
    @PutMapping("/{id}")
    public Student updateStudent(
            @PathVariable Long id,
            @RequestBody Student student) {

        return service.updateStudent(id, student);
    }
}
