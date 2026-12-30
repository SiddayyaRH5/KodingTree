package com.kodingtree.website.model;
import jakarta.persistence.*; import java.time.LocalDateTime;
@Entity @Table(name="enquiries")
public class Enquiry {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false) private String name;
 @Column(nullable=false) private String phone;
 private String email;
 @Column(nullable=false) private String course;
 @Column(length=2000) private String message;
 private String status="NEW";
 private LocalDateTime createdAt=LocalDateTime.now();
 public Enquiry() {}
 public Enquiry(String name,String phone,String email,String course,String message){this.name=name;this.phone=phone;this.email=email;this.course=course;this.message=message;}
 public Long getId(){return id;} public String getName(){return name;} public String getPhone(){return phone;} public String getEmail(){return email;}
 public String getCourse(){return course;} public String getMessage(){return message;} public String getStatus(){return status;} public void setStatus(String s){status=s;}
 public LocalDateTime getCreatedAt(){return createdAt;}
}
