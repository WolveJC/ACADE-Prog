import type { Routes } from "@angular/router";
import { CafePageComponent } from "./pages/cafe-page/cafe-page.component";
import { ContactPageComponent } from "./pages/contact-page/contact-page.component";
import { MainContentComponent } from "./pages/main-content/main-content.component";
import { ProjectDocumentationViewerComponent } from "./pages/project-documentation-viewer/project-documentation-viewer.component";

export const routes: Routes = [
  { path: "", component: MainContentComponent, title: "WolveJC | Portafolio" },
  { path: "contact", component: ContactPageComponent, title: "WolveJC | Contacto" },
  { path: "cafe", component: CafePageComponent, title: "WolveJC | El Café" },
  {
    path: "documentacion",
    component: ProjectDocumentationViewerComponent,
    title: "WolveJC | Documentación",
  },
  { path: "**", redirectTo: "" },
];
