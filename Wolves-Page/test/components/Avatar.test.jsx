import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import avatarImg from "../../src/assets/avatar.webp";
import Avatar from "../../src/components/UI/Avatar";

describe("Avatar", () => {
  describe("Renderizado e imagen", () => {
    it("renderiza una imagen", () => {
      render(<Avatar />);

      expect(screen.getByRole("img", { name: "Avatar de Portafolio" })).toBeInTheDocument();
    });

    it("utiliza la imagen importada como origen", () => {
      render(<Avatar />);

      expect(screen.getByRole("img")).toHaveAttribute("src", avatarImg);
    });

    it("mantiene el texto alternativo esperado", () => {
      render(<Avatar />);

      expect(screen.getByAltText("Avatar de Portafolio")).toBeInTheDocument();
    });
  });

  describe("Tamaños", () => {
    it("utiliza large como tamaño predeterminado", () => {
      render(<Avatar />);

      const avatar = screen.getByRole("img");

      expect(avatar).toHaveClass(
        "w-28",
        "h-28",
        "sm:w-32",
        "sm:h-32",
        "md:w-44",
        "md:h-44",
        "lg:w-52",
        "lg:h-52",
      );

      expect(avatar).toHaveClass("hover:scale-105");
    });

    it("aplica las clases responsivas de large explícitamente", () => {
      render(<Avatar size="large" />);

      const avatar = screen.getByRole("img");

      expect(avatar).toHaveClass(
        "w-28",
        "h-28",
        "sm:w-32",
        "sm:h-32",
        "md:w-44",
        "md:h-44",
        "lg:w-52",
        "lg:h-52",
      );
    });

    it("aplica las clases responsivas de small", () => {
      render(<Avatar size="small" />);

      const avatar = screen.getByRole("img");

      expect(avatar).toHaveClass("w-10", "h-10", "sm:w-12", "sm:h-12", "md:w-14", "md:h-14");

      expect(avatar).toHaveClass("hover:scale-[1.03]");
    });

    it("no aplica el efecto hover de large cuando usa small", () => {
      render(<Avatar size="small" />);

      const avatar = screen.getByRole("img");

      expect(avatar).not.toHaveClass("hover:scale-105");
    });
  });

  describe("Estilos estructurales", () => {
    it("mantiene las clases visuales comunes", () => {
      render(<Avatar />);

      const avatar = screen.getByRole("img");

      expect(avatar).toHaveClass(
        "rounded-full",
        "object-cover",
        "shadow-2xl",
        "border-2",
        "sm:border-4",
        "border-green-300",
        "transition-transform",
        "duration-300",
      );
    });

    it("acepta clases personalizadas", () => {
      render(<Avatar className="custom-avatar test-class" />);

      const avatar = screen.getByRole("img");

      expect(avatar).toHaveClass("custom-avatar", "test-class");
    });

    it("conserva los estilos originales al recibir clases personalizadas", () => {
      render(<Avatar className="custom-avatar" />);

      const avatar = screen.getByRole("img");

      expect(avatar).toHaveClass("rounded-full", "object-cover", "shadow-2xl", "custom-avatar");
    });

    it("permite combinar tamaño small y clases personalizadas", () => {
      render(<Avatar size="small" className="header-avatar" />);

      const avatar = screen.getByRole("img");

      expect(avatar).toHaveClass("w-10", "h-10", "hover:scale-[1.03]", "header-avatar");
    });

    it("permite una cadena vacía como className", () => {
      render(<Avatar className="" />);

      expect(screen.getByRole("img")).toBeInTheDocument();
    });
  });
});
