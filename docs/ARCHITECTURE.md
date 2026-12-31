# Architecture

Diagrams are Mermaid, the same tool from the System Design unit. GitHub renders them. Update them in the same PR that changes the system.

## The system

```mermaid
flowchart LR
  subgraph Browser["React app (Vite)"]
    D["Diner app<br/>FOH"]
    K["Kitchen app<br/>BOH"]
    R["Squad Rewards<br/>RWD"]
  end
  subgraph API["Express API (server/)"]
    Routes["/api/* routes<br/>validate → controller"]
    Agents["LangChain agents<br/>Concierge · Sous-Chef · Curator"]
    WH["/api/webhooks/*"]
  end
  subgraph Sandbox["Sandbox vendors (pretend 3rd parties)"]
    DS[DashSim<br/>delivery]
    FC[FreshCo<br/>supplier]
    MP[MockPay / Stripe test mode]
  end
  DB[(MongoDB Atlas<br/>+ Vector Search)]
  LLM{{Claude or Gemini}}

  D & K & R -->|fetch + JWT| Routes
  Routes --> DB
  Routes --> Agents
  Agents --> LLM
  Agents --> DB
  Routes -->|API key| DS & FC & MP
  DS & FC & MP -->|signed webhooks| WH
  WH --> DB
```

## An order's life (the contract between squads)

```mermaid
sequenceDiagram
  actor Diner
  participant FOH as Diner app (FOH)
  participant API as Express API
  participant Pay as Stripe / MockPay
  participant BOH as Kitchen app (BOH)
  participant DS as DashSim
  participant RWD as Rewards (RWD)

  Diner->>FOH: Checkout
  FOH->>API: POST /api/orders (cart)
  API->>API: re-price from DB, status = pending_payment
  FOH->>API: POST /api/payments/checkout
  API->>Pay: create checkout session
  Diner->>Pay: pays with test card
  Pay-->>API: webhook checkout.session.completed
  API->>API: status = placed
  BOH->>API: PATCH status → cooking (inventory decremented)
  BOH->>API: PATCH status → ready
  API->>DS: create delivery
  DS-->>API: webhook picked_up → out_for_delivery
  DS-->>API: webhook delivered → delivered
  RWD->>API: GET /api/rewards/me (new passport stamp, badges)
```

## Order status state machine

Source of truth: `ORDER_FLOW` in `shared/src/constants.js`.

```mermaid
stateDiagram-v2
  [*] --> pending_payment: FOH places order
  pending_payment --> placed: payment webhook
  pending_payment --> cancelled
  placed --> cooking: BOH starts it
  placed --> cancelled
  cooking --> ready: BOH finishes it
  ready --> out_for_delivery: DashSim picked up
  out_for_delivery --> delivered: DashSim delivered
  delivered --> [*]
  cancelled --> [*]
```

## Data model

```mermaid
erDiagram
  RESTAURANT ||--o{ MENU_ITEM : serves
  RESTAURANT ||--o{ INVENTORY_ITEM : stocks
  RESTAURANT ||--o{ ORDER : receives
  RESTAURANT ||--o{ PURCHASE_ORDER : places
  USER ||--o{ ORDER : "places (diner)"
  USER }o--o| RESTAURANT : "manages (manager)"
  USER ||--o{ PHOTO : shares
  USER ||--o{ POINTS_ENTRY : earns
  USER ||--o{ PROMO : redeems
  ORDER }o--|| PROMO : "may use"
  MENU_ITEM ||--o{ PHOTO : "appears in"
  MENU_ITEM }o--o{ INVENTORY_ITEM : "recipe (by name)"
```

## Who owns what

| Area | Owner | Files |
| --- | --- | --- |
| Diner screens, orders, payments, delivery | FOH | `client/src/features/diner`, `orders`, `payments` routes |
| Kitchen screens, inventory, menu, suppliers | BOH | `client/src/features/kitchen`, `kitchen`, `inventory`, `menu`, `purchaseOrders` routes |
| Passport, badges, photos, Stars, promos | RWD | `client/src/features/rewards`, `rewards`, `photos` routes, `shared/src/badges.js` |
| Shared contracts, auth, CI, seed | Platform Guild | `shared/`, `models/`, `app.js`, `App.jsx`, `docs/API.md` |
