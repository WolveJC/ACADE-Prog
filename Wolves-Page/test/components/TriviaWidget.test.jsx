import React, { StrictMode, useState } from "react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import TriviaWidget from "../../src/components/Cafe/TriviaWidget";

const BACKEND_URL = process.env.VITE_BACKEND_URL;

const createResponse = ({
  status = 200,
  ok = true,
  data = { text: "Los tomates son técnicamente frutas." },
  jsonError = null,
} = {}) => ({
  status,
  ok,
  json: jsonError
    ? vi.fn().mockRejectedValue(jsonError)
    : vi.fn().mockResolvedValue(data),
});

describe("TriviaWidget", () => {
  let consoleError;

  beforeEach(() => {
    vi.clearAllMocks();

    vi.stubGlobal("fetch", vi.fn());

    consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    consoleError.mockRestore();
    vi.unstubAllGlobals();
  });

  describe("Renderizado inicial", () => {
    it("muestra el título del widget", () => {
      fetch.mockReturnValue(new Promise(() => {}));

      render(<TriviaWidget />);

      expect(
        screen.getByRole("heading", {
          name: "Curiosidad del Día",
        }),
      ).toBeInTheDocument();
    });

    it("muestra el indicador de carga mientras espera la respuesta", () => {
      fetch.mockReturnValue(new Promise(() => {}));

      render(<TriviaWidget />);

      expect(
        screen.getByText("Buscando un dato interesante..."),
      ).toBeInTheDocument();
    });

    it("realiza una solicitud al backend al montarse", async () => {
      fetch.mockResolvedValue(createResponse());

      render(<TriviaWidget />);

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(1);
      });

      expect(fetch).toHaveBeenCalledWith(
        `${BACKEND_URL}/api/trivia`,
      );
    });
  });

  describe("Respuesta exitosa", () => {
    it("muestra la curiosidad recibida", async () => {
      const trivia = "La vainilla proviene de una orquídea.";

      fetch.mockResolvedValue(
        createResponse({
          data: { text: trivia },
        }),
      );

      render(<TriviaWidget />);

      expect(
        await screen.findByText(trivia),
      ).toBeInTheDocument();
    });

    it("retira el indicador de carga después de recibir la respuesta", async () => {
      fetch.mockResolvedValue(createResponse());

      render(<TriviaWidget />);

      await screen.findByText(
        "Los tomates son técnicamente frutas.",
      );

      expect(
        screen.queryByText("Buscando un dato interesante..."),
      ).not.toBeInTheDocument();
    });

    it("muestra el texto recibido sin modificarlo", async () => {
      const trivia = "  Dato con espacios al inicio y al final.  ";

      fetch.mockResolvedValue(
        createResponse({
          data: { text: trivia },
        }),
      );

      render(<TriviaWidget />);

      const paragraph = await screen.findByText(
        (_content, element) =>
          element?.tagName === "P" &&
          element.textContent === trivia,
      );

      expect(paragraph.textContent).toBe(trivia);
    });
  });

  describe("Respuestas HTTP", () => {
    it("muestra un mensaje específico cuando recibe HTTP 429", async () => {
      fetch.mockResolvedValue(
        createResponse({
          status: 429,
          ok: false,
        }),
      );

      render(<TriviaWidget />);

      expect(
        await screen.findByText(
          "Ya usaste tu curiosidad del día. Vuelve más tarde.",
        ),
      ).toBeInTheDocument();
    });

    it("muestra un mensaje genérico ante otros errores HTTP", async () => {
      fetch.mockResolvedValue(
        createResponse({
          status: 500,
          ok: false,
        }),
      );

      render(<TriviaWidget />);

      expect(
        await screen.findByText(
          "Curiosidad del día no disponible. Inténtalo de nuevo más tarde.",
        ),
      ).toBeInTheDocument();
    });

    it("también maneja errores HTTP 400", async () => {
      fetch.mockResolvedValue(
        createResponse({
          status: 400,
          ok: false,
        }),
      );

      render(<TriviaWidget />);

      expect(
        await screen.findByText(
          "Curiosidad del día no disponible. Inténtalo de nuevo más tarde.",
        ),
      ).toBeInTheDocument();
    });
  });

  describe("Errores de procesamiento", () => {
    it("maneja errores de red", async () => {
      fetch.mockRejectedValue(new TypeError("Failed to fetch"));

      render(<TriviaWidget />);

      expect(
        await screen.findByText(
          "Curiosidad del día no disponible. Inténtalo de nuevo más tarde.",
        ),
      ).toBeInTheDocument();

      expect(consoleError).toHaveBeenCalled();
    });

    it("maneja respuestas JSON inválidas", async () => {
      fetch.mockResolvedValue(
        createResponse({
          jsonError: new SyntaxError("Unexpected token"),
        }),
      );

      render(<TriviaWidget />);

      expect(
        await screen.findByText(
          "Curiosidad del día no disponible. Inténtalo de nuevo más tarde.",
        ),
      ).toBeInTheDocument();

      expect(consoleError).toHaveBeenCalled();
    });

    it("comprueba el comportamiento cuando la respuesta no contiene text", async () => {
      fetch.mockResolvedValue(
        createResponse({
          data: {},
        }),
      );

      render(<TriviaWidget />);

      await waitFor(() => {
        expect(
          screen.queryByText("Buscando un dato interesante..."),
        ).not.toBeInTheDocument();
      });

      // Actualmente el componente asigna undefined a trivia.
      // No se presupone todavía un mensaje alternativo.
      expect(
        screen.getByRole("heading", {
          name: "Curiosidad del Día",
        }),
      ).toBeInTheDocument();
    });
  });

  describe("Control de solicitudes", () => {
    it("no realiza solicitudes adicionales durante los renders", async () => {
      fetch.mockResolvedValue(createResponse());

      const Parent = () => {
        const [count, setCount] = useState(0);

        return (
          <>
            <button
              type="button"
              onClick={() => setCount((value) => value + 1)}
            >
              Actualizar padre
            </button>

            <span>{count}</span>

            <TriviaWidget />
          </>
        );
      };

      render(<Parent />);

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(1);
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Actualizar padre",
        }),
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Actualizar padre",
        }),
      );

      expect(fetch).toHaveBeenCalledTimes(1);
    });

    it("comprueba el comportamiento bajo React StrictMode", async () => {
      fetch.mockResolvedValue(createResponse());

      render(
        <StrictMode>
          <TriviaWidget />
        </StrictMode>,
      );

      await waitFor(() => {
        expect(fetch).toHaveBeenCalled();
      });

      // React StrictMode puede ejecutar los efectos dos veces
      // durante su ciclo de montaje de desarrollo.
      // No imponemos todavía un número exacto de solicitudes.
      expect(fetch.mock.calls.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe("Ciclo de vida", () => {
    it("permite desmontar el widget mientras la petición está pendiente", () => {
      fetch.mockReturnValue(new Promise(() => {}));

      const { unmount } = render(<TriviaWidget />);

      expect(
        screen.getByText("Buscando un dato interesante..."),
      ).toBeInTheDocument();

      expect(() => unmount()).not.toThrow();
    });
  });
});
