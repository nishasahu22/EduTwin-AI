
package com.edutwin.controller;

import com.edutwin.service.AIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
public class AIController {

    @Autowired
    private AIService aiService;

    @PostMapping("/predict")
    public String predict(
            @RequestBody String requestBody,
            @RequestParam(required = false) Long studentId) {

        return aiService.getPrediction(requestBody, studentId);
    }
}
