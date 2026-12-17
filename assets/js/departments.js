/* ==========================================================================
   MediCare Hospital — Medical Departments
   Sample department data, search, filtering, sorting and profile rendering.
   ========================================================================== */
(function () {
  "use strict";

  var STANDARD_HOURS = [
    { day: "Monday – Friday", hours: "8:00 AM – 6:00 PM" },
    { day: "Saturday", hours: "9:00 AM – 1:00 PM" },
    { day: "Sunday", hours: "Closed" }
  ];
  var EMERGENCY_HOURS = [{ day: "Monday – Sunday", hours: "24 hours, 7 days" }];

  /* Demonstration content — not verified hospital information. */
  var DEPARTMENTS = [
    {
      id: "cardiology", name: "Cardiology Department", short: "Heart and cardiovascular care.",
      category: "specialized", icon: "bi-heart-pulse",
      photo: "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?auto=format&fit=crop&w=1200&q=85",
      intro: "The Cardiology Department provides comprehensive assessment, treatment and prevention for heart and vascular conditions, supported by modern cardiac diagnostics.",
      specialties: ["Cardiac diagnostics", "Heart failure care", "Hypertension", "Preventive cardiology"],
      services: ["ECG and echocardiography", "Heart failure management", "Blood pressure programmes", "Cardiac rehabilitation"],
      facilities: ["Cardiac monitoring equipment", "Diagnostic imaging access", "Dedicated consultation rooms"],
      doctors: ["sarah-mitchell"], hours: STANDARD_HOURS
    },
    {
      id: "neurology", name: "Neurology Department", short: "Brain and nervous system care.",
      category: "specialized", icon: "bi-diagram-3",
      photo: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=1200&q=85",
      intro: "Our Neurology Department cares for conditions of the brain, spine and nervous system, combining detailed assessment with evidence-based treatment plans.",
      specialties: ["Headache & migraine", "Stroke care", "Epilepsy", "Neuroimaging"],
      services: ["Neurological consultations", "Stroke assessment", "Epilepsy management", "Rehabilitation coordination"],
      facilities: ["Neuroimaging access", "Consultation and assessment rooms", "Rehabilitation referrals"],
      doctors: ["james-anderson"], hours: STANDARD_HOURS
    },
    {
      id: "pediatrics", name: "Pediatrics Department", short: "Healthcare for infants and children.",
      category: "primary", icon: "bi-emoji-smile",
      photo: "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=1200&q=85",
      intro: "The Pediatrics Department supports children from birth through adolescence with routine check-ups, immunisations and treatment in a welcoming environment.",
      specialties: ["Well-child care", "Immunisations", "Childhood illness", "Growth & development"],
      services: ["Newborn and child check-ups", "Vaccination schedules", "Pediatric allergy care", "Development monitoring"],
      facilities: ["Child-friendly consultation rooms", "Vaccination area", "Family waiting space"],
      doctors: ["emily-carter"], hours: STANDARD_HOURS
    },
    {
      id: "dentistry", name: "Dentistry Department", short: "Dental and oral healthcare.",
      category: "dental", icon: "bi-balloon",
      photo: "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1200&q=85",
      intro: "Our Dentistry Department provides preventive, restorative and cosmetic dental care for patients of all ages, with a focus on long-term oral health.",
      specialties: ["Oral examinations", "Preventive dentistry", "Restorative care", "Cosmetic dentistry"],
      services: ["Routine check-ups and cleaning", "Fillings and crowns", "Cosmetic treatments", "Oral health advice"],
      facilities: ["Modern dental chairs", "On-site dental imaging", "Sterile treatment rooms"],
      doctors: ["olivia-bennett"], hours: STANDARD_HOURS
    },
    {
      id: "orthopedics", name: "Orthopedics Department", short: "Bone, joint and musculoskeletal care.",
      category: "specialized", icon: "bi-person-standing",
      photo: "https://images.unsplash.com/photo-1599045118108-bf9954418b76?auto=format&fit=crop&w=1200&q=85",
      intro: "The Orthopedics Department diagnoses and treats injuries and conditions affecting bones, joints, tendons and muscles, from first assessment through rehabilitation.",
      specialties: ["Sports injuries", "Joint conditions", "Orthopedic surgery", "Rehabilitation"],
      services: ["Musculoskeletal assessment", "Joint replacement care", "Arthroscopy", "Post-operative rehabilitation"],
      facilities: ["Orthopedic treatment rooms", "Imaging access", "Rehabilitation support"],
      doctors: ["michael-roberts"], hours: STANDARD_HOURS
    },
    {
      id: "general-medicine", name: "General Medicine Department", short: "General health examinations and primary care.",
      category: "primary", icon: "bi-capsule",
      photo: "https://images.unsplash.com/photo-1612277795421-9bc7706a4a34?auto=format&fit=crop&w=1200&q=85",
      intro: "General Medicine is the first point of contact for everyday health needs, preventive screenings and the ongoing management of long-term conditions.",
      specialties: ["Primary care", "Health screenings", "Chronic disease care", "Preventive medicine"],
      services: ["Annual health checks", "Diabetes and blood pressure care", "Travel health", "Referrals to specialists"],
      facilities: ["Examination rooms", "On-site laboratory access", "Preventive screening area"],
      doctors: ["sophia-clark", "william-taylor"], hours: STANDARD_HOURS
    },
    {
      id: "dermatology", name: "Dermatology Department", short: "Skin, hair and nail healthcare.",
      category: "specialized", icon: "bi-droplet",
      photo: "https://images.unsplash.com/photo-1512678080530-7760d81faba6?auto=format&fit=crop&w=1200&q=85",
      intro: "Our Dermatology Department diagnoses and treats skin, hair and nail conditions, combining medical treatment with practical long-term skin health advice.",
      specialties: ["Acne & eczema", "Skin cancer screening", "Hair disorders", "Cosmetic dermatology"],
      services: ["Skin examinations", "Eczema and acne treatment", "Skin cancer checks", "Cosmetic procedures"],
      facilities: ["Dermatology examination rooms", "Skin imaging equipment", "Treatment rooms"],
      doctors: ["daniel-harris"], hours: STANDARD_HOURS
    },
    {
      id: "ophthalmology", name: "Ophthalmology Department", short: "Eye examinations and vision care.",
      category: "specialized", icon: "bi-eyeglasses",
      photo: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1200&q=85",
      intro: "The Ophthalmology Department offers complete eye care, from routine vision testing to the management of eye disease and conditions affecting sight.",
      specialties: ["Vision testing", "Cataract assessment", "Glaucoma care", "Dry eye treatment"],
      services: ["Eye examinations", "Vision care", "Eye disease monitoring", "Treatment referrals"],
      facilities: ["Eye examination equipment", "Vision testing area", "Consultation rooms"],
      doctors: ["grace-kim"], hours: STANDARD_HOURS
    },
    {
      id: "obstetrics-gynecology", name: "Obstetrics & Gynecology Department", short: "Women's healthcare and maternity services.",
      category: "womens", icon: "bi-gender-female",
      photo: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=85",
      intro: "This department supports women's health at every stage of life, offering antenatal care, gynecological services and clear guidance on reproductive health.",
      specialties: ["Antenatal care", "Women's health", "Reproductive health", "Gynecology"],
      services: ["Pregnancy check-ups", "Women's health screening", "Reproductive health advice", "Gynecology consultations"],
      facilities: ["Maternity consultation rooms", "Examination rooms", "Ultrasound access"],
      doctors: ["laura-martinez"], hours: STANDARD_HOURS
    },
    {
      id: "emergency", name: "Emergency Department", short: "Urgent medical assessment and emergency care.",
      category: "emergency", icon: "bi-exclamation-octagon",
      photo: "https://images.pexels.com/photos/263402/pexels-photo-263402.jpeg?auto=compress&cs=tinysrgb&w=1200",
      intro: "The Emergency Department provides rapid assessment and urgent treatment around the clock, coordinating with specialist teams when complex care is needed.",
      specialties: ["Emergency assessment", "Trauma care", "Acute illness", "Resuscitation"],
      services: ["24/7 emergency care", "Urgent assessment", "Trauma response", "Emergency referrals"],
      facilities: ["Emergency treatment bays", "Resuscitation equipment", "Rapid diagnostic access"],
      doctors: ["robert-chen"], hours: EMERGENCY_HOURS
    },
    {
      id: "radiology", name: "Radiology Department", short: "Diagnostic imaging and medical scanning.",
      category: "diagnostics", icon: "bi-camera",
      photo: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1200&q=85",
      intro: "The Radiology Department delivers medical imaging services that support accurate diagnosis and guide treatment across all medical specialties.",
      specialties: ["X-ray", "Ultrasound", "CT & MRI", "Interventional imaging"],
      services: ["X-ray examinations", "Ultrasound scans", "CT and MRI imaging", "Image-guided procedures"],
      facilities: ["Digital X-ray suite", "Ultrasound rooms", "Advanced imaging equipment"],
      doctors: ["amanda-patel"], hours: STANDARD_HOURS
    },
    {
      id: "laboratory", name: "Laboratory Department", short: "Clinical testing and diagnostic services.",
      category: "diagnostics", icon: "bi-clipboard-data",
      photo: "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1200&q=85",
      intro: "Our Laboratory Department performs clinical testing that supports diagnosis, monitoring and treatment, working closely with every other department.",
      specialties: ["Clinical pathology", "Blood testing", "Microbiology", "Diagnostic support"],
      services: ["Blood tests", "Urine and sample testing", "Microbiology services", "Rapid diagnostic support"],
      facilities: ["Modern laboratory benches", "Automated analysers", "Sample collection area"],
      doctors: ["sophia-clark"], hours: STANDARD_HOURS
    }
  ];

  var doctors = window.MediCareDoctors || [];

  function getDepartment(id) {
    return DEPARTMENTS.find(function (d) { return d.id === id; });
  }

  function departmentForDoctor(doctor) {
    var bySpecialty = {
      Cardiology: "Cardiology Department",
      Neurology: "Neurology Department",
      Pediatrics: "Pediatrics Department",
      Dentistry: "Dentistry Department",
      Orthopedics: "Orthopedics Department",
      "General Medicine": "General Medicine Department",
      Dermatology: "Dermatology Department",
      Ophthalmology: "Ophthalmology Department",
      "Obstetrics & Gynecology": "Obstetrics & Gynecology Department",
      "Emergency Medicine": "Emergency Department",
      Radiology: "Radiology Department",
      "Internal Medicine": "General Medicine Department"
    };
    return bySpecialty[doctor.specialty] || "General Medicine Department";
  }

  function departmentCard(dept) {
    var tags = dept.specialties.slice(0, 3).map(function (s) { return "<span>" + s + "</span>"; }).join("");
    return(
      '<div class="col-sm-6 col-lg-4">' +
        '<article class="service-showcase-card department-card h-100">' +
          '<div class="service-showcase-img"><img src="' + dept.photo + '" alt="' + dept.name + '" loading="lazy" /></div>' +
          '<span class="service-showcase-icon"><i class="bi ' + dept.icon + '"></i></span>' +
          '<div class="service-showcase-body">' +
            '<h5>' + dept.name + "</h5>" +
            "<p>" + dept.short + "</p>" +
            '<div class="department-specialties"><small class="text-muted d-block mb-2">MAIN SPECIALTIES</small>' +
              '<div class="expertise-tags">' + tags + "</div></div>" +
            '<div class="doctor-btn-row">' +
              '<a href="department-details.html?id=' + dept.id + '" class="btn-medical">View Department</a>' +
              '<a href="appointment.html?department=' + dept.id + '" class="btn-outline-blue">Book Appointment</a>' +
            "</div>" +
          "</div>" +
        "</article>" +
      "</div>"
    );
  }

  function specialistCard(doctor) {
    return(
      '<div class="col-sm-6 col-lg-4">' +
        '<article class="doctor-directory-card h-100">' +
          '<div class="doctor-photo"><img src="' + doctor.photo + '" alt="' + doctor.name + '" loading="lazy" />' +
            '<span class="doctor-demo-tag">Sample Profile</span></div>' +
          '<div class="doctor-body">' +
            "<h5>" + doctor.name + "</h5>" +
            '<div class="doctor-specialty">' + doctor.specialty + "</div>" +
            '<div class="doctor-qualification"><i class="bi bi-building"></i> ' + departmentForDoctor(doctor) + "</div>" +
            '<div class="doctor-directory-meta"><span><i class="bi bi-briefcase"></i> ' + doctor.experience + " years experience</span></div>" +
            '<a href="doctor-details.html?id=' + doctor.id + '" class="btn-medical mt-2">View Profile</a>' +
          "</div>" +
        "</article>" +
      "</div>"
    );
  }

  /* ---------- Directory page ---------- */
  function initDirectory() {
    var grid = document.getElementById("departmentsGrid");
    if (!grid) return;

    var search = document.getElementById("departmentSearch");
    var category = document.getElementById("departmentCategory");
    var sort = document.getElementById("departmentSort");
    var count = document.getElementById("departmentCount");
    var empty = document.getElementById("noDepartments");
    var clearButtons = document.querySelectorAll(".js-clear-department-filters");

    function render() {
      var query = search ? search.value.trim().toLowerCase() : "";
      var list = DEPARTMENTS.filter(function (dept) {
        return (!query || dept.name.toLowerCase().indexOf(query) !== -1) &&
          (category.value === "all" || dept.category === category.value);
      });

      list.sort(function (a, b) {
        return sort.value === "name-desc" ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name);
      });

      grid.innerHTML = list.map(departmentCard).join("");
      if (count) count.textContent = "Showing " + list.length + " of " + DEPARTMENTS.length + " departments";
      if (empty) empty.classList.toggle("visible", list.length === 0);
    }

    [search, category, sort].forEach(function (el) {
      if (!el) return;
      el.addEventListener(el.tagName === "SELECT" ? "change" : "input", render);
    });

    clearButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        if (search) search.value = "";
        category.value = "all";
        sort.value = "name-asc";
        render();
        if (search) search.focus();
      });
    });

    render();

    var specialists = document.getElementById("departmentSpecialistsGrid");
    if (specialists) specialists.innerHTML = doctors.map(specialistCard).join("");
  }

  /* ---------- Department detail page ---------- */
  function initDetail() {
    var root = document.getElementById("departmentDetailRoot");
    if (!root) return;

    var id = new URLSearchParams(location.search).get("id");
    var dept = getDepartment(id);

    if (!dept) {
      document.title = "Department Not Found | MediCare Hospital";
      document.getElementById("departmentName").textContent = "Department Not Found";
      document.getElementById("departmentShort").textContent = "We could not find that department.";
      document.getElementById("departmentBreadcrumb").textContent = "Department Not Found";
      document.getElementById("departmentIntro").textContent = "Please return to the departments directory to explore our specialties.";
      document.getElementById("departmentPhoto").style.display = "none";
      ["departmentSpecialties", "departmentServices", "departmentFacilities", "departmentSchedule", "departmentDoctorsGrid"].forEach(function (elId) {
        document.getElementById(elId).innerHTML = "";
      });
      document.getElementById("bookDepartmentBtn").href = "appointment.html";
      return;
    }

    document.title = dept.name + " | MediCare Hospital";
    document.getElementById("departmentName").textContent = dept.name;
    document.getElementById("departmentShort").textContent = dept.short;
    document.getElementById("departmentBreadcrumb").textContent = dept.name;
    document.getElementById("departmentIntro").textContent = dept.intro;
    document.getElementById("departmentPhoto").src = dept.photo;
    document.getElementById("departmentPhoto").alt = dept.name;
    document.getElementById("bookDepartmentBtn").href = "appointment.html?department=" + dept.id;

    document.getElementById("departmentSpecialties").innerHTML = dept.specialties.map(function (s) {
      return "<span>" + s + "</span>";
    }).join("");

    function listItems(items) {
      return items.map(function (item) { return '<li><i class="bi bi-check-circle-fill"></i> ' + item + "</li>"; }).join("");
    }
    document.getElementById("departmentServices").innerHTML = listItems(dept.services);
    document.getElementById("departmentFacilities").innerHTML = listItems(dept.facilities);

    document.getElementById("departmentSchedule").innerHTML = dept.hours.map(function (h) {
      return "<li><strong>" + h.day + "</strong><span>" + h.hours + "</span></li>";
    }).join("");

    var deptDoctors = doctors.filter(function (doctor) { return dept.doctors.indexOf(doctor.id) !== -1; });
    document.getElementById("departmentDoctorsGrid").innerHTML = deptDoctors.length
      ? deptDoctors.map(specialistCard).join("")
      : '<p class="text-muted">Doctor assignments for this department are demonstration data.</p>';
  }

  function init() {
    initDirectory();
    initDetail();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
