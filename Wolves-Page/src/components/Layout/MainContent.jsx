import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useCarouselContext } from "../../context/GlobalCarousel";
import { projectsData } from "../../data/projects";
import usePageTitle from "../../hooks/usePageTitle";
import { chunkProjects, PROJECTS_PAGE_SIZE } from "../../utils/chunkProjects";

// Secciones fijas
import AboutMe from "../Sections/AboutMe";
// Importar ProjectCard y datos
import Projects from "../Sections/Projects"; // ahora genera páginas dinámicas
import Welcome from "../Sections/Welcome";

// Importar SectionWrapper
import SectionWrapper from "./SectionWrapper.jsx";

const FLOWER_CLASS = "flower-trigger";
const HOVER_ZONE_WIDTH = "80px";

const MainContent = () => {
  usePageTitle("WolveJC | Portafolio y Proyectos");

  const { carouselRef, togglePause, startAcceleration, stopAcceleration, isPaused, currentSpeed } =
    useCarouselContext();

  const SIDEBAR_WIDTH = "64px";
  const HEADER_HEIGHT = "64px";
  const isAccelerating = Math.abs(currentSpeed) > 5.5;

  // -------------------------------------------------------------
  // Generar páginas dinámicas de proyectos
  // -------------------------------------------------------------
  const projectPages = chunkProjects(projectsData, PROJECTS_PAGE_SIZE);

  // -------------------------------------------------------------
  // Construir TODAS las secciones del carrusel
  // -------------------------------------------------------------
  // 1. Agregamos un 'id' único a cada sección para evitar usar el índice como key
  const sections = [
    { id: "welcome", component: <Welcome />, mode: "center" },
    ...projectPages.map((page, i) => ({
      id: `projects-page-${i}`,
      component: <Projects pageIndex={i} />, // Projects.jsx ya sabe renderizar la página correcta
      mode: "panel",
    })),
    { id: "about-me", component: <AboutMe />, mode: "default" },
  ];

  // Manejador de teclado para cumplir con a11y (Enter o Espacio)
  const handleCarouselKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      togglePause();
    }
  };

  return (
    <>
      {/* Contenedor principal del carrusel */}
      <div className="relative w-full h-[calc(100dvh-64px)] overflow-hidden">
        {/* Carrusel */}
        {/* 2. Agregamos role, tabIndex y onKeyDown al contenedor con onClick */}
        {/* biome-ignore lint/a11y/useSemanticElements: El contenedor envuelve tarjetas y enlaces interactivos, por lo que no puede ser un <button> nativo */}
        <div
          ref={carouselRef}
          role="button"
          tabIndex={0}
          aria-label="Pausar o reanudar carrusel"
          className="flex overflow-x-hidden h-full w-full relative focus:outline-none"
          onClick={togglePause}
          onKeyDown={handleCarouselKeyDown}
        >
          {/* === COPIA 1 === */}
          {sections.map((sec) => (
            <SectionWrapper key={sec.id} mode={sec.mode}>
              {sec.component}
            </SectionWrapper>
          ))}

          {/* === COPIA 2 (loop infinito) === */}
          {sections.map((sec) => (
            <SectionWrapper key={`copy-${sec.id}`} mode={sec.mode}>
              {sec.component}
            </SectionWrapper>
          ))}
        </div>

        {/* Flecha IZQUIERDA */}
        <ArrowButton
          side="left"
          height={HEADER_HEIGHT}
          width={SIDEBAR_WIDTH}
          onStart={() => startAcceleration(-1)}
          onStop={stopAcceleration}
        />

        {/* Flecha DERECHA */}
        <ArrowButton
          side="right"
          height={HEADER_HEIGHT}
          width={SIDEBAR_WIDTH}
          onStart={() => startAcceleration(1)}
          onStop={stopAcceleration}
        />
      </div>

      {/* Indicador de velocidad / pausa */}
      {(isPaused || isAccelerating) && (
        <div
          className="
            fixed
            top-[100px]
            left-1/2
            -translate-x-1/2
            bg-black/60
            text-white
            px-4 py-2
            rounded-lg
            z-[9999]
            text-base
            font-bold
            tracking-widest
            animate-pulse
            pointer-events-none
          "
        >
          {isPaused ? "PAUSADO" : `VELOCIDAD: ${Math.abs(currentSpeed).toFixed(1)}x`}
        </div>
      )}
    </>
  );
};

// -------------------------------------------------------------
// Flechas de aceleración
// -------------------------------------------------------------
const ArrowButton = ({ side, width, height, onStart, onStop }) => {
  const Icon = side === "left" ? FaChevronLeft : FaChevronRight;

  return (
    /* 3. Cambiamos <div> por <button> semántico y añadimos soporte de foco (onFocus/onBlur) */
    <button
      type="button"
      aria-label={
        side === "left" ? "Acelerar carrusel a la izquierda" : "Acelerar carrusel a la derecha"
      }
      className={`
        absolute top-0 bottom-0 flex items-center justify-center cursor-pointer
        opacity-0 hover:opacity-100 focus:opacity-100 transition duration-300
        z-30 bg-transparent border-none p-0
        ${FLOWER_CLASS}
      `}
      style={{
        marginTop: height,
        width: HOVER_ZONE_WIDTH,
        left: side === "left" ? width : "auto",
        right: side === "right" ? "0" : "auto",
      }}
      onMouseEnter={onStart}
      onMouseLeave={onStop}
      onFocus={onStart}
      onBlur={onStop}
    >
      <Icon
        className="text-white text-6xl select-none pointer-events-none transition duration-300"
        style={{
          transform: side === "left" ? "translateX(10px)" : "translateX(-10px)",
        }}
      />
    </button>
  );
};

export default MainContent;
