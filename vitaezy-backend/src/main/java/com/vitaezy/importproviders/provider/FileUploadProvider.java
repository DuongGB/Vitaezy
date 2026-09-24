package com.vitaezy.importproviders.provider;

import com.vitaezy.auth.entity.DataSourceType;
import com.vitaezy.importproviders.exception.FileProcessingException;
import com.vitaezy.importproviders.model.ImportContext;
import com.vitaezy.importproviders.model.SectionDraft;
import com.vitaezy.importproviders.model.SectionType;
import com.vitaezy.importproviders.service.TextExtractionService;
import com.vitaezy.importproviders.spi.ImportProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Base64;
import java.util.Collections;
import java.util.List;
import java.util.Map;

/**
 * Provider for UPLOADED_FILE data source type.
 */
@Component
@RequiredArgsConstructor
public class FileUploadProvider implements ImportProvider {

    private final TextExtractionService textExtractionService;

    @Override
    public boolean supports(DataSourceType type) {
        return DataSourceType.UPLOADED_FILE.equals(type);
    }

    @Override
    public List<SectionDraft> fetchSections(ImportContext context) {
        String base64Content = context.params().get("fileContent");
        String fileType = context.params().get("fileType");
        String fileName = context.params().getOrDefault("fileName", "Unknown File");

        if (base64Content == null || fileType == null) {
            throw new FileProcessingException("Missing fileContent or fileType in context parameters");
        }

        byte[] fileBytes;
        try {
            fileBytes = Base64.getDecoder().decode(base64Content);
        } catch (IllegalArgumentException e) {
            throw new FileProcessingException("Invalid base64 file content", e);
        }

        TextExtractionService.ExtractedText extractedText;
        if ("application/pdf".equals(fileType)) {
            extractedText = textExtractionService.extractFromPdf(fileBytes);
        } else if ("application/vnd.openxmlformats-officedocument.wordprocessingml.document".equals(fileType) || "application/msword".equals(fileType)) {
            extractedText = textExtractionService.extractFromDocx(fileBytes);
        } else {
            throw new FileProcessingException("Unsupported file type: " + fileType);
        }

        Map<String, Object> contentMap = Map.of(
                "rawText", extractedText.text(),
                "fileName", fileName,
                "pageCount", extractedText.pageCount()
        );

        SectionDraft draft = new SectionDraft(
                SectionType.CUSTOM,
                "Imported from File",
                contentMap,
                "FILE_UPLOAD",
                0
        );

        return Collections.singletonList(draft);
    }
}
