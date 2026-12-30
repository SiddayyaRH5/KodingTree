package com.kodingtree.website.controller;

import com.kodingtree.website.model.Course;
import com.kodingtree.website.model.Placement;
import com.kodingtree.website.model.Trainer;
import com.kodingtree.website.repository.CourseRepository;
import com.kodingtree.website.repository.EnquiryRepository;
import com.kodingtree.website.repository.PlacementRepository;
import com.kodingtree.website.repository.TrainerRepository;
import com.kodingtree.website.service.ImageStorage;
import java.io.IOException;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/admin")
public class AdminController {
    private final CourseRepository courses;
    private final EnquiryRepository enquiries;
    private final PlacementRepository placements;
    private final TrainerRepository trainers;
    private final ImageStorage storage;

    public AdminController(CourseRepository c, EnquiryRepository e, PlacementRepository p,
                           TrainerRepository t, ImageStorage s) {
        courses = c; enquiries = e; placements = p; trainers = t; storage = s;
    }

    @GetMapping
    public String dashboard(Model m) {
        m.addAttribute("courseCount", courses.count());
        m.addAttribute("enquiryCount", enquiries.count());
        m.addAttribute("trainerCount", trainers.count());
        m.addAttribute("newCount", enquiries.findAll().stream().filter(e -> "NEW".equals(e.getStatus())).count());
        m.addAttribute("recent", enquiries.findAll().stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt())).limit(8).toList());
        return "admin/dashboard";
    }

    /* ---------------- courses ---------------- */
    @GetMapping("/courses")
    public String courses(Model m) {
        m.addAttribute("courses", courses.findAll());
        return "admin/courses";
    }

    @GetMapping("/courses/{id}/edit")
    public String edit(@PathVariable Long id, Model m) {
        m.addAttribute("course", courses.findById(id).orElseThrow());
        return "admin/course-edit";
    }

    @PostMapping("/courses/{id}/edit")
    public String update(@PathVariable Long id, @ModelAttribute Course form) {
        Course c = courses.findById(id).orElseThrow();
        c.setTitle(form.getTitle()); c.setSummary(form.getSummary()); c.setDuration(form.getDuration());
        c.setProjects(form.getProjects()); c.setSupport(form.getSupport()); c.setSyllabus(form.getSyllabus());
        c.setActive(form.isActive());
        courses.save(c);
        return "redirect:/admin/courses?saved";
    }

    /* ---------------- enquiries ---------------- */
    @GetMapping("/enquiries")
    public String enquiries(Model m) {
        m.addAttribute("enquiries", enquiries.findAll().stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt())).toList());
        return "admin/enquiries";
    }

    @PostMapping("/enquiries/{id}/status")
    public String status(@PathVariable Long id, @RequestParam String status) {
        var e = enquiries.findById(id).orElseThrow();
        if (java.util.List.of("NEW", "CONTACTED", "CLOSED").contains(status)) {
            e.setStatus(status);
            enquiries.save(e);
        }
        return "redirect:/admin/enquiries";
    }

    /* ---------------- placements (with photo upload) ---------------- */
    @GetMapping("/placements")
    public String placements(Model m) {
        m.addAttribute("placements", placements.findAllByOrderBySortOrderAscIdAsc());
        return "admin/placements";
    }

    @PostMapping("/placements")
    public String addPlacement(@RequestParam("name") String name,
                               @RequestParam(value = "jobRole", required = false) String jobRole,
                               @RequestParam(value = "company", required = false) String company,
                               @RequestParam(value = "packageLpa", required = false) String packageLpa,
                               @RequestParam(value = "featured", defaultValue = "false") boolean featured,
                               @RequestParam(value = "photo", required = false) MultipartFile photo,
                               RedirectAttributes ra) {
        if (name == null || name.isBlank()) {
            ra.addFlashAttribute("error", "Student name is required.");
            return "redirect:/admin/placements";
        }
        // new students are shown first
        int first = placements.findAll().stream().mapToInt(Placement::getSortOrder).min().orElse(0) - 1;
        Placement p = new Placement(name.trim(), clean(jobRole), clean(company), clean(packageLpa), featured, first);
        try {
            p.setPhotoPath(storage.save(photo));
        } catch (IllegalArgumentException ex) {
            ra.addFlashAttribute("error", ex.getMessage());
            return "redirect:/admin/placements";
        } catch (IOException ex) {
            ra.addFlashAttribute("error", "The photo could not be saved. Please try again.");
            return "redirect:/admin/placements";
        }
        placements.save(p);
        ra.addFlashAttribute("ok", p.getName() + " was added to placements.");
        return "redirect:/admin/placements";
    }

    @GetMapping("/placements/{id}/edit")
    public String editPlacement(@PathVariable Long id, Model m) {
        m.addAttribute("p", placements.findById(id).orElseThrow());
        return "admin/placement-edit";
    }

    @PostMapping("/placements/{id}/edit")
    public String updatePlacement(@PathVariable Long id,
                                  @RequestParam("name") String name,
                                  @RequestParam(value = "jobRole", required = false) String jobRole,
                                  @RequestParam(value = "company", required = false) String company,
                                  @RequestParam(value = "packageLpa", required = false) String packageLpa,
                                  @RequestParam(value = "featured", defaultValue = "false") boolean featured,
                                  @RequestParam(value = "active", defaultValue = "false") boolean active,
                                  @RequestParam(value = "removePhoto", defaultValue = "false") boolean removePhoto,
                                  @RequestParam(value = "photo", required = false) MultipartFile photo,
                                  RedirectAttributes ra) {
        Placement p = placements.findById(id).orElseThrow();
        if (name == null || name.isBlank()) {
            ra.addFlashAttribute("error", "Student name is required.");
            return "redirect:/admin/placements/" + id + "/edit";
        }
        try {
            String newPath = storage.save(photo);
            if (newPath != null) {
                storage.delete(p.getPhotoPath());
                p.setPhotoPath(newPath);
            } else if (removePhoto) {
                storage.delete(p.getPhotoPath());
                p.setPhotoPath(null);
            }
        } catch (IllegalArgumentException ex) {
            ra.addFlashAttribute("error", ex.getMessage());
            return "redirect:/admin/placements/" + id + "/edit";
        } catch (IOException ex) {
            ra.addFlashAttribute("error", "The photo could not be saved. Please try again.");
            return "redirect:/admin/placements/" + id + "/edit";
        }
        p.setName(name.trim()); p.setJobRole(clean(jobRole)); p.setCompany(clean(company));
        p.setPackageLpa(clean(packageLpa)); p.setFeatured(featured); p.setActive(active);
        placements.save(p);
        ra.addFlashAttribute("ok", "Changes saved for " + p.getName() + ".");
        return "redirect:/admin/placements";
    }

    @PostMapping("/placements/{id}/delete")
    public String deletePlacement(@PathVariable Long id, RedirectAttributes ra) {
        placements.findById(id).ifPresent(p -> {
            storage.delete(p.getPhotoPath());
            placements.delete(p);
            ra.addFlashAttribute("ok", p.getName() + " was removed.");
        });
        return "redirect:/admin/placements";
    }

    /* ---------------- trainers & staff (with photo upload) ---------------- */
    @GetMapping("/trainers")
    public String trainers(Model m) {
        m.addAttribute("trainers", trainers.findAllByOrderBySortOrderAscIdAsc());
        return "admin/trainers";
    }

    @PostMapping("/trainers")
    public String addTrainer(@RequestParam("name") String name,
                             @RequestParam(value = "role", required = false) String role,
                             @RequestParam(value = "experience", required = false) String experience,
                             @RequestParam(value = "companies", required = false) String companies,
                             @RequestParam(value = "category", defaultValue = "TRAINER") String category,
                             @RequestParam(value = "photo", required = false) MultipartFile photo,
                             RedirectAttributes ra) {
        if (name == null || name.isBlank()) {
            ra.addFlashAttribute("error", "Name is required.");
            return "redirect:/admin/trainers";
        }
        // new people are added at the end of the list; change the order later from Edit
        int last = trainers.findAll().stream().mapToInt(Trainer::getSortOrder).max().orElse(-10) + 10;
        Trainer t = new Trainer(name.trim(), clean(role), clean(experience), clean(companies), null, "STAFF".equals(category) ? Trainer.STAFF : Trainer.TRAINER, last);
        try {
            t.setPhotoPath(storage.save(photo));
        } catch (IllegalArgumentException ex) {
            ra.addFlashAttribute("error", ex.getMessage());
            return "redirect:/admin/trainers";
        } catch (IOException ex) {
            ra.addFlashAttribute("error", "The photo could not be saved. Please try again.");
            return "redirect:/admin/trainers";
        }
        trainers.save(t);
        ra.addFlashAttribute("ok", t.getName() + " was added.");
        return "redirect:/admin/trainers";
    }

    @GetMapping("/trainers/{id}/edit")
    public String editTrainer(@PathVariable Long id, Model m) {
        m.addAttribute("t", trainers.findById(id).orElseThrow());
        return "admin/trainer-edit";
    }

    @PostMapping("/trainers/{id}/edit")
    public String updateTrainer(@PathVariable Long id,
                                @RequestParam("name") String name,
                                @RequestParam(value = "role", required = false) String role,
                                @RequestParam(value = "experience", required = false) String experience,
                                @RequestParam(value = "companies", required = false) String companies,
                                @RequestParam(value = "category", defaultValue = "TRAINER") String category,
                                @RequestParam(value = "sortOrder", defaultValue = "0") int sortOrder,
                                @RequestParam(value = "active", defaultValue = "false") boolean active,
                                @RequestParam(value = "removePhoto", defaultValue = "false") boolean removePhoto,
                                @RequestParam(value = "photo", required = false) MultipartFile photo,
                                RedirectAttributes ra) {
        Trainer t = trainers.findById(id).orElseThrow();
        if (name == null || name.isBlank()) {
            ra.addFlashAttribute("error", "Name is required.");
            return "redirect:/admin/trainers/" + id + "/edit";
        }
        try {
            String newPath = storage.save(photo);
            if (newPath != null) {
                storage.delete(t.getPhotoPath());   // only removes files in /uploads/, never the bundled /img/ photos
                t.setPhotoPath(newPath);
            } else if (removePhoto) {
                storage.delete(t.getPhotoPath());
                t.setPhotoPath(null);
            }
        } catch (IllegalArgumentException ex) {
            ra.addFlashAttribute("error", ex.getMessage());
            return "redirect:/admin/trainers/" + id + "/edit";
        } catch (IOException ex) {
            ra.addFlashAttribute("error", "The photo could not be saved. Please try again.");
            return "redirect:/admin/trainers/" + id + "/edit";
        }
        t.setName(name.trim()); t.setRole(clean(role)); t.setExperience(clean(experience));
        t.setCompanies(clean(companies)); t.setCategory(category); t.setSortOrder(sortOrder); t.setActive(active);
        trainers.save(t);
        ra.addFlashAttribute("ok", "Changes saved for " + t.getName() + ".");
        return "redirect:/admin/trainers";
    }

    @PostMapping("/trainers/{id}/delete")
    public String deleteTrainer(@PathVariable Long id, RedirectAttributes ra) {
        trainers.findById(id).ifPresent(t -> {
            storage.delete(t.getPhotoPath());
            trainers.delete(t);
            ra.addFlashAttribute("ok", t.getName() + " was removed.");
        });
        return "redirect:/admin/trainers";
    }

    private static String clean(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }
}
