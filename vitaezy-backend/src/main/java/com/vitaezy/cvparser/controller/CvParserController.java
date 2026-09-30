package com.vitaezy.cvparser.controller;

import com.vitaezy.common.dto.ApiResponse;
import com.vitaezy.cvparser.dto.CvParsedResult;
import com.vitaezy.cvparser.service.CvParserMapper;
import com.vitaezy.cvparser.service.CvParserService;
import com.vitaezy.importproviders.model.SectionDraft;
import com.vitaezy.importproviders.service.TextExtractionService;
import com.vitaezy.importproviders.service.TextExtractionService.ExtractedText;
import com.vitaezy.common.ratelimit.RateLimit;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

/**
 * Controller for parsing CVs using AI.
 */
@RestController
@RequestMapping({"/api/v1/cv-parser", "/api/cv-parser"})
@RequiredArgsConstructor
public class CvParserController {

    private final CvParserService cvParserService;
    private final CvParserMapper cvParserMapper;
    private final TextExtractionService textExtractionService;

    /**
     * Parses a CV file (PDF or DOCX) into section drafts.
     *
     * @param file the CV file
     * @return the list of section drafts
     */
    @RateLimit(key = "cv_parser_upload", guestLimit = 5, authLimit = 15, durationSeconds = 60)
    @PostMapping("/parse-file")
    public ResponseEntity<ApiResponse<List<SectionDraft>>> parseFile(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("File is empty"));
        }

        String contentType = file.getContentType();
        String originalFilename = file.getOriginalFilename();
        boolean isPdf = (contentType != null && contentType.equals("application/pdf")) ||
                (originalFilename != null && originalFilename.toLowerCase().endsWith(".pdf"));
        boolean isDocx = (contentType != null && contentType.equals("application/vnd.openxmlformats-officedocument.wordprocessingml.document")) ||
                (originalFilename != null && originalFilename.toLowerCase().endsWith(".docx"));

        if (!isPdf && !isDocx) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Only PDF and DOCX files are supported"));
        }

        try {
            ExtractedText extractedText;
            if (isPdf) {
                extractedText = textExtractionService.extractFromPdf(file.getBytes());
            } else {
                extractedText = textExtractionService.extractFromDocx(file.getBytes());
            }

            if (extractedText == null || !StringUtils.hasText(extractedText.text())) {
                return ResponseEntity.badRequest().body(ApiResponse.error(
                        "Không thể trích xuất văn bản từ tệp CV. Tệp có thể là ảnh quét (scanned document) hoặc không chứa text layer."
                ));
            }

            CvParsedResult parsedResult = cvParserService.parseRawText(extractedText.text());
            List<SectionDraft> drafts = cvParserMapper.mapToSectionDrafts(parsedResult);
            return ResponseEntity.ok(ApiResponse.success(drafts));
        } catch (com.vitaezy.importproviders.exception.FileProcessingException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Lỗi xử lý tệp CV: " + e.getMessage()));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to read file: " + e.getMessage()));
        }
    }

    /**
     * Parses raw text into section drafts.
     *
     * @param rawText the raw text
     * @return the list of section drafts
     */
    @PostMapping("/parse-text")
    public ResponseEntity<ApiResponse<List<SectionDraft>>> parseText(@RequestBody String rawText) {
        if (!StringUtils.hasText(rawText)) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Text cannot be empty"));
        }

        CvParsedResult parsedResult = cvParserService.parseRawText(rawText);
        List<SectionDraft> drafts = cvParserMapper.mapToSectionDrafts(parsedResult);
        return ResponseEntity.ok(ApiResponse.success(drafts));
    }
}
