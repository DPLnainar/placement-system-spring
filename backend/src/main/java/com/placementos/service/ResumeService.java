package com.placementos.service;

import com.itextpdf.text.*;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import com.placementos.api.dto.StudentProfileDTO;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.util.Map;
import java.util.UUID;

@Service
public class ResumeService {

    private final IStudentProfileService studentProfileService;
    private final com.fasterxml.jackson.databind.ObjectMapper objectMapper;

    public ResumeService(IStudentProfileService studentProfileService,
            com.fasterxml.jackson.databind.ObjectMapper objectMapper) {
        this.studentProfileService = studentProfileService;
        this.objectMapper = objectMapper;
    }

    public byte[] generateResume(UUID userId) {
        StudentProfileDTO profile = studentProfileService.getStudentProfileByUserId(userId);

        if (profile == null) {
            throw new RuntimeException("Student profile not found for user ID: " + userId);
        }

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4);
            PdfWriter.getInstance(document, out);
            document.open();

            // Font Styles
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 24, BaseColor.BLACK);
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, BaseColor.DARK_GRAY);
            Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 12, BaseColor.BLACK);
            Font smallFont = FontFactory.getFont(FontFactory.HELVETICA, 10, BaseColor.GRAY);

            // Header Section
            Paragraph name = new Paragraph(profile.getFirstName() + " " + profile.getLastName(), titleFont);
            name.setAlignment(Element.ALIGN_CENTER);
            document.add(name);

            Paragraph contact = new Paragraph(
                    profile.getEmail() + " | "
                            + (profile.getPrimaryPhoneNumber() != null ? profile.getPrimaryPhoneNumber() : ""),
                    smallFont);
            contact.setAlignment(Element.ALIGN_CENTER);
            contact.setSpacingAfter(20);
            document.add(contact);

            // Line Separator
            document.add(new Paragraph(" "));

            // Education Section
            addSectionHeader(document, "EDUCATION", headerFont);
            PdfPTable educationTable = new PdfPTable(4);
            educationTable.setWidthPercentage(100);
            educationTable.setSpacingBefore(10);
            educationTable.setSpacingAfter(10);
            educationTable.setWidths(new float[] { 3f, 2f, 2f, 1f });

            addTableHeader(educationTable, "Institution", headerFont);
            addTableHeader(educationTable, "Board/Degree", headerFont);
            addTableHeader(educationTable, "Percentage/CGPA", headerFont);
            addTableHeader(educationTable, "Year", headerFont);

            // College
            if (profile.getCollegeName() != null) {
                addRow(educationTable, profile.getCollegeName(),
                        "B.Tech (" + (profile.getDepartmentName() != null ? profile.getDepartmentName() : "N/A") + ")",
                        profile.getCgpa() != null ? profile.getCgpa().toString() : "N/A",
                        profile.getGraduationYear() != null ? String.valueOf(profile.getGraduationYear()) : "N/A",
                        normalFont);
            }

            // 12th / Diploma
            if (profile.getTwelfthSchool() != null) {
                addRow(educationTable, profile.getTwelfthSchool(), profile.getTwelfthBoard(),
                        profile.getTwelfthPercentage() != null ? profile.getTwelfthPercentage().toString() + "%"
                                : "N/A",
                        profile.getTwelfthPassingYear() != null ? String.valueOf(profile.getTwelfthPassingYear())
                                : "N/A",
                        normalFont);
            } else if (profile.getDiplomaCollege() != null) {
                addRow(educationTable, profile.getDiplomaCollege(), "Diploma (" + profile.getDiplomaBranch() + ")",
                        profile.getDiplomaPercentage() != null ? profile.getDiplomaPercentage().toString() + "%"
                                : "N/A",
                        profile.getDiplomaYear() != null ? String.valueOf(profile.getDiplomaYear()) : "N/A",
                        normalFont);
            }

            // 10th
            if (profile.getTenthSchool() != null) {
                addRow(educationTable, profile.getTenthSchool(), profile.getTenthBoard(),
                        profile.getTenthPercentage() != null ? profile.getTenthPercentage().toString() + "%" : "N/A",
                        profile.getTenthPassingYear() != null ? String.valueOf(profile.getTenthPassingYear()) : "N/A",
                        normalFont);
            }

            document.add(educationTable);

            // Skills Section
            if (profile.getSkills() != null && !profile.getSkills().isEmpty()) {
                addSectionHeader(document, "SKILLS", headerFont);
                document.add(new Paragraph(String.join(", ", profile.getSkills()), normalFont));
                document.add(new Paragraph(" "));
            }

            // Internships Section
            if (profile.getInternships() != null && !profile.getInternships().isEmpty()) {
                addSectionHeader(document, "INTERNSHIPS", headerFont);
                addFormattedSection(document, profile.getInternships(), "company", "role", "duration", "description",
                        normalFont);
                document.add(new Paragraph(" "));
            }

            // Projects Section
            if (profile.getProjects() != null && !profile.getProjects().isEmpty()) {
                addSectionHeader(document, "PROJECTS", headerFont);
                addFormattedSection(document, profile.getProjects(), "title", null, "technologies", "description",
                        normalFont);
                document.add(new Paragraph(" "));
            }

            // Extracurricular Section
            if (profile.getExtracurricularActivities() != null && !profile.getExtracurricularActivities().isEmpty()) {
                addSectionHeader(document, "EXTRACURRICULAR ACTIVITIES", headerFont);
                addFormattedSection(document, profile.getExtracurricularActivities(), "activity", null, null,
                        "description", normalFont);
                document.add(new Paragraph(" "));
            }

            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Error generating resume PDF", e);
        }
    }

    private void addSectionHeader(Document document, String title, Font font) throws DocumentException {
        Paragraph header = new Paragraph(title, font);
        header.setSpacingBefore(10);
        header.setSpacingAfter(5);
        document.add(header);

        // Horizontal Line
        com.itextpdf.text.pdf.draw.LineSeparator line = new com.itextpdf.text.pdf.draw.LineSeparator();
        line.setLineColor(BaseColor.LIGHT_GRAY);
        document.add(new Chunk(line));
        document.add(new Paragraph(" "));
    }

    private void addTableHeader(PdfPTable table, String header, Font font) {
        PdfPCell cell = new PdfPCell(
                new Phrase(header, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, BaseColor.WHITE)));
        cell.setBackgroundColor(BaseColor.DARK_GRAY);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setPadding(5);
        table.addCell(cell);
    }

    private void addRow(PdfPTable table, String col1, String col2, String col3, String col4, Font font) {
        table.addCell(new PdfPCell(new Phrase(col1, font)));
        table.addCell(new PdfPCell(new Phrase(col2, font)));
        table.addCell(new PdfPCell(new Phrase(col3, font)));
        table.addCell(new PdfPCell(new Phrase(col4, font)));
    }

    private void addFormattedSection(Document document, String json, String titleKey, String subtitleKey,
            String metaKey, String descKey, Font font) {
        try {
            java.util.List<Map<String, Object>> items = objectMapper.readValue(json,
                    new com.fasterxml.jackson.core.type.TypeReference<java.util.List<Map<String, Object>>>() {
                    });
            for (Map<String, Object> item : items) {
                String title = titleKey != null ? (String) item.get(titleKey) : null;
                String subtitle = subtitleKey != null ? (String) item.get(subtitleKey) : null;
                String meta = metaKey != null ? (String) item.get(metaKey) : null;
                String desc = descKey != null ? (String) item.get(descKey) : null;

                if (title != null) {
                    Paragraph p = new Paragraph(title, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12));
                    document.add(p);
                }
                if (subtitle != null) {
                    document.add(new Paragraph(subtitle, FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 11)));
                }
                if (meta != null) {
                    document.add(
                            new Paragraph(meta, FontFactory.getFont(FontFactory.HELVETICA, 10, BaseColor.DARK_GRAY)));
                }
                if (desc != null) {
                    document.add(new Paragraph(desc, font));
                }
                document.add(new Paragraph(" ")); // Spacing between items
            }
        } catch (Exception e) {
            // Fallback to raw string if parsing fails
            try {
                document.add(new Paragraph(json, font));
            } catch (DocumentException ex) {
                ex.printStackTrace();
            }
        }
    }
}
