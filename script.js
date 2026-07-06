/* ==========================================================================
   Deepika Prajapat - Portfolio Interactive JS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // --- Initialize Lucide Icons ---
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // --- Preloader System ---
  const preloader = document.getElementById('preloader');
  const loaderBar = document.getElementById('loader-bar');
  const loaderNumber = document.getElementById('loader-number');
  
  let loadProgress = 0;
  const loadInterval = setInterval(() => {
    loadProgress += Math.floor(Math.random() * 8) + 2;
    if (loadProgress >= 100) {
      loadProgress = 100;
      clearInterval(loadInterval);
      setTimeout(() => {
        preloader.classList.add('loaded');
        document.body.style.overflow = 'initial';
        triggerInitialAnimations();
      }, 500);
    }
    loaderBar.style.width = `${loadProgress}%`;
    loaderNumber.textContent = `${loadProgress.toString().padStart(2, '0')}%`;
  }, 40);

  function triggerInitialAnimations() {
    // Reveal hero elements
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) heroContent.style.opacity = '1';
  }


  // --- Custom Cursor with LERP (Linear Interpolation) ---
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;
  
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  
  if (!isTouchDevice) {
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      // Update mouse glow css variables on mouse move
      document.body.style.setProperty('--mouse-x', `${e.clientX}px`);
      document.body.style.setProperty('--mouse-y', `${e.clientY}px`);
    });

    const updateCursor = () => {
      // Direct placement for dot
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
      
      // Lerp for trailing ring
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      
      requestAnimationFrame(updateCursor);
    };
    
    requestAnimationFrame(updateCursor);
    
    // Add hover triggers on interactive elements
    const clickables = document.querySelectorAll('a, button, .glass-card, .mobile-nav-toggle, input, textarea, #resume-preview-box, .lightbox-close, .lightbox-nav');
    clickables.forEach(item => {
      item.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      item.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  } else {
    // Hide cursor elements completely on touch screens
    cursorDot.style.display = 'none';
    cursorRing.style.display = 'none';
  }


  // --- Floating Background Canvas Particles ---
  const canvas = document.getElementById('canvas-particles');
  const ctx = canvas.getContext('2d');
  
  let particles = [];
  const particleCount = 45;
  
  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.radius = Math.random() * 2 + 1;
      this.color = Math.random() > 0.5 ? 'rgba(108, 99, 255, 0.2)' : 'rgba(0, 212, 255, 0.2)';
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      // Bounce off walls
      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

      // Mouse interactive repelling
      const dx = mouseX - this.x;
      const dy = mouseY - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 100 && !isTouchDevice) {
        const force = (100 - dist) / 100;
        this.x -= (dx / dist) * force * 2;
        this.y -= (dy / dist) * force * 2;
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }

  const initParticles = () => {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }
  };
  initParticles();

  const animateParticles = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Update and draw particles
    particles.forEach(p => {
      p.update();
      p.draw();
    });

    // Draw connecting lines between close particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        
        if (dist < 90) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(108, 99, 255, ${0.1 * (1 - dist/90)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    
    requestAnimationFrame(animateParticles);
  };
  animateParticles();


  // --- Header Navigation Scroll Effects ---
  const header = document.getElementById('header');
  let lastScrollY = window.scrollY;

  window.addEventListener('scroll', () => {
    // Sticky Glassmorphism Header toggle
    if (window.scrollY > 50) {
      header.classList.add('header-scrolled');
    } else {
      header.classList.remove('header-scrolled');
    }

    // Hide/Show Navbar on Scroll Down/Up
    if (window.scrollY > lastScrollY && window.scrollY > 200) {
      header.classList.add('header-hidden');
    } else {
      header.classList.remove('header-hidden');
    }
    lastScrollY = window.scrollY;

    // Scroll Progress bar percentage
    const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPercent = (window.scrollY / windowHeight) * 100;
    document.getElementById('scroll-progress').style.width = `${scrollPercent}%`;
  });


  // --- Hamburger Mobile Navigation ---
  const mobileNavToggle = document.getElementById('mobile-nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  mobileNavToggle.addEventListener('click', () => {
    mobileNavToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileNavToggle.classList.remove('active');
      navMenu.classList.remove('active');
    });
  });


  // --- Typewriter Effect ---
  const typewriterElement = document.getElementById('typewriter');
  const professions = [
    'MBA Student',
    'Digital Marketing Enthusiast',
    'SEO Intern',
    'AI Tools Explorer',
    'Certified Yoga Instructor',
    'Sports Achiever'
  ];
  
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function typeEffect() {
    const currentWord = professions[wordIndex];
    
    if (isDeleting) {
      typewriterElement.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typewriterElement.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
    }

    let typeSpeed = isDeleting ? 40 : 100;

    if (!isDeleting && charIndex === currentWord.length) {
      typeSpeed = 2000; // Delay when finished writing
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % professions.length;
      typeSpeed = 500; // Delay before starting next word
    }

    setTimeout(typeEffect, typeSpeed);
  }
  
  // Start the typewriter loop
  setTimeout(typeEffect, 1000);


  // --- Intersection Observer for Scroll Reveals & Skill Meters ---
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // If it's the timeline section, animate the timeline path
        if (entry.target.id === 'timeline') {
          animateTimelineProgress();
        }
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));


  // --- Intersection Observer for Active Nav Highlight (Scroll Spy) ---
  const sections = document.querySelectorAll('section');
  const scrollSpyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, {
    threshold: 0.4,
    rootMargin: '-80px 0px -40% 0px'
  });

  sections.forEach(sec => scrollSpyObserver.observe(sec));


  // --- Circular Progress Skills Animation ---
  const skillsSection = document.getElementById('skills');
  const skillCircles = document.querySelectorAll('.radial-progress-svg');
  let skillsAnimated = false;

  const animateSkillCircles = () => {
    skillCircles.forEach(svg => {
      const targetVal = parseInt(svg.getAttribute('data-skill-val'));
      const valCircle = svg.querySelector('.radial-val-circle');
      const percentText = svg.querySelector('.skill-circle-percent');
      
      // Calculate circle circumference
      // r = 40 => circumference = 2 * PI * 40 = 251.2
      const circumference = 251.2;
      valCircle.style.strokeDasharray = circumference;
      
      // Counter animation for percent text
      let currentVal = 0;
      const incrementTime = 1500 / targetVal; // Animate over 1.5 seconds
      
      const counterInterval = setInterval(() => {
        currentVal++;
        if (currentVal >= targetVal) {
          currentVal = targetVal;
          clearInterval(counterInterval);
        }
        percentText.textContent = `${currentVal}%`;
        const offset = circumference - (circumference * currentVal) / 100;
        valCircle.style.strokeDashoffset = offset;
      }, incrementTime);
    });
  };

  const skillsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !skillsAnimated) {
        animateSkillCircles();
        skillsAnimated = true;
      }
    });
  }, { threshold: 0.25 });

  if (skillsSection) skillsObserver.observe(skillsSection);


  // --- Counter Animations for Achievements ---
  const sportsSection = document.getElementById('sports');
  const counters = document.querySelectorAll('.counter');
  let countersAnimated = false;

  const animateCounters = () => {
    counters.forEach(counter => {
      const target = +counter.getAttribute('data-target');
      let count = 0;
      const speed = 1000 / target; // animate within 1s

      const updateCount = () => {
        count++;
        if (count < target) {
          counter.innerText = count;
          setTimeout(updateCount, speed);
        } else {
          counter.innerText = target;
        }
      };
      updateCount();
    });
  };

  const sportsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !countersAnimated) {
        animateCounters();
        countersAnimated = true;
      }
    });
  }, { threshold: 0.25 });

  if (sportsSection) sportsObserver.observe(sportsSection);


  // --- Vertical Timeline Growth Logic ---
  const timelineProgress = document.getElementById('timeline-progress');
  const timelineWrapper = document.querySelector('.timeline-wrapper');

  function animateTimelineProgress() {
    window.addEventListener('scroll', () => {
      if (!timelineWrapper || !timelineProgress) return;
      
      const timelineRect = timelineWrapper.getBoundingClientRect();
      const timelineHeight = timelineWrapper.clientHeight;
      
      // Calculate how much of the timeline has crossed the middle of viewport
      const viewportMid = window.innerHeight * 0.75;
      const relativeTop = viewportMid - timelineRect.top;
      
      let scrollProgress = (relativeTop / timelineHeight) * 100;
      scrollProgress = Math.max(0, Math.min(100, scrollProgress));
      
      timelineProgress.style.height = `${scrollProgress}%`;
      
      // Add active state to timeline nodes that are passed
      const timelineItems = document.querySelectorAll('.timeline-item');
      timelineItems.forEach(item => {
        const itemRect = item.getBoundingClientRect();
        if (itemRect.top < viewportMid) {
          item.classList.add('active');
        } else {
          item.classList.remove('active');
        }
      });
    });
  }


  // --- Clipboard Copy Button for Email ---
  const copyBtn = document.getElementById('email-copy-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const emailText = 'prajapatdeep30@gmail.com';
      navigator.clipboard.writeText(emailText).then(() => {
        copyBtn.textContent = 'Copied!';
        copyBtn.style.background = 'var(--accent-cyan)';
        copyBtn.style.color = 'var(--bg-primary)';
        
        setTimeout(() => {
          copyBtn.textContent = 'Copy';
          copyBtn.style.background = 'rgba(255, 255, 255, 0.05)';
          copyBtn.style.color = 'var(--accent-cyan)';
        }, 2000);
      });
    });
  }


  // --- Contact Form Submission Handling ---
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const nameVal = document.getElementById('form-name').value.trim();
      const emailVal = document.getElementById('form-email').value.trim();
      const subjectVal = document.getElementById('form-subject').value.trim();
      const messageVal = document.getElementById('form-message').value.trim();
      
      // Simple validation checking
      if (!nameVal || !emailVal || !subjectVal || !messageVal) {
        showStatus('Please fill in all the form fields.', 'error');
        return;
      }
      
      if (!validateEmail(emailVal)) {
        showStatus('Please enter a valid email address.', 'error');
        return;
      }

      // Mock Form Submit Transition
      showStatus('Securing connection and sending message...', '');
      
      setTimeout(() => {
        showStatus('Message successfully sent! I will get back to you shortly.', 'success');
        contactForm.reset();
        
        // Remove label floats manually after reset
        document.querySelectorAll('.form-input').forEach(input => {
          input.value = '';
        });
      }, 1500);
    });
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function showStatus(msg, statusClass) {
    formStatus.textContent = msg;
    formStatus.className = 'form-status'; // Reset
    if (statusClass) {
      formStatus.classList.add(statusClass);
    }
  }


  // --- Smooth Scroll for Internal Anchors ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      e.preventDefault();
      const targetElement = document.querySelector(targetId);
      
      if (targetElement) {
        const headerOffset = 80;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });


  // --- Back to Top Trigger ---
  const backToTopBtn = document.getElementById('back-to-top');
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTopBtn.classList.add('show');
    } else {
      backToTopBtn.classList.remove('show');
    }
  });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });


  // --- Magnetic Buttons Effect ---
  if (!isTouchDevice) {
    const magneticBtns = document.querySelectorAll('.btn-magnetic');
    
    magneticBtns.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        // Calculate offsets relative to the element center
        const x = e.clientX - rect.left - (rect.width / 2);
        const y = e.clientY - rect.top - (rect.height / 2);
        
        // Translate button position slightly towards cursor
        btn.style.transform = `translate(${x * 0.35}px, ${y * 0.35}px)`;
      });
      
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0px, 0px)';
      });
    });
  }


  // --- 3D Glassmorphism Cards Tilt Effect ---
  if (!isTouchDevice) {
    const glassCards = document.querySelectorAll('.glass-card');
    
    glassCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        // Calculate coordinates relative to center of card
        const x = e.clientX - rect.left - (rect.width / 2);
        const y = e.clientY - rect.top - (rect.height / 2);
        
        // Map values: Max rotation 8 degrees
        const rotX = -(y / (rect.height / 2)) * 6;
        const rotY = (x / (rect.width / 2)) * 6;
        
        card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-5px)`;
      });
      
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      });
    });
  }

  // --- Premium Lightbox Modal for Resume Viewer ---
  const lightbox = document.getElementById('resume-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const closeBtn = document.getElementById('lightbox-close-btn');
  const zoomInBtn = document.getElementById('zoom-in-btn');
  const zoomOutBtn = document.getElementById('zoom-out-btn');
  const zoomResetBtn = document.getElementById('zoom-reset-btn');
  const prevBtn = document.getElementById('lightbox-prev-btn');
  const nextBtn = document.getElementById('lightbox-next-btn');

  let currentZoom = 1;
  const zoomStep = 0.25;
  const maxZoom = 3;
  const minZoom = 0.5;

  // Track pages (supports multiple pages in correct order)
  const resumePages = [
    'assets/public/Deepika_Prajapat_Resume.jpg'
  ];
  let currentPageIndex = 0;

  function openLightbox(pageIndex = 0) {
    if (!lightbox) return;
    currentPageIndex = pageIndex;
    updateLightboxImage();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden'; // Lock background scroll
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    document.body.style.overflow = 'initial'; // Restore scroll
    resetZoom();
  }

  function updateLightboxImage() {
    if (!lightboxImg) return;
    lightboxImg.src = resumePages[currentPageIndex];
    resetZoom();
    
    // Hide/show navigation buttons based on pages
    if (resumePages.length <= 1) {
      if (prevBtn) prevBtn.style.display = 'none';
      if (nextBtn) nextBtn.style.display = 'none';
    } else {
      if (prevBtn) prevBtn.style.display = currentPageIndex === 0 ? 'none' : 'flex';
      if (nextBtn) nextBtn.style.display = currentPageIndex === resumePages.length - 1 ? 'none' : 'flex';
    }
  }

  function zoomIn() {
    if (currentZoom < maxZoom) {
      currentZoom += zoomStep;
      applyZoom();
    }
  }

  function zoomOut() {
    if (currentZoom > minZoom) {
      currentZoom -= zoomStep;
      applyZoom();
    }
  }

  function resetZoom() {
    currentZoom = 1;
    applyZoom();
  }

  function applyZoom() {
    if (lightboxImg) {
      lightboxImg.style.transform = `scale(${currentZoom})`;
    }
  }

  // Bind click events to triggers
  const viewTriggers = [
    'nav-resume-trigger',
    'hero-resume-trigger',
    'resume-view-btn',
    'preview-open-lightbox-btn',
    'resume-preview-overlay-btn',
    'resume-preview-box',
    'contact-resume-trigger',
    'footer-resume-trigger'
  ];

  viewTriggers.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.style.cursor = 'pointer';
      el.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openLightbox(0);
      });
    }
  });

  // Event Listeners for controls
  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (zoomInBtn) zoomInBtn.addEventListener('click', zoomIn);
  if (zoomOutBtn) zoomOutBtn.addEventListener('click', zoomOut);
  if (zoomResetBtn) zoomResetBtn.addEventListener('click', resetZoom);

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (currentPageIndex > 0) {
        currentPageIndex--;
        updateLightboxImage();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (currentPageIndex < resumePages.length - 1) {
        currentPageIndex++;
        updateLightboxImage();
      }
    });
  }

  // Close lightbox if clicking outside the image container
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-content-wrapper')) {
        closeLightbox();
      }
    });
  }

  // Close lightbox on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });

  // Initialize Lucide icons on any dynamically injected/copied elements
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

});


