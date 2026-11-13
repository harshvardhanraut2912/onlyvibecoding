# RestoFlow SaaS — Production Deployment & Demo System Architecture

This guide details the complete production architecture, DNS setup, wildcard subdomains, and the **Time-Gated Demo Restaurant System** for deploying RestoFlow to your custom domain.

---

## 1. Architecture Overview

```
                                  [ User Requests ]
                                          │
                   ┌──────────────────────┴──────────────────────┐
                   ▼                                             ▼
       [ Root Domain ]                                 [ Wildcard Subdomains ]
     myrestaurantdomain.com                        *.myrestaurantdomain.com
           (or localhost:5173)                                   │
                   │                                             │
                   ▼                                             ▼
        ┌─────────────────────┐               ┌──────────────────────────────────────┐
        │  Under Construction │               │   Tenant Domain Router               │
        │   Holding Page      │               │   (tenant.ts & TenantContext.tsx)    │
        │  (Private preview)  │               └──────────────────┬───────────────────┘
        └─────────────────────┘                                  │
                                           ┌─────────────────────┼─────────────────────┐
                                           ▼                     ▼                     ▼
                                   [ demo.* ]            [ royalspice.* ]      [ urbancrust.* ]
                               ┌───────────────────┐  ┌────────────────────┐ ┌────────────────────┐
                               │  Demo Restaurant  │  │ Royal Spice Bistro │ │Urban Crust Pizzeria│
                               │  TIME-GATED PASS  │  │  Indian Fine Dine  │ │Artisanal Sourdough │
                               │ (1-Hr Coupon Auth)│  │ (Full Ops Tenant)  │ │ (Full Ops Tenant)  │
                               └───────────────────┘  └────────────────────┘ └────────────────────┘
```

### Key Principles
1. **Root Domain (`myrestaurantdomain.com`)**: Displays an **Under Construction / Private Preview** notice. No public restaurant menus or SaaS marketing pages are exposed here.
2. **Wildcard Subdomains (`*.myrestaurantdomain.com`)**: Each subdomain maps directly to a tenant (`slug` in `restaurants` table):
   - `demo.myrestaurantdomain.com` ➔ Dedicated Demo Restaurant
   - `royalspice.myrestaurantdomain.com` ➔ Royal Spice Bistro
   - `urbancrust.myrestaurantdomain.com` ➔ Urban Crust Pizzeria
3. **Database Scoping**: All tenants share a high-performance PostgreSQL database. Every table (`menu_items`, `dining_tables`, `orders`, `bills`, `staff_users`) is scoped strictly by `restaurant_id`. Data never leaks across restaurants.
4. **Local Development Parity**: You can test locally via:
   - Subdomain: `http://demo.localhost:5173`
   - Query Parameter: `http://localhost:5173/?resto=demo`

---

## 2. Production Domain & DNS Configuration

### A. DNS Records Setup (e.g. Cloudflare, Namecheap, GoDaddy, Route53)

Add the following DNS records to your domain provider:

| Type | Name / Host | Target / Value | TTL | Note |
|---|---|---|---|---|
| **A** | `@` (root domain) | `YOUR_SERVER_PUBLIC_IP` | Auto / 300 | Points `myrestaurantdomain.com` |
| **A** | `*` (wildcard) | `YOUR_SERVER_PUBLIC_IP` | Auto / 300 | Resolves `*.myrestaurantdomain.com` |
| **CNAME** | `www` | `myrestaurantdomain.com` | Auto / 300 | Redirects `www` to root |

> [!TIP]
> **Cloudflare Users**: Enable the Orange Cloud (Proxy) on both `@` and `*` records. Cloudflare automatically handles wildcard SSL certificates (Universal SSL) and provides instant DDoS protection and caching.

---

### B. Reverse Proxy Configuration (Nginx / Caddy)

#### Option 1: Nginx Configuration with Let's Encrypt Wildcard SSL

Create `/etc/nginx/sites-available/restoflow`:

```nginx
server {
    listen 80;
    server_name myrestaurantdomain.com *.myrestaurantdomain.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name myrestaurantdomain.com *.myrestaurantdomain.com;

    # Wildcard SSL certificates
    ssl_certificate /etc/letsencrypt/live/myrestaurantdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/myrestaurantdomain.com/privkey.pem;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";

    # 1. API Endpoints
    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 2. Frontend SPA Assets & Routing
    location / {
        proxy_pass http://127.0.0.1:5173; # or serve dist/ directory
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 3. Demo Restaurant System (`demo.yourdomain.com`)

The **Demo Restaurant** (`slug: demo`) is an isolated sandbox environment designed for giving live, interactive product demonstrations to prospective restaurant owners, investors, and clients.

### Database Snapshot
- **Menu**: Cloned from Royal Spice Bistro (7 Categories, 28 Dishes, verified INR prices, preparation times, veg/non-veg dietary types).
- **Dining Tables**: 10 tables (`T-01` through `T-10`).
- **Staff Accounts**: 3 accounts (`manager@demo.com`, `waiter@demo.com`, `kitchen@demo.com`).
- **TTS Sound Generation**: Audio voice announcements use the same configured Sarvam AI audio pipeline.

---

## 4. Time-Gated Demo Coupon / Access Pass System

### How It Works

1. **Generation in DevAdmin (`/d/devadmin`)**:
   - Superadmin opens the DevAdmin portal at `/d/devadmin`.
   - In the **Demo Access Passes** section, enter a participant label (e.g., `Client Demo - John`) and select duration (15m, 30m, 60m / 1 Hour default, 2h, 24h, or custom minutes).
   - DevAdmin generates a unique code (e.g. `DEMO-PCZK-RIKX`) with 1-click clipboard copy.

2. **Customer Gatekeeper (`/u/customer/...`)**:
   - When a participant opens `http://demo.myrestaurantdomain.com` or `http://localhost:5173/u/customer/table?t=1&resto=demo`:
   - If no valid coupon code is present in storage, the **Demo Access Pass Lock Screen** appears.
   - The user enters the coupon code (or opens a link with `?code=DEMO-XXXX` which auto-verifies).
   - Once validated, full access to customer menu, cart, checkout, order tracking, and water bottle requests is unlocked.
   - A floating pill at the top shows: `DEMO-XXXX • 59:42 remaining`.
   - When the countdown reaches `00:00`, access is immediately revoked, sessions are cleared, and the lock screen reappears.

3. **Staff 1-Click Role Login (`/s/login`)**:
   - When visiting `/s/login` on the demo restaurant, participants **do not need emails or passwords**.
   - The participant enters the demo coupon code and selects their role:
     - 👔 **[Manager Console]** ➔ Enters `/s/manager/dashboard`
     - 🛎️ **[Waiter Floor Map]** ➔ Enters `/s/waiter/dashboard`
     - 🍳 **[Kitchen KDS]** ➔ Enters `/s/kitchen/dashboard`
   - The backend validates the coupon pass and issues a genuine JWT scoped to that staff user with an expiration matching the coupon's remaining time.

4. **Revocation**:
   - DevAdmin can click **Revoke** at any moment in `/d/devadmin` to immediately terminate a demo pass.

---

## 5. Live URLs for Testing

| View | Subdomain URL | Localhost Fallback URL |
|---|---|---|
| **Root Under Construction** | `http://localhost:5173/` | `http://localhost:5173/` |
| **DevAdmin Pass Generator** | `http://localhost:5173/d/devadmin` | `http://localhost:5173/d/devadmin` |
| **Demo Customer Table 1** | `http://demo.localhost:5173/u/customer/table?t=1` | `http://localhost:5173/u/customer/table?t=1&resto=demo` |
| **Demo Staff 1-Click Login** | `http://demo.localhost:5173/s/login` | `http://localhost:5173/s/login?resto=demo` |
| **Demo Manager Dashboard** | `http://demo.localhost:5173/s/manager/dashboard` | `http://localhost:5173/s/manager/dashboard?resto=demo` |
| **Demo Waiter Floor** | `http://demo.localhost:5173/s/waiter/dashboard` | `http://localhost:5173/s/waiter/dashboard?resto=demo` |
| **Demo Kitchen KDS** | `http://demo.localhost:5173/s/kitchen/dashboard` | `http://localhost:5173/s/kitchen/dashboard?resto=demo` |

> Default active demo coupon code for testing: **`DEMO-RESTO-2026`**

---

## 6. Prompt to Give Your Agent to Replicate or Deploy

Copy and paste this prompt to command an AI agent to set up the demo restaurant and coupon pass system on a fresh or production environment:

```text
# TASK: Setup Time-Gated Demo Restaurant Node and 1-Hour Coupon Auth System

You are configuring our multi-tenant Smart Restaurant platform for production deployment on our domain (e.g., mydomain.com).

1. ROOT DOMAIN "UNDER CONSTRUCTION":
- The root domain (mydomain.com or root localhost) MUST NOT show any public restaurant menu or general homepage.
- Display a clean, elegant "Under Construction / Platform Not Released Yet" holding notice indicating that tenant operations are private.
- Include subtle administrative access links to the DevAdmin panel (/d/devadmin) and Demo Sandbox (/?resto=demo).

2. CREATE DEMO RESTAURANT TENANT:
- Create a dedicated tenant named "Demo Restaurant" with slug "demo" and primary domain "demo.mydomain.com" (or "demo.localhost").
- Copy the complete active database structure of "Royal Spice Bistro" (slug: royalspice):
  * All 7 menu categories in exact sort order.
  * All 28 food items with descriptions, INR prices, preparation times, and dietary types (veg/non-veg). Leave image URLs NULL.
  * Dining tables T-01 through T-10 with capacities.
  * Restaurant operational settings (tax rate, service charges, dine-in flags).
  * Demo staff accounts for manager, waiter, and kitchen roles.
  * Reuse existing voice TTS and audio configuration for kitchen alerts.

3. TIME-GATED COUPON ACCESS PASS SYSTEM:
- Implement a table `demo_access_codes` with columns: id, restaurant_id, code, label, duration_minutes, expires_at, is_revoked, created_at.
- DevAdmin Panel (/d/devadmin):
  * Add a "Demo Access Passes & Coupons" section to view active/expired passes.
  * Add a generator form to create passes with customizable expiration duration (default: 60 minutes / 1 hour, supporting 15m, 30m, 1h, 2h, 24h, custom).
  * Provide 1-click code copying, direct link sharing (?code=XXXX), and immediate revocation.
- Customer Gatekeeper:
  * When visiting any customer page on the demo tenant (/u/customer/*), require a valid demo coupon code.
  * If unauthenticated, display an access pass entry modal. Auto-verify if ?code=XXXX is in the URL.
  * Display a persistent floating countdown timer badge.
  * When the duration expires (1 hour), immediately revoke access and re-lock the screen.
- Staff 1-Click Role Login (/s/login):
  * When on the demo tenant, allow logging in directly using the valid coupon code without requiring email/passwords.
  * Provide 1-click buttons: [Manager Console], [Waiter Floor Map], [Kitchen KDS].
  * Issue scoped staff JWTs matching the remaining coupon expiration time.
```
