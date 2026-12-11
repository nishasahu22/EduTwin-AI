//package com.edutwin.dto;
//
//public class PythonPredictionRequest {
//
//    private double attendance;
//    private double previous_marks;
//    private double study_hours;
//
//    public PythonPredictionRequest(
//            double attendance,
//            double previous_marks,
//            double study_hours) {
//        this.attendance = attendance;
//        this.previous_marks = previous_marks;
//        this.study_hours = study_hours;
//    }
//
//    public double getAttendance() {
//        return attendance;
//    }
//
//    public double getPrevious_marks() {
//        return previous_marks;
//    }
//
//    public double getStudy_hours() {
//        return study_hours;
//    }
//}

package com.edutwin.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class PythonPredictionRequest {

    private double attendance;

    @JsonProperty("previous_marks")
    private double previousMarks;

    @JsonProperty("study_hours")
    private double studyHours;

    public PythonPredictionRequest(
            double attendance,
            double previousMarks,
            double studyHours) {
        this.attendance = attendance;
        this.previousMarks = previousMarks;
        this.studyHours = studyHours;
    }

    public double getAttendance() {
        return attendance;
    }

    public double getPreviousMarks() {
        return previousMarks;
    }

    public double getStudyHours() {
        return studyHours;
    }
}
