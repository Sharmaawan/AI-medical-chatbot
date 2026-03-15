import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Heart, Stethoscope, Activity, Pill, Thermometer, Shield } from 'lucide-react';

const MedicalBackground = ({ darkMode = false }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Medical symbols and particles
    class MedicalParticle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.3;
        this.vy = (Math.random() - 0.5) * 0.3;
        this.size = Math.random() * 3 + 2;
        this.opacity = Math.random() * 0.3 + 0.1;
        this.type = Math.floor(Math.random() * 4); // 0: circle, 1: cross, 2: plus, 3: heart
        this.rotation = 0;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02;

        // Enhanced medical color palette with brighter highlights
        const colors = darkMode
          ? ['#60A5FA', '#34D399', '#FBBF24', '#F87171', '#A78BFA', '#06B6D4', '#EC4899', '#84CC16']
          : ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;

        // Wrap around edges
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;

        // Subtle pulsing
        this.opacity += Math.sin(Date.now() * 0.001 + this.x * 0.01) * 0.005;
        this.opacity = Math.max(0.05, Math.min(0.4, this.opacity));
      }

      draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        switch (this.type) {
          case 0: // Circle (representing cells or molecules)
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.stroke();
            break;

          case 1: // Cross (medical cross)
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-this.size, 0);
            ctx.lineTo(this.size, 0);
            ctx.moveTo(0, -this.size);
            ctx.lineTo(0, this.size);
            ctx.stroke();
            break;

          case 2: // Plus (medical plus)
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-this.size, 0);
            ctx.lineTo(this.size, 0);
            ctx.moveTo(0, -this.size);
            ctx.lineTo(0, this.size);
            ctx.stroke();
            break;

          case 3: // Heart (health symbol)
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.moveTo(0, this.size * 0.3);
            ctx.bezierCurveTo(-this.size * 0.3, -this.size * 0.3, -this.size, this.size * 0.1, 0, this.size);
            ctx.bezierCurveTo(this.size, this.size * 0.1, this.size * 0.3, -this.size * 0.3, 0, this.size * 0.3);
            ctx.fill();
            break;
        }

        ctx.restore();
      }
    }

    // Create particles
    const particles = [];
    const particleCount = Math.min(60, Math.floor((canvas.width * canvas.height) / 12000));

    for (let i = 0; i < particleCount; i++) {
      particles.push(new MedicalParticle());
    }

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach(particle => {
        particle.update();
        particle.draw();
      });

      // Draw connections between nearby particles
      particles.forEach((particle, i) => {
        particles.slice(i + 1).forEach(otherParticle => {
          const dx = particle.x - otherParticle.x;
          const dy = particle.y - otherParticle.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 80) {
            ctx.save();
            ctx.globalAlpha = (80 - distance) / 80 * 0.1;
            ctx.strokeStyle = particle.color;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(otherParticle.x, otherParticle.y);
            ctx.stroke();
            ctx.restore();
          }
        });
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [darkMode]);

  return (
    <>
      {/* Animated Canvas Background */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-0"
        style={{ background: 'transparent' }}
      />

      {/* Floating Medical Icons */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <motion.div
          className="absolute top-20 left-10"
          animate={{
            y: [0, -20, 0],
            rotate: [0, 5, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Heart className={`w-8 h-8 ${darkMode ? 'text-blue-300 neon-glow' : 'text-blue-500'} opacity-30`} />
        </motion.div>

        <motion.div
          className="absolute top-40 right-20"
          animate={{
            y: [0, 15, 0],
            rotate: [0, -3, 0],
          }}
          transition={{
            duration: 3.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
        >
          <Stethoscope className={`w-6 h-6 ${darkMode ? 'text-green-300 neon-glow-green' : 'text-green-500'} opacity-25`} />
        </motion.div>

        <motion.div
          className="absolute bottom-32 left-20"
          animate={{
            y: [0, -25, 0],
            x: [0, 5, 0],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5
          }}
        >
          <Activity className={`w-7 h-7 ${darkMode ? 'text-purple-300 neon-glow-purple' : 'text-purple-500'} opacity-30`} />
        </motion.div>

        <motion.div
          className="absolute bottom-20 right-32"
          animate={{
            y: [0, 20, 0],
            rotate: [0, 10, 0],
          }}
          transition={{
            duration: 4.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        >
          <Pill className={`w-5 h-5 ${darkMode ? 'text-cyan-300 neon-glow' : 'text-yellow-500'} opacity-25`} />
        </motion.div>

        <motion.div
          className="absolute top-1/2 left-1/4"
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1.5
          }}
        >
          <Shield className={`w-6 h-6 ${darkMode ? 'text-indigo-300 neon-glow-purple' : 'text-indigo-500'} opacity-20`} />
        </motion.div>

        <motion.div
          className="absolute top-3/4 right-1/4"
          animate={{
            y: [0, -15, 0],
            x: [0, -5, 0],
          }}
          transition={{
            duration: 4.2,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.8
          }}
        >
          <Thermometer className={`w-6 h-6 ${darkMode ? 'text-pink-300 neon-glow' : 'text-red-500'} opacity-25`} />
        </motion.div>
      </div>

      {/* Subtle Medical Pattern Overlay */}
      <div
        className={`fixed inset-0 pointer-events-none z-0 opacity-5 ${darkMode ? 'bg-gradient-to-br from-blue-900/20 to-purple-900/20' : 'bg-gradient-to-br from-blue-100/30 to-purple-100/30'}`}
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />
    </>
  );
};

export default MedicalBackground;