package com.gadapa.property.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

/**
 * Saves uploaded property images into a local folder and returns their public URL path.
 */
@Service
public class FileStorageService {

    private static final Logger log = LoggerFactory.getLogger(FileStorageService.class);
    private static final Map<String, String> ALLOWED_TYPES = Map.of(
            "image/jpeg", ".jpg",
            "image/jpg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp"
    );

    private final Path propertyUploadDir;

    public FileStorageService(@Value("${app.upload-dir:./uploads}") String uploadDir) {
        this.propertyUploadDir = Paths.get(uploadDir).toAbsolutePath().normalize().resolve("properties");
        try {
            Files.createDirectories(this.propertyUploadDir);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not create upload directory: " + this.propertyUploadDir, ex);
        }
    }

    public String storeImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select an image file to upload.");
        }
        String contentType = file.getContentType() != null ? file.getContentType().toLowerCase() : "";
        String ext = ALLOWED_TYPES.get(contentType);
        if (ext == null) {
            throw new IllegalArgumentException("Only JPG, PNG, and WEBP images are allowed.");
        }
        if (file.getSize() > 5L * 1024 * 1024) {
            throw new IllegalArgumentException("Image size must be 5 MB or smaller.");
        }

        String filename = UUID.randomUUID() + ext;
        Path target = this.propertyUploadDir.resolve(filename).normalize();
        if (!target.startsWith(this.propertyUploadDir)) {
            throw new IllegalArgumentException("Invalid file path.");
        }

        try {
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            log.info("Stored uploaded property image: {}", target.getFileName());
            return "/uploads/properties/" + filename;
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to save uploaded image.", ex);
        }
    }
}
