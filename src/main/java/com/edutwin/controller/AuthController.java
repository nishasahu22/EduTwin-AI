//package com.edutwin.controller;
//
//import com.edutwin.dto.LoginRequest;
//import com.edutwin.entity.User;
//import com.edutwin.service.UserService;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.web.bind.annotation.*;
//
//@RestController
//@RequestMapping("/api/auth")
//@CrossOrigin("*")
//public class AuthController {
//
//    @Autowired
//    private UserService service;
//
//    @PostMapping("/register")
//    public User register(
//            @RequestBody User user) {
//
//        return service.register(user);
//    }
//
//    @PostMapping("/login")
//    public String login(
//            @RequestBody LoginRequest request) {
//
//        User user = service.login(
//                request.getEmail(),
//                request.getPassword());
//
//        if (user != null) {
//            return "Login Successful";
//        }
//
//        return "Invalid Email or Password";
//    }
//}


package com.edutwin.controller;

import com.edutwin.dto.LoginRequest;
import com.edutwin.entity.User;
import com.edutwin.security.JwtService;
import com.edutwin.service.UserService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin("*")
public class AuthController {

    private final UserService service;
    private final JwtService jwtService;

    public AuthController(UserService service, JwtService jwtService) {
        this.service = service;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        User savedUser = service.register(user);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "message", "Registration Successful",
                        "name", savedUser.getName(),
                        "email", savedUser.getEmail()
                )
        );
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {

        User user = service.login(
                request.getEmail(),
                request.getPassword()
        );

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    Map.of("message", "Invalid Email or Password")
            );
        }

        String token = jwtService.generateToken(user);

        return ResponseEntity.ok(
                Map.of(
                        "message", "Login Successful",
                        "token", token,
                        "name", user.getName(),
                        "email", user.getEmail(),
                        "role", user.getRole()
                )
        );
    }
}
