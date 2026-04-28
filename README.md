# 📿 Rosario Interactivo

Una web app premium e inmersiva para rezar el Santo Rosario Católico, con guía paso a paso, música ambiental generativa, lectura en voz alta y diseño meditativo.

## ✨ Características

- 🎵 **Música ambiental generativa** — Motor de síntesis en tiempo real con Web Audio API (pad coral, campanas tibetanas, brisa atmosférica)
- 🗣️ **Lectura en voz alta (TTS)** — Asistente de voz en español con Web Speech API
- 📿 **Camándula visual interactiva** — Representación visual de las cuentas con animaciones
- 🖼️ **Imágenes por misterio** — Fondos representativos con crossfade y efecto Ken Burns
- 🌙 **3 temas premium** — Noche Celestial, Rosa Mística, Pergamino Sagrado
- 📱 **Responsive** — Diseño adaptado a desktop, tablet y móvil
- 💾 **Persistencia** — Guarda tu progreso automáticamente

## 🛠️ Tecnologías

| Capa | Tecnología |
|------|-----------|
| Backend | Java 21, Spring Boot 4, Thymeleaf |
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Audio | Web Audio API (generativo) |
| Voz | Web Speech API (TTS) |
| Deploy | Docker, Render.com |

## 🚀 Ejecución Local

```bash
# Clonar
git clone https://github.com/TU_USUARIO/rosario-interactivo.git
cd rosario-interactivo

# Ejecutar con Maven
./mvnw spring-boot:run

# Abrir en el navegador
http://localhost:8080
```

## 🐳 Docker

```bash
docker build -t rosario-interactivo .
docker run -p 8080:8080 rosario-interactivo
```

## 💝 Apoyar este proyecto

Si esta herramienta te ha sido útil en tu vida espiritual y deseas apoyar su desarrollo, puedes hacerlo a través de:

- [PayPal](https://paypal.me/TU_USUARIO_PAYPAL)
- Nequi: TU_NUMERO_NEQUI

---

Hecho con ❤️ y fe.
