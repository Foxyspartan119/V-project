const CONFIG = {
    starCount: 400,
    starColors: [[255, 255, 255], [220, 180, 255], [255, 100, 150], [150, 200, 255]],

    messages: [
        { text: "Hola Fatii, espero que te esté yendo bien en tu dia...", duration: 250 },
        { text: "se que este es un regalo un poco raro, pero quería hacer algo especial para ti...", duration: 300 },
        { text: "y que también no me expreso TAN bien, pero espero que te guste...", duration: 300 },
        { text: "se te quiere un montón, y a pesar de que no nos veamos tan seguido, siempre estás en mis pensamientos...", duration: 500 },
        { text: "tengo una suerte enorme de conocerte, y espero que podamos seguir compartiendo momentos juntos por mucho tiempo más...", duration: 550 },
        { text: "te mando un abrazo enorme y un besote donde quiera que estés, y espero que tengas un día increíble...", duration: 500 },
        { text: "cada que tengas un momento dificil, solo abre esta página y recuerda que siempre hay alguien que te quiere mucho y que siempre estará ahí para ti...", duration: 600},
        { text: "jsjsjs ya mucho texto y amor para equilibrar, te tiraré hate después jajajaja", duration: 400},
        { text: "Nos vemooooos", duration: 300 }

    ]
};

const canvas = document.getElementById("starfield");
const ctx = canvas.getContext("2d");
let stars = [];

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

let mouse = { x: null, y: null, radius: 100 };

window.addEventListener('mousemove', (event) => {
    mouse.x = event.x;
    mouse.y = event.y;
});

window.addEventListener('touchmove', (event) => {
    mouse.x = event.touches[0].clientX;
    mouse.y = event.touches[0].clientY;
});

window.addEventListener('touchend', () => {
    mouse.x = null;
    mouse.y = null;
});

class Star {
    constructor() {
        this.reset();
        // Guardamos la posición original para que la estrella "quiera" volver
        this.baseX = this.x;
        this.baseY = this.y;
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.baseX = this.x; // Guardamos posición inicial
        this.baseY = this.y;
        this.z = Math.random() * 2;
        this.size = Math.random() * 1.5;
        this.opacity = Math.random();
        this.fadeDir = Math.random() > 0.5 ? 0.005 : -0.005;
        
        // Asignar color
        const color = CONFIG.starColors[Math.floor(Math.random() * CONFIG.starColors.length)];
        this.color = `rgb(${color.join(',')})`;
    }

    update() {
        // 1. Efecto parpadeo (Twinkle) original
        this.opacity += this.fadeDir;
        if (this.opacity >= 1 || this.opacity <= 0.2) this.fadeDir *= -1;

        // 2. Movimiento normal hacia arriba
        this.y -= 0.05 * this.z;
        this.baseY -= 0.05 * this.z; // La base también sube

        // Reset si sale de pantalla
        if (this.y < 0) {
            this.y = canvas.height;
            this.baseY = canvas.height;
            this.x = Math.random() * canvas.width;
            this.baseX = this.x;
        }

        // --- 3. FÍSICA DE REPULSIÓN (La magia) ---
        // Calculamos distancia entre el mouse y la estrella
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouse.radius && mouse.x != null) {
            // Si el mouse está cerca, empujamos la estrella
            const forceDirectionX = dx / distance;
            const forceDirectionY = dy / distance;
            const force = (mouse.radius - distance) / mouse.radius;
            const directionX = forceDirectionX * force * 5; // Velocidad de empuje
            const directionY = forceDirectionY * force * 5;

            this.x -= directionX;
            this.y -= directionY;
        } else {
            // Si el mouse no está cerca, la estrella vuelve a su posición original lentamente
            if (this.x !== this.baseX) {
                let dx = this.x - this.baseX;
                this.x -= dx / 10; // Velocidad de retorno suave
            }
            if (this.y !== this.baseY) {
                let dy = this.y - this.baseY;
                this.y -= dy / 10;
            }
        }
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.opacity;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

for (let i = 0; i < CONFIG.starCount; i++) stars.push(new Star());

function animateStars() {
    ctx.fillStyle = "#050510";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    stars.forEach(star => {
        star.update();
        star.draw();
    });
    requestAnimationFrame(animateStars);
}
requestAnimationFrame(animateStars);

const textContainer = document.getElementById("text-container");
const finalButton = document.getElementById("finalButton");
let currentMessageIndex = 0;

function typeWriter(text, element, speed, callback) {
    let i = 0;
    element.innerHTML = "";

    element.style.borderRight = "2px solid rgba(255,255,255,0.7)";

    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
            setTimeout(type, speed);
        } else {
            element.style.borderRight = "none";
            if (callback) callback();
        }
    }
    type();
}

function showNextMessage() {
    if (currentMessageIndex >= CONFIG.messages.length) {
        setTimeout(() => {
            finalButton.style.display = "block";

            finalButton.style.opacity = 0;
            let fade = setInterval(() => {
                if(finalButton.style.opacity < 1) finalButton.style.opacity = parseFloat(finalButton.style.opacity) + 0.05;
                else clearInterval(fade);
            }, 50);
        }, 500);
        return;
    }

    const data = CONFIG.messages[currentMessageIndex];
    const el = document.createElement("div");
    el.classList.add("message");

    el.classList.add("visible");
    textContainer.appendChild(el);

    const typingSpeed = 70;

    typeWriter(data.text, el, typingSpeed, () => {
        setTimeout(() => {
            el.classList.remove("visible");
            setTimeout(() => {
                el.remove();
                currentMessageIndex++;
                showNextMessage();
            }, 1000);
        }, data.duration * 5);
    });
}

setTimeout(showNextMessage, 1000);

const modal = document.getElementById("modal");

finalButton.addEventListener("click", () => {
    modal.classList.remove("hidden");
});

document.getElementById("closeModal").addEventListener("click", () => {
    modal.classList.add("hidden");
});

document.getElementById("openSpotify").addEventListener("click", () => {
    window.open("https://open.spotify.com/track/6HlIwEASZhw0cO2YtzxQ8f?si=0014c9e7ec394e51", "_blank");
});