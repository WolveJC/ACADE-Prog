import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import ContactPage from "../../src/pages/ContactPage";

const mocks = vi.hoisted(() => ({
  usePageTitle: vi.fn(),
}));

vi.mock("../../src/hooks/usePageTitle", () => ({
  default: mocks.usePageTitle,
}));

const renderContactPage = () =>
  render(
    <MemoryRouter>
      <ContactPage />
    </MemoryRouter>,
  );

describe("ContactPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  describe("Renderizado", () => {
    it("muestra el título principal de contacto", () => {
      renderContactPage();

      expect(
        screen.getByRole("heading", {
          level: 1,
          name: "¡Hablemos en la Profundidad del Bosque!",
        }),
      ).toBeInTheDocument();
    });

    it("muestra el texto introductorio", () => {
      renderContactPage();

      expect(
        screen.getByText(
          /Siempre estoy dispuesto a conversar sobre proyectos, ideas o tecnología/i,
        ),
      ).toBeInTheDocument();
    });

    it("renderiza el formulario de contacto", () => {
      renderContactPage();

      expect(
        screen.getByRole("button", {
          name: "Enviar Mensaje y Conectar",
        }),
      ).toBeInTheDocument();
    });
  });

  describe("Navegación de retorno", () => {
    it("muestra el enlace para volver al portafolio", () => {
      renderContactPage();

      expect(
        screen.getByRole("link", {
          name: /Volver al Portafolio/i,
        }),
      ).toBeInTheDocument();
    });

    it("dirige el enlace de retorno a la ruta principal", () => {
      renderContactPage();

      expect(
        screen.getByRole("link", {
          name: /Volver al Portafolio/i,
        }),
      ).toHaveAttribute("href", "/");
    });

    it("muestra la imagen de retorno con texto alternativo", () => {
      renderContactPage();

      expect(
        screen.getByRole("img", {
          name: "Volver",
        }),
      ).toBeInTheDocument();
    });
  });

  describe("Configuración del formulario", () => {
    it("utiliza el método POST", () => {
      renderContactPage();

      const form = document.querySelector("form");

      expect(form).toHaveAttribute("method", "post");
    });

    it("envía el formulario al servicio FormSubmit configurado", () => {
      renderContactPage();

      const form = document.querySelector("form");

      expect(form).toHaveAttribute(
        "action",
        expect.stringMatching(/^https:\/\/formsubmit\.co\//),
      );
    });

    it("contiene los tres campos de entrada esperados", () => {
      renderContactPage();

      expect(
        screen.getByPlaceholderText("Tu Nombre"),
      ).toBeInTheDocument();

      expect(
        screen.getByPlaceholderText("Tu Correo Electrónico"),
      ).toBeInTheDocument();

      expect(
        screen.getByPlaceholderText("Cuéntame sobre tu idea..."),
      ).toBeInTheDocument();
    });

    it("configura el campo de nombre como texto obligatorio", () => {
      renderContactPage();

      const nameInput = screen.getByPlaceholderText("Tu Nombre");

      expect(nameInput).toHaveAttribute("type", "text");
      expect(nameInput).toHaveAttribute("name", "name");
      expect(nameInput).toBeRequired();
    });

    it("configura el campo de correo como email obligatorio", () => {
      renderContactPage();

      const emailInput = screen.getByPlaceholderText(
        "Tu Correo Electrónico",
      );

      expect(emailInput).toHaveAttribute("type", "email");
      expect(emailInput).toHaveAttribute("name", "email");
      expect(emailInput).toBeRequired();
    });

    it("configura el mensaje como un área de texto obligatoria", () => {
      renderContactPage();

      const messageInput = screen.getByPlaceholderText(
        "Cuéntame sobre tu idea...",
      );

      expect(messageInput.tagName).toBe("TEXTAREA");
      expect(messageInput).toHaveAttribute("name", "message");
      expect(messageInput).toHaveAttribute("rows", "4");
      expect(messageInput).toBeRequired();
    });

    it("incluye el asunto oculto del mensaje", () => {
      renderContactPage();

      const subjectInput = document.querySelector(
        'input[name="_subject"]',
      );

      expect(subjectInput).toBeInTheDocument();
      expect(subjectInput).toHaveAttribute("type", "hidden");
      expect(subjectInput).toHaveValue(
        "Nuevo mensaje desde Wolves-Page",
      );
    });

    it("configura el botón como submit", () => {
      renderContactPage();

      expect(
        screen.getByRole("button", {
          name: "Enviar Mensaje y Conectar",
        }),
      ).toHaveAttribute("type", "submit");
    });
  });

  describe("Título del documento", () => {
    it("establece el título de la página mediante usePageTitle", () => {
      renderContactPage();

      expect(mocks.usePageTitle).toHaveBeenCalledWith(
        "WolveJC | Contacto",
      );

      expect(mocks.usePageTitle).toHaveBeenCalledTimes(1);
    });
  });
});
