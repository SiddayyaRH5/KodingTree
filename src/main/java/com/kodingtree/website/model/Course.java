package com.kodingtree.website.model;
import jakarta.persistence.*;
@Entity @Table(name="courses")
public class Course {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false, unique=true) private String slug;
 @Column(nullable=false) private String title;
 @Column(length=2000) private String summary;
 private String duration;
 private String projects;
 private String support;
 @Column(length=10000) private String syllabus;
 private boolean active=true;
 public Course() {}
 public Course(String slug,String title,String summary,String duration,String projects,String support,String syllabus) {
  this.slug=slug; this.title=title; this.summary=summary; this.duration=duration; this.projects=projects; this.support=support; this.syllabus=syllabus;
 }
 public Long getId(){return id;} public String getSlug(){return slug;} public void setSlug(String v){slug=v;}
 public String getTitle(){return title;} public void setTitle(String v){title=v;}
 public String getSummary(){return summary;} public void setSummary(String v){summary=v;}
 public String getDuration(){return duration;} public void setDuration(String v){duration=v;}
 public String getProjects(){return projects;} public void setProjects(String v){projects=v;}
 public String getSupport(){return support;} public void setSupport(String v){support=v;}
 public String getSyllabus(){return syllabus;} public void setSyllabus(String v){syllabus=v;}
 public boolean isActive(){return active;} public void setActive(boolean v){active=v;}
}
