// Gestión de tabs
document.addEventListener('DOMContentLoaded', () => {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });

    // Inicializar simulaciones
    initLavadora();
    initCentrifuga();
    initCarretera();
    initSatelite();
    initCalculadora();
});

// ========== SIMULACIÓN LAVADORA ==========
function initLavadora() {
    const canvas = document.getElementById('lavadoraCanvas');
    const ctx = canvas.getContext('2d');
    const speedSlider = document.getElementById('lavadoraSpeed');
    const speedValue = document.getElementById('lavadoraSpeedValue');
    const startBtn = document.getElementById('lavadoraStart');
    const stopBtn = document.getElementById('lavadoraStop');
    
    let animationId;
    let angle = 0;
    let isRunning = false;
    const radius = 0.25; // metros
    const particles = [];
    
    // Crear partículas de agua
    for (let i = 0; i < 30; i++) {
        particles.push({
            angle: Math.random() * Math.PI * 2,
            distance: Math.random() * 80 + 20,
            speed: Math.random() * 2 + 1
        });
    }
    
    speedSlider.addEventListener('input', (e) => {
        speedValue.textContent = e.target.value;
        updateLavadoraData();
    });
    
    startBtn.addEventListener('click', () => {
        isRunning = true;
        animate();
    });
    
    stopBtn.addEventListener('click', () => {
        isRunning = false;
        cancelAnimationFrame(animationId);
    });
    
    function updateLavadoraData() {
        const rpm = parseFloat(speedSlider.value);
        const omega = (rpm * 2 * Math.PI) / 60; // rad/s
        const acel = omega * omega * radius; // m/s²
        const g = acel / 9.81;
        
        document.getElementById('lavadoraRadius').textContent = radius.toFixed(2);
        document.getElementById('lavadoraOmega').textContent = omega.toFixed(2);
        document.getElementById('lavadoraAcel').textContent = acel.toFixed(0);
        document.getElementById('lavadoraG').textContent = g.toFixed(0);
    }
    
    function animate() {
        if (!isRunning) return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const drumRadius = 150;
        const rpm = parseFloat(speedSlider.value);
        const angularSpeed = (rpm / 60) * 0.1; // Ajustado para visualización
        
        angle += angularSpeed;
        
        // Dibujar tambor
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(centerX, centerY, drumRadius, 0, Math.PI * 2);
        ctx.stroke();
        
        // Dibujar agujeros del tambor
        ctx.fillStyle = '#94a3b8';
        for (let i = 0; i < 24; i++) {
            const holeAngle = (i / 24) * Math.PI * 2 + angle;
            const holeX = centerX + Math.cos(holeAngle) * drumRadius;
            const holeY = centerY + Math.sin(holeAngle) * drumRadius;
            ctx.beginPath();
            ctx.arc(holeX, holeY, 4, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Dibujar partículas de agua
        ctx.fillStyle = '#3b82f6';
        particles.forEach(particle => {
            if (isRunning) {
                particle.distance += particle.speed * (rpm / 800);
                particle.angle += angularSpeed;
                
                if (particle.distance > drumRadius) {
                    particle.distance = Math.random() * 40 + 10;
                    particle.angle = Math.random() * Math.PI * 2;
                }
            }
            
            const x = centerX + Math.cos(particle.angle + angle) * particle.distance;
            const y = centerY + Math.sin(particle.angle + angle) * particle.distance;
            
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
        });
        
        // Dibujar flecha de rotación
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(centerX, centerY, drumRadius + 20, angle - 0.3, angle + 0.3);
        ctx.stroke();
        
        // Dibujar punta de flecha
        const arrowX = centerX + Math.cos(angle + 0.3) * (drumRadius + 20);
        const arrowY = centerY + Math.sin(angle + 0.3) * (drumRadius + 20);
        ctx.beginPath();
        ctx.moveTo(arrowX, arrowY);
        ctx.lineTo(arrowX - 10, arrowY - 10);
        ctx.lineTo(arrowX - 5, arrowY - 5);
        ctx.closePath();
        ctx.fillStyle = '#ef4444';
        ctx.fill();
        
        animationId = requestAnimationFrame(animate);
    }
    
    updateLavadoraData();
    animate();
}

// ========== SIMULACIÓN CENTRIFUGADORA ==========
function initCentrifuga() {
    const canvas = document.getElementById('centrifugaCanvas');
    const ctx = canvas.getContext('2d');
    const speedSlider = document.getElementById('centrifugaSpeed');
    const speedValue = document.getElementById('centrifugaSpeedValue');
    const startBtn = document.getElementById('centrifugaStart');
    const resetBtn = document.getElementById('centrifugaReset');
    
    let animationId;
    let angle = 0;
    let isRunning = false;
    let time = 0;
    const radius = 0.15; // metros
    const tubes = [];
    
    // Crear 6 tubos con partículas
    for (let i = 0; i < 6; i++) {
        const tube = {
            angle: (i / 6) * Math.PI * 2,
            particles: []
        };
        
        // Partículas pesadas (rojas - glóbulos)
        for (let j = 0; j < 15; j++) {
            tube.particles.push({
                y: Math.random() * 60 + 20,
                density: 1.1,
                color: '#ef4444',
                settled: false
            });
        }
        
        // Partículas ligeras (amarillas - plasma)
        for (let j = 0; j < 15; j++) {
            tube.particles.push({
                y: Math.random() * 60 + 20,
                density: 0.9,
                color: '#fbbf24',
                settled: false
            });
        }
        
        tubes.push(tube);
    }
    
    speedSlider.addEventListener('input', (e) => {
        speedValue.textContent = e.target.value;
        updateCentrifugaData();
    });
    
    startBtn.addEventListener('click', () => {
        isRunning = true;
        animate();
    });
    
    resetBtn.addEventListener('click', () => {
        isRunning = false;
        time = 0;
        cancelAnimationFrame(animationId);
        tubes.forEach(tube => {
            tube.particles.forEach(particle => {
                particle.y = Math.random() * 60 + 20;
                particle.settled = false;
            });
        });
        updateCentrifugaData();
        draw();
    });
    
    function updateCentrifugaData() {
        const rpm = parseFloat(speedSlider.value);
        const omega = (rpm * 2 * Math.PI) / 60;
        const rcf = (omega * omega * radius) / 9.81;
        
        document.getElementById('centrifugaRadius').textContent = radius.toFixed(2);
        document.getElementById('centrifugaOmega').textContent = omega.toFixed(2);
        document.getElementById('centrifugaRCF').textContent = rcf.toFixed(0);
        document.getElementById('separationTime').textContent = time.toFixed(1);
    }
    
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const rotorRadius = 120;
        
        // Dibujar rotor
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(centerX, centerY, rotorRadius + 10, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Dibujar tubos
        tubes.forEach(tube => {
            const tubeAngle = tube.angle + angle;
            const tubeX = centerX + Math.cos(tubeAngle) * rotorRadius;
            const tubeY = centerY + Math.sin(tubeAngle) * rotorRadius;
            
            // Tubo
            ctx.fillStyle = '#f1f5f9';
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 2;
            ctx.fillRect(tubeX - 8, tubeY - 35, 16, 70);
            ctx.strokeRect(tubeX - 8, tubeY - 35, 16, 70);
            
            // Partículas
            tube.particles.forEach(particle => {
                ctx.fillStyle = particle.color;
                ctx.beginPath();
                ctx.arc(tubeX, tubeY - 35 + particle.y, 2, 0, Math.PI * 2);
                ctx.fill();
            });
        });
        
        // Centro
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 15, 0, Math.PI * 2);
        ctx.fill();
    }
    
    function animate() {
        if (!isRunning) return;
        
        const rpm = parseFloat(speedSlider.value);
        const angularSpeed = (rpm / 60) * 0.05;
        const rcf = ((rpm * 2 * Math.PI / 60) ** 2 * radius) / 9.81;
        
        angle += angularSpeed;
        time += 0.016;
        
        // Actualizar posición de partículas
        tubes.forEach(tube => {
            tube.particles.forEach(particle => {
                if (!particle.settled) {
                    const force = rcf * particle.density * 0.3;
                    particle.y += force * 0.016;
                    
                    if (particle.y > 60) {
                        particle.y = 60;
                        particle.settled = true;
                    }
                }
            });
        });
        
        draw();
        updateCentrifugaData();
        
        animationId = requestAnimationFrame(animate);
    }
    
    updateCentrifugaData();
    draw();
}

// ========== SIMULACIÓN CARRETERA ==========
function initCarretera() {
    const canvas = document.getElementById('carreteraCanvas');
    const ctx = canvas.getContext('2d');
    const speedSlider = document.getElementById('carSpeed');
    const speedValue = document.getElementById('carSpeedValue');
    const radiusSlider = document.getElementById('curveRadius');
    const radiusValue = document.getElementById('curveRadiusValue');
    const angleSlider = document.getElementById('bankAngle');
    const angleValue = document.getElementById('bankAngleValue');
    
    let carAngle = 0;
    
    function updateInputValues() {
        speedValue.textContent = speedSlider.value;
        radiusValue.textContent = radiusSlider.value;
        angleValue.textContent = angleSlider.value;
        updateCarData();
        draw();
    }
    
    speedSlider.addEventListener('input', updateInputValues);
    radiusSlider.addEventListener('input', updateInputValues);
    angleSlider.addEventListener('input', updateInputValues);
    
    function updateCarData() {
        const speedKmh = parseFloat(speedSlider.value);
        const speedMs = speedKmh / 3.6;
        const radius = parseFloat(radiusSlider.value);
        const bankAngle = parseFloat(angleSlider.value) * Math.PI / 180;
        const mass = 1500; // kg
        
        const Fc = mass * speedMs * speedMs / radius;
        const compensated = mass * 9.81 * Math.sin(bankAngle);
        const friction = Math.abs(Fc - compensated);
        
        document.getElementById('carFc').textContent = Fc.toFixed(0);
        document.getElementById('carCompensated').textContent = compensated.toFixed(0);
        document.getElementById('carFriction').textContent = friction.toFixed(0);
        
        const maxFriction = mass * 9.81 * 0.7; // coeficiente de fricción 0.7
        const statusElement = document.getElementById('carStatus');
        
        if (friction < maxFriction * 0.6) {
            statusElement.textContent = '✓ Seguro';
            statusElement.className = 'status-safe';
        } else if (friction < maxFriction) {
            statusElement.textContent = '⚠ Precaución';
            statusElement.className = 'status-warning';
        } else {
            statusElement.textContent = '✗ Peligroso';
            statusElement.className = 'status-danger';
        }
    }
    
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const bankAngle = parseFloat(angleSlider.value) * Math.PI / 180;
        const curveRadius = parseFloat(radiusSlider.value);
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        // Dibujar curva de carretera con peralte
        const roadWidth = 60;
        const visualRadius = 150;
        
        // Superficie de la carretera
        ctx.save();
        ctx.translate(centerX, centerY);
        
        // Dibujar arco de carretera
        for (let i = 0; i < 20; i++) {
            const angle = (i / 20) * Math.PI;
            const nextAngle = ((i + 1) / 20) * Math.PI;
            
            ctx.beginPath();
            ctx.arc(0, 0, visualRadius - roadWidth / 2, angle, nextAngle);
            ctx.strokeStyle = '#71717a';
            ctx.lineWidth = roadWidth;
            ctx.stroke();
        }
        
        // Dibujar líneas de carretera
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.arc(0, 0, visualRadius, 0, Math.PI);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Dibujar auto
        carAngle += 0.01;
        if (carAngle > Math.PI) carAngle = 0;
        
        const carX = Math.cos(carAngle) * visualRadius;
        const carY = -Math.sin(carAngle) * visualRadius;
        
        ctx.save();
        ctx.translate(carX, carY);
        ctx.rotate(-carAngle + Math.PI / 2);
        ctx.rotate(-bankAngle); // Inclinación por peralte
        
        // Cuerpo del auto
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(-15, -25, 30, 50);
        ctx.fillStyle = '#60a5fa';
        ctx.fillRect(-10, -15, 20, 30);
        
        // Ruedas
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-15, -20, 5, 12);
        ctx.fillRect(10, -20, 5, 12);
        ctx.fillRect(-15, 8, 5, 12);
        ctx.fillRect(10, 8, 5, 12);
        
        ctx.restore();
        
        // Dibujar vector de fuerza centrífuga
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        const forceScale = 0.5;
        const forceLength = 50 * forceScale;
        
        ctx.beginPath();
        ctx.moveTo(carX, carY);
        ctx.lineTo(carX + Math.cos(-carAngle) * forceLength, 
                   carY + Math.sin(-carAngle) * forceLength);
        ctx.stroke();
        
        // Punta de flecha
        const arrowAngle = -carAngle;
        const arrowX = carX + Math.cos(arrowAngle) * forceLength;
        const arrowY = carY + Math.sin(arrowAngle) * forceLength;
        
        ctx.beginPath();
        ctx.moveTo(arrowX, arrowY);
        ctx.lineTo(arrowX - Math.cos(arrowAngle + 0.5) * 10,
                   arrowY - Math.sin(arrowAngle + 0.5) * 10);
        ctx.lineTo(arrowX - Math.cos(arrowAngle - 0.5) * 10,
                   arrowY - Math.sin(arrowAngle - 0.5) * 10);
        ctx.closePath();
        ctx.fillStyle = '#ef4444';
        ctx.fill();
        
        // Etiqueta
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 14px Arial';
        ctx.fillText('Fc', arrowX + 10, arrowY);
        
        ctx.restore();
        
        // Indicador de peralte
        ctx.save();
        ctx.translate(50, canvas.height - 80);
        ctx.fillStyle = '#334155';
        ctx.font = 'bold 14px Arial';
        ctx.fillText('Peralte:', 0, 0);
        
        // Dibujar ángulo de peralte
        ctx.strokeStyle = '#71717a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(20, 20);
        ctx.lineTo(80, 20);
        ctx.stroke();
        
        ctx.strokeStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(20, 20);
        ctx.lineTo(20 + Math.cos(-bankAngle) * 60, 
                   20 + Math.sin(-bankAngle) * 60);
        ctx.stroke();
        
        // Ángulo
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(20, 20, 30, 0, -bankAngle, true);
        ctx.stroke();
        
        ctx.restore();
    }
    
    // Animación
    function animate() {
        draw();
        requestAnimationFrame(animate);
    }
    
    updateInputValues();
    animate();
}

// ========== SIMULACIÓN SATÉLITE ==========
function initSatelite() {
    const canvas = document.getElementById('sateliteCanvas');
    const ctx = canvas.getContext('2d');
    const heightSlider = document.getElementById('orbitHeight');
    const heightValue = document.getElementById('orbitHeightValue');
    const presetBtns = document.querySelectorAll('[data-orbit]');
    
    let angle = 0;
    const earthRadius = 6371; // km
    
    heightSlider.addEventListener('input', (e) => {
        heightValue.textContent = e.target.value;
        updateSateliteData();
    });
    
    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const orbitHeight = btn.getAttribute('data-orbit');
            heightSlider.value = orbitHeight;
            heightValue.textContent = orbitHeight;
            updateSateliteData();
        });
    });
    
    function updateSateliteData() {
        const height = parseFloat(heightSlider.value);
        const orbitalRadius = earthRadius + height;
        const GM = 398600; // km³/s² (constante gravitacional × masa de la Tierra)
        
        const speed = Math.sqrt(GM / orbitalRadius); // km/s
        const period = (2 * Math.PI * orbitalRadius) / speed / 60; // minutos
        const acel = (speed * speed) / orbitalRadius * 1000; // m/s²
        
        document.getElementById('orbitalRadius').textContent = orbitalRadius.toFixed(0);
        document.getElementById('orbitalSpeed').textContent = speed.toFixed(2);
        document.getElementById('orbitalPeriod').textContent = period.toFixed(1);
        document.getElementById('orbitalAcel').textContent = acel.toFixed(2);
    }
    
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const earthDrawRadius = 80;
        const height = parseFloat(heightSlider.value);
        const maxHeight = 35786;
        const orbitDrawRadius = earthDrawRadius + 30 + (height / maxHeight) * 120;
        
        // Dibujar estrellas
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 50; i++) {
            const x = (i * 73) % canvas.width;
            const y = (i * 97) % canvas.height;
            ctx.beginPath();
            ctx.arc(x, y, 1, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Dibujar órbita
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(centerX, centerY, orbitDrawRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Dibujar Tierra
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, earthDrawRadius);
        gradient.addColorStop(0, '#3b82f6');
        gradient.addColorStop(0.7, '#2563eb');
        gradient.addColorStop(1, '#1e40af');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, earthDrawRadius, 0, Math.PI * 2);
        ctx.fill();
        
        // Continentes (simplificados)
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(centerX - 20, centerY - 30, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(centerX + 30, centerY + 20, 20, 0, Math.PI * 2);
        ctx.fill();
        
        // Dibujar satélite
        angle += 0.01;
        const satX = centerX + Math.cos(angle) * orbitDrawRadius;
        const satY = centerY + Math.sin(angle) * orbitDrawRadius;
        
        ctx.save();
        ctx.translate(satX, satY);
        ctx.rotate(angle + Math.PI / 2);
        
        // Cuerpo del satélite
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-8, -12, 16, 24);
        
        // Paneles solares
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(-25, -8, 15, 16);
        ctx.fillRect(10, -8, 15, 16);
        
        // Detalles
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-4, -8, 8, 4);
        
        ctx.restore();
        
        // Vector velocidad
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const velAngle = angle + Math.PI / 2;
        ctx.moveTo(satX, satY);
        ctx.lineTo(satX + Math.cos(velAngle) * 40, 
                   satY + Math.sin(velAngle) * 40);
        ctx.stroke();
        
        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 12px Arial';
        ctx.fillText('v', satX + Math.cos(velAngle) * 45, 
                     satY + Math.sin(velAngle) * 45);
        
        // Vector fuerza centrífuga
        ctx.strokeStyle = '#ef4444';
        ctx.beginPath();
        const fcAngle = angle;
        ctx.moveTo(satX, satY);
        ctx.lineTo(satX + Math.cos(fcAngle) * 30, 
                   satY + Math.sin(fcAngle) * 30);
        ctx.stroke();
        
        ctx.fillStyle = '#ef4444';
        ctx.fillText('Fc', satX + Math.cos(fcAngle) * 35, 
                     satY + Math.sin(fcAngle) * 35);
        
        // Vector gravedad
        ctx.strokeStyle = '#fbbf24';
        ctx.beginPath();
        const gAngle = angle + Math.PI;
        ctx.moveTo(satX, satY);
        ctx.lineTo(satX + Math.cos(gAngle) * 30, 
                   satY + Math.sin(gAngle) * 30);
        ctx.stroke();
        
        ctx.fillStyle = '#fbbf24';
        ctx.fillText('Fg', satX + Math.cos(gAngle) * 35, 
                     satY + Math.sin(gAngle) * 35);
    }
    
    function animate() {
        draw();
        requestAnimationFrame(animate);
    }
    
    updateSateliteData();
    animate();
}

// ========== CALCULADORA ==========
function initCalculadora() {
    const calcButton = document.getElementById('calcButton');
    const methodRadios = document.querySelectorAll('input[name="calcMethod"]');
    
    calcButton.addEventListener('click', calculate);
    
    methodRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            // Habilitar/deshabilitar inputs según el método
            document.getElementById('calcVelocity').disabled = radio.value !== 'velocity';
            document.getElementById('calcAngular').disabled = radio.value !== 'angular';
            document.getElementById('calcRPM').disabled = radio.value !== 'rpm';
        });
    });
    
    function calculate() {
        const mass = parseFloat(document.getElementById('calcMass').value);
        const radius = parseFloat(document.getElementById('calcRadius').value);
        const method = document.querySelector('input[name="calcMethod"]:checked').value;
        
        let omega, velocity;
        
        if (method === 'velocity') {
            velocity = parseFloat(document.getElementById('calcVelocity').value);
            omega = velocity / radius;
        } else if (method === 'angular') {
            omega = parseFloat(document.getElementById('calcAngular').value);
            velocity = omega * radius;
        } else if (method === 'rpm') {
            const rpm = parseFloat(document.getElementById('calcRPM').value);
            omega = (rpm * 2 * Math.PI) / 60;
            velocity = omega * radius;
        }
        
        const rpm = (omega * 60) / (2 * Math.PI);
        const acel = omega * omega * radius;
        const force = mass * acel;
        const gForce = acel / 9.81;
        const period = (2 * Math.PI) / omega;
        
        document.getElementById('resultForce').textContent = `${force.toFixed(2)} N`;
        document.getElementById('resultAccel').textContent = `${acel.toFixed(2)} m/s²`;
        document.getElementById('resultG').textContent = `${gForce.toFixed(2)} g`;
        document.getElementById('resultVel').textContent = `${velocity.toFixed(2)} m/s`;
        document.getElementById('resultOmega').textContent = `${omega.toFixed(2)} rad/s`;
        document.getElementById('resultRPM').textContent = `${rpm.toFixed(2)} RPM`;
        document.getElementById('resultPeriod').textContent = `${period.toFixed(3)} s`;
    }
    
    // Calcular automáticamente al cargar
    calculate();
}
