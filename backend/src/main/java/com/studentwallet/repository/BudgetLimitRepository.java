package com.studentwallet.repository;

import com.studentwallet.model.BudgetLimit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetLimitRepository extends JpaRepository<BudgetLimit, Long> {

    List<BudgetLimit> findByStudentIdAndSemesterId(Long studentId, Long semesterId);

    Optional<BudgetLimit> findByStudentIdAndCategoryIdAndSemesterId(
            Long studentId, Long categoryId, Long semesterId);

    boolean existsByIdAndStudentId(Long id, Long studentId);

    @Query("""
        SELECT COALESCE(SUM(b.limitAmount), 0)
        FROM BudgetLimit b
        WHERE b.student.id  = :studentId
          AND b.semester.id = :semesterId
        """)
    BigDecimal sumTotalLimit(@Param("studentId")  Long studentId,
                             @Param("semesterId") Long semesterId);
}
