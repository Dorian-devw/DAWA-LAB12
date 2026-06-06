"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/retroui/Button";
import { 
  Users, 
  BookOpen, 
  Tags, 
  TrendingUp, 
  Trash2, 
  Edit3, 
  Eye, 
  Plus, 
  X, 
  ArrowRight,
  BookMarked
} from "lucide-react";

interface Book {
  id: string;
  title: string;
  genre: string | null;
  publishedYear: number | null;
}

interface Author {
  id: string;
  name: string;
  email: string;
  bio: string | null;
  nationality: string | null;
  birthYear: number | null;
  books: Book[];
  _count?: {
    books: number;
  };
}

export default function DashboardPage() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form states
  const [editingAuthorId, setEditingAuthorId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [nationality, setNationality] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [bio, setBio] = useState("");

  const fetchAuthors = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/authors");
      if (!res.ok) throw new Error("Error al obtener la lista de autores");
      const data = await res.json();
      setAuthors(data);
    } catch (err: any) {
      setError(err.message || "Error al cargar datos");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAuthors();
  }, []);

  const clearForm = () => {
    setName("");
    setEmail("");
    setNationality("");
    setBirthYear("");
    setBio("");
    setEditingAuthorId(null);
  };

  const handleEditClick = (author: Author) => {
    setEditingAuthorId(author.id);
    setName(author.name || "");
    setEmail(author.email || "");
    setNationality(author.nationality || "");
    setBirthYear(author.birthYear?.toString() || "");
    setBio(author.bio || "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim() || !email.trim()) {
      setError("Nombre y email son requeridos");
      return;
    }

    const payload = {
      name,
      email,
      nationality: nationality.trim() || null,
      birthYear: birthYear.trim() ? parseInt(birthYear) : null,
      bio: bio.trim() || null,
    };

    try {
      const url = editingAuthorId ? `/api/authors/${editingAuthorId}` : "/api/authors";
      const method = editingAuthorId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Ocurrió un error al procesar el autor");
      }

      setSuccess(
        editingAuthorId
          ? "Autor actualizado correctamente"
          : "Autor creado correctamente"
      );
      clearForm();
      fetchAuthors();

      // Desvanecer el éxito tras 3 segundos
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || "Error en la petición");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`¿Estás seguro de eliminar al autor "${name}"? Se eliminarán todos sus libros asociados.`)) {
      return;
    }

    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`/api/authors/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al eliminar autor");
      }

      setSuccess("Autor eliminado con éxito");
      fetchAuthors();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || "Error al eliminar autor");
    }
  };

  // Stats calculations
  const totalAuthors = authors.length;
  const totalBooks = authors.reduce((sum, a) => sum + (a.books?.length || 0), 0);
  const genresSet = new Set<string>();
  authors.forEach((a) => {
    a.books?.forEach((b) => {
      if (b.genre) genresSet.add(b.genre);
    });
  });
  const uniqueGenres = genresSet.size;
  const averageBooksPerAuthor = totalAuthors > 0 ? (totalBooks / totalAuthors).toFixed(1) : "0";

  return (
    <div className="min-h-screen bg-[#fffdf5] text-black font-sans pb-16">
      {/* Neo-brutalist Header Banner */}
      <header className="border-b-4 border-black bg-[#fbbf24] p-6 shadow-[0_4px_0_0_#000]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight flex items-center gap-3">
              <BookMarked className="w-8 h-8 sm:w-10 sm:h-10" />
              Biblioteca Retro
            </h1>
            <p className="text-sm font-semibold uppercase tracking-wider text-black/70 mt-1">
              Panel Administrativo de Libros y Autores
            </p>
          </div>
          <div className="flex gap-4">
            <Link href="/books">
              <Button variant="secondary" className="shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:translate-y-[2px] active:translate-y-[3px] active:shadow-none">
                Gestionar Libros
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
        
        {/* Alerts for Success/Error */}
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

        {/* Stats Cards Section */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          
          <div className="p-6 border-4 border-black bg-[#fbbf24] shadow-[4px_4px_0_0_#000] relative overflow-hidden group">
            <div className="absolute right-4 bottom-4 opacity-15 group-hover:scale-110 transition-transform">
              <Users className="w-16 h-16" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-black/75">Total Autores</p>
            <h3 className="text-4xl font-extrabold mt-2">{isLoading ? "..." : totalAuthors}</h3>
          </div>

          <div className="p-6 border-4 border-black bg-[#38bdf8] shadow-[4px_4px_0_0_#000] relative overflow-hidden group">
            <div className="absolute right-4 bottom-4 opacity-15 group-hover:scale-110 transition-transform">
              <BookOpen className="w-16 h-16" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-black/75">Total Libros</p>
            <h3 className="text-4xl font-extrabold mt-2">{isLoading ? "..." : totalBooks}</h3>
          </div>

          <div className="p-6 border-4 border-black bg-[#a78bfa] shadow-[4px_4px_0_0_#000] relative overflow-hidden group">
            <div className="absolute right-4 bottom-4 opacity-15 group-hover:scale-110 transition-transform">
              <Tags className="w-16 h-16" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-black/75">Géneros Únicos</p>
            <h3 className="text-4xl font-extrabold mt-2">{isLoading ? "..." : uniqueGenres}</h3>
          </div>

          <div className="p-6 border-4 border-black bg-[#f472b6] shadow-[4px_4px_0_0_#000] relative overflow-hidden group">
            <div className="absolute right-4 bottom-4 opacity-15 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-16 h-16" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-black/75">Libros por Autor</p>
            <h3 className="text-4xl font-extrabold mt-2">{isLoading ? "..." : averageBooksPerAuthor}</h3>
          </div>

        </section>

        {/* Loading Spinner */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-black border-t-transparent animate-spin rounded-full bg-[#fbbf24] shadow-[4px_4px_0_0_#000]"></div>
            <p className="font-extrabold mt-4 uppercase text-sm tracking-widest">Cargando datos del Dashboard...</p>
          </div>
        )}

        {!isLoading && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Authors List */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0_0_#000]">
                <h2 className="text-2xl font-extrabold uppercase mb-4 border-b-2 border-black pb-2">
                  Listado de Autores
                </h2>

                {authors.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-black/45 bg-[#fffdf5]">
                    <Users className="w-12 h-12 mx-auto text-black/40 mb-2" />
                    <p className="font-bold uppercase text-sm text-black/50">No hay autores registrados</p>
                  </div>
                ) : (
                  <>
                    {/* Desktop View: Table */}
                    <div className="hidden sm:block overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b-4 border-black bg-[#fffdf5]">
                            <th className="p-3 font-extrabold uppercase text-xs">Nombre</th>
                            <th className="p-3 font-extrabold uppercase text-xs">Nacionalidad</th>
                            <th className="p-3 font-extrabold uppercase text-xs">Nacimiento</th>
                            <th className="p-3 font-extrabold uppercase text-xs text-center">Libros</th>
                            <th className="p-3 font-extrabold uppercase text-xs text-right">Acciones</th>
                          </tr>
                        </thead>
                        <tbody>
                          {authors.map((author) => (
                            <tr key={author.id} className="border-b-2 border-black hover:bg-[#fffdf5]/50 transition-colors">
                              <td className="p-3 font-bold">{author.name}</td>
                              <td className="p-3 text-sm">{author.nationality || "N/A"}</td>
                              <td className="p-3 text-sm">{author.birthYear || "N/A"}</td>
                              <td className="p-3 text-center">
                                <span className="inline-block px-2.5 py-0.5 border border-black bg-[#a78bfa] text-xs font-extrabold shadow-[1px_1px_0_0_#000]">
                                  {author.books?.length ?? 0}
                                </span>
                              </td>
                              <td className="p-3 text-right">
                                <div className="flex gap-2 justify-end">
                                  <Link href={`/authors/${author.id}`}>
                                    <Button variant="outline" size="sm" className="p-1.5" title="Ver Detalle">
                                      <Eye className="w-4 h-4" />
                                    </Button>
                                  </Link>
                                  <Button variant="secondary" size="sm" className="p-1.5" onClick={() => handleEditClick(author)} title="Editar">
                                    <Edit3 className="w-4 h-4" />
                                  </Button>
                                  <Button variant="default" size="sm" className="p-1.5 bg-[#f87171] hover:bg-[#ef4444]" onClick={() => handleDelete(author.id, author.name)} title="Eliminar">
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
                    <div className="flex flex-col gap-4 sm:hidden">
                      {authors.map((author) => (
                        <div key={author.id} className="border-2 border-black p-4 bg-[#fffdf5] shadow-[3px_3px_0_0_#000]">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-extrabold text-lg">{author.name}</h4>
                              <p className="text-xs text-black/60 font-semibold">{author.email}</p>
                            </div>
                            <span className="px-2.5 py-0.5 border border-black bg-[#a78bfa] text-xs font-extrabold shadow-[1px_1px_0_0_#000]">
                              {author.books?.length ?? 0} libros
                            </span>
                          </div>
                          <div className="mt-3 text-xs grid grid-cols-2 gap-1 font-semibold text-black/85">
                            <div>Nacionalidad: {author.nationality || "N/A"}</div>
                            <div>Año Nac: {author.birthYear || "N/A"}</div>
                          </div>
                          <div className="mt-4 flex gap-2 justify-end border-t border-black/10 pt-3">
                            <Link href={`/authors/${author.id}`} className="flex-1">
                              <Button variant="outline" size="sm" className="w-full py-1">
                                <Eye className="w-4 h-4 mr-1.5" /> Detalle
                              </Button>
                            </Link>
                            <Button variant="secondary" size="sm" className="flex-1 py-1" onClick={() => handleEditClick(author)}>
                              <Edit3 className="w-4 h-4 mr-1.5" /> Editar
                            </Button>
                            <Button variant="default" size="sm" className="flex-1 py-1 bg-[#f87171] hover:bg-[#ef4444]" onClick={() => handleDelete(author.id, author.name)}>
                              <Trash2 className="w-4 h-4 mr-1.5" /> Borrar
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Right Column: Create / Edit Form */}
            <div className="flex flex-col">
              <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0_0_#000] sticky top-6">
                <div className="flex justify-between items-center mb-4 border-b-2 border-black pb-2">
                  <h2 className="text-2xl font-extrabold uppercase">
                    {editingAuthorId ? "Editar Autor" : "Crear Autor"}
                  </h2>
                  {editingAuthorId && (
                    <button onClick={clearForm} className="border border-black bg-[#f87171] p-1 shadow-[1px_1px_0_0_#000]" title="Cancelar edición">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Nombre <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ej. Gabriel García Márquez"
                      required
                      className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none focus:translate-y-[1px] focus:shadow-[1px_1px_0_0_#000] font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="gabo@email.com"
                      required
                      className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none focus:translate-y-[1px] focus:shadow-[1px_1px_0_0_#000] font-medium"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">
                        Nacionalidad
                      </label>
                      <input
                        type="text"
                        value={nationality}
                        onChange={(e) => setNationality(e.target.value)}
                        placeholder="Ej. Colombiana"
                        className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none focus:translate-y-[1px] focus:shadow-[1px_1px_0_0_#000] font-medium text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">
                        Año Nacimiento
                      </label>
                      <input
                        type="number"
                        value={birthYear}
                        onChange={(e) => setBirthYear(e.target.value)}
                        placeholder="Ej. 1927"
                        className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none focus:translate-y-[1px] focus:shadow-[1px_1px_0_0_#000] font-medium text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Biografía
                    </label>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Breve biografía del autor..."
                      rows={3}
                      className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none focus:translate-y-[1px] focus:shadow-[1px_1px_0_0_#000] font-medium text-sm"
                    />
                  </div>

                  <Button type="submit" variant="default" className="mt-2 w-full py-2.5 shadow-[3px_3px_0_0_rgba(0,0,0,1)] font-extrabold uppercase tracking-wide">
                    {editingAuthorId ? "Actualizar Autor" : "Guardar Autor"}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
