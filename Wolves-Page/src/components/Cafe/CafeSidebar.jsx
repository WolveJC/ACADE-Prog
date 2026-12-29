import { useEffect, useRef, useState } from "react";
import { useNutritionContext } from "../../context/NutritionContext";
import { nutritionData as staticNutritionData } from "../../data/nutrition"; // Datos estáticos
import NutritionBar from "./NutritionBar";

const B_COMPLEX_NAMES = new Set([
  "Vitamina B1",
  "Vitamina B2",
  "Vitamina B3",
  "Vitamina B5",
  "Vitamina B6",
  "Vitamina B7",
  "Vitamina B9",
  "Vitamina B12",
]);

const B_COMPLEX_ICON = staticNutritionData.find((item) => item.name === "Vitamina B1")?.Icon;

const CafeSidebar = () => {
  const { nutritionData, isNutritionLoading, nutritionError } = useNutritionContext();
  const sidebarRef = useRef(null);

  // Mismo patrón de tracking de mouse que Sidebar.jsx (Bosque) usa para
  // Skill-Icon.jsx: NutritionBar es su "gemelo" y necesita exactamente
  // estos dos datos (posición del mouse + si el sidebar está en hover)
  // para el efecto de lupa.
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isSidebarHovering, setIsSidebarHovering] = useState(false);

  // Controla la apertura del grupo de vitaminas B.
  const [isBGroupHovered, setIsBGroupHovered] = useState(false);
  const [isBGroupPinned, setIsBGroupPinned] = useState(false);

  useEffect(() => {
    let frameId = null;

    const handleMouseMove = (e) => {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        setMousePosition({ x: e.clientX, y: e.clientY });
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, []);

  // Renderiza el contenido dinámico del sidebar
  const renderContent = () => {
    if (isNutritionLoading) {
      return (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pan-tostado mx-auto mb-2"></div>
          <p className="text-sm text-pan-tostado">Cargando...</p>
        </div>
      );
    }

    // CRÍTICO: NO mostrar nutritionError aquí. La franja superior ya lo hace.
    if (!nutritionData || !nutritionData.totalNutrients) {
      // Mostrar un mensaje "No hay datos" SOLO si no hay un error global.
      // Si hay un error global (nutritionError), la franja ya lo maneja.
      if (nutritionError) {
        return (
          <div className="text-center py-8 text-sm text-gray-400 italic">
            No hay datos de nutrición disponibles.
          </div>
        );
      }
      return (
        <div className="text-center py-8 text-sm text-gray-400 italic">
          Sin datos nutricionales.
        </div>
      );
    }

    // Si hay datos, renderizar un NutritionBar por cada nutriente
    // (el gemelo de SkillIcon: ícono con lupa + barra animada al pasar
    // el mouse, en vez de una lista plana de texto).
    const CORE_MACROS = ["Calorías", "Proteínas", "Carbohidratos", "Grasas Totales"];

    const renderNutritionBar = (item) => {
      const nutrientKey = item.name.replace(/\s+/g, ""); // Ej: 'Calorías' -> 'Calorias'
      // Encuentra el valor del nutriente en el data de Edamam
      const nutrientInfo = nutritionData.totalNutrients[nutrientKey];
      const isCoreMacro = CORE_MACROS.includes(item.name);

      // Si no encontramos un valor específico de Edamam Y no es uno
      // de los 4 macros núcleo, no se muestra (igual que antes, para
      // no listar 20 barras en 0 cuando el dato simplemente no vino).
      if (!nutrientInfo && !isCoreMacro) return null;

      const apiData = {
        quantity:
          nutrientInfo && typeof nutrientInfo.quantity === "number" ? nutrientInfo.quantity : 0,
        unit: (nutrientInfo && nutrientInfo.unit) || item.unit,
      };

      return (
        <NutritionBar
          key={item.name}
          staticData={item}
          apiData={apiData}
          mousePosition={mousePosition}
          sidebarRef={sidebarRef}
          isSidebarHovering={isSidebarHovering}
        />
      );
    };

    const regularNutrients = staticNutritionData.filter((item) => !B_COMPLEX_NAMES.has(item.name));

    const bVitaminBars = staticNutritionData
      .filter((item) => B_COMPLEX_NAMES.has(item.name))
      .map(renderNutritionBar)
      .filter(Boolean);

    const isBGroupOpen = isBGroupHovered || isBGroupPinned;
    const BComplexIcon = B_COMPLEX_ICON;

    return (
      <div className="space-y-1">
        {regularNutrients.map(renderNutritionBar)}

        {bVitaminBars.length > 0 && (
          /* biome-ignore lint/a11y/noStaticElementInteractions: contenedor visual para animación hover del grupo B */
          <div
            className="w-full"
            onMouseEnter={() => setIsBGroupHovered(true)}
            onMouseLeave={() => setIsBGroupHovered(false)}
          >
            <button
              type="button"
              className="
                w-full h-10 flex items-center justify-center gap-2
                rounded-md transition-colors duration-200
                hover:bg-pan-tostado/10 focus-visible:outline-none
                focus-visible:ring-2 focus-visible:ring-pan-tostado
              "
              aria-expanded={isBGroupOpen}
              aria-controls="b-complex-grid"
              onClick={() => setIsBGroupPinned((previous) => !previous)}
              onFocus={() => setIsBGroupHovered(true)}
              onBlur={() => setIsBGroupHovered(false)}
            >
              {BComplexIcon && <BComplexIcon className="text-blue-400 text-xl" />}
              <span className="text-sm font-semibold text-pan-tostado">Complejo B</span>
              <span className="text-xs text-pan-tostado">{isBGroupOpen ? "▲" : "▼"}</span>
            </button>

            {isBGroupOpen && (
              <div id="b-complex-grid" className="grid grid-cols-4 gap-x-1 gap-y-1 py-2">
                {bVitaminBars}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    /* biome-ignore lint/a11y/noStaticElementInteractions: contenedor visual para animación hover del grupo B */
    <div
      ref={sidebarRef}
      className="
                bg-moca p-4 rounded-lg shadow-xl border border-pan-tostado
                lg:h-[calc(100vh-8rem)] lg:overflow-y-auto lg:sticky lg:top-28
                transition-all duration-300 ease-in-out
                flex flex-col
            "
      onMouseEnter={() => setIsSidebarHovering(true)}
      onMouseLeave={() => setIsSidebarHovering(false)}
    >
      <h3 className="text-xl font-serif font-bold text-pan-tostado mb-4 text-center">Nutrición</h3>
      {renderContent()}
    </div>
  );
};

export default CafeSidebar;
