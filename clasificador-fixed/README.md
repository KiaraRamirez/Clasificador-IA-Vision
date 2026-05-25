# Clasificador Web Inteligente en Tiempo Real
**TensorFlow.js + Teachable Machine**

---

## Estructura del Proyecto

```
clasificador-web/
├── index.html          ← Interfaz principal
├── css/
│   └── styles.css      ← Estilos (tema dark futurista)
├── js/
│   └── app.js          ← Lógica de inferencia asíncrona
└── model/
    ├── model.json       ← Manifiesto del modelo (exportar desde TM)
    └── group1-shard1of1.bin  ← Pesos del modelo (exportar desde TM)
```

---

## Cómo usar

### Paso 1: Exportar el modelo desde Teachable Machine
1. Entra a [teachablemachine.withgoogle.com](https://teachablemachine.withgoogle.com)
2. Entrena tu modelo (mínimo 3 clases, 100 muestras/clase)
3. Clic en **Exportar modelo** → **TensorFlow.js** → **Descargar**
4. Descomprime el .zip descargado

### Paso 2: Colocar el modelo
Copia los archivos del modelo descargado dentro de la carpeta `model/`:
- `model.json`
- `group1-shard1of1.bin` (puede tener otro nombre, es normal)
- `metadata.json` (si existe)

### Paso 3: Servir localmente (NO abrir como archivo directo)
Los navegadores bloquean la carga de archivos locales por CORS.
Usa uno de estos métodos:

**Opción A — VS Code (recomendado)**  
Instala la extensión **Live Server** → clic derecho en `index.html` → *Open with Live Server*

**Opción B — Python**
```bash
# Python 3
python -m http.server 8080
# Luego abre: http://localhost:8080
```

**Opción C — Node.js**
```bash
npx serve .
```

---

## Funcionamiento

1. El botón **"Iniciar Clasificador"** carga el modelo desde `/model/model.json`
2. Solicita permisos de cámara al navegador
3. Inicia el loop de predicción usando `requestAnimationFrame`
4. Cada frame se evalúa con `model.predict()` y los resultados se muestran en tiempo real
5. Las probabilidades decimales (0–1) se convierten a porcentajes legibles (0–100%)

---

## Solución de problemas

| Problema | Solución |
|---|---|
| "No se encontró el modelo" | Verifica que `model.json` está en `/model/` |
| "Permiso de cámara denegado" | Habilita la cámara en configuración del navegador |
| La página carga pero no funciona | Asegúrate de servir con un servidor HTTP, no abriendo el .html directamente |
| Solo 2 clases disponibles | Necesitas mínimo 3 clases entrenadas |
