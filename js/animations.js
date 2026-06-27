document.addEventListener("DOMContentLoaded", () => {
  const revealItems = document.querySelectorAll(".reveal");
  const letters = document.querySelectorAll(".anile-letter");
  const portrait = document.querySelector(".portrait-presence");
  const canParallax = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  let pointerX = 0;
  let pointerY = 0;
  let currentX = 0;
  let currentY = 0;
  let portraitX = 0;
  let portraitY = 0;
  let frameId = null;

  letters.forEach((letter, index) => {
    letter.style.setProperty("--i", index);
    letter.style.setProperty("--depth", (index + 1) * 0.16);
  });

  const animateParallax = () => {
    currentX += (pointerX - currentX) * 0.06;
    currentY += (pointerY - currentY) * 0.06;

    letters.forEach((letter, index) => {
      const depth = (index + 1) * 0.55;
      letter.style.setProperty("--px", `${currentX * depth}px`);
      letter.style.setProperty("--py", `${currentY * depth}px`);
    });

    if (portrait) {
      portraitX += (pointerX - portraitX) * 0.035;
      portraitY += (pointerY - portraitY) * 0.035;
      portrait.style.setProperty("--portrait-px", `${portraitX * 0.42}px`);
      portrait.style.setProperty("--portrait-py", `${portraitY * 0.34}px`);
    }

    frameId = requestAnimationFrame(animateParallax);
  };

  if (canParallax) {
    window.addEventListener(
      "mousemove",
      (event) => {
        pointerX = (event.clientX / window.innerWidth - 0.5) * 7;
        pointerY = (event.clientY / window.innerHeight - 0.5) * 5;

        if (!frameId) {
          frameId = requestAnimationFrame(animateParallax);
        }
      },
      { passive: true }
    );

    window.addEventListener("mouseleave", () => {
      pointerX = 0;
      pointerY = 0;
    });
  }

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.18,
      rootMargin: "0px 0px -8% 0px",
    }
  );

  revealItems.forEach((item) => observer.observe(item));
});
