const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')
const { Pool } = require('pg')

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

const authorsData = [
  {
    name: "Gabriel García Márquez",
    email: "gabriel.garcia@example.com",
    nationality: "Colombiana",
    birthYear: 1927,
    bio: "Escritor y periodista colombiano. Uno de los grandes exponentes del realismo mágico y ganador del Premio Nobel de Literatura en 1982.",
    books: [
      {
        title: "Cien años de soledad",
        description: "Obra maestra del realismo mágico que narra la historia de la familia Buendía en el pueblo ficticio de Macondo.",
        isbn: "9780307474728",
        publishedYear: 1967,
        genre: "Novela",
        pages: 471
      },
      {
        title: "El amor en los tiempos del cólera",
        description: "Una historia de amor inquebrantable que perdura a lo largo de más de medio siglo en el Caribe colombiano.",
        isbn: "9780307387264",
        publishedYear: 1985,
        genre: "Novela",
        pages: 368
      },
      {
        title: "Crónica de una muerte anunciada",
        description: "Novela que narra de forma casi periodística el asesinato anunciado de Santiago Nasar.",
        isbn: "9781400034956",
        publishedYear: 1981,
        genre: "Novela",
        pages: 120
      }
    ]
  },
  {
    name: "Isabel Allende",
    email: "isabel.allende@example.com",
    nationality: "Chilena",
    birthYear: 1942,
    bio: "Escritora chilena, miembro de la Academia Estadounidense de las Artes y las Letras y Premio Nacional de Literatura de Chile.",
    books: [
      {
        title: "La casa de los espíritus",
        description: "Crónica familiar que narra los cambios sociales y políticos en Chile a través de cuatro generaciones de la familia Trueba.",
        isbn: "9780525565109",
        publishedYear: 1982,
        genre: "Novela",
        pages: 448
      },
      {
        title: "Eva Luna",
        description: "Novela que cuenta la vida de una huérfana trotamundos y cuentacuentos en un país latinoamericano ficticio.",
        isbn: "9780060934423",
        publishedYear: 1987,
        genre: "Ficción",
        pages: 300
      }
    ]
  },
  {
    name: "Jorge Luis Borges",
    email: "jorge.borges@example.com",
    nationality: "Argentina",
    birthYear: 1899,
    bio: "Escritor, poeta y ensayista argentino, una de las figuras literarias clave del siglo XX, conocido por sus cuentos filosóficos y laberínticos.",
    books: [
      {
        title: "Ficciones",
        description: "Colección de relatos breves que exploran temas como los laberintos, las bibliotecas infinitas y la naturaleza del tiempo.",
        isbn: "9780307950925",
        publishedYear: 1944,
        genre: "Cuento",
        pages: 176
      },
      {
        title: "El Aleph",
        description: "Libro de cuentos que contiene el relato homónimo en el que se describe un punto que contiene todos los puntos del universo.",
        isbn: "9788420633114",
        publishedYear: 1949,
        genre: "Cuento",
        pages: 208
      }
    ]
  },
  {
    name: "Mario Vargas Llosa",
    email: "mario.vargas@example.com",
    nationality: "Peruana",
    birthYear: 1936,
    bio: "Escritor, político y periodista peruano, ganador del Premio Nobel de Literatura en 2010. Uno de los líderes del Boom Latinoamericano.",
    books: [
      {
        title: "La ciudad y los perros",
        description: "Novela ambientada en el Colegio Militar Leoncio Prado, que expone la violencia y la brutalidad de un sistema de disciplina férrea.",
        isbn: "9780307474742",
        publishedYear: 1963,
        genre: "Novela",
        pages: 464
      },
      {
        title: "La fiesta del chivo",
        description: "Novela histórica que retrata la dictadura de Rafael Leónidas Trujillo en la República Dominicana.",
        isbn: "9780307474759",
        publishedYear: 2000,
        genre: "Novela",
        pages: 518
      }
    ]
  }
]

async function main() {
  console.log("Iniciando la siembra de datos (Seeding)...")

  // Limpiar base de datos
  await prisma.book.deleteMany({})
  await prisma.author.deleteMany({})
  console.log("Base de datos limpia.")

  for (const authorData of authorsData) {
    const { books, ...authorFields } = authorData

    // Crear el autor
    const author = await prisma.author.create({
      data: authorFields
    })
    console.log(`Autor creado: ${author.name}`)

    // Crear los libros del autor
    for (const bookData of books) {
      const book = await prisma.book.create({
        data: {
          ...bookData,
          authorId: author.id
        }
      })
      console.log(`  Libro creado: "${book.title}" (${book.genre})`)
    }
  }

  console.log("¡Siembra de datos completada con éxito!")
}

main()
  .catch((e) => {
    console.error("Error al sembrar datos:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
