(function () {
  "use strict";

  var nothingBtn = document.getElementById("nothing-btn");
  var yesBtn = document.getElementById("yes-btn");
  var hint = document.getElementById("hint");

  if (!nothingBtn) return;

  var PADDING = 16;
  var DODGE_RADIUS = 110;
  var MIN_ESCAPE_DIST = 140;
  var isMoving = false;
  var lastDodge = 0;
  var hintMessages = [
    "The \"Nothing\" button is feeling shy today…",
    "So close! But not quite~",
    "Nice try! 😜",
    "It saw you coming!",
    "Catch me if you can~",
    "Nope, not today!",
  ];
  var hintIndex = 0;

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function getButtonSize() {
    var rect = nothingBtn.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  }

  function getViewportBounds() {
    var size = getButtonSize();
    return {
      minX: PADDING,
      minY: PADDING,
      maxX: window.innerWidth - size.width - PADDING,
      maxY: window.innerHeight - size.height - PADDING,
    };
  }

  function setPosition(x, y, animate) {
    var bounds = getViewportBounds();
    var safeX = clamp(x, bounds.minX, bounds.maxX);
    var safeY = clamp(y, bounds.minY, bounds.maxY);

    if (!animate) {
      nothingBtn.style.transition = "none";
    } else {
      nothingBtn.style.transition = "";
    }

    nothingBtn.style.left = safeX + "px";
    nothingBtn.style.top = safeY + "px";

    if (!animate) {
      void nothingBtn.offsetWidth;
      nothingBtn.style.transition = "";
    }
  }

  function distance(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  function getButtonCenter() {
    var rect = nothingBtn.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  }

  function pickEscapePosition(fromX, fromY) {
    var bounds = getViewportBounds();
    var size = getButtonSize();
    var best = null;
    var bestScore = -1;

    for (var i = 0; i < 24; i++) {
      var candidateX = bounds.minX + Math.random() * (bounds.maxX - bounds.minX);
      var candidateY = bounds.minY + Math.random() * (bounds.maxY - bounds.minY);
      var centerX = candidateX + size.width / 2;
      var centerY = candidateY + size.height / 2;
      var dist = distance(fromX, fromY, centerX, centerY);

      if (dist < MIN_ESCAPE_DIST) continue;

      var score = dist + Math.random() * 40;
      if (score > bestScore) {
        bestScore = score;
        best = { x: candidateX, y: candidateY };
      }
    }

    if (!best) {
      var angle = Math.random() * Math.PI * 2;
      var current = nothingBtn.getBoundingClientRect();
      var cx = current.left + current.width / 2;
      var cy = current.top + current.height / 2;
      var targetX = cx + Math.cos(angle) * MIN_ESCAPE_DIST - size.width / 2;
      var targetY = cy + Math.sin(angle) * MIN_ESCAPE_DIST - size.height / 2;
      best = {
        x: clamp(targetX, bounds.minX, bounds.maxX),
        y: clamp(targetY, bounds.minY, bounds.maxY),
      };
    }

    return best;
  }

  function updateHint() {
    if (!hint) return;
    hintIndex = (hintIndex + 1) % hintMessages.length;
    hint.textContent = hintMessages[hintIndex];
    hint.style.animation = "none";
    void hint.offsetWidth;
    hint.style.animation = "hintIn 0.4s ease forwards";
  }

  function dodge(fromX, fromY) {
    var now = Date.now();
    if (isMoving || now - lastDodge < 180) return;

    isMoving = true;
    lastDodge = now;

    var pos = pickEscapePosition(fromX, fromY);
    nothingBtn.classList.add("dodging");
    setPosition(pos.x, pos.y, true);
    updateHint();

    window.setTimeout(function () {
      nothingBtn.classList.remove("dodging");
      isMoving = false;
    }, 450);
  }

  function checkProximity(clientX, clientY) {
    var center = getButtonCenter();
    var dist = distance(clientX, clientY, center.x, center.y);
    if (dist < DODGE_RADIUS) {
      dodge(clientX, clientY);
    }
  }

  function placeInitial() {
    var anchor = yesBtn || document.querySelector(".card");
    if (!anchor) return;

    var anchorRect = anchor.getBoundingClientRect();
    var size = getButtonSize();
    var x = anchorRect.left + (anchorRect.width - size.width) / 2;
    var y = yesBtn ? anchorRect.bottom + 16 : anchorRect.bottom - size.height - 24;

    setPosition(x, y, false);
  }

  function blockInteraction(event) {
    event.preventDefault();
    event.stopPropagation();

    var x = event.clientX;
    var y = event.clientY;

    if (event.touches && event.touches[0]) {
      x = event.touches[0].clientX;
      y = event.touches[0].clientY;
    }

    nothingBtn.classList.add("shake");
    window.setTimeout(function () {
      nothingBtn.classList.remove("shake");
    }, 400);

    dodge(x, y);
    return false;
  }

  nothingBtn.addEventListener("click", blockInteraction);
  nothingBtn.addEventListener("mousedown", blockInteraction);
  nothingBtn.addEventListener("mouseup", blockInteraction);
  nothingBtn.addEventListener("touchstart", blockInteraction, { passive: false });
  nothingBtn.addEventListener("touchend", blockInteraction, { passive: false });

  document.addEventListener("mousemove", function (event) {
    checkProximity(event.clientX, event.clientY);
  });

  document.addEventListener("touchmove", function (event) {
    if (!event.touches.length) return;
    var touch = event.touches[0];
    checkProximity(touch.clientX, touch.clientY);
  }, { passive: true });

  window.addEventListener("resize", function () {
    var rect = nothingBtn.getBoundingClientRect();
    setPosition(rect.left, rect.top, false);
  });

  if (yesBtn) {
    yesBtn.addEventListener("click", function (event) {
      event.preventDefault();
      document.body.classList.add("page-leaving");
      window.setTimeout(function () {
        window.location.href = yesBtn.getAttribute("href");
      }, 480);
    });
  }

  window.addEventListener("load", placeInitial);
  window.addEventListener("DOMContentLoaded", placeInitial);
})();
