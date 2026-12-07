package com.studentwallet.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Quản lý học kỳ động — thay vì hardcode "Học kỳ 1 2026-2027"
 * Admin/Student tự tạo học kỳ mới khi cần.
 */
@Entity
@Table(name = "semesters",
    uniqueConstraints = @UniqueConstraint(name = "uk_semester_name", columnNames = "name")
)
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Semester {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(name = "name", nullable = false, length = 60)
    private String name;           // "Học kỳ 1 2026-2027"

    @Column(name = "short_name", length = 20)
    private String shortName;      // "HK1 2026-2027"

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "is_current")
    private Boolean isCurrent = false;

    @Column(name = "academic_year", length = 20)
    private String academicYear;   // "2026-2027"

    @Column(name = "semester_number")
    private Integer semesterNumber; // 1, 2, 3 (hè)

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "semester", fetch = FetchType.LAZY)
    private List<Transaction> transactions;
}
