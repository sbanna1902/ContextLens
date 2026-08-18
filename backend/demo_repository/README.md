# Demo Commerce Service

Microservice handling shopping cart checkout, payment provider orchestration, stock reservations, and order persistence.

## Architecture
- `src/checkout/`: API endpoints, checkout state machine, and error handling.
- `src/payment/`: HTTP client for payment gateway charges and refunds.
- `src/auth/`: JWT authentication middleware and Redis session management.
- `src/db/`: Database pool and queries for order lifecycle.
- `src/inventory/`: Stock locks and warehouse fulfillment routing.
- `src/utils/`: Validations, structured JSON logging, metrics, and configs.
