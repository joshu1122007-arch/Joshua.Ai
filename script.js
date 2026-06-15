/* ============================================
   ANTHONY JOSHUA PORTFOLIO — INTERACTIVE JS
   3D Photo Tilt · Scroll Reveals · Navigation
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ─── 1. Interactive 3D Photo Tilt (Mouse + Touch) ───
  const photoContainer = document.getElementById('photo-container');
  const photoCard = photoContainer?.querySelector('.photo-card');
  const photoShine = photoContainer?.querySelector('.photo-shine');

  if (photoContainer && photoCard) {
    let isInteracting = false;
    let rafId = null;
    let currentRotateX = 0;
    let currentRotateY = 0;
    let targetRotateX = 0;
    let targetRotateY = 0;

    const maxTilt = 20; // degrees

    function updateTilt() {
      // Smooth interpolation
      currentRotateX += (targetRotateX - currentRotateX) * 0.12;
      currentRotateY += (targetRotateY - currentRotateY) * 0.12;

      photoCard.style.transform = 
        `rotateX(${currentRotateX}deg) rotateY(${currentRotateY}deg) scale3d(1.02, 1.02, 1.02)`;

      // Move shine effect
      if (photoShine) {
        const shineX = 50 + (targetRotateY / maxTilt) * 30;
        const shineY = 50 - (targetRotateX / maxTilt) * 30;
        photoShine.style.background = `
          radial-gradient(
            circle at ${shineX}% ${shineY}%,
            rgba(255, 255, 255, 0.15) 0%,
            rgba(255, 255, 255, 0.05) 30%,
            transparent 60%
          )
        `;
      }

      if (isInteracting || Math.abs(currentRotateX - targetRotateX) > 0.01 || Math.abs(currentRotateY - targetRotateY) > 0.01) {
        rafId = requestAnimationFrame(updateTilt);
      }
    }

    function handleInteraction(clientX, clientY) {
      const rect = photoContainer.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = (clientX - centerX) / (rect.width / 2);
      const deltaY = (clientY - centerY) / (rect.height / 2);

      targetRotateY = deltaX * maxTilt;
      targetRotateX = -deltaY * maxTilt;
    }

    function resetTilt() {
      isInteracting = false;
      photoContainer.classList.remove('touching');
      targetRotateX = 0;
      targetRotateY = 0;
      
      // Keep animation running until it settles
      if (!rafId) {
        rafId = requestAnimationFrame(updateTilt);
      }

      // Reset scale with transition
      setTimeout(() => {
        if (!isInteracting) {
          photoCard.style.transform = 
            `rotateX(${currentRotateX}deg) rotateY(${currentRotateY}deg) scale3d(1, 1, 1)`;
        }
      }, 300);
    }

    // Mouse events
    photoContainer.addEventListener('mouseenter', () => {
      isInteracting = true;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateTilt);
    });

    photoContainer.addEventListener('mousemove', (e) => {
      if (isInteracting) handleInteraction(e.clientX, e.clientY);
    });

    photoContainer.addEventListener('mouseleave', resetTilt);

    // Touch events — interactive 3D tilt on touch/drag
    photoContainer.addEventListener('touchstart', (e) => {
      isInteracting = true;
      photoContainer.classList.add('touching');
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateTilt);
      
      const touch = e.touches[0];
      handleInteraction(touch.clientX, touch.clientY);
    }, { passive: true });

    photoContainer.addEventListener('touchmove', (e) => {
      if (isInteracting) {
        const touch = e.touches[0];
        handleInteraction(touch.clientX, touch.clientY);
      }
    }, { passive: true });

    photoContainer.addEventListener('touchend', resetTilt);
    photoContainer.addEventListener('touchcancel', resetTilt);

    // Gyroscope tilt (mobile devices with accelerometer)
    if (window.DeviceOrientationEvent) {
      let useGyro = false;
      
      window.addEventListener('deviceorientation', (e) => {
        if (!isInteracting && e.gamma !== null && e.beta !== null) {
          useGyro = true;
          targetRotateY = Math.max(-maxTilt, Math.min(maxTilt, e.gamma * 0.5));
          targetRotateX = Math.max(-maxTilt, Math.min(maxTilt, (e.beta - 45) * 0.3));
          
          if (!rafId) {
            rafId = requestAnimationFrame(updateTilt);
          }
        }
      });
    }
  }


  // ─── 2. Scroll-based Section Reveal ───
  const revealElements = document.querySelectorAll('.section-reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const delay = entry.target.style.animationDelay || '0s';
        const delayMs = parseFloat(delay) * 1000;
        
        setTimeout(() => {
          entry.target.classList.add('revealed');
        }, delayMs);
        
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach((el) => revealObserver.observe(el));


  // ─── 3. Navbar Scroll Effect ───
  const navbar = document.getElementById('navbar');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
  }, { passive: true });


  // ─── 4. Mobile Menu Toggle ───
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });

    // Close menu on link click
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
      });
    });
  }


  // ─── 5. Smooth Scroll for Nav Links ───
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });


  // ─── 6. Cursor Glow Effect (Desktop) ───
  const cursorGlow = document.createElement('div');
  cursorGlow.classList.add('cursor-glow');
  document.body.appendChild(cursorGlow);

  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateCursor() {
    cursorX += (mouseX - cursorX) * 0.08;
    cursorY += (mouseY - cursorY) * 0.08;
    cursorGlow.style.left = cursorX + 'px';
    cursorGlow.style.top = cursorY + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();


  // ─── 7. Parallax Blobs on Scroll ───
  const blobs = document.querySelectorAll('.blob');
  
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    blobs.forEach((blob, i) => {
      const speed = 0.03 + (i * 0.015);
      blob.style.transform = `translateY(${scrollY * speed}px)`;
    });
  }, { passive: true });


  // ─── 8. Active Nav Highlight ───
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 120;
      if (window.pageYOffset >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.style.color = '';
      if (link.getAttribute('href') === `#${current}`) {
        link.style.color = 'rgba(255, 255, 255, 0.9)';
      }
    });
  }, { passive: true });

});
