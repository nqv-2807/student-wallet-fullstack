package com.studentwallet.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.time.LocalDate;

public class SemesterDTO {

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class CreateRequest {
        @NotBlank private String name;          // "Học kỳ 1 2026-2027"
        private String shortName;               // "HK1 26-27"
        private LocalDate startDate;
        private LocalDate endDate;
        @NotBlank private String academicYear;  // "2026-2027"
        @NotNull  private Integer semesterNumber; // 1, 2, 3
        private Boolean isCurrent;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class UpdateRequest {
        private String    name;
        private String    shortName;
        private LocalDate startDate;
        private LocalDate endDate;
        private String    academicYear;
        private Integer   semesterNumber;
        private Boolean   isCurrent;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Response {
        private Long      id;
        private String    name;
        private String    shortName;
        private LocalDate startDate;
        private LocalDate endDate;
        private String    academicYear;
        private Integer   semesterNumber;
        private Boolean   isCurrent;
    }
}
