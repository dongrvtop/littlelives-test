# Payment System API

A TypeScript-based payment processing system that handles invoice creation, payment processing, and receipt generation with comprehensive business logic and validation.

## Architecture Overview

The system follows a **service-oriented architecture** with clear separation of concerns:

- **InvoiceService**: Manages invoice creation, calculation, and lifecycle
- **PaymentService**: Handles payment processing with concurrency control
- **ReceiptService**: Generates receipts for completed payments
- **Express.js API**: RESTful endpoints with middleware for security and rate limiting

## Design Decisions

### 1. In-Memory Storage
**Decision**: Using `Map<string, T>` for data persistence instead of a database.

**Rationale**: 
- Simplified development and testing
- No external dependencies
- Fast read/write operations
- Suitable for prototype/demo purposes

**Trade-offs**:
- **Pros**: Fast, simple, no setup required
- **Cons**: Data lost on restart, not scalable, no persistence

### 2. Synchronous Payment Processing
**Decision**: All payment operations are synchronous and blocking.

**Rationale**:
- Simpler error handling
- Immediate feedback to users
- Easier to reason about business logic

**Trade-offs**:
- **Pros**: Simple, predictable, immediate results
- **Cons**: Can block the event loop, not suitable for high-volume processing

### 3. Simple Locking Mechanism
**Decision**: Using a basic `Map<string, boolean>` for invoice locking.

**Rationale**:
- Prevents race conditions in payment processing
- Simple to implement and understand
- Sufficient for single-instance applications

**Trade-offs**:
- **Pros**: Simple, effective for single instance
- **Cons**: Not distributed-system friendly, no lock expiration

### 4. Fixed Tax Rate
**Decision**: Hardcoded 7% default tax rate in `InvoiceService`.

**Rationale**:
- Simplifies calculations
- Consistent across all invoices
- Easy to modify if needed

**Trade-offs**:
- **Pros**: Simple, consistent
- **Cons**: Not flexible, doesn't support different tax rates per item/region

### 5. UUID for All Identifiers
**Decision**: Using UUID v4 for all entity IDs.

**Rationale**:
- Globally unique identifiers
- No collision risk
- No sequential dependencies

**Trade-offs**:
- **Pros**: Unique, no coordination needed
- **Cons**: Larger storage footprint, not human-readable

## Business Logic

### Invoice Processing
- **Tax Calculation**: Fixed 7% tax rate applied to subtotal
- **Status Management**: DRAFT - PENDING - PAID/PARTIALLY_PAID
- **Validation**: Comprehensive input validation for all fields

### Payment Processing
- **Concurrency Control**: Invoice locking prevents double payments
- **Overpayment Handling**: Tracks overpayment amounts
- **Status Updates**: Automatic invoice status updates based on outstanding amount
- **Validation**: Multiple validation layers for payment amounts and invoice states

### Receipt Generation
- **Item Mapping**: Direct mapping from invoice items to receipt items
- **Balance Tracking**: Shows remaining balance after payment
- **Audit Trail**: Links receipts to specific payments

## Known Limitations

### 1. Data Persistence
- **Issue**: All data is lost when the application restarts
- **Impact**: Not suitable for production use
- **Mitigation**: Implement database integration (PostgreSQL, MongoDB, etc.)

### 2. Single Instance Only
- **Issue**: Locking mechanism doesn't work across multiple instances
- **Impact**: Cannot scale horizontally
- **Mitigation**: Implement distributed locking (Redis, database locks)

### 3. No Payment Gateway Integration
- **Issue**: Payments are always marked as "COMPLETED" without actual processing
- **Impact**: Not a real payment system
- **Mitigation**: Integrate with Stripe, PayPal, or other payment processors

### 4. Limited Error Recovery
- **Issue**: No retry mechanisms or partial failure handling
- **Impact**: Failed operations require manual intervention
- **Mitigation**: Implement retry logic and transaction rollback

### 5. No Audit Logging
- **Issue**: No comprehensive audit trail for financial operations
- **Impact**: Difficult to track changes and debug issues
- **Mitigation**: Implement structured logging and audit tables

### 6. Memory Leaks Potential
- **Issue**: Maps grow indefinitely without cleanup
- **Impact**: Memory usage increases over time
- **Mitigation**: Implement data retention policies and cleanup jobs

## Assumptions

### 1. Single Currency
- **Assumption**: All amounts are in the same currency
- **Impact**: No currency conversion or multi-currency support

### 2. Single Tax Jurisdiction
- **Assumption**: All invoices are subject to the same tax rules
- **Impact**: No support for different tax rates by region/item type

### 3. Immediate Payment Processing
- **Assumption**: All payments are processed immediately
- **Impact**: No support for pending payments or payment schedules

### 4. Single Payment per Invoice
- **Assumption**: Each payment is independent
- **Impact**: No support for payment plans or recurring payments

### 5. No Refunds
- **Assumption**: Payments are final once processed
- **Impact**: No refund processing capabilities

## Testing Strategy

### Test Coverage
- **Unit Tests**: Individual service methods
- **Integration Tests**: Service interactions
- **Scenario Tests**: End-to-end business workflows

### Test Patterns
- **Arrange-Act-Assert**: Clear test structure
- **Mocking**: Limited use of mocks for external dependencies
- **Test Isolation**: Each test cleans up after itself

### Test Limitations
- **No Database Tests**: Tests don't cover persistence layer
- **No Performance Tests**: No load or stress testing
- **No Security Tests**: No penetration testing or security validation

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

### Testing
```bash
npm test src/tests
```

### Building
```bash
npm run build
```
