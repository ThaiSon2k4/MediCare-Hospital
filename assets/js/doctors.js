/* ==========================================================================
   MediCare Hospital — Doctors Directory
   Sample (demonstration) doctor data, search, filtering, sorting and
   individual profile rendering.
   ========================================================================== */
(function () {
  "use strict";

  /* Demonstration profiles only — not verified hospital staff. */
  var PHOTOS = {
    sarah: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=85",
    james: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=800&q=85",
    emily: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&w=800&q=85",
    olivia: "https://images.unsplash.com/photo-1580281657527-47f249e8f4df?auto=format&fit=crop&w=800&q=85",
    michael: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=800&q=85",
    sophia: "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=800&q=85",
    daniel: "https://images.unsplash.com/photo-1612531386530-97286d97c2d2?auto=format&fit=crop&w=800&q=85",
    grace: "https://images.unsplash.com/photo-1607746882042-944635dfe10e?auto=format&fit=crop&w=800&q=85",
    laura: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=85",
    robert: "https://images.unsplash.com/photo-1622902046580-2b47f47f5471?auto=format&fit=crop&w=800&q=85",
    amanda: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85",
    william: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=800&q=85"
  };

  var STANDARD_SCHEDULE = [
    { day: "Monday – Friday", hours: "8:00 AM – 5:00 PM" },
    { day: "Saturday", hours: "9:00 AM – 1:00 PM" },
    { day: "Sunday", hours: "Closed" }
  ];
  var CLINIC_SCHEDULE = [
    { day: "Monday – Thursday", hours: "9:00 AM – 6:00 PM" },
    { day: "Friday – Saturday", hours: "9:00 AM – 2:00 PM" },
    { day: "Sunday", hours: "Closed" }
  ];
  var EMERGENCY_SCHEDULE = [
    { day: "Monday – Sunday", hours: "24 hours, 7 days" }
  ];

  var DOCTORS = [
    {
      id: "sarah-mitchell", name: "Dr. Sarah Mitchell", specialty: "Cardiology", experience: 15,
      qualification: "MD, FACC", availability: "available", featured: true, photo: PHOTOS.sarah,
      bio: "Preventive heart care, cardiac diagnostics and long-term cardiovascular wellness.",
      fullBio: "Dr. Mitchell focuses on the prevention, diagnosis and management of heart disease. She combines advanced cardiac imaging with a calm, explanatory approach so patients understand every step of their care.",
      education: ["MD, College of Medical Sciences", "Cardiology Fellowship, National Heart Institute", "Certified in Cardiovascular Imaging"],
      expertise: ["Heart failure", "Hypertension", "Preventive cardiology", "Echocardiography"],
      languages: ["English", "Spanish"], schedule: STANDARD_SCHEDULE
    },
    {
      id: "james-anderson", name: "Dr. James Anderson", specialty: "Neurology", experience: 18,
      qualification: "MD, DM Neurology", availability: "available", featured: true, photo: PHOTOS.james,
      bio: "Care for headache disorders, stroke recovery and nervous system conditions.",
      fullBio: "Dr. Anderson provides comprehensive neurological care, from headache and epilepsy management to stroke assessment and rehabilitation. He is known for taking time to explain complex conditions in plain language.",
      education: ["MD, University of Health Sciences", "DM in Neurology, Institute of Neurological Research"],
      expertise: ["Migraine & headache", "Stroke care", "Epilepsy", "Neuroimaging"],
      languages: ["English", "French"], schedule: STANDARD_SCHEDULE
    },
    {
      id: "emily-carter", name: "Dr. Emily Carter", specialty: "Pediatrics", experience: 12,
      qualification: "MD, DCH", availability: "fully-booked", featured: true, photo: PHOTOS.emily,
      bio: "Dedicated to children's health, growth monitoring and family-centred care.",
      fullBio: "Dr. Carter cares for infants, children and adolescents, supporting families through routine check-ups, immunisations and childhood illness. Her gentle approach helps young patients feel at ease.",
      education: ["MD, Children's Medical College", "Diploma in Child Health", "Pediatric Allergy Training"],
      expertise: ["Well-child visits", "Immunisations", "Childhood allergies", "Growth & development"],
      languages: ["English", "Spanish"], schedule: CLINIC_SCHEDULE
    },
    {
      id: "michael-roberts", name: "Dr. Michael Roberts", specialty: "Orthopedics", experience: 20,
      qualification: "MD, FRCS (Orth)", availability: "available", featured: true, photo: PHOTOS.michael,
      bio: "Sports injuries, joint conditions and orthopedic rehabilitation.",
      fullBio: "Dr. Roberts treats a wide range of musculoskeletal conditions, working with patients from first assessment through surgery and rehabilitation. He has a particular interest in sports-related injuries.",
      education: ["MD, School of Medicine", "FRCS in Orthopedic Surgery", "Sports Medicine Certification"],
      expertise: ["Sports injuries", "Joint replacement", "Arthroscopy", "Rehabilitation"],
      languages: ["English"], schedule: STANDARD_SCHEDULE
    },
    {
      id: "olivia-bennett", name: "Dr. Olivia Bennett", specialty: "Dentistry", experience: 11,
      qualification: "DDS", availability: "available", featured: false, photo: PHOTOS.olivia,
      bio: "Preventive, restorative and cosmetic dental care for all ages.",
      fullBio: "Dr. Bennett offers complete dental care with an emphasis on prevention and patient comfort, from routine examinations to restorative and cosmetic procedures.",
      education: ["DDS, Dental College", "Certificate in Restorative Dentistry"],
      expertise: ["Oral examinations", "Preventive dentistry", "Cosmetic dentistry", "Restorative care"],
      languages: ["English", "Italian"], schedule: CLINIC_SCHEDULE
    },
    {
      id: "sophia-clark", name: "Dr. Sophia Clark", specialty: "General Medicine", experience: 14,
      qualification: "MD, MBBS", availability: "available", featured: false, photo: PHOTOS.sophia,
      bio: "Primary care, health screenings and long-term condition management.",
      fullBio: "Dr. Clark provides everyday medical care for adults and families, including preventive screening, chronic disease management and coordination with specialist teams when needed.",
      education: ["MBBS, Medical University", "Residency in Internal Medicine", "Preventive Medicine Certification"],
      expertise: ["Annual health checks", "Diabetes care", "Blood pressure management", "Travel health"],
      languages: ["English", "German"], schedule: STANDARD_SCHEDULE
    },
    {
      id: "daniel-harris", name: "Dr. Daniel Harris", specialty: "Dermatology", experience: 9,
      qualification: "MD, Dermatology Residency", availability: "on-leave", featured: false, photo: PHOTOS.daniel,
      bio: "Diagnosis and treatment of skin, hair and nail conditions.",
      fullBio: "Dr. Harris manages a broad range of dermatological conditions, combining medical treatment with practical advice on long-term skin health and sun protection.",
      education: ["MD, Faculty of Medicine", "Dermatology Residency, University Hospital"],
      expertise: ["Acne & eczema", "Skin cancer screening", "Hair disorders", "Cosmetic dermatology"],
      languages: ["English"], schedule: CLINIC_SCHEDULE
    },
    {
      id: "grace-kim", name: "Dr. Grace Kim", specialty: "Ophthalmology", experience: 16,
      qualification: "MD, FRCOphth", availability: "available", featured: false, photo: PHOTOS.grace,
      bio: "Eye examinations, vision care and treatment of eye conditions.",
      fullBio: "Dr. Kim provides comprehensive eye care, from routine vision testing to the management of eye disease, working closely with patients to protect their sight.",
      education: ["MD, Medical College", "FRCOphth, College of Ophthalmologists"],
      expertise: ["Vision testing", "Cataract assessment", "Glaucoma care", "Dry eye treatment"],
      languages: ["English", "Korean"], schedule: STANDARD_SCHEDULE
    },
    {
      id: "laura-martinez", name: "Dr. Laura Martinez", specialty: "Obstetrics & Gynecology", experience: 13,
      qualification: "MD, MRCOG", availability: "fully-booked", featured: false, photo: PHOTOS.laura,
      bio: "Women's healthcare, pregnancy care and reproductive health services.",
      fullBio: "Dr. Martinez supports women through every stage of life, offering antenatal care, gynecological services and clear guidance on reproductive health.",
      education: ["MD, University of Medicine", "MRCOG, Royal College of Obstetricians"],
      expertise: ["Antenatal care", "Women's health checks", "Reproductive health", "Gynecology"],
      languages: ["English", "Spanish"], schedule: STANDARD_SCHEDULE
    },
    {
      id: "robert-chen", name: "Dr. Robert Chen", specialty: "Emergency Medicine", experience: 17,
      qualification: "MD, FACEP", availability: "available", featured: false, photo: PHOTOS.robert,
      bio: "Urgent assessment, emergency treatment and trauma response.",
      fullBio: "Dr. Chen leads rapid assessment and treatment in the emergency department, coordinating with specialist teams when patients need immediate, complex care.",
      education: ["MD, School of Medicine", "Emergency Medicine Residency", "Advanced Trauma Certification"],
      expertise: ["Emergency assessment", "Trauma care", "Acute illness", "Resuscitation"],
      languages: ["English", "Mandarin"], schedule: EMERGENCY_SCHEDULE
    },
    {
      id: "amanda-patel", name: "Dr. Amanda Patel", specialty: "Radiology", experience: 10,
      qualification: "MD, FRCR", availability: "available", featured: false, photo: PHOTOS.amanda,
      bio: "Medical imaging interpretation and diagnostic imaging support.",
      fullBio: "Dr. Patel interprets X-ray, ultrasound and advanced imaging studies, working closely with referring doctors to deliver clear, timely diagnostic reports.",
      education: ["MD, Medical University", "FRCR, Royal College of Radiologists"],
      expertise: ["X-ray", "Ultrasound", "CT & MRI", "Interventional imaging"],
      languages: ["English", "Hindi"], schedule: STANDARD_SCHEDULE
    },
    {
      id: "william-taylor", name: "Dr. William Taylor", specialty: "Internal Medicine", experience: 22,
      qualification: "MD, FACP", availability: "on-leave", featured: false, photo: PHOTOS.william,
      bio: "Complex adult medicine, diagnosis and coordinated long-term care.",
      fullBio: "Dr. Taylor manages complex medical conditions in adults, coordinating investigations and treatment plans across specialties to support lasting health outcomes.",
      education: ["MD, College of Medicine", "Internal Medicine Residency", "FACP, American College of Physicians"],
      expertise: ["Complex diagnosis", "Chronic disease care", "Hospital medicine", "Care coordination"],
      languages: ["English", "Portuguese"], schedule: STANDARD_SCHEDULE
    }
  ];

  var AVAILABILITY_LABELS = {
    available: "Available",
    "fully-booked": "Fully Booked",
    "on-leave": "On Leave"
  };

  function getDoctor(id) {
    return DOCTORS.find(function (d) { return d.id === id; });
  }

  function availabilityBadge(doctor) {
    return '<span class="availability-badge ' + doctor.availability + '">' +
      AVAILABILITY_LABELS[doctor.availability] + "</span>";
  }

  function featuredCard(doctor) {
    return(
      '<div class="col-sm-6 col-lg-3">' +
        '<article class="doctor-feature-card">' +
          '<div class="doctor-photo">' +
            '<img src="' + doctor.photo + '" alt="' + doctor.name + '" loading="lazy" />' +
            '<span class="doctor-demo-tag">Sample Profile</span>' +
          "</div>" +
          '<div class="doctor-body">' +
            "<h5>" + doctor.name + "</h5>" +
            '<div class="doctor-specialty">' + doctor.specialty + "</div>" +
            '<div class="doctor-qualification">' + doctor.qualification + "</div>" +
            '<div class="doctor-experience"><i class="bi bi-briefcase"></i> ' + doctor.experience + " Years Experience</div>" +
            '<p class="doctor-feature-bio">' + doctor.bio + "</p>" +
            availabilityBadge(doctor) +
            '<div class="doctor-btn-row mt-3">' +
              '<a href="doctor-details.html?id=' + doctor.id + '" class="btn-medical">View Profile</a>' +
              '<a href="appointment.html?doctor=' + doctor.id + '" class="btn-outline-blue">Book</a>' +
            "</div>" +
          "</div>" +
        "</article>" +
      "</div>"
    );
  }

  function directoryCard(doctor) {
    return(
      '<div class="col-sm-6 col-lg-4">' +
        '<article class="doctor-directory-card">' +
          '<div class="doctor-photo">' +
            '<img src="' + doctor.photo + '" alt="' + doctor.name + '" loading="lazy" />' +
            '<span class="doctor-demo-tag">Sample Profile</span>' +
          "</div>" +
          '<div class="doctor-body">' +
            "<h5>" + doctor.name + "</h5>" +
            '<div class="doctor-specialty">' + doctor.specialty + "</div>" +
            '<div class="doctor-directory-meta">' +
              '<span><i class="bi bi-briefcase"></i> ' + doctor.experience + " years</span>" +
              "<span><i class=\"bi bi-award\"></i> " + doctor.qualification + "</span>" +
            "</div>" +
            '<p class="doctor-feature-bio">' + doctor.bio + "</p>" +
            availabilityBadge(doctor) +
            '<div class="doctor-btn-row mt-3">' +
              '<a href="doctor-details.html?id=' + doctor.id + '" class="btn-medical">View Profile</a>' +
              '<a href="appointment.html?doctor=' + doctor.id + '" class="btn-outline-blue">Book Appointment</a>' +
            "</div>" +
          "</div>" +
        "</article>" +
      "</div>"
    );
  }

  /* ---------- Directory page ---------- */
  function initDirectory() {
    var grid = document.getElementById("doctorsGrid");
    if (!grid) return;

    var featuredGrid = document.getElementById("featuredDoctorsGrid");
    if (featuredGrid) {
      featuredGrid.innerHTML = DOCTORS.filter(function (d) { return d.featured; })
        .map(featuredCard).join("");
    }

    var search = document.getElementById("doctorSearch");
    var specialty = document.getElementById("specialtyFilter");
    var experience = document.getElementById("experienceFilter");
    var availability = document.getElementById("availabilityFilter");
    var sort = document.getElementById("doctorSort");
    var count = document.getElementById("doctorCount");
    var empty = document.getElementById("noDoctors");
    var clearButtons = document.querySelectorAll(".js-clear-doctor-filters");

    function matchesExperience(doctor, value) {
      if (value === "all") return true;
      if (value === "0-9") return doctor.experience < 10;
      if (value === "10-14") return doctor.experience >= 10 && doctor.experience <= 14;
      if (value === "15-19") return doctor.experience >= 15 && doctor.experience <= 19;
      if (value === "20+") return doctor.experience >= 20;
      return true;
    }

    function render() {
      var query = search ? search.value.trim().toLowerCase() : "";
      var list = DOCTORS.filter(function (doctor) {
        var byName = !query || doctor.name.toLowerCase().indexOf(query) !== -1 ||
          doctor.specialty.toLowerCase().indexOf(query) !== -1;
        return byName &&
          (specialty.value === "all" || doctor.specialty === specialty.value) &&
          matchesExperience(doctor, experience.value) &&
          (availability.value === "all" || doctor.availability === availability.value);
      });

      var order = sort.value;
      list.sort(function (a, b) {
        if (order === "name-desc") return b.name.localeCompare(a.name);
        if (order === "experience-desc") return b.experience - a.experience;
        if (order === "experience-asc") return a.experience - b.experience;
        return a.name.localeCompare(b.name);
      });

      grid.innerHTML = list.map(directoryCard).join("");
      if (count) count.textContent = "Showing " + list.length + " of " + DOCTORS.length + " doctors";
      if (empty) empty.classList.toggle("visible", list.length === 0);
    }

    [search, specialty, experience, availability, sort].forEach(function (el) {
      if (!el) return;
      el.addEventListener(el.tagName === "SELECT" ? "change" : "input", render);
    });

    clearButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        if (search) search.value = "";
        specialty.value = "all";
        experience.value = "all";
        availability.value = "all";
        sort.value = "name-asc";
        render();
        if (search) search.focus();
      });
    });

    render();
  }

  /* ---------- Doctor profile page ---------- */
  function initProfile() {
    var root = document.getElementById("profileRoot");
    if (!root) return;

    var id = new URLSearchParams(location.search).get("id");
    var doctor = getDoctor(id);

    if (!doctor) {
      document.getElementById("profileName").textContent = "Doctor Not Found";
      document.getElementById("profileSpecialty").textContent = "We could not find that doctor profile.";
      document.getElementById("profilePhoto").style.display = "none";
      document.getElementById("profileBio").textContent = "Please return to the doctors directory to choose a specialist.";
      document.getElementById("profileEducation").innerHTML = "";
      document.getElementById("profileExpertise").innerHTML = "";
      document.getElementById("profileLanguages").textContent = "—";
      document.getElementById("profileSchedule").innerHTML = "";
      document.getElementById("profileExperience").textContent = "—";
      document.getElementById("profileQualification").textContent = "—";
      document.getElementById("profileAvailability").innerHTML = "";
      document.getElementById("bookProfileBtn").href = "appointment.html";
      document.getElementById("profileBreadcrumb").textContent = "Doctor Not Found";
      return;
    }

    document.title = doctor.name + " | MediCare Hospital";
    document.getElementById("profilePhoto").src = doctor.photo;
    document.getElementById("profilePhoto").alt = doctor.name;
    document.getElementById("profileName").textContent = doctor.name;
    document.getElementById("profileSpecialty").textContent = doctor.specialty;
    document.getElementById("profileQualification").textContent = doctor.qualification;
    document.getElementById("profileExperience").textContent = doctor.experience + " Years";
    document.getElementById("profileAvailability").innerHTML = availabilityBadge(doctor) +
      ' <span class="text-muted" style="font-size:.75rem">(demonstration data)</span>';
    document.getElementById("profileBio").textContent = doctor.fullBio;
    document.getElementById("profileBreadcrumb").textContent = doctor.name;
    document.getElementById("bookProfileBtn").href = "appointment.html?doctor=" + doctor.id;

    document.getElementById("profileEducation").innerHTML = doctor.education.map(function (item) {
      return '<li><i class="bi bi-check-circle-fill"></i> ' + item + "</li>";
    }).join("");

    document.getElementById("profileExpertise").innerHTML = doctor.expertise.map(function (item) {
      return "<span>" + item + "</span>";
    }).join("");

    document.getElementById("profileLanguages").textContent = doctor.languages.join(", ");

    document.getElementById("profileSchedule").innerHTML = doctor.schedule.map(function (item) {
      return "<li><strong>" + item.day + "</strong><span>" + item.hours + "</span></li>";
    }).join("");

    // Related specialists from other specialties
    var relatedGrid = document.getElementById("relatedDoctorsGrid");
    if (relatedGrid) {
      var related = DOCTORS.filter(function (d) { return d.id !== doctor.id; }).slice(0, 3);
      relatedGrid.innerHTML = related.map(directoryCard).join("");
    }
  }

  // Shared with the departments pages so doctor profiles can be reused.
  window.MediCareDoctors = DOCTORS;

  function init() {
    initDirectory();
    initProfile();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
