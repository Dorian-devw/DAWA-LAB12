import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || undefined
    const genre = searchParams.get('genre') || undefined
    const authorName = searchParams.get('authorName') || undefined
    
    const pageParam = parseInt(searchParams.get('page') || '1', 10)
    const page = isNaN(pageParam) || pageParam < 1 ? 1 : pageParam
    
    const limitParam = parseInt(searchParams.get('limit') || '10', 10)
    let limit = isNaN(limitParam) || limitParam < 1 ? 10 : limitParam
    if (limit > 50) limit = 50

    const sortByParam = searchParams.get('sortBy') || 'createdAt'
    const allowedSortBy = ['title', 'publishedYear', 'createdAt']
    const sortBy = allowedSortBy.includes(sortByParam) ? sortByParam : 'createdAt'

    const orderParam = searchParams.get('order') || 'desc'
    const order = orderParam.toLowerCase() === 'asc' ? 'asc' : 'desc'

    // Construcción del filtro condicional donde
    const where: Prisma.BookWhereInput = {}

    if (search) {
      where.title = {
        contains: search,
        mode: 'insensitive',
      }
    }

    if (genre) {
      where.genre = {
        equals: genre,
      }
    }

    if (authorName) {
      where.author = {
        name: {
          contains: authorName,
          mode: 'insensitive',
        },
      }
    }

    const skip = (page - 1) * limit

    // Consulta paralela del total de registros y la lista paginada
    const [total, books] = await Promise.all([
      prisma.book.count({ where }),
      prisma.book.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          [sortBy]: order,
        },
        skip,
        take: limit,
      }),
    ])

    const totalPages = Math.ceil(total / limit)
    const hasNext = page < totalPages
    const hasPrev = page > 1

    return NextResponse.json({
      data: books,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      },
    })
  } catch (error) {
    console.error('Error en búsqueda de libros:', error)
    return NextResponse.json(
      { error: 'Error al realizar la búsqueda de libros' },
      { status: 500 }
    )
  }
}
