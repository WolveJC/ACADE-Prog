#include <array>
#include <iostream>
#include <limits>
#include <string>
#include <string_view>

using namespace std;

inline constexpr size_t kNumProductos = 3;
inline constexpr size_t kNombreCap = 45;

struct Producto {
    string nombre;
    int codigo{};
    double precio{};
    int existencia{};
};

struct Persona {
    char nom[kNombreCap]{};
    char ape[kNombreCap]{};
    string cedula;
    string tel;
    double credito{};
};

namespace {

void limpiar_entrada() {
    cin.clear();
    cin.ignore(numeric_limits<streamsize>::max(), '\n');
}

template <typename T>
bool leer_valor(string_view prompt, T& destino) {
    while (true) {
        cout << prompt;
        if (cin >> destino) {
            return true;
        }
        if (cin.eof()) {
            return false;
        }
        cout << "Entrada invalida. Intente de nuevo.\n";
        limpiar_entrada();
    }
}

template <size_t N>
bool leer_buffer_fijo(string_view prompt, char (&destino)[N]) {
    while (true) {
        cout << prompt;
        cin.width(static_cast<streamsize>(N));
        if (cin >> destino) {
            destino[N - 1] = '\0';
            limpiar_entrada();
            return true;
        }
        if (cin.eof()) {
            return false;
        }
        cout << "Entrada invalida. Intente de nuevo.\n";
        limpiar_entrada();
    }
}

} // namespace

int main() {
    array<Producto, kNumProductos> merca{};

    for (size_t i = 0; i < merca.size(); ++i) {
        cout << "--- Producto " << (i + 1) << " ---\n";
        if (!leer_valor("Nombre del producto: ", merca[i].nombre) ||
            !leer_valor("Codigo del producto: ", merca[i].codigo) ||
            !leer_valor("Precio del producto: ", merca[i].precio) ||
            !leer_valor("Existencia inicial: ", merca[i].existencia)) {
            return 1;
        }
        cout << '\n';
    }

    Persona cliente{};
    cout << "--- Datos del Cliente ---\n";
    if (!leer_buffer_fijo("Nombre de la persona: ", cliente.nom) ||
        !leer_buffer_fijo("Apellido de la persona: ", cliente.ape) ||
        !leer_valor("Cedula de la persona: ", cliente.cedula) ||
        !leer_valor("Telefono de la persona: ", cliente.tel) ||
        !leer_valor("Credito disponible de la persona: ", cliente.credito)) {
        return 1;
    }
    cout << '\n';

    int op = 0;
    while (op != 4) {
        cout << "\n===========================\n"
             << "BIENVENIDO - MENU PRINCIPAL\n"
             << "Credito disponible: " << cliente.credito << '\n'
             << "Elige una opcion de producto:\n";

        for (size_t i = 0; i < merca.size(); ++i) {
            cout << (i + 1) << ". " << merca[i].nombre
                 << " | Precio: " << merca[i].precio
                 << " | Stock: " << merca[i].existencia << '\n';
        }
        cout << "4. Salir del sistema\n";

        if (!leer_valor("Opcion: ", op)) {
            return 1;
        }

        if (op >= 1 && op <= static_cast<int>(kNumProductos)) {
            const size_t idx = static_cast<size_t>(op - 1);
            auto& prod = merca[idx];

            cout << "\n--- Producto Seleccionado: " << prod.nombre << " ---\n"
                 << "Disponibles en stock: " << prod.existencia << '\n'
                 << "Precio unitario: " << prod.precio << '\n';

            int cant = 0;
            if (!leer_valor("¿Cuanto desea adquirir? (Ingrese 0 para cancelar y volver al menu): ", cant)) {
                return 1;
            }

            if (cant == 0) {
                cout << "Operacion cancelada. Regresando al menu...\n";
            } else if (cant < 0) {
                cout << "Error: No puede ingresar cantidades negativas.\n";
            } else {
                const double total = static_cast<double>(cant) * prod.precio;
                if (cant > prod.existencia) {
                    cout << "¡Error! No hay suficiente existencia. Stock actual: " << prod.existencia << '\n';
                } else if (total > cliente.credito) {
                    cout << "¡Error! El cliente no posee suficiente crédito.\n"
                         << "Total de la compra: " << total << " | Crédito disponible: " << cliente.credito << '\n';
                } else {
                    prod.existencia -= cant;
                    cliente.credito -= total;
                    cout << "\n¡Compra realizada con exito!\n"
                         << "Se descontaron " << total << " de credito.\n"
                         << "Nuevo credito restante: " << cliente.credito << '\n';
                }
            }
        } else if (op == 4) {
            cout << "\nSaliendo del sistema. ¡Gracias por usar el programa!\n";
        } else {
            cout << "\nOpcion invalida. Intente de nuevo.\n";
        }
    }

    return 0;
}
