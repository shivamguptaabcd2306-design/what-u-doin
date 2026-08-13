(function () {
  "use strict";

  var heartsContainer = document.getElementById("hearts-container");
  var sparklesContainer = document.getElementById("sparkles-container");
  var canvas = document.getElementById("confetti-canvas");

  var heartEmojis = ["💕", "💖", "💗", "💝", "❤️", "🩷", "✨"];

  function createFloatingHearts() {
    if (!heartsContainer) return;

    for (var i = 0; i < 14; i++) {
      var heart = document.createElement("span");
      heart.className = "floating-heart";
      heart.textContent = heartEmojis[i % heartEmojis.length];
      heart.style.left = Math.random() * 100 + "%";
      heart.style.setProperty("--delay", Math.random() * 6 + "s");
      heart.style.setProperty("--duration", 4 + Math.random() * 4 + "s");
      heart.style.setProperty("--spin", (Math.random() * 60 - 30) + "deg");
      heart.style.fontSize = 0.9 + Math.random() * 1.2 + "rem";
      heartsContainer.appendChild(heart);
    }
  }

  function createSparkles() {
    if (!sparklesContainer) return;

    for (var i = 0; i < 20; i++) {
      var sparkle = document.createElement("span");
      sparkle.className = "sparkle-particle";
      sparkle.style.left = Math.random() * 100 + "%";
      sparkle.style.top = Math.random() * 100 + "%";
      sparkle.style.setProperty("--delay", Math.random() * 3 + "s");
      sparkle.style.setProperty("--duration", 1 + Math.random() * 1.5 + "s");
      sparklesContainer.appendChild(sparkle);
    }
  }

  function initConfetti() {
    if (!canvas) return;

    var ctx = canvas.getContext("2d");
    var particles = [];
    var colors = ["#ff9ec4", "#c9a8ff", "#8ecfff", "#ffb899", "#fff9f2", "#ffd6e8"];
    var animId;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function spawnParticle() {
      return {
        x: Math.random() * canvas.width,
        y: -10,
        size: 4 + Math.random() * 6,
        speedY: 1.2 + Math.random() * 2.5,
        speedX: (Math.random() - 0.5) * 1.5,
        rotation: Math.random() * 360,
        spin: (Math.random() - 0.5) * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: 0.6 + Math.random() * 0.4,
        shape: Math.random() > 0.5 ? "rect" : "circle",
      };
    }

    for (var i = 0; i < 55; i++) {
      var p = spawnParticle();
      p.y = Math.random() * canvas.height;
      particles.push(p);
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (var i = 0; i < particles.length; i++) {
        var pt = particles[i];
        pt.y += pt.speedY;
        pt.x += pt.speedX;
        pt.rotation += pt.spin;

        if (pt.y > canvas.height + 20) {
          particles[i] = spawnParticle();
          continue;
        }

        ctx.save();
        ctx.globalAlpha = pt.opacity;
        ctx.fillStyle = pt.color;
        ctx.translate(pt.x, pt.y);
        ctx.rotate((pt.rotation * Math.PI) / 180);

        if (pt.shape === "rect") {
          ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size * 0.6);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, pt.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      animId = requestAnimationFrame(draw);
    }

    resize();
    draw();

    window.addEventListener("resize", function () {
      resize();
    });

    return function cleanup() {
      cancelAnimationFrame(animId);
    };
  }

  createFloatingHearts();
  createSparkles();
  initConfetti();
})();
