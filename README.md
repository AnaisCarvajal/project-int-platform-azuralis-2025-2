# Ficha Médica Portátil FAMED UCN

Proyecto integrador de software que combina hardware y software para permitir que pacientes oncológicos porten su historial clínico en una tarjeta QR, facilitando el acceso inmediato, seguro y confiable a la información crítica por parte de profesionales de la salud.

## Tecnologías

- **Backend**: NestJS, TypeORM, PostgreSQL
- **Frontend Web**: React, TypeScript, Tailwind CSS
- **Base de Datos**: Supabase (PostgreSQL)
- **Autenticación**: JWT
- **Almacenamiento**: Cloudflare R2

## Arquitectura

El proyecto consta de tres componentes principales:

- **Backend API** ([README](backend/README.md)): API REST desarrollada con NestJS
- **Frontend Web** ([README](web/README.md)): Aplicación React para gestión de fichas médicas
- **Hardware**: Tarjeta con QR (en desarrollo)

## Instalación

### Prerrequisitos

- Node.js 20+
- Docker (para la base de datos local)

### Configuración

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/AnaisRodriguez1/project-int-platform-azuralis-2025-2.git
   cd project-int-platform-azuralis-2025-2
   ```

2. Configurar backend:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Completar JWT_SECRET en .env (el archivo explica cómo generarla)
   ```

3. Configurar frontend web:
   ```bash
   cd ../web
   npm install
   cp .env.example .env.local
   ```

### Ejecución

1. Backend:
   ```bash
   cd backend
   docker compose up -d db
   npm run dev
   ```
   Los códigos de verificación aparecen en esta terminal y los archivos se guardan en `backend/uploads`.

2. Frontend:
   ```bash
   cd web
   npm run dev
   ```

## Equipo de Desarrollo

| Nombre          | Rol                          |
|-----------------|------------------------------|
| Adrián Elgueta  | Product Owner / Backend      |
| Anais Rodríguez | Frontend Web / Tester        |
| Paula Núñez     | Scrum Master / Frontend Móvil|

## Universidad Católica del Norte

Proyecto Integrador de Software - 2025
