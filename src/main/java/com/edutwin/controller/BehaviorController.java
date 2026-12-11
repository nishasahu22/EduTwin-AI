package com.edutwin.controller;

import com.edutwin.entity.Behavior;
import com.edutwin.service.BehaviorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/behavior")
@CrossOrigin("*")
public class BehaviorController {

    @Autowired
    private BehaviorService service;

    @GetMapping
    public List<Behavior> getAllBehaviors() {
        return service.getAllBehaviors();
    }

    @PostMapping
    public Behavior addBehavior(
            @RequestBody Behavior behavior) {

        return service.saveBehavior(behavior);
    }

    @GetMapping("/{id}")
    public Behavior getBehavior(
            @PathVariable Long id) {

        return service.getBehaviorById(id);
    }

    @PutMapping("/{id}")
    public Behavior updateBehavior(
            @PathVariable Long id,
            @RequestBody Behavior behavior) {

        return service.updateBehavior(id, behavior);
    }

    @DeleteMapping("/{id}")
    public String deleteBehavior(
            @PathVariable Long id) {

        service.deleteBehavior(id);

        return "Behavior Deleted Successfully";
    }
}