package com.kodingtree.website.model;

import jakarta.persistence.*;

/** A trainer or staff member shown on the website and managed from the admin dashboard. */
@Entity
@Table(name = "trainers")
public class Trainer {
    public static final String TRAINER = "TRAINER";
    public static final String STAFF = "STAFF";

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String name;
    /** Job title, e.g. "Java Expert". */
    @Column(name = "job_role")
    private String role;
    /** Experience, e.g. "4+ Yrs". */
    private String experience;
    /** Small line under the role: previous companies or a short note. */
    private String companies;
    /** Public URL of the photo: /uploads/xxx.jpg (admin upload) or /img/trainers/xxx.jpg (bundled). */
    private String photoPath;
    /** TRAINER (Home page faculty section) or STAFF (About page "Our team" section). */
    @Column(nullable = false)
    private String category = TRAINER;
    private boolean active = true;
    private int sortOrder;

    public Trainer() {}

    public Trainer(String name, String role, String experience, String companies,
                   String photoPath, String category, int sortOrder) {
        this.name = name; this.role = role; this.experience = experience; this.companies = companies;
        this.photoPath = photoPath; this.category = category; this.sortOrder = sortOrder;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String v) { name = v; }
    public String getRole() { return role; }
    public void setRole(String v) { role = v; }
    public String getExperience() { return experience; }
    public void setExperience(String v) { experience = v; }
    public String getCompanies() { return companies; }
    public void setCompanies(String v) { companies = v; }
    public String getPhotoPath() { return photoPath; }
    public void setPhotoPath(String v) { photoPath = v; }
    public String getCategory() { return category; }
    public void setCategory(String v) { category = STAFF.equals(v) ? STAFF : TRAINER; }
    public boolean isActive() { return active; }
    public void setActive(boolean v) { active = v; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int v) { sortOrder = v; }

    public boolean isStaff() { return STAFF.equals(category); }

    /** "Java Expert · 4+ Yrs" style line used on the cards. */
    public String getHeadline() {
        boolean hasRole = role != null && !role.isBlank();
        boolean hasExp = experience != null && !experience.isBlank();
        if (hasRole && hasExp) return role + " \u00B7 " + experience;
        if (hasRole) return role;
        return hasExp ? experience : "";
    }

    /** First letter of the name, shown when there is no photo. */
    public String getInitial() {
        if (name == null || name.isBlank()) return "?";
        String n = name.trim();
        // skip titles like Mr. / Ms. / Mrs. / Dr.
        String[] parts = n.split("\\s+");
        if (parts.length > 1 && parts[0].matches("(?i)(mr|ms|mrs|miss|dr|prof)\\.?")) n = parts[1];
        return n.substring(0, 1).toUpperCase();
    }
}
