package com.edutwin.repository;

import com.edutwin.entity.Behavior;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BehaviorRepository
        extends JpaRepository<Behavior, Long> {
}