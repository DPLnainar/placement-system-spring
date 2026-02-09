package com.placementos.service.impl;

import com.itextpdf.text.*;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import com.placementos.domain.entity.Application;
import com.placementos.domain.entity.ApplicationStatus;
import com.placementos.domain.repository.ApplicationRepository;
import com.placementos.service.IReportService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;

@Service
public class ReportServiceImpl implements IReportService {

    private static final Logger log = LoggerFactory.getLogger(ReportServiceImpl.class);

    private final ApplicationRepository applicationRepository;

    public ReportServiceImpl(ApplicationRepository applicationRepository) {
        this.applicationRepository = applicationRepository;
    }

    @Override
    public ByteArrayInputStream generateYearBookPDF(UUID tenantId) {
        List<Application> placedStudents = applicationRepository
                .findByTenant_IdOrderByAppliedAtDesc(tenantId, Pageable.unpaged())
                .getContent().stream()
                .filter(a -> a.getStatus() == ApplicationStatus.ACCEPTED)
                .collect(Collectors.toList());

        Document document = new Document();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Add Header
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, BaseColor.BLACK);
            Paragraph header = new Paragraph("Placement Year Book", headerFont);
            header.setAlignment(Element.ALIGN_CENTER);
            document.add(header);
            document.add(Chunk.NEWLINE);

            // Add Table
            PdfPTable table = new PdfPTable(4);
            table.setWidthPercentage(100);
            table.setWidths(new int[] { 3, 3, 3, 3 });

            Font tableHeaderFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD);
            java.util.stream.Stream.of("Student Name", "Roll Number", "Department", "Company")
                    .forEach(columnTitle -> {
                        PdfPCell cell = new PdfPCell();
                        cell.setBackgroundColor(BaseColor.LIGHT_GRAY);
                        cell.setPhrase(new Phrase(columnTitle, tableHeaderFont));
                        table.addCell(cell);
                    });

            for (Application app : placedStudents) {
                table.addCell(app.getStudent().getFirstName() + " " + app.getStudent().getLastName());
                table.addCell(app.getStudent().getStudentProfile().getRollNumber());
                table.addCell(
                        app.getStudent().getDepartment() != null ? app.getStudent().getDepartment().getName() : "N/A");
                table.addCell(app.getJob().getCompany().getName());
            }

            document.add(table);
            document.close();

        } catch (DocumentException ex) {
            log.error("Error occurred while generating PDF", ex);
        }

        return new ByteArrayInputStream(out.toByteArray());
    }

    @Override
    public ByteArrayInputStream generatePlacementReportPDF(UUID tenantId) {
        log.info("Generating placement report for tenant: {}", tenantId);
        List<Application> applications = applicationRepository
                .findByTenant_IdOrderByAppliedAtDesc(tenantId, Pageable.unpaged())
                .getContent();

        long totalApplications = applications.size();
        long placedCount = applications.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.ACCEPTED)
                .count();
        long rejectedCount = applications.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.REJECTED)
                .count();

        Document document = new Document();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Header
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, BaseColor.DARK_GRAY);
            Paragraph title = new Paragraph("Placement Statistics Report", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingAfter(20);
            document.add(title);

            // Summary Info
            Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12);
            document.add(new Paragraph("Tenant ID: " + tenantId));
            document.add(new Paragraph("Report Date: " + java.time.LocalDate.now()));
            document.add(Chunk.NEWLINE);

            Paragraph summary = new Paragraph();
            summary.add(new Chunk("Total Applications: ", boldFont));
            summary.add(new Phrase(String.valueOf(totalApplications) + "\n"));
            summary.add(new Chunk("Students Placed: ", boldFont));
            summary.add(new Phrase(String.valueOf(placedCount) + "\n"));
            summary.add(new Chunk("Applications Rejected: ", boldFont));
            summary.add(new Phrase(String.valueOf(rejectedCount) + "\n"));
            document.add(summary);
            document.add(Chunk.NEWLINE);

            // Table of Applications
            PdfPTable table = new PdfPTable(5);
            table.setWidthPercentage(100);
            table.addCell(new PdfPCell(new Phrase("Student", boldFont)));
            table.addCell(new PdfPCell(new Phrase("Job", boldFont)));
            table.addCell(new PdfPCell(new Phrase("Company", boldFont)));
            table.addCell(new PdfPCell(new Phrase("Applied Date", boldFont)));
            table.addCell(new PdfPCell(new Phrase("Status", boldFont)));

            for (Application app : applications) {
                table.addCell(app.getStudent().getFirstName() + " " + app.getStudent().getLastName());
                table.addCell(app.getJob().getRole());
                table.addCell(app.getJob().getCompany().getName());
                table.addCell(app.getAppliedAt() != null ? app.getAppliedAt().toLocalDate().toString() : "N/A");
                table.addCell(app.getStatus().name());
            }

            document.add(table);
            document.close();

        } catch (DocumentException ex) {
            log.error("Error occurred while generating Placement Report PDF", ex);
        }

        return new ByteArrayInputStream(out.toByteArray());
    }

    @Override
    public ByteArrayInputStream exportJobApplicationsCSV(UUID jobId) {
        log.info("Exporting applications for job: {} to CSV", jobId);
        List<Application> applications = applicationRepository
                .findByJobId(jobId, Pageable.unpaged())
                .getContent();

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (CSVPrinter csvPrinter = new CSVPrinter(new OutputStreamWriter(out, StandardCharsets.UTF_8),
                CSVFormat.DEFAULT.withHeader("Student Name", "Roll Number", "Email", "Department", "Applied At",
                        "Status"))) {

            for (Application app : applications) {
                csvPrinter.printRecord(
                        app.getStudent().getFirstName() + " " + app.getStudent().getLastName(),
                        app.getStudent().getStudentProfile().getRollNumber(),
                        app.getStudent().getEmail(),
                        app.getStudent().getDepartment() != null ? app.getStudent().getDepartment().getName() : "N/A",
                        app.getAppliedAt(),
                        app.getStatus());
            }
            csvPrinter.flush();
        } catch (Exception e) {
            log.error("Error creating CSV for job applications", e);
        }

        return new ByteArrayInputStream(out.toByteArray());
    }
}
