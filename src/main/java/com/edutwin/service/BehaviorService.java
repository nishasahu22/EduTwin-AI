package com.edutwin.service;

import com.edutwin.entity.Behavior;
import com.edutwin.repository.BehaviorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BehaviorService {

    @Autowired
    private BehaviorRepository repository;

    public List<Behavior> getAllBehaviors() {
        return repository.findAll();
    }

    public Behavior saveBehavior(Behavior behavior) {
        return repository.save(behavior);
    }

    public Behavior getBehaviorById(Long id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteBehavior(Long id) {
        repository.deleteById(id);
    }

    public Behavior updateBehavior(Long id, Behavior updatedBehavior) {

        Behavior behavior =
                repository.findById(id).orElse(null);

        if (behavior != null) {

            behavior.setStudentName(
                    updatedBehavior.getStudentName());

            behavior.setStudyHours(
                    updatedBehavior.getStudyHours());

            behavior.setLearningStyle(
                    updatedBehavior.getLearningStyle());

            behavior.setEngagementLevel(
                    updatedBehavior.getEngagementLevel());

            return repository.save(behavior);
        }

        return null;
    }
}