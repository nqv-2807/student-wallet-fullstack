package com.studentwallet.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "transactions", indexes = {
    @Index(name = "idx_tx_student_semester", columnList = "student_id, semester_id"),
    @Index(name = "idx_tx_date",             columnList = "transaction_date"),
    @Index(name = "idx_tx_category",         columnList = "category_id"),
    @Index(name = "idx_tx_type",             columnList = "transaction_type"),
    @Index(name = "idx_tx_status",           columnList = "status")
})
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // --- Quan hệ ---
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    /** FK tới bảng semesters (dữ liệu động) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "semester_id", nullable = false)
    private Semester semester;

    /** FK tới bảng categories (dữ liệu động) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    // --- Thông tin giao dịch ---
    @NotBlank
    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Column(name = "note", columnDefinition = "TEXT")
    private String note;

    @NotNull
    @Positive
    @Column(name = "amount", nullable = false, precision = 15, scale = 0)
    private BigDecimal amount;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "transaction_type", nullable = false, length = 10)
    private TransactionType transactionType;

    @NotNull
    @Column(name = "transaction_date", nullable = false)
    private LocalDateTime transactionDate;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private TransactionStatus status = TransactionStatus.COMPLETED;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // ===== ENUMS =====
    public enum TransactionType {
        THU,  // Khoản thu (+)
        CHI   // Khoản chi (-)
    }

    public enum TransactionStatus {
        COMPLETED,  // Hoàn thành
        PENDING     // Đang xử lý / Chờ chuyển
    }
}
