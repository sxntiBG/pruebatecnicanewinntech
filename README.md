# 🗳️ Voting API (Node.js + MongoDB)

API RESTful para gestionar un **sistema de votaciones**. Maneja **votantes**, **candidatos** y **votos**, garantizando que cada votante emita **un único voto** y exponiendo **estadísticas** de resultados.

---

## 👤 Autor

**Santiago Zapata Ospina**

---

## 🚀 Stack

* Node.js, Express
* MongoDB + Mongoose
* Validaciones con Joi
* Seguridad básica con **Auth Básica** (usuario/clave por variables de entorno)
* Paginación y filtrado en listados

---

## 📦 Configuración

1. Clonar el repositorio o descargar este paquete.
2. Crear archivo `.env` a partir de `.env.example`:

```env
PORT=4000
MONGO_URI=mongodb://localhost:27017/voting_db
ADMIN_USER=admin
ADMIN_PASS=admin123
```

3. Instalar dependencias:

```bash
npm install
```

4. Levantar el servidor:

```bash
npm run dev
```

Servidor activo en: `http://localhost:4000`

Puedes utilizar el archivo [API votacion.postman\_collection.json](./API%20votacion.postman_collection.json) para importar la colección en Postman y probar la API de forma rápida.

---

## 🔐 Autenticación

Para **crear o borrar** votantes/candidatos y **emitir votos**, se requiere **Auth Básica**:

Cabecera:

```
Authorization: Basic base64(usuario:clave)
```

Ejemplo con credenciales por defecto (`admin:admin123`):

```
Authorization: Basic YWRtaW46YWRtaW4xMjM=
```

---

## 🧭 Endpoints

### Votantes

* `POST /voters` (protegido): crear votante `{ name, email }`
* `GET /voters`: lista paginada/filtrada
* `GET /voters/:id`: detalle
* `DELETE /voters/:id` (protegido): eliminar

**Query params** para lista:

* `page`, `limit` (por defecto 1 y 10, máx 100)
* `q` (busca por nombre/email)
* `has_voted` (`true|false`)

### Candidatos

* `POST /candidates` (protegido): crear `{ name, party? }`
* `GET /candidates`: lista paginada/filtrada (`q` busca por nombre/partido)
* `GET /candidates/:id`: detalle
* `DELETE /candidates/:id` (protegido): eliminar

### Votos

* `POST /votes` (protegido): emitir voto `{ voter_id, candidate_id }`
* `GET /votes`: listar votos (con `populate` de votante/candidato)
* `GET /votes/statistics`: estadísticas

  * `total_votes`
  * `total_voters_voted`
  * `results[]` con `{ candidate_id, name, party, votes, percentage }`

---

## ✅ Validaciones Clave

* **Un votante no puede ser candidato y viceversa** (comparación por *name*).
* **Un votante solo puede votar una vez** (índice `unique` en `Vote.voter_id` + `has_voted`).
* **Integridad en el voto**: transacción Mongo

  * crea `Vote`
  * marca `Voter.has_voted = true`
  * incrementa `Candidate.votes += 1`

---

## 🧪 Ejemplos con `curl`

### Crear votante

```bash
curl -X POST http://localhost:4000/voters   -H "Content-Type: application/json"   -H "Authorization: Basic YWRtaW46YWRtaW4xMjM="   -d '{"name":"Santiago","email":"santiago@example.com"}'
```

### Crear candidato

```bash
curl -X POST http://localhost:4000/candidates   -H "Content-Type: application/json"   -H "Authorization: Basic YWRtaW46YWRtaW4xMjM="   -d '{"name":"Ana López","party":"Partido Verde"}'
```

### Listar votantes (página 1, 5 por página, búsqueda por "santiago")

```bash
curl "http://localhost:4000/voters?page=1&limit=5&q=santiago"
```

### Emitir voto

```bash
# Reemplaza estos IDs por los reales
curl -X POST http://localhost:4000/votes   -H "Content-Type: application/json"   -H "Authorization: Basic YWRtaW46YWRtaW4xMjM="   -d '{"voter_id":"<VOTER_ID>","candidate_id":"<CANDIDATE_ID>"}'
```

### Ver estadísticas

```bash
curl http://localhost:4000/votes/statistics
```

También puedes usar el archivo [API votacion.postman\_collection.json](./API%20votacion.postman_collection.json) para importar los ejemplos directamente en Postman.

---

## 📸 Estructura de la colección en Postman

La colección **[API votacion.postman\_collection.json](./API%20votacion.postman_collection.json)** contiene **todos los endpoints listos para probar** en Postman, organizados por módulos:

* **Voters**: crear, listar, obtener por id y eliminar
* **Candidates**: crear, listar, obtener por id y eliminar
* **Votes**: emitir votos, listar y obtener estadísticas

Importando este archivo en Postman tendrás la estructura completa y lista para usar, sin necesidad de configurar manualmente cada request.

![Colección en Postman](./img/postman/collection.png)

---

## 🗂️ Estructura del proyecto

```
PruebaTecnicaNewInntech/
├── .img
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── API votacion.postman_collection.json
└── src
    ├── app.js
    ├── index.js
    ├── controllers
    │   ├── candidate.controller.js
    │   ├── vote.controller.js
    │   └── voter.controller.js
    ├── middlewares
    │   └── basicAuth.js
    ├── models
    │   ├── Candidate.js
    │   ├── Vote.js
    │   └── Voter.js
    ├── routes
    │   ├── candidate.routes.js
    │   ├── vote.routes.js
    │   └── voter.routes.js
    └── utils
        └── pagination.js
```
