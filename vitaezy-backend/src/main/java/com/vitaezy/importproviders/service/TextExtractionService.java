package com.vitaezy.importproviders.service;

import com.vitaezy.importproviders.exception.FileProcessingException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Service for extracting text from various file formats.
 */
@Service
public class TextExtractionService {

    public record ExtractedText(String text, int pageCount, Map<String, Object> metadata) {
    }

    /**
     * Extracts text from a PDF file byte array.
     *
     * @param fileContent The byte array of the PDF file.
     * @return ExtractedText containing the text, page count, and metadata.
     * @throws FileProcessingException if an error occurs during processing.
     */
    public ExtractedText extractFromPdf(byte[] fileContent) {
        if (fileContent == null || fileContent.length == 0) {
            throw new FileProcessingException("Empty file content");
        }
        try (PDDocument document = Loader.loadPDF(fileContent)) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);
            int pageCount = document.getNumberOfPages();
            return new ExtractedText(text, pageCount, Map.of());
        } catch (IOException e) {
            throw new FileProcessingException("Failed to extract text from PDF", e);
        }
    }

    /**
     * Extracts text from a DOCX file byte array.
     *
     * @param fileContent The byte array of the DOCX file.
     * @return ExtractedText containing the text, page count (estimated), and metadata.
     * @throws FileProcessingException if an error occurs during processing.
     */
    public ExtractedText extractFromDocx(byte[] fileContent) {
        if (fileContent == null || fileContent.length == 0) {
            throw new FileProcessingException("Empty file content");
        }
        try (ByteArrayInputStream bais = new ByteArrayInputStream(fileContent);
             XWPFDocument document = new XWPFDocument(bais)) {
            
            String text = document.getParagraphs().stream()
                    .map(XWPFParagraph::getText)
                    .collect(Collectors.joining("\n"));
                    
            // DOCX doesn't have a direct page count, so we use 1 as default
            int pageCount = 1;
            return new ExtractedText(text, pageCount, Map.of());
        } catch (IOException e) {
            throw new FileProcessingException("Failed to extract text from DOCX", e);
        }
    }
}
