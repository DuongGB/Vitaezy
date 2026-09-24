package com.vitaezy.importproviders.service;

import com.vitaezy.auth.entity.DataSourceType;
import com.vitaezy.importproviders.config.ImportProperties;
import com.vitaezy.importproviders.exception.FileProcessingException;
import com.vitaezy.importproviders.model.ImportContext;
import com.vitaezy.importproviders.model.SectionDraft;
import com.vitaezy.importproviders.spi.ImportProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Service orchestrating the import process from various sources.
 */
@Service
@RequiredArgsConstructor
public class ImportService {

    private final ImportProviderRegistry providerRegistry;
    private final ImportProperties importProperties;

    /**
     * Imports data from a generic source.
     *
     * @param userId The ID of the user requesting import.
     * @param type The data source type.
     * @param params Source-specific parameters.
     * @return List of SectionDrafts.
     */
    public List<SectionDraft> importFromSource(UUID userId, DataSourceType type, Map<String, String> params) {
        ImportContext context = new ImportContext(userId, type, params != null ? params : new HashMap<>());
        ImportProvider provider = providerRegistry.getProvider(type);
        return provider.fetchSections(context);
    }

    /**
     * Imports data from a file upload.
     *
     * @param userId The ID of the user requesting import.
     * @param file The uploaded file.
     * @return List of SectionDrafts.
     */
    public List<SectionDraft> importFromFile(UUID userId, MultipartFile file) {
        if (file.isEmpty()) {
            throw new FileProcessingException("Uploaded file is empty");
        }
        if (file.getSize() > importProperties.maxFileSizeBytes()) {
            throw new FileProcessingException("File size exceeds the maximum allowed size");
        }
        
        String contentType = file.getContentType();
        if (contentType == null || !importProperties.allowedFileTypes().contains(contentType)) {
            throw new FileProcessingException("Unsupported file type: " + contentType);
        }

        try {
            byte[] bytes = file.getBytes();
            String base64Content = Base64.getEncoder().encodeToString(bytes);
            Map<String, String> params = new HashMap<>();
            params.put("fileContent", base64Content);
            params.put("fileType", contentType);
            params.put("fileName", file.getOriginalFilename());

            return importFromSource(userId, DataSourceType.UPLOADED_FILE, params);
        } catch (IOException e) {
            throw new FileProcessingException("Failed to read uploaded file", e);
        }
    }

    /**
     * Imports data from GitHub.
     *
     * @param userId The ID of the user requesting import.
     * @param accessToken The GitHub access token.
     * @return List of SectionDrafts.
     */
    public List<SectionDraft> importFromGitHub(UUID userId, String accessToken) {
        Map<String, String> params = new HashMap<>();
        params.put("accessToken", accessToken);
        return importFromSource(userId, DataSourceType.GITHUB, params);
    }
}
