Wolves-Page

Portafolio personal interactivo de WolveJC. Un espacio que combina desarrollo web, presentación de proyectos y una experiencia visual inspirada en la estética de un bosque, junto con un apartado experimental dedicado a las APIs y la exploración de datos.

Contenido

- "Descripción" (#descripción)
- "Secciones de la aplicación" (#secciones-de-la-aplicación)
- "Tecnologías" (#tecnologías)
- "Estructura del proyecto" (#estructura-del-proyecto)
- "Requisitos" (#requisitos)
- "Instalación y ejecución" (#instalación-y-ejecución)
- "Integración con el backend" (#integración-con-el-backend)
- "Compilación para producción" (#compilación-para-producción)
- "Despliegue" (#despliegue)

Descripción

Wolves-Page es una aplicación frontend construida con React. Su propósito principal es presentar el perfil y los proyectos de WolveJC mediante una interfaz temática e interactiva.

La aplicación está organizada alrededor de dos experiencias principales:

- El Bosque: el espacio del portafolio, donde se presentan los proyectos y la información personal.
- El Café de las APIs: un espacio experimental que utiliza servicios externos a través de un backend para ofrecer recetas, información nutricional y curiosidades.

También incluye una página de contacto y un visor interactivo de documentación en PDF.

Secciones de la aplicación

1. El Bosque — Portafolio

La página principal presenta el contenido mediante un carrusel horizontal con navegación entre secciones.

Sus componentes principales son:

- Bienvenida: introducción al portafolio.
- Proyectos: presentación de los proyectos mediante tarjetas distribuidas en páginas. La cantidad de páginas se calcula a partir de los datos disponibles.
- Sobre mí: sección de presentación personal y habilidades.

El carrusel utiliza una estructura de navegación circular y adapta su número de secciones al contenido del portafolio.

La interfaz incorpora elementos visuales propios, como un cursor personalizado, transiciones animadas y un fondo cuyo color evoluciona a lo largo de las secciones.

2. El Café de las APIs

Una sección experimental centrada en el consumo e integración de APIs.

Incluye:

- Receta del día: obtiene una receta aleatoria y presenta sus ingredientes, medidas, imagen e instrucciones.
- Información nutricional: muestra los valores nutricionales asociados a la receta mediante barras visuales e información interactiva.
- Curiosidad del día: presenta una trivia relacionada con alimentos y gastronomía.

Las solicitudes que requieren acceso a servicios externos pasan por el backend de Wolves-Page, evitando exponer directamente las claves de las APIs en el navegador.

3. Documentación

Incluye un visor de documentos PDF basado en "react-pdf".

Sus funcionalidades son:

- Visualización página por página.
- Navegación entre páginas.
- Ajuste del ancho del documento al espacio disponible.
- Cambio entre tema claro y oscuro.
- Acceso a la descarga del documento.

El documento se encuentra en "public/docs/doc_proj.pdf".

4. Contacto

Formulario de contacto integrado con FormSubmit.

Permite enviar mensajes mediante los campos de nombre, correo electrónico y contenido del mensaje.

5. Elementos de interfaz

La aplicación incorpora otros elementos compartidos:

- Cursor personalizado con diferentes iconos según la sección.
- Barra de navegación adaptativa.
- Barra lateral con elementos interactivos.
- Efectos de lupa en los iconos de habilidades y nutrición.
- Transiciones animadas entre rutas.
- Paleta de colores y estilos temáticos definidos mediante Tailwind CSS.

Tecnologías

Tecnología| Uso
React 18| Construcción de la interfaz
React DOM| Renderizado de la aplicación
React Router DOM| Navegación entre páginas
Vite| Servidor de desarrollo y herramienta de compilación
Tailwind CSS 4| Estilos y diseño visual
PostCSS| Procesamiento de CSS
Framer Motion| Animaciones y transiciones
React Icons| Iconografía
React PDF| Visualización de documentos PDF
Web Vitals| Métricas de rendimiento

Estructura del proyecto

Wolves-Page/
├── public/
│   ├── docs/
│   │   └── doc_proj.pdf
│   ├── textures/
│   ├── manifest.json
│   ├── robots.txt
│   ├── sitemap.xml
│   └── .well-known/
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── Cafe/
│   │   ├── Cursor/
│   │   ├── Layout/
│   │   ├── Sections/
│   │   └── UI/
│   │
│   ├── context/
│   ├── data/
│   ├── hooks/
│   ├── pages/
│   ├── styles/
│   ├── utils/
│   │
│   ├── App.jsx
│   └── index.js
│
├── index.html
├── package.json
├── package-lock.json
├── postcss.config.js
├── vite.config.mjs
└── vercel.json

Organización del código

- "components/Cafe/": componentes visuales y funcionales del Café de las APIs.
- "components/Cursor/": implementación del cursor personalizado.
- "components/Layout/": estructura compartida, navegación, barras laterales y transiciones.
- "components/Sections/": secciones principales del portafolio.
- "components/UI/": componentes reutilizables de interfaz.
- "context/": estados compartidos para el carrusel, las transiciones y la información nutricional.
- "data/": información de proyectos, habilidades y datos nutricionales.
- "hooks/": hooks reutilizables para navegación y comportamiento de la interfaz.
- "pages/": páginas correspondientes a las rutas de la aplicación.
- "styles/": estilos globales y configuración del tema visual.
- "utils/": funciones auxiliares para organizar proyectos y calcular colores.

Requisitos

- Node.js. El proyecto declara la versión "22.x" en "package.json".
- npm.
- Backend de Wolves-Page para las funcionalidades que dependen de sus endpoints.

Instalación y ejecución

Clona el repositorio y accede al directorio del frontend:

git clone <URL_DEL_REPOSITORIO>
cd ACADE-Prog/Wolves-Page

Instala las dependencias:

npm ci

Inicia el servidor de desarrollo:

npm run dev

Por defecto, Vite estará disponible en:

http://localhost:3000

El servidor se configura para escuchar en "0.0.0.0", lo que permite acceder desde otros dispositivos de la misma red cuando la configuración de red lo permite.

También se conserva el comando:

npm start

que inicia el mismo servidor de desarrollo.

Integración con el backend

Wolves-Page utiliza un backend independiente para gestionar determinadas solicitudes y mantener las credenciales de servicios externos fuera del código del navegador.

En desarrollo, "vite.config.mjs" configura un proxy para las solicitudes que comienzan con "/api":

server: {
  proxy: {
    "/api": {
      target: "http://localhost:5000",
      changeOrigin: true,
    },
  },
},

Por tanto, el backend debe estar disponible en "http://localhost:5000", salvo que se modifique el destino del proxy.

El frontend utiliza endpoints del backend para funcionalidades como:

- Obtención de recetas.
- Obtención de curiosidades.
- Análisis nutricional.
- Acceso a imágenes de recetas mediante el proxy correspondiente.

URL del backend

El componente de trivia contempla la variable de entorno:

VITE_BACKEND_URL=

Si se necesita utilizar una URL absoluta para el backend, puede definirse en un archivo ".env" ubicado en la raíz de "Wolves-Page".

Cuando se deja vacía, el componente utiliza rutas relativas, que en desarrollo pueden ser atendidas por el proxy de Vite.

En producción, la URL y la disponibilidad de los endpoints deben corresponder a la configuración real del backend desplegado.

Importante: las variables con prefijo "VITE_" se incorporan al código del cliente durante la compilación. No deben contener claves privadas ni credenciales secretas.

Compilación para producción

Para generar la versión de producción:

npm run build

Vite genera los archivos compilados en:

dist/

Para revisar localmente esa compilación:

npm run preview

El servidor de vista previa utiliza el puerto "3000" por defecto.

Despliegue

El proyecto incluye un archivo "vercel.json" con reglas de reescritura para las rutas de la aplicación y encabezados de seguridad.

Las rutas principales contempladas son:

Ruta| Sección
"/"| Portafolio — El Bosque
"/cafe"| El Café de las APIs
"/contact"| Contacto
"/documentacion"| Visor de documentación

Al desplegar, es necesario comprobar que:

1. El comando de compilación sea "npm run build".
2. El directorio de salida sea "dist".
3. Los archivos estáticos de "public/" estén incluidos en la publicación.
4. Las rutas de React Router puedan resolverse correctamente.
5. El backend esté desplegado y accesible desde el frontend.
6. La URL del backend esté configurada según el entorno de producción.

---

Wolves-Page
Un portafolio donde la tecnología, la interacción y la identidad visual conviven en una misma experiencia.