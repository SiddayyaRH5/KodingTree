package com.kodingtree.website.controller;

import com.kodingtree.website.model.Enquiry;
import com.kodingtree.website.model.Placement;
import com.kodingtree.website.model.Trainer;
import com.kodingtree.website.repository.CourseRepository;
import com.kodingtree.website.repository.EnquiryRepository;
import com.kodingtree.website.repository.PlacementRepository;
import com.kodingtree.website.repository.TrainerRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
public class PublicController {
    private final CourseRepository courses;
    private final EnquiryRepository enquiries;
    private final PlacementRepository placements;
    private final TrainerRepository trainers;

    public PublicController(CourseRepository c, EnquiryRepository e, PlacementRepository p,
                            TrainerRepository t) {
        courses = c; enquiries = e; placements = p; trainers = t;
    }

    @GetMapping("/")
    public String home(Model model) {
        model.addAttribute("courses", courses.findByActiveTrueOrderByIdAsc());
        List<Placement> featured = placements.findByActiveTrueAndFeaturedTrueOrderBySortOrderAscIdAsc();
        if (featured.isEmpty()) featured = placements.findByActiveTrueOrderBySortOrderAscIdAsc();
        model.addAttribute("placements", featured.size() > 8 ? featured.subList(0, 8) : featured);
        model.addAttribute("companies", placements.findByActiveTrueOrderBySortOrderAscIdAsc().stream()
                .map(Placement::getCompany)
                .filter(c -> c != null && !c.isBlank())
                .map(String::trim)
                .distinct()
                .toList());
        model.addAttribute("trainers", trainers.findByActiveTrueAndCategoryOrderBySortOrderAscIdAsc(Trainer.TRAINER));
        return "index";
    }

    @GetMapping("/about")
    public String about(Model m) {
        m.addAttribute("staff", trainers.findByActiveTrueAndCategoryOrderBySortOrderAscIdAsc(Trainer.STAFF));
        return "about";
    }

    @GetMapping("/courses")
    public String courses(Model m) {
        m.addAttribute("courses", courses.findByActiveTrueOrderByIdAsc());
        return "courses";
    }

    @GetMapping("/courses/{slug}")
    public String course(@PathVariable String slug, Model m) {
        var c = courses.findBySlugAndActiveTrue(slug);
        if (c.isEmpty()) return "redirect:/courses";
        m.addAttribute("course", c.get());
        return "course-detail";
    }

    @GetMapping("/placements")
    public String placements(Model m) {
        m.addAttribute("placements", placements.findByActiveTrueOrderBySortOrderAscIdAsc());
        return "placements";
    }

    @GetMapping("/contact")
    public String contact(@RequestParam(value = "course", required = false) String course, Model m) {
        EnquiryForm form = new EnquiryForm();
        if (course != null && !course.isBlank()) form.setCourse(course);
        m.addAttribute("form", form);
        return "contact";
    }

    @PostMapping("/enquiry")
    public String enquiry(@Valid @ModelAttribute("form") EnquiryForm form, BindingResult result, Model model) {
        if (result.hasErrors()) return "contact";
        try {
            enquiries.save(new Enquiry(form.getName().trim(), form.getPhone(), form.getEmail(),
                    form.getCourse(), form.getMessage()));
        } catch (Exception ex) {
            model.addAttribute("saveError", true);
            return "contact";
        }
        return "redirect:/contact?sent#book";
    }

    @GetMapping("/login")
    public String login() { return "redirect:/admin-login"; }

    @GetMapping("/admin-login")
    public String adminLogin() { return "admin-login"; }

    public static class EnquiryForm {
        @NotBlank(message = "Please enter your name")
        @Size(min = 2, max = 100, message = "Name must be 2 to 100 characters")
        @Pattern(regexp = "[\\p{L}\\p{M}][\\p{L}\\p{M} .'\u2019-]*",
                 message = "Name can only contain letters and spaces (no numbers or symbols)")
        private String name;

        @NotBlank(message = "Please enter your mobile number")
        @Pattern(regexp = "[6-9][0-9]{9}", message = "Enter a valid 10-digit Indian mobile number")
        private String phone;

        @Email(message = "Enter a valid email address")
        private String email;

        @NotBlank(message = "Please choose a course")
        private String course;

        @Size(max = 2000, message = "Message is too long")
        private String message;

        public String getName() { return name; }
        public void setName(String v) { name = (v == null) ? null : v.trim().replaceAll("\\s+", " "); }
        public String getPhone() { return phone; }
        public void setPhone(String v) {
            if (v == null) { phone = null; return; }
            String d = v.replaceAll("[^0-9]", "");
            if (d.length() == 12 && d.startsWith("91")) d = d.substring(2);
            else if (d.length() == 11 && d.startsWith("0")) d = d.substring(1);
            phone = d;
        }
        public String getEmail() { return email; }
        public void setEmail(String v) { email = (v == null || v.isBlank()) ? null : v.trim(); }
        public String getCourse() { return course; }
        public void setCourse(String v) { course = v; }
        public String getMessage() { return message; }
        public void setMessage(String v) { message = v; }
    }
}
