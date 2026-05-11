# Dashboard LM — Legal & Materialidad

Dashboard de métricas y productividad para el equipo de **Legal y Materialidad** de AIRIS.

## Objetivo

Centralizar, visualizar y analizar las métricas clave de productividad del equipo, integrando datos del ecosistema **Google Workspace** (Drive, Calendar, Sheets, Gmail) para tomar decisiones basadas en datos.

## Stack Tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | Next.js 14+ / React, Tailwind CSS, shadcn/ui, Recharts |
| Backend | Node.js (Next.js API Routes) |
| Base de Datos | Firestore / BigQuery (GCP) |
| Autenticación | Google OAuth 2.0 + NextAuth.js |
| APIs | Google Drive, Sheets, Calendar, Admin SDK |
| Infraestructura | Google Cloud Platform, Vercel |
| CI/CD | GitHub Actions |
| Repositorio | GitHub (código, issues, project board, wiki) |

## Estructura del Proyecto

```
dashboard-LM/
├── src/             # Código fuente
│   ├── app/         # Next.js App Router
│   ├── components/  # Componentes reutilizables
│   ├── lib/         # Lógica compartida (APIs, utilidades)
│   └── hooks/       # Custom hooks
├── public/          # Archivos estáticos
├── docs/            # Documentación adicional
├── .github/         # Workflows de CI/CD
└── README.md
```

## Estado del Proyecto

🚧 **En desarrollo** — MVP en construcción.

## Licencia

Uso interno — AIRIS.
