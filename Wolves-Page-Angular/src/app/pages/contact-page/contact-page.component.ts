import { Component, inject } from "@angular/core";
import { TransitionService } from "../../services/transition.service";

@Component({
  selector: "app-contact-page",
  standalone: true,
  template: `
    <div class="p-8 max-w-xl mx-auto">
      <a
        href="/"
        (click)="goHome($event)"
        class="flex items-center text-white hover:text-gray-300 mb-6 transition duration-300 leaf-trigger"
      >
        <img
          src="/assets/arrow-return.png"
          alt="Volver"
          class="w-8 h-8 mr-2"
        />
        <span class="font-semibold">Volver al Portafolio</span>
      </a>

      <h1 class="text-4xl font-bold mb-3 text-white">
        ¡Hablemos en la Profundidad del Bosque!
      </h1>
      <p class="text-lg mb-8 text-gray-300">
        Siempre estoy dispuesto a conversar sobre proyectos, ideas o tecnología.
        Escríbeme y exploremos nuevas sendas juntos.
      </p>

      <form
        [action]="formEndpoint"
        method="POST"
        class="space-y-4 p-6 bg-forest-start/50 border border-gray-700 rounded-xl shadow-2xl"
      >
        <input
          type="text"
          name="name"
          placeholder="Tu Nombre"
          required
          class="w-full p-3 rounded-sm bg-gray-800 border border-gray-700 text-white focus:outline-hidden focus:ring-2 focus:ring-green-500"
        />

        <input
          type="email"
          name="email"
          placeholder="Tu Correo Electrónico"
          required
          class="w-full p-3 rounded-sm bg-gray-800 border border-gray-700 text-white focus:outline-hidden focus:ring-2 focus:ring-green-500"
        />

        <input type="hidden" name="_subject" value="Nuevo mensaje desde Wolves-Page (Angular)" />

        <textarea
          name="message"
          placeholder="Cuéntame sobre tu idea..."
          rows="4"
          required
          class="w-full p-3 rounded-sm bg-gray-800 border border-gray-700 text-white focus:outline-hidden focus:ring-2 focus:ring-green-500 resize-none"
        ></textarea>

        <button
          type="submit"
          class="w-full py-3 bg-green-700 text-white font-bold rounded-sm hover:bg-green-600 transition duration-300 shadow-lg leaf-trigger"
        >
          Enviar Mensaje y Conectar
        </button>
      </form>
    </div>
  `,
})
export class ContactPageComponent {
  private readonly transition = inject(TransitionService);
  readonly formEndpoint = "https://formsubmit.co/walkgotrlust@hotmail.com";

  goHome(event: MouseEvent): void {
    event.preventDefault();
    this.transition.startTransition("/");
  }
}
