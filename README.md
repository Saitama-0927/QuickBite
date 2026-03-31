# QuickBite Food Ordering Platform

This repository contains the QuickBite food delivery platform inspired by modern restaurant ordering apps. It includes:

- `client`: customer-facing React app
- `admin`: React admin dashboard
- `server`: Express + MongoDB API
- JWT authentication
- restaurant and menu management
- cart and order workflows
- Razorpay payment integration

## Project structure

```text
Playground/
|-- admin/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- context/
|   |   |-- layouts/
|   |   |-- pages/
|   |   `-- styles/
|   `-- package.json
|-- client/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- context/
|   |   |-- layouts/
|   |   |-- pages/
|   |   `-- styles/
|   `-- package.json
|-- server/
|   |-- src/
|   |   |-- config/
|   |   |-- controllers/
|   |   |-- middleware/
|   |   |-- models/
|   |   |-- routes/
|   |   |-- seed/
|   |   `-- utils/
|   `-- package.json
`-- package.json
```

## Features included

- user registration and login
- customer profile endpoint
- restaurant listing and detail pages
- menu management for admins
- single-restaurant cart logic
- cash on delivery and Razorpay online payment flow
- order history for customers
- admin dashboard, order tracking, and status updates

## Setup

1. Install dependencies

```bash
npm install
npm --prefix server install
npm --prefix client install
npm --prefix admin install
```

If PowerShell blocks `npm.ps1`, run `npm.cmd` instead, for example `npm.cmd install`.

2. Copy environment files

- `server/.env.example` -> `server/.env`
- `client/.env.example` -> `client/.env`
- `admin/.env.example` -> `admin/.env`

3. Seed sample data if you want QuickBite demo records

```bash
npm run seed
```

4. Start development

```bash
npm run dev
```

## Default roles

- `customer`: normal buyer
- `admin`: platform manager

Create the first admin using the seed script or by updating a user role directly in MongoDB.
