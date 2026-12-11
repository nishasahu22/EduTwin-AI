package com.edutwin.service;

import com.edutwin.entity.TwinProfile;
import org.springframework.stereotype.Service;

@Service
public class TwinProfileService {

    public TwinProfile generateProfile() {

        TwinProfile profile = new TwinProfile();

        profile.setStudentName("Nisha");
        profile.setAttendancePercentage(90);
        profile.setAverageMarks(85.5);
        profile.setStudyHours(5);
        profile.setLearningStyle("Visual");
        profile.setEngagementLevel("High");
        profile.setOverallScore(88.0);

        return profile;
    }
}