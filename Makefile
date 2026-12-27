# Makefile GLOBAL para la compilación independiente de CodeQL

CXX := g++
CXXFLAGS_BASE := -std=c++11
CXXFLAGS_STD := $(CXXFLAGS_BASE)

# 1. Encontrar TODOS los archivos .cpp en la raíz y subcarpetas (excluyendo .git).
SOURCES := $(shell find . -path './.git' -prune -o -name '*.cpp' -print)

# 2. Crear una lista de TARGETS (ejecutables) a partir de los SOURCES.
TARGETS := $(patsubst %.cpp, %, $(SOURCES))

# Excepción explícita para el archivo migrado a C++20.
Curso-CPP/Venta_3Productos: CXXFLAGS_STD := -std=c++20

# El objetivo final que CodeQL invocará.
codeql_all: $(TARGETS)
	@echo "--- CodeQL ha interceptado exitosamente la compilación de todos los scripts ---"

# 3. Regla genérica para construir un TARGET (ejecutable) a partir de su archivo .cpp.
$(TARGETS):
	@echo "Compilando y trazando: $@.cpp ($(CXXFLAGS_STD))"
	$(CXX) $(CXXFLAGS_STD) -o "$@" "$@.cpp"

.PHONY: codeql_all clean

clean:
	@echo "Limpiando ejecutables generados..."
	rm -f $(TARGETS)