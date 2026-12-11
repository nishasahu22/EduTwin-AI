
package com.edutwin.service;

import com.edutwin.entity.Student;
import com.edutwin.entity.User;
import com.edutwin.repository.StudentRepository;
import com.edutwin.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    @Autowired
    private UserRepository repository;

    @Autowired
    private StudentRepository studentRepository;

    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();


    @Transactional
    public User register(User user) {
        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new IllegalArgumentException("Email is required.");
        }

        if (user.getPassword() == null || user.getPassword().isBlank()) {
            throw new IllegalArgumentException("Password is required.");
        }

        String email = user.getEmail().trim().toLowerCase();

        if (repository.findByEmail(email) != null) {
            throw new IllegalArgumentException(
                    "An account with this email already exists."
            );
        }

        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // Public registration mein role hamesha STUDENT rahega.
        user.setRole("STUDENT");

        User savedUser = repository.save(user);

        if (studentRepository.findByEmail(email) == null) {
            Student student = new Student();
            student.setName(savedUser.getName());
            student.setEmail(email);
            student.setAttendance(0);
            student.setStudyHours(0.0);

            studentRepository.save(student);
        }

        return savedUser;
    }

    public User login(String email, String password) {
        if (email == null || password == null) {
            return null;
        }

        User user = repository.findByEmail(
                email.trim().toLowerCase()
        );

        if (user != null
                && user.getPassword() != null
                && passwordEncoder.matches(
                password, user.getPassword())) {
            return user;
        }

        return null;
    }
}
