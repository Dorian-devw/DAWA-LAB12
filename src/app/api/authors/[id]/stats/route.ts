import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Book } from '@prisma/client'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // 1. Verificar si el autor existe y traer sus libros
    const author = await prisma.author.findUnique({
      where: { id },
      include: {
        books: true,
      },
    })

    if (!author) {
      return NextResponse.json(
        { error: 'Author not found' },
        { status: 404 }
      )
    }

    const books = author.books || []

    if (books.length === 0) {
      return NextResponse.json({
        authorId: author.id,
        authorName: author.name,
        totalBooks: 0,
        firstBook: null,
        latestBook: null,
        averagePages: 0,
        genres: [],
        longestBook: null,
        shortestBook: null,
      })
    }

    // 2. Calcular estadísticas
    const totalBooks = books.length

    // firstBook: libro con menor publishedYear
    // latestBook: libro con mayor publishedYear
    const validYearBooks = (books as Book[]).filter((b: Book) => b.publishedYear !== null)
    let firstBook = null
    let latestBook = null

    if (validYearBooks.length > 0) {
      const sortedByYear = [...validYearBooks].sort(
        (a, b) => (a.publishedYear || 0) - (b.publishedYear || 0)
      )
      const first = sortedByYear[0]
      const last = sortedByYear[sortedByYear.length - 1]
      firstBook = {
        title: first.title,
        year: first.publishedYear,
      }
      latestBook = {
        title: last.title,
        year: last.publishedYear,
      }
    }

    // averagePages: promedio de páginas redondeado
    const validPageBooks = (books as Book[]).filter((b: Book) => b.pages !== null)
    let averagePages = 0
    if (validPageBooks.length > 0) {
      const totalPages = validPageBooks.reduce((sum, b) => sum + (b.pages || 0), 0)
      averagePages = Math.round(totalPages / validPageBooks.length)
    }

    // genres: lista única de géneros
    const genres = Array.from(
      new Set(
        (books as Book[])
          .map((b: Book) => b.genre)
          .filter((g): g is string => !!g && g.trim() !== '')
      )
    )

    // longestBook: libro con mayor cantidad de páginas
    // shortestBook: libro con menor cantidad de páginas
    let longestBook = null
    let shortestBook = null

    if (validPageBooks.length > 0) {
      const sortedByPages = [...validPageBooks].sort(
        (a, b) => (a.pages || 0) - (b.pages || 0)
      )
      const shortest = sortedByPages[0]
      const longest = sortedByPages[sortedByPages.length - 1]
      longestBook = {
        title: longest.title,
        pages: longest.pages,
      }
      shortestBook = {
        title: shortest.title,
        pages: shortest.pages,
      }
    }

    return NextResponse.json({
      authorId: author.id,
      authorName: author.name,
      totalBooks,
      firstBook,
      latestBook,
      averagePages,
      genres,
      longestBook,
      shortestBook,
    })
  } catch (error) {
    console.error('Error al obtener estadísticas del autor:', error)
    return NextResponse.json(
      { error: 'Error al obtener estadísticas del autor' },
      { status: 500 }
    )
  }
}
