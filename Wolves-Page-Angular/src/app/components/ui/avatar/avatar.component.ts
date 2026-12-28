import { Component, computed, input } from "@angular/core";

@Component({
  selector: "app-avatar",
  standalone: true,
  template: `
    <img
      src="/assets/avatar.webp"
      alt="Avatar de Portafolio"
      [class]="classes()"
    />
  `,
})
export class AvatarComponent {
  readonly size = input<"small" | "medium" | "large">("large");
  readonly extraClass = input<string>("");

  readonly classes = computed(() => {
    const sizeMap: Record<"small" | "medium" | "large", string> = {
      small: "w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 hover:scale-[1.03]",
      medium: "w-24 h-24 sm:w-28 sm:h-28 md:w-36 md:h-36 hover:scale-105",
      large: "w-28 h-28 sm:w-32 sm:h-32 md:w-44 md:h-44 lg:w-52 lg:h-52 hover:scale-105",
    };

    return `rounded-full object-cover shadow-2xl border-2 sm:border-4 border-green-300 transition-transform duration-300 ${sizeMap[this.size()]} ${this.extraClass()}`;
  });
}
