# GTI: IT Management System

**A web system to run the IT area of a public entity.**
It brings help desk tickets, equipment and license inventory, preventive maintenance, IT projects and a knowledge base into one app.

I built it for the IT area of a city hall in Colombia. It's reusable by any entity: the name, the IT area and the logo are set from the configuration screen.

> Full system description (in Spanish): [`DESCRIPCION-SISTEMA.md`](DESCRIPCION-SISTEMA.md)

---

## What it does

- **Help desk:** any staff member can open a ticket. Technicians handle it, log their work on the equipment, and close it with a full history. Ticket updates arrive in real time.
- **Inventory:** computers with flexible specs, plus software licenses with seat limits and expiration dates, and which license is installed on which machine.
- **Preventive maintenance:** a calendar of maintenance tasks, including recurring ones.
- **IT projects:** Kanban boards with tasks, checklists, attachments and collaborators.
- **Knowledge base:** articles with a rich text editor, categories and search, plus a versioned repository of enterprise architecture documents.
- **Verifiable reports:** PDF and Excel exports with a verification hash. Anyone who receives a report can check that the system issued it and that nobody changed it.
- **Audit trail:** an activity log on almost every model.

## Roles

| Role           | Access                                                                                    |
| -------------- | ----------------------------------------------------------------------------------------- |
| **SuperAdmin** | Everything, including global configuration.                                               |
| **Admin**      | Same as SuperAdmin, except global configuration.                                          |
| **Technician** | Assigned tickets, interventions, maintenance, their projects, and writing in the knowledge base. |
| **User**       | Their own tickets and equipment, and reading the knowledge base.                          |

Public sign-up is disabled: only an administrator creates accounts. Non-SuperAdmins can't grant the SuperAdmin role or edit SuperAdmin accounts.

## Stack

- **Backend:** Laravel 13, PHP 8.3, PostgreSQL 16
- **Frontend:** Inertia.js, React 18, Tailwind CSS, Recharts, TipTap
- **Real time:** Laravel Reverb (self-hosted WebSockets) + Laravel Echo
- **Packages:** spatie/laravel-permission, spatie/laravel-activitylog, spatie/laravel-medialibrary, DomPDF, Laravel Excel
- **Deploy:** on-premises Windows Server with IIS, with queues and WebSockets running as Windows services

## Running it locally

Requirements: PHP 8.3+, Composer, Node.js and PostgreSQL.

```bash
git clone https://github.com/Rebe04/GTI.git
cd GTI
composer run setup   # installs dependencies, creates .env, generates the key, migrates and builds
composer run dev     # PHP server, queue worker, logs and Vite together
```

Run the tests:

```bash
composer run test
```

---

Built by [Raúl Esteban Benítez](https://www.linkedin.com/in/estebanbenitez) · Full stack developer from Colombia.
