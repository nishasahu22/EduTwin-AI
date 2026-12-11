//package com.edutwin.controller;
//
//import com.edutwin.entity.Prediction;
//import com.edutwin.service.PredictionService;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.web.bind.annotation.*;
//
//@RestController
//@RequestMapping("/api/prediction")
//@CrossOrigin("*")
//public class PredictionController {
//
//    @Autowired
//    private PredictionService service;
//
//    @GetMapping
//    public Prediction getPrediction() {
//        return service.generatePrediction();
//    }
//}

package com.edutwin.controller;

import com.edutwin.entity.Prediction;
import com.edutwin.service.PredictionService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/prediction")
@CrossOrigin("*")
public class PredictionController {

    private final PredictionService service;

    public PredictionController(PredictionService service) {
        this.service = service;
    }

    @GetMapping
    public Prediction getPrediction(
            @RequestParam String email) {

        return service.generatePrediction(email);
    }
}
