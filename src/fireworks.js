/**
 * Fireworks Engine — Canvas-based particle system
 * Generates realistic rocket launches, explosions, trails, and sparkles.
 */

const FireworksEngine = (() => {
  'use strict';

  // --- Constants ---
  const GRAVITY = 0.05;
  const DRAG = 0.98;
  const ROCKET_SPEED = 6;
  const PARTICLE_COUNT_MIN = 80;
  const PARTICLE_COUNT_MAX = 160;
  const PARTICLE_SPEED = 5;
  const PARTICLE_LIFE = 100;
  const TRAIL_LENGTH = 6;
  const SPARKLE_CHANCE = 0.03;
  const AUTO_LAUNCH_INTERVAL = 2200;

  // --- Colour palettes ---
  const PALETTES = [
    // [primary, secondary, sparkle]
    ['#ff0040', '#ff6b8a', '#ffe6eb'],   // Red
    ['#ff6600', '#ffaa44', '#ffeecc'],   // Orange
    ['#ffcc00', '#ffee66', '#ffffcc'],   // Gold
    ['#00cc44', '#66ee88', '#ccffdd'],   // Green
    ['#0066ff', '#66aaff', '#cce0ff'],   // Blue
    ['#8800ff', '#bb66ff', '#e6ccff'],   // Purple
    ['#ff00aa', '#ff66cc', '#ffccf0'],   // Pink
    ['#00dddd', '#66eeee', '#ccffff'],   // Cyan
    ['#ffffff', '#ffdd44', '#ffffff'],   // White-gold
    ['#ff4488', '#ffaa33', '#ffddbb'],   // Sunset
  ];

  // --- Utility ---
  const rand = (min, max) => Math.random() * (max - min) + min;
  const randInt = (min, max) => Math.floor(rand(min, max + 1));
  const pick = (arr) => arr[randInt(0, arr.length - 1)];

  // --- Particle class ---
  class Particle {
    constructor(x, y, vx, vy, colour, life, size, glow) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.colour = colour;
      this.life = life;
      this.maxLife = life;
      this.size = size || 2.5;
      this.glow = glow !== undefined ? glow : true;
      this.trail = [];
      this.alive = true;
    }

    update() {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > TRAIL_LENGTH) this.trail.shift();

      this.vx *= DRAG;
      this.vy *= DRAG;
      this.vy += GRAVITY;
      this.x += this.vx;
      this.y += this.vy;
      this.life--;

      if (this.life <= 0) this.alive = false;
    }

    draw(ctx) {
      const alpha = Math.max(0, this.life / this.maxLife);
      const sizeMul = 0.3 + 0.7 * (this.life / this.maxLife);

      // Trail
      for (let i = 0; i < this.trail.length; i++) {
        const t = (i + 1) / this.trail.length;
        ctx.beginPath();
        ctx.arc(this.trail[i].x, this.trail[i].y, this.size * 0.4 * t * sizeMul, 0, Math.PI * 2);
        ctx.fillStyle = this.colour + Math.floor(t * alpha * 80).toString(16).padStart(2, '0');
        ctx.fill();
      }

      // Glow
      if (this.glow) {
        const glowRadius = this.size * 5 * sizeMul;
        const gradient = ctx.createRadialGradient(
          this.x, this.y, 0,
          this.x, this.y, glowRadius
        );
        gradient.addColorStop(0, this.colour + Math.floor(alpha * 180).toString(16).padStart(2, '0'));
        gradient.addColorStop(1, this.colour + '00');
        ctx.beginPath();
        ctx.arc(this.x, this.y, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      }

      // Core
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * sizeMul, 0, Math.PI * 2);
      ctx.fillStyle = this.colour + Math.floor(alpha * 255).toString(16).padStart(2, '0');
      ctx.fill();
    }
  }

  // --- Rocket class ---
  class Rocket {
    constructor(startX, startY, targetY, palette) {
      this.x = startX;
      this.y = startY;
      this.startX = startX;
      this.targetY = targetY;
      this.palette = palette;
      this.speed = ROCKET_SPEED + rand(-1, 1.5);
      this.angle = -Math.PI / 2 + rand(-0.15, 0.15);
      this.vx = Math.cos(this.angle) * this.speed;
      this.vy = Math.sin(this.angle) * this.speed;
      this.trail = [];
      this.alive = true;
      this.exploded = false;
      this.trailTimer = 0;
    }

    update() {
      // Slight wind drift
      this.vx += rand(-0.02, 0.02);
      this.vy += GRAVITY * 0.3;
      this.x += this.vx;
      this.y += this.vy;

      // Trail spark
      this.trailTimer++;
      if (this.trailTimer % 2 === 0) {
        this.trail.push({ x: this.x, y: this.y });
      }
      if (this.trail.length > 15) this.trail.shift();

      // Check if reached peak
      if (this.vy >= 0 || this.y <= this.targetY) {
        this.explode();
      }
    }

    explode() {
      this.exploded = true;
      this.alive = false;
    }

    draw(ctx) {
      // Trail line
      if (this.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(this.trail[0].x, this.trail[0].y);
        for (let i = 1; i < this.trail.length; i++) {
          ctx.lineTo(this.trail[i].x, this.trail[i].y);
        }
        ctx.strokeStyle = 'rgba(255, 255, 200, 0.6)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Rocket head glow
      const gradient = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, 8
      );
      gradient.addColorStop(0, 'rgba(255, 255, 220, 0.9)');
      gradient.addColorStop(1, 'rgba(255, 200, 100, 0)');
      ctx.beginPath();
      ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Core
      ctx.beginPath();
      ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = '#fffbe6';
      ctx.fill();
    }
  }

  // --- Main Engine ---
  class Engine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.rockets = [];
      this.sparkles = [];
      this.running = false;
      this.autoLaunchId = null;
      this.mouseX = canvas.width / 2;
      this.mouseY = canvas.height / 2;

      this.resize();
      this.bindEvents();
    }

    resize() {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }

    bindEvents() {
      window.addEventListener('resize', () => this.resize());
      this.canvas.addEventListener('click', (e) => {
        this.launchRocket(e.clientX, e.clientY);
      });
      this.canvas.addEventListener('mousemove', (e) => {
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
      });
    }

    launchRocket(targetX, targetY) {
      if (!this.running) return;
      const startX = rand(targetX - 60, targetX + 60);
      const startY = this.canvas.height + 10;
      const palette = pick(PALETTES);
      const rocket = new Rocket(startX, startY, targetY, palette);
      this.rockets.push(rocket);
    }

    explodeRocket(rocket) {
      const { x, y, palette } = rocket;
      const count = randInt(PARTICLE_COUNT_MIN, PARTICLE_COUNT_MAX);
      const type = Math.random();

      if (type < 0.3) {
        // Ring burst
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count;
          const speed = rand(PARTICLE_SPEED * 0.6, PARTICLE_SPEED * 1.4);
          const vx = Math.cos(angle) * speed;
          const vy = Math.sin(angle) * speed;
          const p = new Particle(x, y, vx, vy, pick(palette), randInt(60, PARTICLE_LIFE), rand(1.5, 3.5));
          this.particles.push(p);
        }
      } else if (type < 0.6) {
        // Willow (falling sparks)
        for (let i = 0; i < count; i++) {
          const angle = rand(0, Math.PI * 2);
          const speed = rand(PARTICLE_SPEED * 0.3, PARTICLE_SPEED * 0.9);
          const vx = Math.cos(angle) * speed;
          const vy = rand(-2, 0.5);
          const p = new Particle(x, y, vx, vy, pick(palette), randInt(90, 130), rand(1.5, 3));
          this.particles.push(p);
        }
      } else if (type < 0.85) {
        // Double ring
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count;
          const ring = i % 2 === 0 ? 1 : 0.55;
          const speed = rand(PARTICLE_SPEED * 0.7, PARTICLE_SPEED * 1.3) * ring;
          const vx = Math.cos(angle) * speed;
          const vy = Math.sin(angle) * speed;
          const p = new Particle(x, y, vx, vy, pick(palette), randInt(60, PARTICLE_LIFE), rand(1.5, 3.5));
          this.particles.push(p);
        }
      } else {
        // Crackle (short-lived with many sparkles)
        for (let i = 0; i < count; i++) {
          const angle = rand(0, Math.PI * 2);
          const speed = rand(PARTICLE_SPEED * 0.4, PARTICLE_SPEED * 1.6);
          const vx = Math.cos(angle) * speed;
          const vy = Math.sin(angle) * speed;
          const life = randInt(30, 60);
          const p = new Particle(x, y, vx, vy, pick(palette), life, rand(2, 4), true);
          this.particles.push(p);
        }
      }

      // Add sparkles
      for (let i = 0; i < randInt(5, 12); i++) {
        this.sparkles.push({
          x: x + rand(-30, 30),
          y: y + rand(-30, 30),
          vx: rand(-0.5, 0.5),
          vy: rand(-0.8, 0.2),
          life: randInt(15, 35),
          maxLife: 35,
          size: rand(0.5, 1.5),
        });
      }
    }

    update() {
      // Update rockets
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.update();
        if (r.exploded) {
          this.explodeRocket(r);
          this.rockets.splice(i, 1);
        } else if (!r.alive) {
          this.rockets.splice(i, 1);
        }
      }

      // Update particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        this.particles[i].update();
        if (!this.particles[i].alive) {
          this.particles.splice(i, 1);
        }
      }

      // Update sparkles
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.02;
        s.life--;
        if (s.life <= 0) {
          this.sparkles.splice(i, 1);
        }
      }
    }

    draw() {
      const ctx = this.ctx;

      // Dark gradient sky
      const grad = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
      grad.addColorStop(0, '#0a0a1a');
      grad.addColorStop(0.4, '#14142e');
      grad.addColorStop(0.7, '#1a1a3e');
      grad.addColorStop(1, '#0d0d20');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      // Distant city silhouette
      ctx.fillStyle = 'rgba(15, 15, 35, 0.5)';
      ctx.beginPath();
      ctx.moveTo(0, this.canvas.height);
      for (let x = 0; x <= this.canvas.width; x += 30) {
        const h = this.canvas.height - 40 - Math.sin(x * 0.003) * 20 - Math.sin(x * 0.007) * 15 - Math.sin(x * 0.015) * 8;
        ctx.lineTo(x, h);
      }
      ctx.lineTo(this.canvas.width, this.canvas.height);
      ctx.closePath();
      ctx.fill();

      // Window lights
      for (let x = 0; x < this.canvas.width; x += randInt(30, 60)) {
        const baseH = this.canvas.height - 40 - Math.sin(x * 0.003) * 20 - Math.sin(x * 0.007) * 15 - Math.sin(x * 0.015) * 8;
        for (let wy = baseH - 10; wy > baseH - 50; wy -= 12) {
          if (Math.random() > 0.4) {
            ctx.fillStyle = `rgba(255, 200, 100, ${rand(0.1, 0.5)})`;
            ctx.fillRect(x + randInt(2, 15), wy + randInt(2, 8), 5, 4);
          }
        }
      }

      // Stars
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      for (let i = 0; i < 60; i++) {
        const sx = (i * 73 + 17) % this.canvas.width;
        const sy = (i * 47 + 31) % (this.canvas.height * 0.5);
        const ss = 0.5 + (i % 3) * 0.3;
        ctx.globalAlpha = 0.3 + (i % 5) * 0.12;
        ctx.beginPath();
        ctx.arc(sx, sy, ss, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Draw rockets
      this.rockets.forEach(r => r.draw(ctx));

      // Draw particles
      this.particles.forEach(p => p.draw(ctx));

      // Draw sparkles
      this.sparkles.forEach(s => {
        const alpha = s.life / s.maxLife;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 200, ${alpha * 0.8})`;
        ctx.fill();
      });

      // Hint text
      if (this.particles.length === 0 && this.rockets.length === 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.font = '16px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Click anywhere to launch fireworks', this.canvas.width / 2, this.canvas.height - 30);
      }
    }

    autoLaunch() {
      const x = rand(this.canvas.width * 0.1, this.canvas.width * 0.9);
      const y = rand(this.canvas.height * 0.1, this.canvas.height * 0.5);
      this.launchRocket(x, y);

      // Sometimes launch 2-3 at once
      if (Math.random() > 0.6) {
        setTimeout(() => {
          this.launchRocket(
            rand(this.canvas.width * 0.1, this.canvas.width * 0.9),
            rand(this.canvas.height * 0.1, this.canvas.height * 0.5)
          );
        }, rand(100, 400));
      }
    }

    loop() {
      if (!this.running) return;
      this.update();
      this.draw();
      requestAnimationFrame(() => this.loop());
    }

    start() {
      this.running = true;
      this.loop();
      this.autoLaunch();

      this.autoLaunchId = setInterval(() => {
        this.autoLaunch();
      }, AUTO_LAUNCH_INTERVAL + rand(-800, 800));
    }

    stop() {
      this.running = false;
      if (this.autoLaunchId) {
        clearInterval(this.autoLaunchId);
        this.autoLaunchId = null;
      }
    }
  }

  // --- Public API ---
  return { Engine, PALETTES };
})();
