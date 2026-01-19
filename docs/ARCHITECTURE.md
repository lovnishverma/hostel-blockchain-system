# System Architecture

## Overview

The Hostel Allocation System is a full-stack decentralized application (dApp) built on Ethereum blockchain. It follows a three-tier architecture with clear separation of concerns.

## Architecture Layers

### 1. Blockchain Layer (Smart Contract)

**Technology**: Solidity 0.8.20  
**Network**: Ethereum Sepolia Testnet  
**Framework**: Hardhat

**Responsibilities**:
- Store room data immutably
- Manage allocation logic
- Process payments
- Emit events for tracking
- Enforce business rules (one room per student, no double allocation)

**Key Components**:

```
HostelAllocation Contract
├── State Variables
│   ├── collegeWallet (address payable)
│   ├── rooms (mapping: uint256 => Room)
│   ├── allocations (mapping: address => Allocation)
│   └── roomCount (uint256)
├── Structs
│   ├── Room (roomId, fee, isAllocated, roomNumber, roomType)
│   └── Allocation (roomId, hasAllocated, timestamp, amountPaid)
├── Functions
│   ├── Admin: addRoom(), updateCollegeWallet()
│   ├── Student: applyForRoom()
│   └── View: getRoom(), getMyAllocation(), getAvailableRooms()
└── Events
    ├── RoomAdded
    ├── RoomAllocated
    └── CollegeWalletUpdated
```

**Security Features**:
- `onlyAdmin` modifier for admin functions
- Input validation on all functions
- Checks-Effects-Interactions pattern
- No reentrancy vulnerabilities
- Safe math (Solidity 0.8+)

### 2. Backend Layer (API Server)

**Technology**: Python 3.11, Flask 3.0  
**Blockchain Integration**: web3.py  
**Server**: Gunicorn

**Responsibilities**:
- Provide REST API for frontend
- Read blockchain state via RPC
- Validate requests before blockchain interaction
- Format data for frontend consumption
- Handle errors gracefully

**API Architecture**:

```
Flask Application
├── Routes
│   ├── /health - Health check
│   ├── /rooms - Get all rooms
│   ├── /rooms/available - Get unallocated rooms
│   ├── /rooms/<id> - Get specific room
│   ├── /allocation/<address> - Get student allocation
│   ├── /allocate - Validate allocation request
│   ├── /stats - System statistics
│   └── /contract-info - Contract details + ABI
├── Web3 Integration
│   ├── Provider initialization
│   ├── Contract instance
│   └── RPC communication
└── Utilities
    ├── Address validation
    ├── Wei ↔ ETH conversion
    └── Error handling
```

**Data Flow**:
1. Frontend makes HTTP request
2. Backend validates request
3. Backend queries blockchain via web3.py
4. Data is formatted and returned as JSON
5. Errors are caught and returned with appropriate status codes

### 3. Frontend Layer (User Interface)

**Technology**: Next.js 14.1, TypeScript, Tailwind CSS  
**State Management**: Zustand  
**Blockchain Integration**: ethers.js v6

**Responsibilities**:
- Provide user interface
- Manage MetaMask connection
- Sign and send transactions
- Display blockchain data
- Handle user interactions

**Component Architecture**:

```
Next.js Application
├── app/
│   ├── layout.tsx - Root layout with global styles
│   ├── page.tsx - Main application page
│   └── globals.css - Global styles + Tailwind
├── lib/
│   └── store.ts - Zustand state management
│       ├── Wallet state (account, provider, signer)
│       ├── Data state (rooms, allocations)
│       └── Actions (connect, fetch, allocate)
└── components/ (extensible)
```

**State Management Flow**:

```
User Action → Zustand Store → Update State → Re-render Components
     ↓
MetaMask Transaction
     ↓
Blockchain Update
     ↓
Fetch New Data → Update Store → Re-render
```

## Data Flow

### Complete Transaction Flow

```
1. User Connects Wallet
   Frontend → MetaMask → User approves → Store account address

2. Fetch Available Rooms
   Frontend → Backend API → Blockchain (via web3.py) → Format data → Return to frontend

3. User Allocates Room
   a. Frontend validates locally
   b. Frontend calls contract directly via ethers.js
   c. MetaMask prompts for signature
   d. User approves transaction
   e. Transaction sent to blockchain
   f. Transaction mined (15-30 seconds)
   g. Event emitted
   h. Frontend refreshes data
   i. UI updates to show allocation

4. View Allocation
   Frontend → Blockchain → Parse data → Display to user
```

### Why Direct Contract Calls for Transactions?

The system uses a hybrid approach:
- **Read operations**: Backend API (easier caching, formatting)
- **Write operations**: Direct from frontend (user signs with their private key)

This ensures:
- Backend never handles private keys
- Users maintain full custody
- Transparent transaction signing
- Better security model

## Security Architecture

### Smart Contract Security

1. **Access Control**
   - `onlyAdmin` modifier for sensitive functions
   - College wallet address stored immutably at deployment

2. **Input Validation**
   - All inputs validated before processing
   - Room existence checks
   - Fee amount verification
   - Allocation status checks

3. **Payment Security**
   - Exact fee matching required
   - Direct transfer to college wallet
   - No intermediate holdings
   - Atomic transaction (all-or-nothing)

4. **Anti-Fraud Measures**
   - One room per student (enforced on-chain)
   - One allocation per room (enforced on-chain)
   - Immutable allocation records
   - Public transaction history

### Backend Security

1. **Environment Variables**
   - Sensitive data in .env (not committed)
   - Read-only access to blockchain
   - No private key storage

2. **CORS Configuration**
   - Specified origins only
   - Prevents unauthorized access

3. **Input Validation**
   - Address format validation
   - Request body validation
   - Error handling

### Frontend Security

1. **Wallet Security**
   - Private keys never exposed to application
   - All signing done in MetaMask
   - User must approve each transaction

2. **Network Verification**
   - Chain ID verification
   - Network switching prompts
   - Prevents wrong-network transactions

3. **Input Sanitization**
   - TypeScript type safety
   - Input validation before blockchain calls

## Scalability Considerations

### Current Design

- **Smart Contract**: Supports unlimited rooms and students
- **Backend**: Stateless, horizontally scalable
- **Frontend**: Static site, CDN-ready

### Optimization Opportunities

1. **Backend Caching**
   ```python
   # Add Redis caching for room data
   @cache.cached(timeout=60)
   def get_rooms():
       # Fetch from blockchain
   ```

2. **Batch Queries**
   ```javascript
   // Fetch multiple rooms in parallel
   const roomPromises = roomIds.map(id => contract.getRoom(id));
   const rooms = await Promise.all(roomPromises);
   ```

3. **Event Listening**
   ```javascript
   // Listen for events instead of polling
   contract.on("RoomAllocated", (student, roomId) => {
     updateUI();
   });
   ```

### Gas Optimization

Current contract is optimized for:
- Minimal storage usage
- Efficient loops
- Packed structs
- View functions (no gas cost)

Possible improvements:
- Use `uint128` instead of `uint256` where appropriate
- Pack multiple values in single storage slot
- Use events instead of state for historical data

## Deployment Architecture

### Development Environment

```
Developer Machine
├── Local Hardhat Network (for testing)
├── Backend on localhost:5000
└── Frontend on localhost:3000
```

### Production Environment

```
Ethereum Sepolia Testnet
├── Smart Contract (immutable)
│
Backend (Render)
├── Docker Container
├── Gunicorn Server
├── Web3.py → RPC Provider → Blockchain
│
Frontend (Vercel/Render)
├── Static Site / SSR
├── CDN Distribution
└── ethers.js → MetaMask → Blockchain
```

### Infrastructure

- **RPC Provider**: Alchemy (Sepolia endpoint)
- **Backend Hosting**: Render (Docker container)
- **Frontend Hosting**: Vercel or Render (Static site)
- **Domain**: Custom domain (optional)
- **SSL**: Automatic via hosting platforms

## Technology Choices Rationale

### Why Ethereum?
- Established, secure network
- Large developer community
- Extensive tooling and libraries
- Sepolia testnet for free testing

### Why Hardhat?
- Best-in-class development experience
- Comprehensive testing framework
- Easy deployment and verification
- Active development and support

### Why Flask?
- Lightweight and simple
- Easy web3.py integration
- Perfect for RESTful APIs
- Python ecosystem advantages

### Why Next.js?
- Superior developer experience
- Built-in TypeScript support
- Excellent performance
- Easy deployment
- Server-side rendering option

### Why Zustand?
- Simpler than Redux
- Better TypeScript support
- Minimal boilerplate
- Perfect for small to medium apps

### Why ethers.js?
- Modern, well-maintained
- Excellent TypeScript support
- Comprehensive documentation
- Better than web3.js for frontend

## Monitoring and Observability

### Blockchain Monitoring

- **Etherscan**: View all transactions
- **Events**: Smart contract events for tracking
- **Transaction History**: Immutable audit trail

### Backend Monitoring

```python
# Add logging
import logging
logger = logging.getLogger(__name__)

@app.route('/rooms')
def get_rooms():
    logger.info("Fetching rooms")
    # ... implementation
```

### Frontend Monitoring

- Browser console for errors
- MetaMask for transaction status
- Toast notifications for user feedback

## Future Enhancements

### Phase 2 Features

1. **Advanced Allocation**
   - Room preferences
   - Waitlist system
   - Priority allocation

2. **Payment Options**
   - ERC20 token support
   - Installment payments
   - Refund mechanism

3. **Admin Dashboard**
   - Analytics
   - Student management
   - Revenue tracking

4. **Mobile App**
   - React Native
   - WalletConnect integration
   - Push notifications

### Technical Improvements

1. **Layer 2 Integration**
   - Move to Polygon or Arbitrum
   - Lower gas costs
   - Faster transactions

2. **Subgraph**
   - Index blockchain events
   - Faster data queries
   - Historical analysis

3. **IPFS Integration**
   - Store documents
   - Allocation certificates
   - Decentralized storage

## Conclusion

This architecture provides:
- ✅ Security through blockchain immutability
- ✅ Transparency via public ledger
- ✅ Scalability through stateless design
- ✅ User control through MetaMask
- ✅ Flexibility for future enhancements

The system is production-ready for educational purposes and can be extended for real-world use with additional security audits and testing.