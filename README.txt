# Helpdesk System

Sistema de gestion de tickets de soporte tecnico. API REST construida con Node.js, Express y PostgreSQL, con autenticacion basada en JWT y control de acceso por roles.

**Estado:** en desarrollo — modulo de autenticacion completo.

---

## Tabla de contenidos

- [Descripcion](#descripcion)
- [Tecnologias](#tecnologias)
- [Caracteristicas](#caracteristicas)
- [Modelo de datos](#modelo-de-datos)
- [Arquitectura](#arquitectura)
- [Instalacion](#instalacion)
- [Variables de entorno](#variables-de-entorno)
- [Endpoints](#endpoints)
- [Decisiones tecnicas](#decisiones-tecnicas)
- [Roadmap](#roadmap)
- [Autor](#autor)

---

## Descripcion

Helpdesk System permite gestionar el ciclo de vida completo de tickets de soporte tecnico dentro de una organizacion.

Los usuarios reportan incidencias, los tecnicos las atienden y comentan, y los administradores supervisan metricas y gestionan el catalogo de categorias. Cada rol tiene un alcance distinto sobre los datos: un usuario solo accede a sus propios tickets, mientras que tecnicos y administradores tienen visibilidad global.

---

## Tecnologias

| Capa | Tecnologia |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express 5 |
| Base de datos | PostgreSQL 17 |
| ORM | Prisma 6 |
| Autenticacion | jsonwebtoken (JWT) |
| Hasheo | bcryptjs |
| Validacion | Zod 4 |

---

## Caracteristicas

- Registro de usuarios con hasheo de contrasenas mediante bcrypt
- Autenticacion con JSON Web Tokens y expiracion configurable
- Control de acceso basado en roles (USER, TECNICO, ADMIN)
- Validacion y saneamiento de entradas con Zod
- Arquitectura en capas: rutas, middlewares, controladores, servicios
- Migraciones de base de datos versionadas
- Borrado logico (soft delete) para preservar integridad historica

---

## Modelo de datos

Cuatro entidades principales con relaciones uno a muchos:

    User ──< Ticket >── Category
     │         │
     │         │
     └──< Comment >─────┘

**User** — id (UUID), nombre, email (unico), password (hash), role, activo, timestamps

**Category** — id (UUID), nombre (unico), activo

**Ticket** — id (UUID), titulo, descripcion, status, priority, creadorId, tecnicoId (opcional), categoriaId, resueltoAt, timestamps

**Comment** — id (UUID), contenido, autorId, ticketId, createdAt

### Enumeraciones

    Role          USER | TECNICO | ADMIN
    TicketStatus  ABIERTO | EN_PROGRESO | RESUELTO | CERRADO
    Priority      BAJA | MEDIA | ALTA | CRITICA

Un ticket nace sin tecnico asignado (`tecnicoId` es nullable) y queda en cola hasta que un administrador lo asigna.

---

## Arquitectura

El proyecto sigue una arquitectura en capas con responsabilidades estrictamente separadas:

    Peticion HTTP
        |
    routes/        define URL, metodo y orden de middlewares
        |
    middlewares/   validan datos, token y permisos
        |
    controllers/   traducen HTTP a logica de negocio
        |
    services/      logica de negocio y acceso a datos
        |
    config/prisma  cliente unico hacia PostgreSQL

Los controladores nunca acceden directamente a Prisma, y los servicios no conocen los objetos `req` ni `res`. Esta separacion permite reutilizar la logica de negocio desde otros puntos de entrada y facilita las pruebas unitarias.

### Estructura de directorios

    helpdesk-system/
    ├── backend/
    │   ├── prisma/
    │   │   ├── migrations/       Historial versionado del esquema
    │   │   └── schema.prisma     Definicion del modelo de datos
    │   ├── src/
    │   │   ├── config/           Cliente de Prisma (singleton)
    │   │   ├── controllers/      Manejo de peticiones y respuestas
    │   │   ├── middlewares/      Validacion y autenticacion
    │   │   ├── routes/           Definicion de endpoints
    │   │   ├── schemas/          Esquemas de validacion Zod
    │   │   ├── services/         Logica de negocio
    │   │   ├── app.js            Configuracion de Express
    │   │   └── server.js         Punto de arranque
    │   └── package.json
    └── frontend/                 React (en desarrollo)

---

## Instalacion

### Requisitos previos

- Node.js 18 o superior
- PostgreSQL 16 o superior
- npm

### Pasos

Clonar el repositorio:

    git clone https://github.com/FabrizoCB/helpdesk-system.git
    cd helpdesk-system/backend

Instalar dependencias:

    npm install

Crear la base de datos en PostgreSQL:

    psql -U postgres -c "CREATE DATABASE helpdesk;"

Configurar las variables de entorno:

    cp .env.example .env

Editar el archivo `.env` con las credenciales correspondientes.

Ejecutar las migraciones:

    npx prisma migrate dev

Iniciar el servidor en modo desarrollo:

    npm run dev

La API queda disponible en `http://localhost:3000`.

### Scripts disponibles

    npm run dev       Servidor con recarga automatica (nodemon)
    npm start         Servidor en modo produccion
    npx prisma studio Interfaz visual de la base de datos

---

## Variables de entorno

    DATABASE_URL="postgresql://usuario:password@localhost:5432/helpdesk"
    JWT_SECRET="cadena_aleatoria_larga_y_segura"
    PORT=3000

Para generar un secreto criptograficamente seguro:

    node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

El archivo `.env` esta excluido del control de versiones. Usar `.env.example` como plantilla.

---

## Endpoints

Base URL: `http://localhost:3000/api`

### Salud del servicio

    GET /health

Respuesta:

    {
      "status": "ok",
      "mensaje": "API funcionando"
    }

### Registro de usuario

    POST /auth/registro

Cuerpo:

    {
      "nombre": "Juan Perez",
      "email": "juan@ejemplo.com",
      "password": "micontrasena123"
    }

Respuesta 201:

    {
      "mensaje": "Usuario registrado correctamente",
      "data": {
        "id": "7b8dffa5-7567-4bf2-afad-e118a7ab5aa4",
        "nombre": "Juan Perez",
        "email": "juan@ejemplo.com",
        "role": "USER",
        "createdAt": "2026-08-05T02:16:48.414Z"
      }
    }

Validaciones: nombre entre 3 y 60 caracteres, email con formato valido, contrasena entre 8 y 72 caracteres.

El campo `role` no se acepta en el cuerpo de la peticion. Todo usuario se crea con rol USER.

### Inicio de sesion

    POST /auth/login

Cuerpo:

    {
      "email": "juan@ejemplo.com",
      "password": "micontrasena123"
    }

Respuesta 200:

    {
      "mensaje": "Login exitoso",
      "data": {
        "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "usuario": {
          "id": "7b8dffa5-7567-4bf2-afad-e118a7ab5aa4",
          "nombre": "Juan Perez",
          "email": "juan@ejemplo.com",
          "role": "USER"
        }
      }
    }

El token tiene una vigencia de 2 horas y debe enviarse en las peticiones protegidas mediante el encabezado:

    Authorization: Bearer <token>

### Codigos de estado

    200  Operacion exitosa
    201  Recurso creado
    400  Datos de entrada invalidos
    401  No autenticado o credenciales incorrectas
    403  Autenticado sin permisos suficientes
    404  Recurso no encontrado
    500  Error interno del servidor

---

## Decisiones tecnicas

### Identificadores UUID en lugar de enteros autoincrementales

Los identificadores secuenciales exponen la cardinalidad de los recursos y permiten enumerarlos mediante iteracion sobre la URL. Los UUID eliminan ese vector de ataque.

### Mensaje de error uniforme en el inicio de sesion

Tanto si el correo no existe como si la contrasena es incorrecta, la API devuelve el mismo mensaje. Diferenciarlos permitiria a un atacante determinar que cuentas estan registradas en el sistema.

### Exclusion del campo password en las respuestas

Las consultas a la tabla de usuarios especifican explicitamente los campos a devolver mediante `select`, garantizando que el hash de la contrasena nunca abandone el servidor.

### Ausencia del campo role en el esquema de registro

Zod elimina cualquier propiedad no declarada en el esquema antes de que los datos alcancen la capa de servicio. Esto previene la asignacion masiva de atributos, que de otro modo permitiria a un atacante autoconcederse privilegios de administrador durante el registro.

### Borrado logico

Los usuarios y las categorias cuentan con un campo `activo` en lugar de eliminarse fisicamente. Esto preserva la integridad referencial y el historial de tickets asociados.

### Cliente de Prisma como instancia unica

Cada instancia de PrismaClient abre su propio pool de conexiones. Instanciarlo una sola vez y exportarlo evita el agotamiento del limite de conexiones de PostgreSQL.

### Limite de 72 caracteres en la contrasena

bcrypt trunca silenciosamente las entradas que superan los 72 bytes. Declarar el limite de forma explicita evita que el usuario crea estar utilizando una contrasena mas larga de la que realmente se procesa.

---

## Roadmap

Modulo de autenticacion — completado

    [x] Registro de usuarios
    [x] Inicio de sesion con JWT
    [ ] Middleware de verificacion de token
    [ ] Middleware de autorizacion por rol
    [ ] Consulta de perfil propio

Gestion de categorias

    [ ] CRUD completo con restriccion a rol ADMIN

Gestion de tickets

    [ ] Creacion y consulta con filtros y paginacion
    [ ] Asignacion de tecnico
    [ ] Transiciones de estado

Comentarios

    [ ] Listado y creacion sobre tickets

Metricas

    [ ] Resumen por estado, prioridad y tiempo de resolucion

Calidad y seguridad

    [ ] Manejo centralizado de errores
    [ ] Rate limiting en endpoints de autenticacion
    [ ] Cabeceras de seguridad con Helmet
    [ ] Documentacion interactiva con Swagger
    [ ] Suite de pruebas automatizadas

Frontend

    [ ] Interfaz en React con Vite

Infraestructura

    [ ] Contenerizacion con Docker
    [ ] Integracion continua con GitHub Actions
    [ ] Despliegue en produccion

---

## Autor

**Fabrizio Jamed Castro Barrientos**

Estudiante de Ingenieria de Sistemas Computacionales

GitHub: [@FabrizoCB](https://github.com/FabrizoCB)

---

## Licencia

Distribuido bajo licencia MIT.
