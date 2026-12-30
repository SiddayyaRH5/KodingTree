package com.kodingtree.website;

import java.io.IOException;
import java.nio.file.*;
import java.util.Comparator;
import java.util.stream.Stream;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class KodingTreeApplication {

    public static void main(String[] args) {
        // The database and uploaded photos live INSIDE the project (<project>/portable-data),
        // so zipping the project folder takes all placed students to any other laptop.
        Path base = projectFolder().resolve("portable-data");
        try {
            importExistingData(base);
        } catch (IOException | RuntimeException ex) {
            // Stop here: starting now would create an empty database and hide the old data.
            System.err.println("Koding Tree: could not copy your existing data (" + ex + ").");
            System.err.println("Stop every other running copy of the website and run again.");
            return;
        }
        System.setProperty("kt.home", base.toString().replace('\\', '/'));
        System.out.println("Koding Tree: data folder is " + base);
        SpringApplication.run(KodingTreeApplication.class, args);
    }

    /** The folder that holds pom.xml, even if the app was started from somewhere else. */
    private static Path projectFolder() {
        try {
            Path p = Paths.get(KodingTreeApplication.class.getProtectionDomain()
                    .getCodeSource().getLocation().toURI());
            for (; p != null; p = p.getParent()) {
                if (Files.exists(p.resolve("pom.xml"))) return p;
            }
        } catch (Exception ignored) {
            // running from a packaged jar: use the current folder
        }
        return Paths.get("").toAbsolutePath();
    }

    /** First run only: copy what was added earlier (saved in <user folder>/KodingTree) into the project. */
    private static void importExistingData(Path base) throws IOException {
        if (hasDatabase(base.resolve("data"))) return;   // the project already carries its data

        String env = System.getenv("KODINGTREE_HOME");
        Path old = (env != null && !env.isBlank())
                ? Paths.get(env) : Paths.get(System.getProperty("user.home"), "KodingTree");
        if (!hasDatabase(old.resolve("data"))) return;   // nothing to import

        if (Files.isDirectory(old.resolve("uploads"))) {
            copyTree(old.resolve("uploads"), base.resolve("uploads"));
        }
        try {
            copyTree(old.resolve("data"), base.resolve("data"));
        } catch (IOException | RuntimeException ex) {
            deleteTree(base.resolve("data"));            // never keep a half-copied database
            throw ex;
        }
        System.out.println("Koding Tree: copied your existing students and photos from " + old);
    }

    private static boolean hasDatabase(Path dir) {
        return Files.exists(dir.resolve("kodingtree.mv.db"));
    }

    private static void copyTree(Path from, Path to) throws IOException {
        try (Stream<Path> s = Files.walk(from)) {
            for (Path p : (Iterable<Path>) s::iterator) {
                Path target = to.resolve(from.relativize(p).toString());
                if (Files.isDirectory(p)) Files.createDirectories(target);
                else { Files.createDirectories(target.getParent()); Files.copy(p, target, StandardCopyOption.REPLACE_EXISTING); }
            }
        }
    }

    private static void deleteTree(Path dir) throws IOException {
        if (!Files.exists(dir)) return;
        try (Stream<Path> s = Files.walk(dir)) {
            for (Path p : (Iterable<Path>) s.sorted(Comparator.reverseOrder())::iterator) Files.delete(p);
        }
    }
}
