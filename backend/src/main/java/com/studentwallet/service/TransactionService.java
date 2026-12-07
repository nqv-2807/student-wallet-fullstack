package com.studentwallet.service;

import com.studentwallet.dto.TransactionDTO;
import com.studentwallet.exception.ResourceNotFoundException;
import com.studentwallet.exception.UnauthorizedException;
import com.studentwallet.model.*;
import com.studentwallet.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CategoryService       categoryService;
    private final SemesterService       semesterService;

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("HH:mm - dd/MM/yyyy");
    private static final NumberFormat      VND_FMT  = NumberFormat.getInstance(new Locale("vi", "VN"));

    // =====================================================================
    //  THÊM GIAO DỊCH  (THU hoặc CHI)
    // =====================================================================
    public TransactionDTO.Response create(Student student, TransactionDTO.CreateRequest req) {
        Category category = categoryService.findById(req.getCategoryId());
        Semester semester = semesterService.findById(req.getSemesterId());

        Transaction tx = Transaction.builder()
                .student(student)
                .title(req.getTitle())
                .note(req.getNote())
                .amount(req.getAmount())
                .transactionType(req.getTransactionType())
                .category(category)
                .semester(semester)
                .transactionDate(req.getTransactionDate())
                .status(req.getStatus())
                .build();

        Transaction saved = transactionRepository.save(tx);
        log.info("Tạo giao dịch {} | {} | {}đ | sv={}", saved.getTransactionType(),
                saved.getTitle(), saved.getAmount(), student.getMssv());
        return toResponse(saved);
    }

    // =====================================================================
    //  CẬP NHẬT GIAO DỊCH
    // =====================================================================
    public TransactionDTO.Response update(Long studentId, Long txId, TransactionDTO.UpdateRequest req) {
        Transaction tx = owned(studentId, txId);

        if (req.getTitle()           != null) tx.setTitle(req.getTitle());
        if (req.getNote()            != null) tx.setNote(req.getNote());
        if (req.getAmount()          != null) tx.setAmount(req.getAmount());
        if (req.getTransactionType() != null) tx.setTransactionType(req.getTransactionType());
        if (req.getCategoryId()      != null) tx.setCategory(categoryService.findById(req.getCategoryId()));
        if (req.getSemesterId()      != null) tx.setSemester(semesterService.findById(req.getSemesterId()));
        if (req.getTransactionDate() != null) tx.setTransactionDate(req.getTransactionDate());
        if (req.getStatus()          != null) tx.setStatus(req.getStatus());

        return toResponse(transactionRepository.save(tx));
    }

    // =====================================================================
    //  XÓA GIAO DỊCH
    // =====================================================================
    public void delete(Long studentId, Long txId) {
        transactionRepository.delete(owned(studentId, txId));
    }

    // =====================================================================
    //  TÌM KIẾM & LỌC  (phân trang)
    // =====================================================================
    @Transactional(readOnly = true)
    public Page<TransactionDTO.Response> search(Long studentId, TransactionDTO.SearchRequest req) {
        Pageable pageable = PageRequest.of(
                Math.max(req.getPage(), 0),
                req.getSize() > 0 ? req.getSize() : 20,
                buildSort(req.getSortBy(), req.getSortDir()));

        return transactionRepository.searchTransactions(
                studentId,
                blankToNull(req.getKeyword()),
                req.getTransactionType(),
                req.getCategoryId(),
                req.getSemesterId(),
                req.getStatus(),
                req.getFromDate(),
                req.getToDate(),
                pageable
        ).map(this::toResponse);
    }

    // =====================================================================
    //  TỔNG QUAN HỌC KỲ  (Dashboard cards)
    // =====================================================================
    @Transactional(readOnly = true)
    public TransactionDTO.SemesterSummary getSemesterSummary(Long studentId, Long semesterId) {
        Semester semester = semesterService.findById(semesterId);

        BigDecimal income  = transactionRepository.sumIncomeBySemester(studentId, semesterId);
        BigDecimal expense = transactionRepository.sumExpenseBySemester(studentId, semesterId);
        BigDecimal balance = income.subtract(expense);

        double usedPct = pct(expense, income);

        // So sánh với học kỳ trước
        Semester prev = semesterService.findPrevious(semester);
        Double incomeChangePct  = null;
        Double expenseChangePct = null;
        if (prev != null) {
            BigDecimal prevIncome  = transactionRepository.sumIncomeBySemester(studentId, prev.getId());
            BigDecimal prevExpense = transactionRepository.sumExpenseBySemester(studentId, prev.getId());
            incomeChangePct  = changePct(income,  prevIncome);
            expenseChangePct = changePct(expense, prevExpense);
        }

        return TransactionDTO.SemesterSummary.builder()
                .semesterId(semesterId)
                .semesterName(semester.getName())
                .totalIncome(income)
                .totalExpense(expense)
                .balance(balance)
                .usedPercent(usedPct)
                .incomeChangePercent(incomeChangePct)
                .expenseChangePercent(expenseChangePct)
                .build();
    }

    // =====================================================================
    //  GIAO DỊCH GẦN ĐÂY  (Dashboard widget)
    // =====================================================================
    @Transactional(readOnly = true)
    public List<TransactionDTO.Response> getRecent(Long studentId, Long semesterId, int limit) {
        return transactionRepository
                .findRecentBySemester(studentId, semesterId, PageRequest.of(0, limit))
                .stream().map(this::toResponse).toList();
    }

    // =====================================================================
    //  THỐNG KÊ THEO THÁNG  (bar chart — Phân tích & Báo cáo)
    // =====================================================================
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getMonthlyStats(Long studentId, Long semesterId) {
        List<Object[]> raw = transactionRepository.getMonthlyStats(studentId, semesterId);
        Map<Integer, Map<String, Object>> byMonth = new TreeMap<>();

        for (Object[] row : raw) {
            int        month = ((Number) row[0]).intValue();
            String     type  = row[1].toString();
            BigDecimal total = (BigDecimal) row[2];

            byMonth.computeIfAbsent(month, m -> {
                Map<String, Object> e = new LinkedHashMap<>();
                e.put("month",    "Tháng " + m);
                e.put("monthNum", m);
                e.put("income",   BigDecimal.ZERO);
                e.put("expense",  BigDecimal.ZERO);
                return e;
            });

            if ("THU".equals(type)) byMonth.get(month).put("income", total);
            else                    byMonth.get(month).put("expense", total);
        }
        return new ArrayList<>(byMonth.values());
    }

    // =====================================================================
    //  PHÂN TÍCH THEO DANH MỤC  (pie chart — Phân tích & Báo cáo)
    // =====================================================================
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getCategoryBreakdown(Long studentId, Long semesterId) {
        List<Object[]> raw = transactionRepository.sumExpenseGroupByCategory(studentId, semesterId);
        BigDecimal totalExpense = transactionRepository.sumExpenseBySemester(studentId, semesterId);

        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : raw) {
            Long       catId   = ((Number) row[0]).longValue();
            String     catName = (String)  row[1];
            String     catColor= (String)  row[2];
            BigDecimal total   = (BigDecimal) row[3];
            double     pct     = pct(total, totalExpense);

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("categoryId",    catId);
            item.put("categoryName",  catName);
            item.put("categoryColor", catColor);
            item.put("amount",        total);
            item.put("formattedAmount", formatVND(total) + " đ");
            item.put("percent",       Math.round(pct * 10.0) / 10.0);
            item.put("percentLabel",  pct + "% tổng chi");
            result.add(item);
        }
        return result;
    }

    // =====================================================================
    //  XUẤT EXCEL
    // =====================================================================
    @Transactional(readOnly = true)
    public byte[] exportToExcel(Long studentId, Long semesterId) throws IOException {
        List<Transaction> list = transactionRepository.findAllForExport(studentId, semesterId);
        String semName = list.isEmpty() ? "HocKy" : list.get(0).getSemester().getName();

        try (XSSFWorkbook wb = new XSSFWorkbook()) {
            Sheet sheet = wb.createSheet("GD - " + semName);
            int[] widths = {7000, 4000, 5000, 5000, 4000, 7000, 8000};
            for (int i = 0; i < widths.length; i++) sheet.setColumnWidth(i, widths[i]);

            // --- Header style ---
            CellStyle hStyle = wb.createCellStyle();
            Font hFont = wb.createFont();
            hFont.setBold(true); hFont.setColor(IndexedColors.WHITE.getIndex());
            hStyle.setFont(hFont);
            hStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            hStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            hStyle.setAlignment(HorizontalAlignment.CENTER);

            // --- Amount style (right-align) ---
            CellStyle numStyle = wb.createCellStyle();
            numStyle.setAlignment(HorizontalAlignment.RIGHT);

            String[] cols = {"Nội dung", "Loại", "Danh mục", "Số tiền (VND)", "Trạng thái", "Ngày phát sinh", "Ghi chú"};
            Row header = sheet.createRow(0);
            for (int i = 0; i < cols.length; i++) {
                Cell c = header.createCell(i);
                c.setCellValue(cols[i]);
                c.setCellStyle(hStyle);
            }

            // --- Data rows ---
            int rowNum = 1;
            CellStyle incomeStyle = wb.createCellStyle();
            Font incFont = wb.createFont(); incFont.setColor(IndexedColors.GREEN.getIndex());
            incomeStyle.setFont(incFont); incomeStyle.setAlignment(HorizontalAlignment.RIGHT);
            CellStyle expStyle = wb.createCellStyle();
            Font expFont = wb.createFont(); expFont.setColor(IndexedColors.RED.getIndex());
            expStyle.setFont(expFont); expStyle.setAlignment(HorizontalAlignment.RIGHT);

            for (Transaction tx : list) {
                boolean isIncome = tx.getTransactionType() == Transaction.TransactionType.THU;
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(tx.getTitle());
                row.createCell(1).setCellValue(isIncome ? "Khoản Thu (+)" : "Khoản Chi (-)");
                row.createCell(2).setCellValue(tx.getCategory().getName());
                Cell amtCell = row.createCell(3);
                amtCell.setCellValue(isIncome ? tx.getAmount().doubleValue() : -tx.getAmount().doubleValue());
                amtCell.setCellStyle(isIncome ? incomeStyle : expStyle);
                row.createCell(4).setCellValue(
                        tx.getStatus() == Transaction.TransactionStatus.COMPLETED ? "Hoàn thành" : "Đang xử lý");
                row.createCell(5).setCellValue(tx.getTransactionDate().format(DATE_FMT));
                row.createCell(6).setCellValue(tx.getNote() != null ? tx.getNote() : "");
            }

            // --- Summary row ---
            Row sumRow = sheet.createRow(rowNum + 1);
            CellStyle sumStyle = wb.createCellStyle();
            Font sumFont = wb.createFont(); sumFont.setBold(true);
            sumStyle.setFont(sumFont);
            sumRow.createCell(0).setCellValue("TỔNG");
            sumRow.getCell(0).setCellStyle(sumStyle);

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            wb.write(out);
            return out.toByteArray();
        }
    }

    // =====================================================================
    //  MAPPER → Response DTO
    // =====================================================================
    public TransactionDTO.Response toResponse(Transaction tx) {
        boolean isIncome = tx.getTransactionType() == Transaction.TransactionType.THU;
        Category cat = tx.getCategory();
        Semester sem = tx.getSemester();

        return TransactionDTO.Response.builder()
                .id(tx.getId())
                .title(tx.getTitle())
                .note(tx.getNote())
                .amount(tx.getAmount())
                .signedAmount((isIncome ? "+" : "-") + formatVND(tx.getAmount()) + " đ")
                .transactionType(tx.getTransactionType())
                .transactionTypeLabel(isIncome ? "Khoản Thu (+)" : "Khoản Chi (-)")
                // category
                .categoryId(cat.getId())
                .categoryCode(cat.getCode())
                .categoryName(cat.getName())
                .categoryColor(cat.getColor())
                .categoryIcon(cat.getIcon())
                // semester
                .semesterId(sem.getId())
                .semesterName(sem.getName())
                .semesterShortName(sem.getShortName())
                // misc
                .transactionDate(tx.getTransactionDate())
                .status(tx.getStatus())
                .statusLabel(tx.getStatus() == Transaction.TransactionStatus.COMPLETED ? "Hoàn thành" : "Đang xử lý")
                .createdAt(tx.getCreatedAt())
                .updatedAt(tx.getUpdatedAt())
                .build();
    }

    // =====================================================================
    //  PRIVATE HELPERS
    // =====================================================================
    private Transaction owned(Long studentId, Long txId) {
        Transaction tx = transactionRepository.findById(txId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch #" + txId));
        if (!tx.getStudent().getId().equals(studentId))
            throw new UnauthorizedException("Không có quyền truy cập giao dịch này");
        return tx;
    }

    private Sort buildSort(String by, String dir) {
        String field = (by != null && !by.isBlank()) ? by : "transactionDate";
        return Sort.by("asc".equalsIgnoreCase(dir) ? Sort.Direction.ASC : Sort.Direction.DESC, field);
    }

    private String blankToNull(String s) {
        return (s == null || s.isBlank()) ? null : s;
    }

    private String formatVND(BigDecimal amount) {
        return VND_FMT.format(amount).replace(",", ".");
    }

    private double pct(BigDecimal part, BigDecimal total) {
        if (total == null || total.compareTo(BigDecimal.ZERO) == 0) return 0.0;
        return part.multiply(BigDecimal.valueOf(100))
                   .divide(total, 1, RoundingMode.HALF_UP).doubleValue();
    }

    private Double changePct(BigDecimal current, BigDecimal previous) {
        if (previous == null || previous.compareTo(BigDecimal.ZERO) == 0) return null;
        return current.subtract(previous)
                      .multiply(BigDecimal.valueOf(100))
                      .divide(previous, 1, RoundingMode.HALF_UP).doubleValue();
    }
}
