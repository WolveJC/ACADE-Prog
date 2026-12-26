import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

// Componentes de Layout
import Header from "./components/Layout/Header.jsx";
import Sidebar from "./components/Layout/Sidebar.jsx";
import MainContent from "./components/Layout/MainContent.jsx";
import ContactPage from "./pages/ContactPage.jsx";
// CafeLayout envuelve CafePage con su propio NutritionProvider,
// escopado solo a /cafe (antes el Provider vivía en la raíz de
// toda la app, sin que nadie fuera de /cafe lo necesitara).
import CafeLayout from "./components/Layout/CafeLayout.jsx";
import ProjectDocumentationViewer from "./pages/ProjectDocumentationViewer.jsx";
import TransitionOverlay from "./components/Layout/TransitionOverlay";

// Componentes y Contextos
import CustomCursor from "./components/Cursor/CustomCursor.jsx";
import { CarouselProvider } from "./context/GlobalCarousel.jsx";
import { TransitionProvider } from "./context/TransitionContext";

// Fuente única de verdad del número real de secciones del carrusel
// (Welcome + páginas de proyectos + AboutMe). Ver utils/chunkProjects.js.
import { projectsData } from "./data/projects";
import { getUniqueSectionsCount } from "./utils/chunkProjects";

// --------------------------------------------------------
const LayoutWrapper = () => {
  const location = useLocation();
  const isCafePage = location.pathname === "/cafe";
  const isDocPage = location.pathname === "/documentacion";

  const bgClasses = isCafePage
    ? "bg-leche-crema text-cafe-oscuro"
    : "bg-linear-to-b from-forest-start via-forest-mid to-forest-end text-white";

  return (
    <div
      className={`
        relative min-h-screen pt-16
        transition-colors duration-1000 ease-in-out
        ${bgClasses}
      `}
    >
      <Header />

      {!isCafePage && !isDocPage && <Sidebar />}

      <main>
        <Routes>
          <Route path="/" element={<MainContent />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/cafe" element={<CafeLayout />} />
          <Route
            path="/documentacion"
            element={<ProjectDocumentationViewer />}
          />
        </Routes>
      </main>

      <TransitionOverlay />
    </div>
  );
};

// --------------------------------------------------------
function App() {
  // Se calcula UNA vez, a partir de la misma data que usa MainContent.jsx
  // para construir `sections`. Si projectsData crece y suma una página más,
  // este número crece automáticamente con ella.
  const totalUniqueSlides = getUniqueSectionsCount(projectsData);
  const totalSlides = totalUniqueSlides * 2; // *2 por la copia del loop infinito

  return (
    <Router>
      {/* Cursor personalizado SIEMPRE visible */}
      <div className="cursor-none">
        <CustomCursor />

        <TransitionProvider>
          <CarouselProvider
            totalUniqueSlides={totalUniqueSlides}
            totalSlides={totalSlides}
          >
            <LayoutWrapper />
          </CarouselProvider>
        </TransitionProvider>
      </div>
    </Router>
  );
}

export default App;
