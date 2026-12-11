package com.edutwin.controller;

import com.edutwin.entity.TwinProfile;
import com.edutwin.service.TwinProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/twin")
@CrossOrigin("*")
public class TwinProfileController {

    @Autowired
    private TwinProfileService service;

    @GetMapping
    public TwinProfile getTwinProfile() {
        return service.generateProfile();
    }
}