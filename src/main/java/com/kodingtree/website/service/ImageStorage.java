package com.kodingtree.website.service;

import jakarta.annotation.PostConstruct;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;
import javax.imageio.ImageIO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

/** Saves uploaded student photos to a folder on disk and serves them from /uploads/**. */
@Service
public class ImageStorage {
    private static final Map<String, String> TYPES = Map.of(
            "image/jpeg", ".jpg", "image/png", ".png", "image/webp", ".webp");
    private static final int MAX_SIDE = 900;

    private final Path root;

    public ImageStorage(@Value("${app.upload-dir:uploads}") String dir) {
        this.root = Paths.get(dir).toAbsolutePath().normalize();
    }

    @PostConstruct
    void init() throws IOException {
        Files.createDirectories(root);
    }

    public Path getRoot() { return root; }

    /** Returns the public URL (/uploads/xxx.jpg), or null when no file was chosen. */
    public String save(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) return null;
        String ext = TYPES.get(file.getContentType());
        if (ext == null) throw new IllegalArgumentException("Please upload a JPG, PNG or WebP image.");
        byte[] data = file.getBytes();
        BufferedImage img = ImageIO.read(new ByteArrayInputStream(data));
        String name;
        if (img != null) {
            // shrink big phone photos so the page stays fast, and store everything as JPG
            double scale = Math.min(1.0, (double) MAX_SIDE / Math.max(img.getWidth(), img.getHeight()));
            int w = Math.max(1, (int) Math.round(img.getWidth() * scale));
            int h = Math.max(1, (int) Math.round(img.getHeight() * scale));
            BufferedImage out = new BufferedImage(w, h, BufferedImage.TYPE_INT_RGB);
            Graphics2D g = out.createGraphics();
            g.setColor(Color.WHITE);
            g.fillRect(0, 0, w, h);
            g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            g.drawImage(img, 0, 0, w, h, null);
            g.dispose();
            name = UUID.randomUUID() + ".jpg";
            ImageIO.write(out, "jpg", root.resolve(name).toFile());
        } else {
            // formats Java cannot decode (e.g. WebP) are stored as they are
            name = UUID.randomUUID() + ext;
            Files.copy(new ByteArrayInputStream(data), root.resolve(name), StandardCopyOption.REPLACE_EXISTING);
        }
        return "/uploads/" + name;
    }

    public void delete(String publicPath) {
        if (publicPath == null || !publicPath.startsWith("/uploads/")) return;
        try {
            Path p = root.resolve(publicPath.substring("/uploads/".length())).normalize();
            if (p.startsWith(root)) Files.deleteIfExists(p);
        } catch (IOException ignored) { }
    }
}
