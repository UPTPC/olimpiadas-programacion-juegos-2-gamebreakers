# Nombre del Proyecto
Tailgating

# Nombre del Equipo
GameBreakers

# Integrantes
- Raquel Sarahy Santana Ramírez (@rsarahsr2102) (Capitán) [Capitán / Líder Técnico]
- Fabianna Antonella Vargas Bonsignori (@notfafa) [Programador Frontend]
- Cristhofer Rafael Flores Ojeda (@cristhoferojeda2008-source) [Verificador / QA (Pruebas)]
- Ariana Daniela Sumoza Gonzales (@ariana3275) [Base de Datos / DevOps]
- Yalenin D’Jesús Romero González (@yaleeeR) [Seguridad / Auditor]
- Albani Karolina López Oliveros (@alba1250) [Remaster / Refactorizador]
- Neillymar Luisanny Rangel Medina (@Rangel12-4) [Documentador / Presentación]
- Luisdaris Campos Sabariego (@Luisda1945) [Diseñador UI/UX]

# Descripción del Proyecto
Es un juego arcade de carreras vertiginosas donde un jugador huye al volante mientras lo persiguen de cerca,  y ademas tiene que abrirse paso entre el tráfico, peatones y obstáculos. La misión es sobrevivir, sin estrellarse ni atropellar a nadie y llegar a la zona segura antes de que el tiempo se acabe o te atrapen.

# Despliegue
- **Repositorio oficial:** https://github.com/UPTPC/olimpiadas-programacion-juegos-2-gamebreakers
- **Olimpiada:** Olimpiadas de Programación de Juegos 2027
- **Rama de despliegue en tiempo real:** `produccion`
- **URL de despliegue en vivo:** *(Colocar aquí el enlace del despliegue cuando esté disponible)*

# Tecnologia Utilizada
- *(Indicar lenguajes, frameworks, bases de datos y herramientas utilizadas por el equipo)*

---

## Reglas Oficiales de Participación y Evaluación

### 1. Licencia de Software Libre
Todo el código fuente, documentación y entregables de este repositorio deben publicarse y mantenerse bajo la **Licencia Pública General de GNU v3.0 (GNU GPL v3.0)**.

### 2. Propiedad Intelectual de Terceros
Se sugiere y advierte estrictamente **no utilizar audios, músicas, imágenes, tipografías ni videos que violen derechos de propiedad intelectual de terceros**. El uso de recursos sin licencia o con derechos de autor restringidos puede ser **causal directa de descalificación** de la competencia. Utiliza únicamente recursos propios, libres de regalías o con licencias compatibles verificables.

### 3. Criterios de Evaluación del Desarrollo
Durante la competencia se evaluará de forma continua:
- **Historial y calidad de los commits** (mensajes claros, progresión real del trabajo y participación de los integrantes).
- **Organización de las ramas** y flujo de integración.
- **Limpieza, orden y documentación** del código en producción.

### 4. Estructura y Uso Obligatorio de Ramas
- **`main` (Rama de Evaluación):** **Siempre se evalúa únicamente lo entregado en la rama `main`.** Asegúrate de fusionar (`merge`) aquí la versión estable y funcional antes del cierre de la competencia.
- **`avance` (Opcional):** Pueden utilizar de forma opcional una rama llamada `avance` para integrar y probar adelantos del equipo antes de pasarlos a `main`.
- **`produccion` (Despliegues en tiempo real):** Para realizar despliegues en tiempo real (Vercel, GitHub Pages u otro entorno), deben utilizar una rama llamada `produccion`.

---

## Guía Rápida de Trabajo con Git (HTTPS)

1. **Aceptar la invitación:** Antes de hacer `push`, acepta la invitación al repositorio en https://github.com/UPTPC/olimpiadas-programacion-juegos-2-gamebreakers/invitations.
2. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/UPTPC/olimpiadas-programacion-juegos-2-gamebreakers.git
   cd olimpiadas-programacion-juegos-2-gamebreakers
   ```
   *(Al hacer `push` por HTTPS, utiliza tu usuario de GitHub y tu Personal Access Token o el gestor de credenciales de tu editor).*
3. **Crear ramas de trabajo / `avance` / `produccion`:**
   ```bash
   git checkout -b avance
   git push -u origin avance
   ```
4. **Guardar avances y actualizar cambios del equipo:**
   ```bash
   git pull origin main
   git add .
   git commit -m "Descripción clara del avance"
   git push
   ```
5. **Entregar en `main`:**
   ```bash
   git checkout main
   git pull origin main
   git merge avance
   git push origin main
   ```
