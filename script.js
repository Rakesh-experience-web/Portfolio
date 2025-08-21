// Background particle grid with subtle parallax
(function(){
  const canvas = document.getElementById('bg');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let width, height, dpr;
  const points = [];
  let spacing = 44; // grid spacing
  const jitter = 8;
  let mouseX = 0, mouseY = 0;

  function resize(){
    dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    width = window.innerWidth;
    height = window.innerHeight;
    spacing = width <= 480 ? 56 : (width <= 720 ? 50 : 44);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    buildGrid();
  }

  function buildGrid(){
    points.length = 0;
    const cols = Math.ceil(width / spacing) + 2;
    const rows = Math.ceil(height / spacing) + 2;
    for(let y=0; y<rows; y++){
      for(let x=0; x<cols; x++){
        const px = x*spacing + (Math.random()*jitter - jitter/2);
        const py = y*spacing + (Math.random()*jitter - jitter/2);
        points.push({x:px, y:py, bx:px, by:py});
      }
    }
  }

  function draw(){
    ctx.clearRect(0,0,width,height);
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.fillStyle = 'rgba(255,255,255,0.12)';

    // parallax offset
    const ox = (mouseX - width/2) * 0.005;
    const oy = (mouseY - height/2) * 0.005;

    for(let i=0;i<points.length;i++){
      const p = points[i];
      const dx = p.bx - width/2;
      const dy = p.by - height/2;
      p.x = p.bx + dx*0.02 + ox*8;
      p.y = p.by + dy*0.02 + oy*8;
    }

    // draw points
    for(let i=0;i<points.length;i++){
      const p = points[i];
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.1, 0, Math.PI*2);
      ctx.fill();
    }

    // draw lightweight connections to nearest neighbors
    const cols = Math.ceil(width / spacing) + 2;
    for(let i=0;i<points.length;i++){
      const isRight = i+1;
      const isDown = i+cols;
      if(isRight % cols !== 0 && points[isRight]){
        const a = points[i], b = points[isRight];
        ctx.beginPath();
        ctx.moveTo(a.x,a.y);
        ctx.lineTo(b.x,b.y);
        ctx.stroke();
      }
      if(points[isDown]){
        const a = points[i], b = points[isDown];
        ctx.beginPath();
        ctx.moveTo(a.x,a.y);
        ctx.lineTo(b.x,b.y);
        ctx.stroke();
      }
    }
    ctx.restore();
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e)=>{ mouseX = e.clientX; mouseY = e.clientY; });
  resize();
  draw();
})();

// Intersection observer for reveal animations
(function(){
  const observer = new IntersectionObserver((entries)=>{
    for(const entry of entries){
      if(entry.isIntersecting){
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }
  }, {threshold:0.12});
  document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
})();

// Year
document.getElementById('year').textContent = new Date().getFullYear();

// Header behavior: solid background after scroll + active link highlight
(function(){
  const header = document.querySelector('.site-header');
  const links = Array.from(document.querySelectorAll('.site-nav a'));
  const targets = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  function onScroll(){
    const y = window.scrollY || window.pageYOffset;
    if(y > 12){ header.classList.add('is-solid'); } else { header.classList.remove('is-solid'); }

    let activeIndex = -1;
    for(let i=0;i<targets.length;i++){
      const rect = targets[i].getBoundingClientRect();
      if(rect.top <= 120 && rect.bottom > 120){ activeIndex = i; break; }
    }
    links.forEach((lnk,idx)=>{
      if(idx === activeIndex){ lnk.classList.add('active'); } else { lnk.classList.remove('active'); }
    });
  }

  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('load', onScroll);

  // performance hint for orbiting nodes
  document.querySelectorAll('.ring').forEach(r=>{ r.style.willChange = 'transform'; });
})();

// Populate 3D sphere layers
(function(){
  const sphere = document.getElementById('sphere');
  if(!sphere) return;
  const total = 32;
  const full = 360;
  for(let n=1;n<=total;n++){
    const el = document.createElement('i');
    const deg = (full/total)*n;
    if(n < total/2){
      el.style.transform = `rotateY(${deg}deg)`;
    } else {
      el.style.transform = `rotateX(${deg}deg)`;
    }
    sphere.appendChild(el);
  }
})();

// Mobile nav: hamburger toggle and responsive behavior
(function(){
  const header = document.querySelector('.site-header');
  const toggleBtn = document.querySelector('.menu-toggle');
  const nav = document.getElementById('primary-nav');
  if(!header || !toggleBtn || !nav) return;

  function closeMenu(){
    header.classList.remove('nav-open');
    toggleBtn.setAttribute('aria-expanded', 'false');
  }

  function openMenu(){
    header.classList.add('nav-open');
    toggleBtn.setAttribute('aria-expanded', 'true');
  }

  toggleBtn.addEventListener('click', ()=>{
    const isOpen = header.classList.contains('nav-open');
    if(isOpen){ closeMenu(); } else { openMenu(); }
  });

  // Close on link click
  nav.querySelectorAll('a').forEach(a=>{
    a.addEventListener('click', ()=>{ closeMenu(); });
  });

  // Close when clicking outside
  document.addEventListener('click', (e)=>{
    if(!header.classList.contains('nav-open')) return;
    if(e.target === toggleBtn || header.contains(e.target)) return;
    closeMenu();
  });

  // Reset on resize to desktop
  window.addEventListener('resize', ()=>{
    if(window.innerWidth > 720){ closeMenu(); }
  });
})();


