"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/retroui/Button";
import {
  User,
  BookOpen,
  Calendar,
  Globe,
  Mail,
  ChevronLeft,
  BookMarked,
  Sparkles,
  BarChart2,
  Trash2,
  Plus,
  X,
  Edit2,
  BookOpenCheck
} from "lucide-react";

interface Book {
  id: string;
  title: string;
  genre: string | null;
  publishedYear: number | null;
  pages: number | null;
  isbn: string | null;
}

interface AuthorData {
  id: string;
  name: string;
  email: string;
  bio: string | null;
  nationality: string | null;
  birthYear: number | null;
  books: Book[];
}

interface StatsData {
  authorId: string;
  authorName: string;
  totalBooks: number;
  firstBook: { title: string; year: number } | null;
  latestBook: { title: string; year: number } | null;
  averagePages: number;
  genres: string[];
  longestBook: { title: string; pages: number } | null;
  shortestBook: { title: string; pages: number } | null;
}

export default function AuthorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  // States
  const [author, setAuthor] = useState<AuthorData | null>(null);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form states (Author Edit)
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [nationality, setNationality] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [bio, setBio] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  // Form states (New Book)
  const [isAddingBook, setIsAddingBook] = useState(false);
  const [bookTitle, setBookTitle] = useState("");
  const [bookDescription, setBookDescription] = useState("");
  const [bookIsbn, setBookIsbn] = useState("");
  const [bookYear, setBookYear] = useState("");
  const [bookGenre, setBookGenre] = useState("");
  const [bookPages, setBookPages] = useState("");

  const fetchAuthorData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Fetch author basic details & books list
      const authorRes = await fetch(`/api/authors/${id}`);
      if (!authorRes.ok) {
        if (authorRes.status === 404) throw new Error("Autor no encontrado");
        throw new Error("Error al obtener los detalles del autor");
      }
      const authorData: AuthorData = await authorRes.json();
      setAuthor(authorData);

      // Populate edit form states
      setName(authorData.name);
      setEmail(authorData.email);
      setNationality(authorData.nationality || "");
      setBirthYear(authorData.birthYear?.toString() || "");
      setBio(authorData.bio || "");

      // Fetch author stats
      const statsRes = await fetch(`/api/authors/${id}/stats`);
      if (statsRes.ok) {
        const statsData: StatsData = await statsRes.json();
        setStats(statsData);
      }
    } catch (err: any) {
      setError(err.message || "Error al cargar la información del autor");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchAuthorData();
    }
  }, [id]);

  const handleUpdateAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim() || !email.trim()) {
      setError("El nombre y el email son campos requeridos.");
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
      const res = await fetch(`/api/authors/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al actualizar el autor");

      setSuccess("Autor actualizado con éxito");
      setIsEditing(false);
      fetchAuthorData();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || "Error al actualizar autor");
    }
  };

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!bookTitle.trim()) {
      setError("El título del libro es obligatorio");
      return;
    }

    const payload = {
      title: bookTitle,
      description: bookDescription.trim() || null,
      isbn: bookIsbn.trim() || null,
      publishedYear: bookYear.trim() ? parseInt(bookYear) : null,
      genre: bookGenre.trim() || null,
      pages: bookPages.trim() ? parseInt(bookPages) : null,
      authorId: id,
    };

    try {
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al registrar el libro");

      setSuccess("Libro agregado exitosamente");
      setBookTitle("");
      setBookDescription("");
      setBookIsbn("");
      setBookYear("");
      setBookGenre("");
      setBookPages("");
      setIsAddingBook(false);
      
      // Recargar datos
      fetchAuthorData();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || "Error al registrar libro");
    }
  };

  const handleDeleteBook = async (bookId: string, bookTitle: string) => {
    if (!confirm(`¿Estás seguro de eliminar el libro "${bookTitle}"?`)) {
      return;
    }

    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`/api/books/${bookId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al eliminar libro");
      }

      setSuccess("Libro eliminado con éxito");
      fetchAuthorData();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || "Error al eliminar libro");
    }
  };

  const handleDeleteAuthor = async () => {
    if (!author) return;
    if (!confirm(`¿Estás seguro de eliminar por completo al autor "${author.name}"? Esta acción borrará permanentemente todos sus libros asociados.`)) {
      return;
    }

    setError(null);
    try {
      const res = await fetch(`/api/authors/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al eliminar autor");
      }

      router.push("/");
    } catch (err: any) {
      setError(err.message || "Error al eliminar el autor");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#fffdf5] flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-black border-t-transparent animate-spin rounded-full bg-[#a78bfa] shadow-[4px_4px_0_0_#000]"></div>
        <p className="font-extrabold mt-4 uppercase text-sm tracking-widest">Cargando perfil del autor...</p>
      </div>
    );
  }

  if (error && !author) {
    return (
      <div className="min-h-screen bg-[#fffdf5] flex flex-col items-center justify-center p-6 text-center">
        <div className="border-4 border-black bg-[#f87171] p-8 max-w-md shadow-[6px_6px_0_0_#000]">
          <h2 className="text-3xl font-extrabold uppercase mb-2">Error</h2>
          <p className="font-bold mb-6">{error}</p>
          <Link href="/">
            <Button variant="secondary" className="bg-white shadow-[3px_3px_0_0_#000]">
              <ChevronLeft className="w-4 h-4 mr-2" /> Volver al Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffdf5] text-black font-sans pb-16">
      {/* Header Banner Neo-brutalist */}
      <header className="border-b-4 border-black bg-[#a78bfa] p-6 shadow-[0_4px_0_0_#000]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight flex items-center gap-3">
              <User className="w-8 h-8 sm:w-10 sm:h-10" />
              Detalle de Autor
            </h1>
            <p className="text-sm font-semibold uppercase tracking-wider text-black/70 mt-1">
              Perfil: {author?.name}
            </p>
          </div>
          <div>
            <Link href="/">
              <Button variant="secondary" className="shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:translate-y-[2px] active:translate-y-[3px] active:shadow-none bg-white">
                <ChevronLeft className="w-4 h-4 mr-2" />
                Volver al Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
        {/* Alerts */}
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

        {author && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Author Card & Edit Section */}
            <div className="flex flex-col gap-6">
              
              {/* Author Info Card */}
              <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0_0_#000] relative">
                <div className="absolute right-4 top-4 border-2 border-black bg-[#a78bfa] p-1.5 shadow-[2px_2px_0_0_#000]">
                  <User className="w-6 h-6" />
                </div>
                
                <h2 className="text-3xl font-extrabold uppercase leading-tight mb-4 pr-10">{author.name}</h2>
                
                <div className="flex flex-col gap-3 font-semibold text-sm border-t-2 border-black pt-4 mb-6">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-neutral-500" />
                    <span className="text-black/60 font-bold uppercase text-xs w-24">Email:</span>
                    <span>{author.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-neutral-500" />
                    <span className="text-black/60 font-bold uppercase text-xs w-24">Nacionalidad:</span>
                    <span>{author.nationality || "No provisto"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-neutral-500" />
                    <span className="text-black/60 font-bold uppercase text-xs w-24">Nacimiento:</span>
                    <span>{author.birthYear || "No provisto"}</span>
                  </div>
                </div>

                <div className="bg-[#fffdf5] p-4 border-2 border-black mb-6">
                  <h4 className="font-extrabold text-xs uppercase mb-1.5 text-black/65">Biografía</h4>
                  <p className="text-sm font-medium leading-relaxed italic text-black/85">
                    {author.bio || "Este autor no tiene una biografía registrada."}
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="secondary"
                    className="flex-1 font-bold shadow-[3px_3px_0_0_#000] border-2 border-black bg-[#fbbf24]"
                    onClick={() => setIsEditing(!isEditing)}
                  >
                    <Edit2 className="w-4 h-4 mr-2" />
                    {isEditing ? "Cerrar Edición" : "Editar Perfil"}
                  </Button>
                  <Button
                    variant="default"
                    className="font-bold border-2 border-black bg-[#f87171] hover:bg-[#ef4444]"
                    onClick={handleDeleteAuthor}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Edit Profile Form Card */}
              {isEditing && (
                <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0_0_#000] animate-fadeIn">
                  <h3 className="text-xl font-extrabold uppercase mb-4 border-b-2 border-black pb-2 flex justify-between items-center">
                    <span>Editar Detalles</span>
                    <button onClick={() => setIsEditing(false)} className="hover:bg-neutral-100 p-0.5 border border-black rounded">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </h3>

                  <form onSubmit={handleUpdateAuthor} className="flex flex-col gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">Nombre</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">Email</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none text-sm font-semibold"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1">Nacionalidad</label>
                        <input
                          type="text"
                          value={nationality}
                          onChange={(e) => setNationality(e.target.value)}
                          className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none text-sm font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1">Nacimiento</label>
                        <input
                          type="number"
                          value={birthYear}
                          onChange={(e) => setBirthYear(e.target.value)}
                          className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none text-sm font-semibold"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">Biografía</label>
                      <textarea
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        rows={3}
                        className="w-full p-2 border-2 border-black bg-white shadow-[2px_2px_0_0_#000] focus:outline-none text-sm font-semibold"
                      />
                    </div>
                    <Button type="submit" variant="default" className="w-full uppercase font-bold py-2 shadow-[3px_3px_0_0_#000]">
                      Guardar Cambios
                    </Button>
                  </form>
                </div>
              )}

            </div>

            {/* Right Column: Stats & Books List */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* Stats Grid Dashboard */}
              {stats && (
                <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0_0_#000]">
                  <h3 className="text-xl font-extrabold uppercase mb-4 border-b-2 border-black pb-2 flex items-center gap-2">
                    <BarChart2 className="w-5 h-5" /> Estadísticas del Autor
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* General stats cards */}
                    <div className="p-3 border-2 border-black bg-[#fbbf24] shadow-[3px_3px_0_0_#000] flex justify-between items-center">
                      <div>
                        <span className="text-xs uppercase font-extrabold text-black/75">Total de libros</span>
                        <h5 className="text-2xl font-extrabold mt-0.5">{stats.totalBooks}</h5>
                      </div>
                      <BookOpenCheck className="w-8 h-8 opacity-40" />
                    </div>

                    <div className="p-3 border-2 border-black bg-[#38bdf8] shadow-[3px_3px_0_0_#000] flex justify-between items-center">
                      <div>
                        <span className="text-xs uppercase font-extrabold text-black/75">Promedio Páginas</span>
                        <h5 className="text-2xl font-extrabold mt-0.5">{stats.averagePages}</h5>
                      </div>
                      <Sparkles className="w-8 h-8 opacity-40" />
                    </div>

                    {/* Book years stats */}
                    <div className="p-3 border-2 border-black bg-[#a78bfa] shadow-[3px_3px_0_0_#000] sm:col-span-2">
                      <span className="text-xs uppercase font-extrabold text-black/75">Trayectoria Editorial</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1.5 font-bold text-sm">
                        <div className="bg-white/40 border border-black p-2 rounded">
                          <span className="text-[10px] uppercase block opacity-70">Primer libro ({stats.firstBook?.year || "N/A"})</span>
                          <span className="truncate block mt-0.5 text-xs">{stats.firstBook?.title || "N/A"}</span>
                        </div>
                        <div className="bg-white/40 border border-black p-2 rounded">
                          <span className="text-[10px] uppercase block opacity-70">Último libro ({stats.latestBook?.year || "N/A"})</span>
                          <span className="truncate block mt-0.5 text-xs">{stats.latestBook?.title || "N/A"}</span>
                        </div>
                      </div>
                    </div>

                    {/* Book sizes stats */}
                    <div className="p-3 border-2 border-black bg-[#f472b6] shadow-[3px_3px_0_0_#000] sm:col-span-2">
                      <span className="text-xs uppercase font-extrabold text-black/75">Extensión de Obras</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1.5 font-bold text-sm">
                        <div className="bg-white/40 border border-black p-2 rounded">
                          <span className="text-[10px] uppercase block opacity-70">Obra más extensa ({stats.longestBook?.pages || 0} págs)</span>
                          <span className="truncate block mt-0.5 text-xs">{stats.longestBook?.title || "N/A"}</span>
                        </div>
                        <div className="bg-white/40 border border-black p-2 rounded">
                          <span className="text-[10px] uppercase block opacity-70">Obra más corta ({stats.shortestBook?.pages || 0} págs)</span>
                          <span className="truncate block mt-0.5 text-xs">{stats.shortestBook?.title || "N/A"}</span>
                        </div>
                      </div>
                    </div>

                    {/* Genres stats */}
                    <div className="p-3 border-2 border-black bg-[#86efac] shadow-[3px_3px_0_0_#000] sm:col-span-2">
                      <span className="text-xs uppercase font-extrabold text-black/75">Géneros Abordados</span>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {stats.genres.length === 0 ? (
                          <span className="text-xs font-semibold text-black/60">No se han registrado géneros.</span>
                        ) : (
                          stats.genres.map((g) => (
                            <span key={g} className="px-2.5 py-0.5 border border-black bg-white text-xs font-extrabold shadow-[1px_1px_0_0_#000]">
                              {g}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* Books List Panel */}
              <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0_0_#000]">
                <div className="flex justify-between items-center mb-4 border-b-2 border-black pb-2">
                  <h3 className="text-xl font-extrabold uppercase">
                    Obras Publicadas ({author.books?.length || 0})
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    className="font-bold border-2 border-black bg-[#86efac]"
                    onClick={() => setIsAddingBook(!isAddingBook)}
                  >
                    {isAddingBook ? (
                      <>
                        <X className="w-4 h-4 mr-1.5" /> Cancelar
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-1.5" /> Agregar Libro
                      </>
                    )}
                  </Button>
                </div>

                {/* Inline add book form card */}
                {isAddingBook && (
                  <div className="border-2 border-black bg-[#fffdf5] p-5 mb-6 shadow-[4px_4px_0_0_#000] animate-fadeIn">
                    <h4 className="font-extrabold uppercase text-sm border-b border-black pb-1 mb-4">
                      Nuevo libro de {author.name}
                    </h4>
                    
                    <form onSubmit={handleAddBook} className="flex flex-col gap-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-bold uppercase mb-1">Título del Libro *</label>
                          <input
                            type="text"
                            value={bookTitle}
                            onChange={(e) => setBookTitle(e.target.value)}
                            required
                            placeholder="Ej. La hojarasca"
                            className="w-full p-2 border border-black bg-white font-semibold text-xs focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase mb-1">Género</label>
                          <input
                            type="text"
                            value={bookGenre}
                            onChange={(e) => setBookGenre(e.target.value)}
                            placeholder="Ej. Cuento"
                            className="w-full p-2 border border-black bg-white font-semibold text-xs focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase mb-1">ISBN</label>
                          <input
                            type="text"
                            value={bookIsbn}
                            onChange={(e) => setBookIsbn(e.target.value)}
                            placeholder="ISBN"
                            className="w-full p-2 border border-black bg-white font-semibold text-xs focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase mb-1">Año Publicación</label>
                          <input
                            type="number"
                            value={bookYear}
                            onChange={(e) => setBookYear(e.target.value)}
                            placeholder="Año"
                            className="w-full p-2 border border-black bg-white font-semibold text-xs focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase mb-1">Páginas</label>
                          <input
                            type="number"
                            value={bookPages}
                            onChange={(e) => setBookPages(e.target.value)}
                            placeholder="Cant. Páginas"
                            className="w-full p-2 border border-black bg-white font-semibold text-xs focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-bold uppercase mb-1">Descripción</label>
                          <textarea
                            value={bookDescription}
                            onChange={(e) => setBookDescription(e.target.value)}
                            rows={2}
                            placeholder="Reseña..."
                            className="w-full p-2 border border-black bg-white font-semibold text-xs focus:outline-none"
                          />
                        </div>
                      </div>
                      
                      <div className="flex gap-2 justify-end mt-2">
                        <Button type="submit" variant="default" className="px-4 py-1.5 uppercase font-bold text-xs shadow-[2px_2px_0_0_#000]">
                          Registrar Libro
                        </Button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Books list display */}
                {!author.books || author.books.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-black/40 bg-[#fffdf5]">
                    <BookOpen className="w-10 h-10 mx-auto text-black/30 mb-2" />
                    <p className="font-bold uppercase text-xs text-black/50">Este autor no tiene obras registradas.</p>
                  </div>
                ) : (
                  <>
                    {/* Desktop View: Table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b-4 border-black bg-[#fffdf5]">
                            <th className="p-3 font-extrabold uppercase text-xs">Título</th>
                            <th className="p-3 font-extrabold uppercase text-xs">Año</th>
                            <th className="p-3 font-extrabold uppercase text-xs">Género</th>
                            <th className="p-3 font-extrabold uppercase text-xs text-center">Páginas</th>
                            <th className="p-3 font-extrabold uppercase text-xs text-right">Acciones</th>
                          </tr>
                        </thead>
                        <tbody>
                          {author.books.map((book) => (
                            <tr key={book.id} className="border-b-2 border-black hover:bg-[#fffdf5]/50 transition-colors">
                              <td className="p-3 font-bold">{book.title}</td>
                              <td className="p-3 text-sm font-semibold">{book.publishedYear || "N/A"}</td>
                              <td className="p-3 text-sm">
                                {book.genre ? (
                                  <span className="inline-block px-2.5 py-0.5 border border-black bg-[#a78bfa]/20 text-xs font-semibold">
                                    {book.genre}
                                  </span>
                                ) : "N/A"}
                              </td>
                              <td className="p-3 text-sm text-center font-bold">{book.pages || "N/A"}</td>
                              <td className="p-3 text-right">
                                <Button
                                  variant="default"
                                  size="sm"
                                  className="p-1.5 bg-[#f87171] hover:bg-[#ef4444]"
                                  onClick={() => handleDeleteBook(book.id, book.title)}
                                  title="Eliminar obra"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile View: Cards */}
                    <div className="flex flex-col gap-4 md:hidden">
                      {author.books.map((book) => (
                        <div key={book.id} className="border-2 border-black p-4 bg-[#fffdf5] shadow-[3px_3px_0_0_#000]">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-extrabold text-md leading-tight">{book.title}</h4>
                            {book.genre && (
                              <span className="px-2 py-0.5 border border-black bg-[#a78bfa] text-xs font-extrabold shadow-[1px_1px_0_0_#000]">
                                {book.genre}
                              </span>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-2 gap-1 text-xs font-bold mb-3">
                            <div>Año: {book.publishedYear || "N/A"}</div>
                            <div>Páginas: {book.pages || "N/A"}</div>
                          </div>

                          <div className="flex justify-end border-t border-black/10 pt-2.5">
                            <Button
                              variant="default"
                              size="sm"
                              className="py-1 bg-[#f87171] hover:bg-[#ef4444] w-full"
                              onClick={() => handleDeleteBook(book.id, book.title)}
                            >
                              <Trash2 className="w-4 h-4 mr-1.5" /> Eliminar
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

            </div>

          </div>
        )}
      </main>
    </div>
  );
}
