package com.studentwallet.repository;

import com.studentwallet.model.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    // ===== TÌM KIẾM & LỌC =====
    @Query("""
        SELECT t FROM Transaction t
        JOIN FETCH t.category c
        JOIN FETCH t.semester s
        WHERE t.student.id = :studentId
          AND (:keyword IS NULL
               OR LOWER(t.title) LIKE LOWER(CONCAT('%',:keyword,'%'))
               OR LOWER(t.note)  LIKE LOWER(CONCAT('%',:keyword,'%')))
          AND (:type     IS NULL OR t.transactionType = :type)
          AND (:categoryId IS NULL OR c.id = :categoryId)
          AND (:semesterId IS NULL OR s.id = :semesterId)
          AND (:status   IS NULL OR t.status = :status)
          AND (:fromDate IS NULL OR t.transactionDate >= :fromDate)
          AND (:toDate   IS NULL OR t.transactionDate <= :toDate)
        """)
    Page<Transaction> searchTransactions(
            @Param("studentId")  Long studentId,
            @Param("keyword")    String keyword,
            @Param("type")       Transaction.TransactionType type,
            @Param("categoryId") Long categoryId,
            @Param("semesterId") Long semesterId,
            @Param("status")     Transaction.TransactionStatus status,
            @Param("fromDate")   LocalDateTime fromDate,
            @Param("toDate")     LocalDateTime toDate,
            Pageable pageable
    );

    // ===== TỔNG THU theo học kỳ =====
    @Query("""
        SELECT COALESCE(SUM(t.amount), 0)
        FROM Transaction t
        WHERE t.student.id = :studentId
          AND t.semester.id = :semesterId
          AND t.transactionType = 'THU'
          AND t.status = 'COMPLETED'
        """)
    BigDecimal sumIncomeBySemester(@Param("studentId") Long studentId,
                                   @Param("semesterId") Long semesterId);

    // ===== TỔNG CHI theo học kỳ =====
    @Query("""
        SELECT COALESCE(SUM(t.amount), 0)
        FROM Transaction t
        WHERE t.student.id = :studentId
          AND t.semester.id = :semesterId
          AND t.transactionType = 'CHI'
          AND t.status = 'COMPLETED'
        """)
    BigDecimal sumExpenseBySemester(@Param("studentId") Long studentId,
                                    @Param("semesterId") Long semesterId);

    // ===== TỔNG CHI THEO DANH MỤC trong học kỳ =====
    @Query("""
        SELECT COALESCE(SUM(t.amount), 0)
        FROM Transaction t
        WHERE t.student.id  = :studentId
          AND t.semester.id = :semesterId
          AND t.category.id = :categoryId
          AND t.transactionType = 'CHI'
          AND t.status = 'COMPLETED'
        """)
    BigDecimal sumExpenseByCategory(@Param("studentId")  Long studentId,
                                    @Param("semesterId") Long semesterId,
                                    @Param("categoryId") Long categoryId);

    // ===== CHI THEO TẤT CẢ DANH MỤC (dùng cho pie chart) =====
    @Query("""
        SELECT t.category.id   AS categoryId,
               t.category.name AS categoryName,
               t.category.color AS categoryColor,
               COALESCE(SUM(t.amount), 0) AS total
        FROM Transaction t
        WHERE t.student.id  = :studentId
          AND t.semester.id = :semesterId
          AND t.transactionType = 'CHI'
          AND t.status = 'COMPLETED'
        GROUP BY t.category.id, t.category.name, t.category.color
        ORDER BY total DESC
        """)
    List<Object[]> sumExpenseGroupByCategory(@Param("studentId")  Long studentId,
                                              @Param("semesterId") Long semesterId);

    // ===== THỐNG KÊ THEO THÁNG (bar chart) =====
    @Query("""
        SELECT MONTH(t.transactionDate)  AS month,
               t.transactionType         AS type,
               COALESCE(SUM(t.amount), 0) AS total
        FROM Transaction t
        WHERE t.student.id  = :studentId
          AND t.semester.id = :semesterId
          AND t.status = 'COMPLETED'
        GROUP BY MONTH(t.transactionDate), t.transactionType
        ORDER BY MONTH(t.transactionDate)
        """)
    List<Object[]> getMonthlyStats(@Param("studentId")  Long studentId,
                                   @Param("semesterId") Long semesterId);

    // ===== SO SÁNH KỲ TRƯỚC (incomeChangePercent) =====
    @Query("""
        SELECT COALESCE(SUM(t.amount), 0)
        FROM Transaction t
        WHERE t.student.id  = :studentId
          AND t.semester.id = :semesterId
          AND t.transactionType = :type
          AND t.status = 'COMPLETED'
        """)
    BigDecimal sumByType(@Param("studentId")  Long studentId,
                         @Param("semesterId") Long semesterId,
                         @Param("type")       Transaction.TransactionType type);

    // ===== GIAO DỊCH GẦN ĐÂY =====
    @Query("""
        SELECT t FROM Transaction t
        JOIN FETCH t.category
        JOIN FETCH t.semester
        WHERE t.student.id  = :studentId
          AND t.semester.id = :semesterId
        ORDER BY t.transactionDate DESC
        """)
    List<Transaction> findRecentBySemester(@Param("studentId")  Long studentId,
                                           @Param("semesterId") Long semesterId,
                                           Pageable pageable);

    // ===== XUẤT EXCEL =====
    @Query("""
        SELECT t FROM Transaction t
        JOIN FETCH t.category
        JOIN FETCH t.semester
        WHERE t.student.id  = :studentId
          AND t.semester.id = :semesterId
        ORDER BY t.transactionDate DESC
        """)
    List<Transaction> findAllForExport(@Param("studentId")  Long studentId,
                                       @Param("semesterId") Long semesterId);

    boolean existsByIdAndStudentId(Long id, Long studentId);
}
