package com.studentwallet.dto;

import com.studentwallet.model.Category;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

public class CategoryDTO {

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class CreateRequest {
        @NotBlank private String code;
        @NotBlank private String name;
        private String description;
        private String color;
        private String icon;
        @NotNull private Category.ApplicableType applicableType;
        private Integer displayOrder;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class UpdateRequest {
        private String name;
        private String description;
        private String color;
        private String icon;
        private Category.ApplicableType applicableType;
        private Integer displayOrder;
        private Boolean isActive;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Response {
        private Long   id;
        private String code;
        private String name;
        private String description;
        private String color;
        private String icon;
        private Category.ApplicableType applicableType;
        private String applicableTypeLabel;  // "Thu", "Chi", "Cả hai"
        private Boolean isSystem;
        private Boolean isActive;
        private Integer displayOrder;
    }
}
