package com.kodingtree.website.model;

import jakarta.persistence.*;

@Entity
@Table(name = "placements")
public class Placement {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String name;
    private String jobRole;
    private String company;
    private String packageLpa;
    private String photoPath;
    private boolean featured;
    private boolean active = true;
    private int sortOrder;

    public Placement() {}

    public Placement(String name, String jobRole, String company, String packageLpa, boolean featured, int sortOrder) {
        this.name = name; this.jobRole = jobRole; this.company = company;
        this.packageLpa = packageLpa; this.featured = featured; this.sortOrder = sortOrder;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String v) { name = v; }
    public String getJobRole() { return jobRole; }
    public void setJobRole(String v) { jobRole = v; }
    public String getCompany() { return company; }
    public void setCompany(String v) { company = v; }
    public String getPackageLpa() { return packageLpa; }
    public void setPackageLpa(String v) { packageLpa = v; }
    public String getPhotoPath() { return photoPath; }
    public void setPhotoPath(String v) { photoPath = v; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean v) { featured = v; }
    public boolean isActive() { return active; }
    public void setActive(boolean v) { active = v; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int v) { sortOrder = v; }

    /** First letter of the name, shown when a student has no photo. */
    public String getInitial() {
        return (name == null || name.isBlank()) ? "?" : name.trim().substring(0, 1).toUpperCase();
    }
}
