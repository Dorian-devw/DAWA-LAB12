# AGENTS.md - Implementación Tarea Sistema de Biblioteca

## Contexto del Proyecto
Proyecto Next.js (App Router) + TypeScript + Prisma + PostgreSQL (Supabase).

Ya existen los endpoints CRUD:
- /api/authors
- /api/authors/[id]
- /api/authors/[id]/books
- /api/books
- /api/books/[id]

Implementar exclusivamente los requerimientos descritos a continuación manteniendo la arquitectura existente.

---

# TAREA 1: Endpoint de búsqueda avanzada de libros

## Archivo
app/api/books/search/route.ts

## Método
GET

## Query Parameters

| Parámetro | Tipo | Descripción |
|------------|------|-------------|
| search | string | Buscar por título (contains, case-insensitive) |
| genre | string | Filtrar por género exacto |
| authorName | string | Buscar por nombre del autor (contains, case-insensitive) |
| page | number | Página actual. Default: 1 |
| limit | number | Resultados por página. Default: 10. Máximo: 50 |
| sortBy | string | title, publishedYear o createdAt |
| order | string | asc o desc |

## Reglas

### search
Debe realizar búsqueda parcial sobre title.

Ejemplo:
"amor" debe encontrar:
- El amor en los tiempos del cólera
- Amor y otros demonios

### authorName
Debe buscar dentro de la relación author.name.

### Paginación
Calcular:

```json
{
  "page": 1,
  "limit": 10,
  "total": 45,
  "totalPages": 5,
  "hasNext": true,
  "hasPrev": false
}
```

### Ordenamiento

Campos permitidos:

- title
- publishedYear
- createdAt

Default:

```ts
sortBy = "createdAt"
order = "desc"
```

### Implementación Prisma esperada

Usar:

- where dinámico
- skip
- take
- orderBy
- count()

La respuesta debe incluir:

```json
{
  "data": [],
  "pagination": {}
}
```

---

# TAREA 2: Estadísticas de Autor

## Archivo

app/api/authors/[id]/stats/route.ts

## Método

GET

## Objetivo

Obtener estadísticas completas de un autor.

## Datos requeridos

### Información básica

```json
{
  "authorId": "",
  "authorName": ""
}
```

### Estadísticas

- totalBooks
- firstBook
- latestBook
- averagePages
- genres
- longestBook
- shortestBook

## Lógica

### totalBooks

Cantidad de libros asociados al autor.

### firstBook

Libro con menor publishedYear.

```json
{
  "title": "",
  "year": 1955
}
```

### latestBook

Libro con mayor publishedYear.

```json
{
  "title": "",
  "year": 2004
}
```

### averagePages

Promedio de páginas redondeado.

### genres

Lista única de géneros.

Ejemplo:

```json
["Novela", "Cuento", "Periodismo"]
```

### longestBook

Libro con mayor cantidad de páginas.

### shortestBook

Libro con menor cantidad de páginas.

## Consideraciones

Si el autor no existe:

```json
{
  "error": "Author not found"
}
```

Retornar HTTP 404.

---

# TAREA 3: Dashboard Principal

## Archivo

app/page.tsx

## Objetivo

Convertir la página principal en dashboard administrativo.

## Funcionalidades

### Estadísticas Generales

Mostrar:

- Total autores
- Total libros
- Géneros únicos
- Promedio de libros por autor

Mostrar en cards responsivas.

### Gestión de autores

Listado de autores con:

- Nombre
- Nacionalidad
- Año nacimiento
- Cantidad de libros

Acciones:

- Editar
- Eliminar
- Ver detalle
- Ver libros

### Crear autor

Formulario:

- name
- email
- nationality
- birthYear
- bio

### UX

Implementar:

- loading
- mensajes de éxito
- mensajes de error

### Diseño

Tailwind CSS responsive.

---

# TAREA 4: Página de Libros

## Archivo

app/books/page.tsx

## Objetivo

Gestión completa de libros usando búsqueda avanzada.

## Crear libro

Formulario con:

- title
- description
- isbn
- publishedYear
- genre
- pages
- authorId

El selector de autor debe cargarse desde API.

---

## Búsqueda en tiempo real

Consumir:

/api/books/search

Aplicar debounce de 300-500 ms.

No disparar request por cada tecla.

---

## Filtros

### Género

Dropdown dinámico.

### Autor

Dropdown dinámico.

### Ordenamiento

Opciones:

- Título
- Año publicación
- Fecha creación

### Orden

- Ascendente
- Descendente

---

## Resultados

Mostrar:

- Total encontrados
- Tabla o cards

Cada libro debe mostrar:

- Título
- Autor
- Género
- Año
- Páginas

Acciones:

- Editar
- Eliminar

---

## Loading State

Mostrar spinner mientras consulta.

---

## Paginación

Implementar:

- Primera página
- Anterior
- Siguiente
- Última página

Mostrar:

```text
Página 2 de 5
```

Deshabilitar botones cuando corresponda.

---

## Responsive

Desktop:
- Tabla

Mobile:
- Cards

---

# TAREA 5: Página de Detalle de Autor

## Archivo

app/authors/[id]/page.tsx

## Objetivo

Mostrar información completa del autor.

## Secciones

### Información del autor

Mostrar:

- Nombre
- Email
- Nacionalidad
- Año nacimiento
- Bio

---

### Estadísticas

Consumir:

/api/authors/[id]/stats

Mostrar:

- Total libros
- Primer libro
- Último libro
- Promedio páginas
- Géneros
- Libro más largo
- Libro más corto

Mostrar mediante cards.

---

### Libros del autor

Consumir:

/api/authors/[id]/books

Mostrar:

- título
- año
- género
- páginas

---

### Editar autor

Formulario precargado.

Permitir actualizar:

- name
- email
- nationality
- birthYear
- bio

---

### Agregar libro

Botón:

"Agregar nuevo libro"

Abrir modal o formulario.

El authorId debe enviarse automáticamente.

---

# Requisitos Técnicos

## TypeScript

No usar any.

Tipar:

- requests
- responses
- estados

## Prisma

Optimizar consultas.

Usar:

- include
- select
- count
- aggregate

cuando corresponda.

## Manejo de errores

Todos los endpoints deben manejar:

- parámetros inválidos
- registros inexistentes
- errores internos

## HTTP Status

- 200 OK
- 201 Created
- 400 Bad Request
- 404 Not Found
- 500 Internal Server Error

## UX

Agregar:

- estados de carga
- estados vacíos
- manejo de errores

## Diseño

Usar Tailwind CSS.

Mantener diseño moderno y responsive.

---

# Entregable esperado

El proyecto final debe incluir:

1. Endpoint /api/books/search.
2. Endpoint /api/authors/[id]/stats.
3. Dashboard principal funcional.
4. Página de búsqueda y gestión de libros.
5. Página detalle de autor.
6. Paginación funcional.
7. Filtros funcionales.
8. Búsqueda en tiempo real.
9. CRUD completo de autores.
10. CRUD completo de libros.
11. Responsive Design.
12. Código limpio, tipado y documentado.
