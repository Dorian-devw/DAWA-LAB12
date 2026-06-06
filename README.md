# Laboratorio 12: Desarrollo de Aplicaciones Web Avanzadas (DAWA)
## Sistema de Gestión de Biblioteca con Next.js, Prisma v7 y RetroUI

Este repositorio contiene la entrega del Laboratorio 12 para el curso de **Desarrollo de Aplicaciones Web Avanzadas**. El proyecto consiste en un sistema administrativo de biblioteca completamente funcional que gestiona autores y libros. Cuenta con una arquitectura robusta de endpoints en el backend de Next.js integrados con un ORM relacional (Prisma) y una interfaz de usuario interactiva diseñada exclusivamente bajo la estética neo-brutalista de la librería **RetroUI**.

---

## 📂 Estructura del Proyecto

El proyecto está organizado siguiendo la convención de carpetas de Next.js (App Router) y la arquitectura basada en servicios API y componentes UI independientes:

```text
next-api-routes/
├── components.json             # Configuración de Shadcn UI y registries
├── package.json                # Dependencias, scripts de compilación y metadata
├── prisma.config.ts            # Configuración de Prisma v7 (Esquema, Migraciones, Seed)
├── postcss.config.mjs          # PostCSS para soporte de Tailwind CSS v4
├── tsconfig.json               # Configuración estricta de TypeScript
├── prisma/
│   ├── schema.prisma           # Esquema de base de datos (Modelos Author y Book)
│   └── seed.js                 # Script de siembra de datos de prueba en base de datos
└── src/
    ├── lib/
    │   ├── prisma.ts           # Inicialización de PrismaClient con adaptador PostgreSQL
    │   └── utils.ts            # Utilidades comunes (unión condicional de clases cn)
    ├── components/
    │   └── retroui/
    │       └── Button.tsx      # Componente de Botón Neo-brutalista de RetroUI
    └── app/
        ├── globals.css         # Configuración del tema y variables CSS globales
        ├── layout.tsx          # Estructura del Layout Root y carga de fuentes
        ├── page.tsx            # Dashboard de Administración (Estadísticas y Autores)
        ├── books/
        │   └── page.tsx        # Página de Gestión y Búsqueda Avanzada de Libros
        └── api/
            ├── authors/
            │   ├── route.ts    # API CRUD para Autores (GET y POST)
            │   └── [id]/
            │       ├── route.ts # API CRUD por ID de Autor (GET, PUT, DELETE)
            │       ├── books/  # API para listar libros de un autor específico (GET)
            │       └── stats/  # API para obtener analíticas acumuladas del autor (GET)
            └── books/
                ├── route.ts    # API CRUD para Libros (GET y POST)
                ├── [id]/
                │   └── route.ts # API CRUD por ID de Libro (GET, PUT, DELETE)
                └── search/
                    └── route.ts # API de Búsqueda Avanzada con Filtros y Paginación (GET)
```

---

## 🚀 Tecnologías Utilizadas

* **Framework:** [Next.js (App Router)](https://nextjs.org/) utilizando TypeScript y React 19.
* **ORM:** [Prisma v7.8.0](https://www.prisma.io/) utilizando la nueva estructura de configuración centralizada en `prisma.config.ts`.
* **Base de Datos:** PostgreSQL en la nube provisto por [Supabase](https://supabase.com/).
* **Controlador de Base de Datos:** PostgreSQL client con soporte de pooler (`pg` y `@prisma/adapter-pg`).
* **Estilos y Componentes:** [Tailwind CSS v4](https://tailwindcss.com/) + [Shadcn UI](https://ui.shadcn.com/) + [RetroUI](https://retroui.dev/) (para una estética neo-brutalista de alto contraste y bordes definidos).
* **Iconos:** [Lucide React](https://lucide.dev/).

---

## 🛠️ Requisitos de Instalación y Configuración

### 1. Clonar el repositorio e instalar dependencias
```bash
npm install
```

### 2. Configurar variables de entorno
Crea un archivo `.env` en la raíz de la carpeta `next-api-routes` y define la conexión a tu base de datos PostgreSQL/Supabase:

```env
DATABASE_URL="postgresql://<usuario>:<password>@<host>:<puerto>/postgres"
```

### 3. Sincronizar el esquema de base de datos
Genera el cliente de Prisma v7 e impacta la estructura en la base de datos remota/local:
```bash
npx prisma generate
npx prisma db push
```

### 4. Sembrar datos de prueba (Seeding)
El proyecto incluye un script de siembra preconfigurado que limpia y pobla la base de datos con autores y libros de prueba famosos (Gabriel García Márquez, Isabel Allende, Jorge Luis Borges y Mario Vargas Llosa):
```bash
npx prisma db seed
```

### 5. Iniciar servidor de desarrollo
```bash
npm run dev
```
Abre [http://localhost:3000](http://localhost:3000) en tu navegador para interactuar con la aplicación.

---

## 🔌 Especificación Detallada de Endpoints (Backend)

### A. Búsqueda Avanzada de Libros
* **Endpoint:** `GET /api/books/search`
* **Query Parameters:**
  * `search` (string): Búsqueda parcial insensible a mayúsculas sobre el título del libro.
  * `genre` (string): Filtro exacto por género.
  * `authorName` (string): Búsqueda parcial por nombre del autor.
  * `page` (number): Número de página actual. Por defecto: `1`.
  * `limit` (number): Registros por página. Por defecto: `10`. Máximo permitido: `50`.
  * `sortBy` (string): Campo de ordenamiento (`title`, `publishedYear` o `createdAt`). Por defecto: `createdAt`.
  * `order` (string): Dirección del ordenamiento (`asc` o `desc`). Por defecto: `desc`.

* **Ejemplo de Respuesta JSON:**
```json
{
  "data": [
    {
      "id": "cm0a1b2c3d4e5f6g7h8i9j",
      "title": "Cien años de soledad",
      "description": "Obra maestra del realismo mágico.",
      "isbn": "9780307474728",
      "publishedYear": 1967,
      "genre": "Novela",
      "pages": 471,
      "authorId": "cma1b2c3d4e5",
      "createdAt": "2026-06-06T19:00:00.000Z",
      "updatedAt": "2026-06-06T19:00:00.000Z",
      "author": {
        "id": "cma1b2c3d4e5",
        "name": "Gabriel García Márquez",
        "email": "gabriel.garcia@example.com"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### B. Estadísticas y Métricas del Autor
* **Endpoint:** `GET /api/authors/[id]/stats`
* **Descripción:** Computa y agrupa con Prisma métricas de un autor específico:
  * `totalBooks`: Total de libros asociados.
  * `firstBook` / `latestBook`: Libro con menor y mayor año de publicación (`publishedYear`).
  * `averagePages`: Promedio redondeado de páginas de sus libros.
  * `genres`: Lista única de géneros abordados.
  * `longestBook` / `shortestBook`: Libros con mayor y menor número de páginas.
* **Control de Errores:** Retorna HTTP `404` si el ID no corresponde a ningún autor registrado.

* **Ejemplo de Respuesta JSON:**
```json
{
  "authorId": "cma1b2c3d4e5",
  "authorName": "Gabriel García Márquez",
  "totalBooks": 3,
  "firstBook": {
    "title": "Cien años de soledad",
    "year": 1967
  },
  "latestBook": {
    "title": "El amor en los tiempos del cólera",
    "year": 1985
  },
  "averagePages": 320,
  "genres": [
    "Novela"
  ],
  "longestBook": {
    "title": "Cien años de soledad",
    "pages": 471
  },
  "shortestBook": {
    "title": "Crónica de una muerte anunciada",
    "pages": 120
  }
}
```

---

## 🖥️ Flujos y Lógica del Frontend (UX/UI)

### A. Buscador en Tiempo Real con Debounce
Para optimizar las solicitudes a la base de datos y evitar llamadas redundantes a la API por cada tecla presionada, se implementó un temporizador de retraso de **400 ms** en la página de libros usando hooks de React:
```tsx
const [searchQuery, setSearchQuery] = useState("");
const [debouncedSearch, setDebouncedSearch] = useState("");

useEffect(() => {
  const handler = setTimeout(() => {
    setDebouncedSearch(searchQuery);
    setPage(1); // Reiniciar a la primera página al buscar
  }, 400);

  return () => clearTimeout(handler);
}, [searchQuery]);
```
El listado de libros reacciona automáticamente al estado `debouncedSearch` una vez que el usuario deja de escribir.

### B. Paginación Interactiva
La paginación incluye cuatro controles de navegación:
1. **Primera página:** Salta directamente al inicio (`page = 1`).
2. **Anterior:** Retrocede una página si `hasPrev` es verdadero.
3. **Siguiente:** Avanza una página si `hasNext` es verdadero.
4. **Última página:** Salta directamente a la página final calculada (`totalPages`).
Cada botón cuenta con estados neo-brutalistas inactivos (atenuación y deshabilitación de clics) cuando corresponde.

---

## 🎨 Diseño Visual Neo-Brutalist (RetroUI)

El diseño de la aplicación destaca visualmente gracias a los siguientes lineamientos estéticos implementados:
* **Bordes Gruesos y Definidos:** El uso sistemático de `border-2 border-black` o `border-4 border-black` crea un estilo retro de cómic o bosquejo.
* **Sombras de Bloque (Shadows):** Sombras planas de color negro con translación física al hacer clic o pasar el mouse (`shadow-[4px_4px_0_0_#000]`).
* **Paleta de Colores Curada:** Colores pastel y neón llamativos (`#fbbf24` amarillo ámbar, `#38bdf8` azul cielo, `#a78bfa` lavanda y `#f472b6` rosa retro) combinados con fondos crema cálidos (`#fffdf5`).
* **Responsive de Alto Nivel:** Tablas detalladas en pantallas grandes que se adaptan automáticamente a tarjetas neo-brutalistas individuales en dispositivos móviles.

---

## ☁️ Despliegue en Producción (Vercel + Supabase)

Para desplegar este proyecto en un entorno de producción, sigue estos pasos:

1. **Base de Datos en Supabase:**
   * Crea un proyecto en Supabase y copia la cadena de conexión de modo transacción (puerto `6543`) o directa (puerto `5432`).
2. **Configuración en Vercel:**
   * Importa este repositorio en Vercel.
   * Agrega las siguientes Variables de Entorno en el panel de Vercel:
     * `DATABASE_URL`: La URL de transacción de Supabase.
3. **Compilación y Build:**
   * Vercel ejecutará automáticamente `npm run build`, lo cual compilará el código de TypeScript, verificará los tipos de forma estricta y pregenerará las páginas estáticas del sitio de forma óptima.
