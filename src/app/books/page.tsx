"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import {
  Book,
  Search,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Edit3,
  Trash2,
  Filter,
  ArrowLeft,
  LayoutGrid,
  Sparkles,
  BookOpen
} from "lucide-react";

interface Author {
  id: string;
  name: string;
  email: string;
  books?: any[];
}

interface BookItem {
  id: string;
  title: string;
  description: string | null;
  isbn: string | null;
  publishedYear: number | null;
  genre: string | null;
  pages: number | null;
  authorId: string;
  author: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: string;
}

interface PaginationData {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export default function BooksPage() {
  // Lists
  const [books, setBooks] = useState<BookItem[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  
  // Loading & Messages
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorsLoading, setIsAuthorsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Search & Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("");
  const [selectedAuthorName, setSelectedAuthorName] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  
  // Pagination State
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [pagination, setPagination] = useState<PaginationData>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  });

  // Book Form State
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isbn, setIsbn] = useState("");
  const [publishedYear, setPublishedYear] = useState("");
  const [genre, setGenre] = useState("");
  const [pages, setPages] = useState("");
  const [authorId, setAuthorId] = useState("");

  // Debounce for search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1); // Reset page on query change
    }, 400);

    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Fetch authors list
  const fetchAuthors = async () => {
    setIsAuthorsLoading(true);
    try {
      const res = await fetch("/api/authors");
      if (!res.ok) throw new Error("Error al obtener autores");
      const data = await res.json();
      setAuthors(data);
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setIsAuthorsLoading(false);
    }
  };

  // Fetch search books
  const fetchBooks = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        sortBy,
        order: sortOrder,
      });

      if (debouncedSearch) queryParams.append("search", debouncedSearch);
      if (selectedGenre) queryParams.append("genre", selectedGenre);
      if (selectedAuthorName) queryParams.append("authorName", selectedAuthorName);

      const res = await fetch(`/api/books/search?${queryParams.toString()}`);
      if (!res.ok) throw new Error("Error al realizar la búsqueda");
      
      const result = await res.json();
      setBooks(result.data);
      setPagination(result.pagination);
    } catch (err: any) {
      setError(err.message || "Error al cargar libros");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAuthors();
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [debouncedSearch, selectedGenre, selectedAuthorName, sortBy, sortOrder, page]);

  // Dynamic Genres extracted from authors' books
  const dynamicGenres = Array.from(
    new Set(
      authors
        .flatMap((a) => a.books || [])
        .map((b) => b.genre)
        .filter((g): g is string => !!g && g.trim() !== "")
    )
  ).sort();

  const clearForm = () => {
    setTitle("");
    setDescription("");
    setIsbn("");
    setPublishedYear("");
    setGenre("");
    setPages("");
    setAuthorId("");
    setEditingBookId(null);
  };

  const handleEditClick = (book: BookItem) => {
    setEditingBookId(book.id);
    setTitle(book.title);
    setDescription(book.description || "");
    setIsbn(book.isbn || "");
    setPublishedYear(book.publishedYear?.toString() || "");
    setGenre(book.genre || "");
    setPages(book.pages?.toString() || "");
    setAuthorId(book.authorId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim() || !authorId) {
      setError("Título y autor son obligatorios");
      return;
    }

    const payload = {
      title,
      description: description.trim() || null,
      isbn: isbn.trim() || null,
      publishedYear: publishedYear.trim() ? parseInt(publishedYear) : null,
      genre: genre.trim() || null,
      pages: pages.trim() ? parseInt(pages) : null,
      authorId,
    };

    try {
      const url = editingBookId ? `/api/books/${editingBookId}` : "/api/books";
      const method = editingBookId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Error al procesar el libro");
      }

      setSuccess(
        editingBookId
          ? "Libro actualizado correctamente"
          : "Libro creado correctamente"
      );
      clearForm();
      fetchBooks();
      fetchAuthors(); // Para actualizar los géneros dinámicos si cambiaron

      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || "Error en la petición del libro");
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`¿Estás seguro de eliminar el libro "${title}"?`)) {
      return;
    }

    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`/api/books/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al eliminar libro");
      }

      setSuccess("Libro eliminado con éxito");
      fetchBooks();
      fetchAuthors();

      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || "Error al eliminar libro");
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPage(newPage);
    }
  };

  return (
    <div className="min-h-screen bg-[#fffdf5] text-black font-sans pb-16">
      {/* Header Neo-brutalist */}
      <header className="border-b-4 border-black bg-[#38bdf8] p-6 shadow-[0_4px_0_0_#000]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight flex items-center gap-3">
              <Book className="w-8 h-8 sm:w-10 sm:h-10" />
              Gestión de Libros
            </h1>
            <p className="text-sm font-semibold uppercase tracking-wider text-black/70 mt-1">
              Búsqueda avanzada, ordenamiento y CRUD
            </p>
          </div>
          <div>
            <Link href="/">
              <Button variant="secondary" className="shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:translate-y-[2px] active:translate-y-[3px] active:shadow-none bg-[#fbbf24] hover:bg-[#d97706]">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver al Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
        
        {/* Success/Error Alerts */}
        {success && (
          <div className="mb-6 p-4 border-2 border-black bg-[#86efac] font-bold shadow-[4px_4px_0_0_#000] flex justify-between items-center">
            <span>{success}</span>
            <button onClick={() => setSuccess(null)} className="hover:bg-black/10 p-1 border border-black rounded">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 border-2 border-black bg-[#f87171] font-bold shadow-[4px_4px_0_0_#000] flex justify-between items-center">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="hover:bg-black/10 p-1 border border-black rounded">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Layout Grid: Left filter/results, Right create form */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Search and Results Column */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Search, Filters and Sorting Panel */}
            <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0_0_#000] flex flex-col gap-4">
              <h3 className="text-lg font-extrabold uppercase flex items-center gap-2">
                <Filter className="w-5 h-5" /> Filtros y Búsqueda
              </h3>

              {/* Search Bar */}
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por título de libro..."
                  className="w-full p-3 pl-10 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none focus:translate-y-[1px] focus:shadow-[1px_1px_0_0_#000] font-bold"
                />
                <Search className="w-5 h-5 absolute left-3 top-3.5 text-black/50" />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-3.5 text-black/50 hover:text-black"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Advanced Dropdown Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Filtrar por Género</label>
                  <select
                    value={selectedGenre}
                    onChange={(e) => {
                      setSelectedGenre(e.target.value);
                      setPage(1);
                    }}
                    className="w-full p-2 border-2 border-black bg-white font-bold text-sm shadow-[2px_2px_0_0_#000] focus:outline-none"
                  >
                    <option value="">Todos los géneros</option>
                    {dynamicGenres.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Filtrar por Autor</label>
                  <select
                    value={selectedAuthorName}
                    onChange={(e) => {
                      setSelectedAuthorName(e.target.value);
                      setPage(1);
                    }}
                    className="w-full p-2 border-2 border-black bg-white font-bold text-sm shadow-[2px_2px_0_0_#000] focus:outline-none"
                  >
                    <option value="">Todos los autores</option>
                    {authors.map((a) => (
                      <option key={a.id} value={a.name}>{a.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Sorting Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-black/10">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Ordenar por</label>
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setPage(1);
                    }}
                    className="w-full p-2 border-2 border-black bg-white font-bold text-sm shadow-[2px_2px_0_0_#000] focus:outline-none"
                  >
                    <option value="createdAt">Fecha de creación</option>
                    <option value="title">Título</option>
                    <option value="publishedYear">Año de publicación</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Orden</label>
                  <select
                    value={sortOrder}
                    onChange={(e) => {
                      setSortOrder(e.target.value);
                      setPage(1);
                    }}
                    className="w-full p-2 border-2 border-black bg-white font-bold text-sm shadow-[2px_2px_0_0_#000] focus:outline-none"
                  >
                    <option value="desc">Descendente</option>
                    <option value="asc">Ascendente</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Results Section */}
            <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0_0_#000] min-h-[400px] flex flex-col justify-between">
              
              <div>
                <div className="flex justify-between items-center mb-4 border-b-2 border-black pb-2">
                  <h3 className="text-xl font-extrabold uppercase">
                    Resultados ({pagination.total})
                  </h3>
                  {isLoading && (
                    <div className="w-5 h-5 border-2 border-black border-t-transparent animate-spin rounded-full bg-[#38bdf8]"></div>
                  )}
                </div>

                {isLoading && books.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-10 h-10 border-4 border-black border-t-transparent animate-spin rounded-full bg-[#38bdf8] shadow-[3px_3px_0_0_#000]"></div>
                    <p className="font-extrabold mt-3 uppercase text-xs">Buscando libros...</p>
                  </div>
                ) : books.length === 0 ? (
                  <div className="text-center py-20 border-2 border-dashed border-black/45 bg-[#fffdf5]">
                    <BookOpen className="w-12 h-12 mx-auto text-black/40 mb-2" />
                    <p className="font-bold uppercase text-sm text-black/50">No se encontraron libros</p>
                  </div>
                ) : (
                  <>
                    {/* Desktop View: Table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b-4 border-black bg-[#fffdf5]">
                            <th className="p-3 font-extrabold uppercase text-xs">Título</th>
                            <th className="p-3 font-extrabold uppercase text-xs">Autor</th>
                            <th className="p-3 font-extrabold uppercase text-xs">Género</th>
                            <th className="p-3 font-extrabold uppercase text-xs text-center">Año</th>
                            <th className="p-3 font-extrabold uppercase text-xs text-center">Páginas</th>
                            <th className="p-3 font-extrabold uppercase text-xs text-right">Acciones</th>
                          </tr>
                        </thead>
                        <tbody>
                          {books.map((book) => (
                            <tr key={book.id} className="border-b-2 border-black hover:bg-[#fffdf5]/50 transition-colors">
                              <td className="p-3 font-bold">{book.title}</td>
                              <td className="p-3 text-sm font-semibold">
                                <Link href={`/authors/${book.authorId}`} className="hover:underline text-sky-700">
                                  {book.author?.name || "Desconocido"}
                                </Link>
                              </td>
                              <td className="p-3 text-sm">
                                {book.genre ? (
                                  <span className="inline-block px-2 py-0.5 border border-black bg-[#a78bfa]/20 text-xs font-semibold">
                                    {book.genre}
                                  </span>
                                ) : "N/A"}
                              </td>
                              <td className="p-3 text-sm text-center font-bold">{book.publishedYear || "N/A"}</td>
                              <td className="p-3 text-sm text-center font-semibold">{book.pages || "N/A"}</td>
                              <td className="p-3 text-right">
                                <div className="flex gap-2 justify-end">
                                  <Button variant="secondary" size="sm" className="p-1.5" onClick={() => handleEditClick(book)} title="Editar libro">
                                    <Edit3 className="w-4 h-4" />
                                  </Button>
                                  <Button variant="default" size="sm" className="p-1.5 bg-[#f87171] hover:bg-[#ef4444]" onClick={() => handleDelete(book.id, book.title)} title="Eliminar libro">
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile View: Cards */}
                    <div className="flex flex-col gap-4 md:hidden">
                      {books.map((book) => (
                        <div key={book.id} className="border-2 border-black p-4 bg-[#fffdf5] shadow-[3px_3px_0_0_#000]">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h4 className="font-extrabold text-lg leading-tight">{book.title}</h4>
                              <p className="text-xs font-bold text-sky-850">
                                Autor:{" "}
                                <Link href={`/authors/${book.authorId}`} className="underline">
                                  {book.author?.name}
                                </Link>
                              </p>
                            </div>
                            {book.genre && (
                              <span className="px-2 py-0.5 border border-black bg-[#a78bfa] text-xs font-extrabold shadow-[1px_1px_0_0_#000]">
                                {book.genre}
                              </span>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2 text-xs font-bold border-t border-black/10 pt-2 mb-3">
                            <div>Publicado: {book.publishedYear || "N/A"}</div>
                            <div>Páginas: {book.pages || "N/A"}</div>
                            <div className="col-span-2 text-black/60 font-medium">ISBN: {book.isbn || "N/A"}</div>
                          </div>

                          <div className="flex gap-2 justify-end border-t border-black/10 pt-3">
                            <Button variant="secondary" size="sm" className="flex-1 py-1" onClick={() => handleEditClick(book)}>
                              <Edit3 className="w-4 h-4 mr-1.5" /> Editar
                            </Button>
                            <Button variant="default" size="sm" className="flex-1 py-1 bg-[#f87171] hover:bg-[#ef4444]" onClick={() => handleDelete(book.id, book.title)}>
                              <Trash2 className="w-4 h-4 mr-1.5" /> Eliminar
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Pagination controls */}
              {pagination.totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 border-t-2 border-black pt-4">
                  <span className="text-sm font-extrabold uppercase">
                    Página {pagination.page} de {pagination.totalPages}
                  </span>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="p-2"
                      onClick={() => handlePageChange(1)}
                      disabled={pagination.page === 1}
                      title="Primera página"
                    >
                      <ChevronsLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="p-2"
                      onClick={() => handlePageChange(pagination.page - 1)}
                      disabled={!pagination.hasPrev}
                      title="Página anterior"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="p-2"
                      onClick={() => handlePageChange(pagination.page + 1)}
                      disabled={!pagination.hasNext}
                      title="Página siguiente"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="p-2"
                      onClick={() => handlePageChange(pagination.totalPages)}
                      disabled={pagination.page === pagination.totalPages}
                      title="Última página"
                    >
                      <ChevronsRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Create/Edit Form Column */}
          <div className="flex flex-col">
            <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0_0_#000] sticky top-6">
              <div className="flex justify-between items-center mb-4 border-b-2 border-black pb-2">
                <h2 className="text-2xl font-extrabold uppercase flex items-center gap-2">
                  <BookOpen className="w-6 h-6" />
                  {editingBookId ? "Editar Libro" : "Crear Libro"}
                </h2>
                {editingBookId && (
                  <button onClick={clearForm} className="border border-black bg-[#f87171] p-1 shadow-[1px_1px_0_0_#000]" title="Cancelar edición">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {isAuthorsLoading ? (
                <div className="text-center py-10 font-bold uppercase text-xs">Cargando autores...</div>
              ) : authors.length === 0 ? (
                <div className="p-4 border border-black bg-[#f87171]/20 font-bold text-center">
                  Debes registrar al menos un autor en el Dashboard antes de crear libros.
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Título del Libro <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Ej. Cien años de soledad"
                      required
                      className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none focus:translate-y-[1px] focus:shadow-[1px_1px_0_0_#000] font-medium text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Autor <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={authorId}
                      onChange={(e) => setAuthorId(e.target.value)}
                      required
                      className="w-full p-2 border-2 border-black bg-white font-bold text-sm shadow-[2px_2px_0_0_#000] focus:outline-none"
                    >
                      <option value="">Selecciona el autor</option>
                      {authors.map((a) => (
                        <option key={a.id} value={a.id}>{a.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">Género</label>
                      <input
                        type="text"
                        value={genre}
                        onChange={(e) => setGenre(e.target.value)}
                        placeholder="Ej. Novela"
                        className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none font-medium text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">ISBN</label>
                      <input
                        type="text"
                        value={isbn}
                        onChange={(e) => setIsbn(e.target.value)}
                        placeholder="Ej. 9780307474728"
                        className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none font-medium text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">Año Publicación</label>
                      <input
                        type="number"
                        value={publishedYear}
                        onChange={(e) => setPublishedYear(e.target.value)}
                        placeholder="Ej. 1967"
                        className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none font-medium text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">Páginas</label>
                      <input
                        type="number"
                        value={pages}
                        onChange={(e) => setPages(e.target.value)}
                        placeholder="Ej. 471"
                        className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none font-medium text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">Descripción</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Breve reseña del libro..."
                      rows={3}
                      className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none font-medium text-sm"
                    />
                  </div>

                  <Button type="submit" variant="default" className="mt-2 w-full py-2.5 shadow-[3px_3px_0_0_rgba(0,0,0,1)] font-extrabold uppercase tracking-wide">
                    {editingBookId ? "Actualizar Libro" : "Guardar Libro"}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
