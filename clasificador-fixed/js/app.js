const MODEL_URL = "https://teachablemachine.withgoogle.com/models/t1tJNQs1i/";
let model, webcam, isRunning = false;
let frameCount = 0, lastFpsTime = Date.now();

function log(msg) {
    document.getElementById("statusText").textContent = msg;
    console.log("[INFO]", msg);
}

async function initApp() {
    if (isRunning) return;
    const btn = document.getElementById("btnStart");
    btn.disabled = true;

    try {
        log("Cargando modelo...");

        // Verificar acceso al modelo
        const resp = await fetch(MODEL_URL + "metadata.json");
        if (!resp.ok) throw new Error("No se pudo leer el modelo. Usa Live Server o python3 server.py");
        const meta = await resp.json();
        log(`Metadata OK — clases: ${meta.labels.join(", ")}`);

        model = await tmImage.load(MODEL_URL + "model.json", MODEL_URL + "metadata.json");
        log(`Modelo cargado ✓ — ${model.getTotalClasses()} clases: ${model.getClassLabels().join(", ")}`);

        // Webcam — flip:true = espejo, facingMode user = frontal
        webcam = new tmImage.Webcam(400, 400, true);
        await webcam.setup({ facingMode: "user" });
        await webcam.play();

        const container = document.getElementById("webcam-container");
        container.innerHTML = "";
        document.getElementById("cameraPlaceholder").style.display = "none";
        container.appendChild(webcam.canvas);

        buildClassRows(model.getClassLabels());

        isRunning = true;
        btn.innerHTML = "⏹ Detener";
        btn.disabled = false;
        btn.onclick = stopApp;
        document.getElementById("statusDot").style.background = "#00ff88";
        log("Clasificador activo ✓");
        loop();

    } catch (e) {
        log("ERROR: " + e.message);
        document.getElementById("statusDot").style.background = "#ff4444";
        alert("ERROR:\n\n" + e.message);
        btn.disabled = false;
    }
}

function stopApp() {
    isRunning = false;
    if (webcam) { webcam.stop(); webcam = null; }
    const btn = document.getElementById("btnStart");
    btn.innerHTML = "▶ Iniciar Clasificador";
    btn.onclick = initApp;
    log("Clasificador detenido");
}

async function loop() {
    if (!isRunning) return;
    webcam.update();

    // ---- PREDICCIÓN ----
    // tmImage.Webcam expone webcam.canvas que ya tiene el frame actual
    const predictions = await model.predict(webcam.canvas);
    renderPredictions(predictions);
    // --------------------

    frameCount++;
    const now = Date.now();
    if (now - lastFpsTime >= 1000) {
        document.getElementById("fpsCounter").textContent = frameCount + " FPS";
        frameCount = 0;
        lastFpsTime = now;
    }
    window.requestAnimationFrame(loop);
}

function buildClassRows(labels) {
    const c = document.getElementById("classesContainer");
    c.innerHTML = "";
    labels.forEach((label, i) => {
        c.innerHTML += `
        <div style="margin-bottom:22px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                <span>${label}</span><span id="pct-${i}">0%</span>
            </div>
            <div style="width:100%;height:12px;background:#1c2338;border-radius:999px;overflow:hidden;">
                <div id="bar-${i}" style="width:0%;height:100%;background:#00d9ff;transition:.15s;border-radius:999px;"></div>
            </div>
        </div>`;
    });
}

function renderPredictions(predictions) {
    console.log("predictions:", predictions); // debug — ver valores en consola

    let top = 0, topClass = "—";
    predictions.forEach((p, i) => {
        const prob = isNaN(p.probability) ? 0 : p.probability;
        const pct  = Math.round(prob * 100);
        document.getElementById(`pct-${i}`).textContent = pct + "%";
        document.getElementById(`bar-${i}`).style.width  = pct + "%";
        if (prob > top) { top = prob; topClass = p.className; }
    });

    document.getElementById("dominantClass").textContent      = topClass;
    document.getElementById("dominantConfidence").textContent = Math.round(top * 100) + "%";

    const ring = document.getElementById("ringFill");
    ring.style.strokeDashoffset = 314.16 - (top * 314.16);
}
