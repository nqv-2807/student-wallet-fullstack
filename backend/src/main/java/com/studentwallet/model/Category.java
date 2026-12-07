package com.studentwallet.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Danh mục giao dịch — động, có thể thêm/sửa qua API.
 * Kết hợp enum TransactionType để biết danh mục này thuộc THU hay CHI (hoặc cả hai).
 */
@Entity
@Table(name = "categories")
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(name = "code", unique = true, nullable = false, length = 50)
    private String code;           // "HOC_PHI", "TAI_LIEU" — khớp với enum cũ

    @NotBlank
    @Column(name = "name", nullable = false, length = 100)
    private String name;           // "Học phí", "Tài liệu"

    @Column(name = "description", length = 255)
    private String description;

    @Column(name = "color", length = 10)
    private String color;          // "#4F46E5"

    @Column(name = "icon", length = 50)
    private String icon;           // "book", "tools" (Lucide icon name)

    /**
     * BOTH = dùng được cho cả THU lẫn CHI (ví dụ: KHAC)
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "applicable_type", nullable = false, length = 10)
    private ApplicableType applicableType = ApplicableType.BOTH;

    @Column(name = "is_system", nullable = false)
    private Boolean isSystem = true;  // true = danh mục hệ thống, không xóa được

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @Column(name = "display_order")
    private Integer displayOrder = 0;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "category", fetch = FetchType.LAZY)
    private List<Transaction> transactions;

    @OneToMany(mappedBy = "category", fetch = FetchType.LAZY)
    private List<BudgetLimit> budgetLimits;

    public enum ApplicableType {
        THU, CHI, BOTH
    }
}
