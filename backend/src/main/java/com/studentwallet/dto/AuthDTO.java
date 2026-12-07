package com.studentwallet.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

public class AuthDTO {

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class LoginRequest {
        @NotBlank private String mssv;
        @NotBlank private String password;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class LoginResponse {
        private String  token;
        private String  tokenType = "Bearer";
        private String  mssv;
        private String  fullName;
        private String  email;
        private String  faculty;
        private Integer avatarIndex;
        private Long    currentSemesterId;   // FK động → semesters.id
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class ChangePasswordRequest {
        @NotBlank private String currentPassword;
        @NotBlank @Size(min = 6) private String newPassword;
        @NotBlank private String confirmPassword;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class UpdateProfileRequest {
        private String  fullName;
        @Email private String email;
        private Integer avatarIndex;
        private Boolean emailReportEnabled;
        private Integer budgetAlertThreshold;
        private Long    currentSemesterId;   // FK động
    }
}
