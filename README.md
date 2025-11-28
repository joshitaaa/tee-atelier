# Tee Atelier

A polished T-shirt storefront with PayPal sandbox checkout, built on Cloudflare Workers + Durable Object and a visually stunning frontend.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/joshitaaa/tee-atelier)

Tee Atelier is a visually exceptional, small e-commerce storefront for selling high-quality T-shirts. It features a mobile-first design with a hero section, product showcase grid, product detail pages, collapsible sidebar filters, persistent cart management, and PayPal Checkout integration using the PayPal JS SDK in sandbox mode. Persistence for products and orders is handled via a single Global Durable Object on Cloudflare Workers. The UI emphasizes modern typography, smooth micro-interactions, responsive layouts, and accessible design.

## Key Features

- **Stunning Visual Design**: Hero landing page with animated product showcase, gradient accents, and professional typography using shadcn/ui and Tailwind CSS.
- **Product Management**: Server-seeded mock inventory, grid-based shop with filters (categories, price range, colors), and detailed product views with selectors for size/color/quantity.
- **Cart & Checkout**: Client-side cart (Zustand + localStorage) with drawer UI, editable quantities, and dual checkout options: PayPal sandbox flow or mock guest checkout.
- **Order Persistence**: Orders stored in Durable Object with server-side validation; confirmation page and admin view for order review.
- **Responsive & Accessible**: Flawless mobile-to-desktop experience with touch-friendly interactions, high contrast, and keyboard navigation.
- **Demo-Ready**: Uses Unsplash placeholders for images; PayPal sandbox (client-id: sb) for testing without real keys.

## Tech Stack

- **Frontend**: React 18, React Router 6, shadcn/ui, Tailwind CSS v3, Lucide React icons, Framer Motion (micro-interactions), TanStack Query (data fetching), Zustand (state management), Sonner (toasts), clsx & Tailwind Merge.
- **Backend**: Cloudflare Workers, Hono (routing), Global Durable Object (persistence via IndexedEntity pattern).
- **Integrations**: PayPal JS SDK (sandbox), date-fns (formatting).
- **Development Tools**: Vite (bundler), TypeScript, ESLint, Bun (package manager).

## Installation

This project uses Bun as the package manager for faster setup and development.

1. **Prerequisites**:
   - Install Bun: Follow the official guide at [bun.sh](https://bun.sh/docs/installation).
   - Install Wrangler CLI: `bun add -g wrangler` (Cloudflare's deployment tool).

2. **Clone & Setup**:
   ```bash
   git clone <your-repo-url>
   cd teeatelier
   bun install
   ```

3. **Environment Setup**:
   - No external secrets needed for demo mode (PayPal sandbox is pre-configured).
   - Generate TypeScript types for Workers: `bun run cf-typegen`.

## Development

1. **Start the Development Server**:
   ```bash
   bun run dev
   ```
   - Opens at `http://localhost:3000` (or specified PORT).
   - Frontend hot-reloads automatically.

2. **Build for Production**:
   ```bash
   bun run build
   ```
   - Outputs to `dist/` for deployment.

3. **Lint & Type Check**:
   ```bash
   bun run lint
   ```

4. **Testing Locally**:
   - API endpoints available at `/api/*` (e.g., `/api/products` for mock data).
   - Seed data loads on first API call via `ProductEntity.ensureSeed`.
   - PayPal sandbox integrates client-side; test checkout flows in browser.

5. **Key Development Notes**:
   - Extend routes in `worker/user-routes.ts` using the Entity pattern.
   - Frontend data fetching via `src/lib/api-client.ts`.
   - Cart state in Zustand (client-side only; syncs to server on checkout).
   - Avoid modifying core files like `worker/core-utils.ts` or `wrangler.jsonc`.

## Usage

### Frontend Navigation
- **Home**: Hero with CTA to shop.
- **Shop**: `/shop` - Product grid with sidebar filters (desktop) or top bar (mobile).
- **Product Detail**: `/product/:id` - Image gallery, selectors, Add to Cart or Buy with PayPal.
- **Cart**: `/cart` - Full cart view; drawer from header.
- **Checkout**: `/checkout` - PayPal popup or mock complete order.
- **Orders**: `/orders` - Confirmation or admin list.

### API Endpoints
- `GET /api/products`: List products (seeded from mock-data).
- `GET /api/products/:id`: Product details.
- `POST /api/paypal/create-order`: Initiate PayPal order (returns order ID).
- `POST /api/paypal/capture-order`: Capture and persist order.
- `GET /api/orders`: List persisted orders.

### PayPal Integration
- Uses sandbox mode (client-id: `sb`) for demo.
- Client-side: Load PayPal SDK script; render buttons.
- Server-side: Create/capture orders via Hono routes; persist in `OrderEntity`.
- Replace with production client-id and server REST API for live use.

### Customization
- Mock products in `shared/mock-data.ts` (extend `Product` type in `shared/types.ts`).
- Add real inventory via `ProductEntity` mutations.
- For production: Add auth, inventory sync, and real PayPal webhooks.

## Deployment

Deploy to Cloudflare Workers for edge performance and global persistence.

1. **Login to Cloudflare**:
   ```bash
   wrangler login
   ```

2. **Publish**:
   ```bash
   bun run deploy
   ```
   - Builds frontend and deploys Worker + assets.
   - Automatic: Handles Durable Object migration.

3. **Custom Domain & Secrets**:
   - Set custom domain via Wrangler dashboard.
   - Add PayPal production keys: `wrangler secret put PAYPAL_CLIENT_ID`.
   - View logs: `wrangler tail`.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/joshitaaa/tee-atelier)

For production hardening, enable analytics, add error monitoring, and implement webhooks for order updates.

## Contributing

1. Fork the repo and create a feature branch.
2. Install dependencies with Bun and run `bun run dev`.
3. Make changes, lint with `bun run lint`, and test thoroughly.
4. Submit a PR with clear descriptions.

## License

This project is MIT licensed. See [LICENSE](LICENSE) for details.