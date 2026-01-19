# Complete Deployment Guide

This guide provides step-by-step instructions for deploying the Hostel Allocation System to production.

## Table of Contents

1. [Smart Contract Deployment](#smart-contract-deployment)
2. [Backend Deployment](#backend-deployment)
3. [Frontend Deployment](#frontend-deployment)
4. [Post-Deployment Setup](#post-deployment-setup)
5. [Verification](#verification)

---

## Smart Contract Deployment

### Prerequisites

- Alchemy account with Sepolia API key
- MetaMask wallet with Sepolia ETH (0.1+ ETH recommended)
- Etherscan API key (optional, for verification)

### Step 1: Get Sepolia ETH

1. Visit a Sepolia faucet:
   - [Alchemy Sepolia Faucet](https://sepoliafaucet.com/)
   - [Infura Sepolia Faucet](https://www.infura.io/faucet/sepolia)

2. Enter your MetaMask address

3. Wait for ETH to arrive (1-5 minutes)

4. Verify in MetaMask that you have ~0.1 ETH

### Step 2: Get Alchemy API Key

1. Go to [Alchemy Dashboard](https://dashboard.alchemy.com/)

2. Click "Create App"

3. Fill in details:
   - Name: "Hostel Allocation"
   - Chain: Ethereum
   - Network: Sepolia

4. Copy the API key from app details

5. Construct RPC URL:
   ```
   https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
   ```

### Step 3: Configure Environment

```bash
cd smart-contract
cp .env.example .env
```

Edit `.env`:
```env
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_API_KEY
PRIVATE_KEY=your_private_key_without_0x_prefix
ETHERSCAN_API_KEY=your_etherscan_api_key_optional
```

**To get your private key from MetaMask:**
1. Open MetaMask
2. Click the three dots → Account Details
3. Click "Export Private Key"
4. Enter password
5. Copy the key (remove 0x if present)

⚠️ **NEVER share or commit your private key!**

### Step 4: Install Dependencies

```bash
npm install
```

### Step 5: Compile Contract

```bash
npx hardhat compile
```

Expected output:
```
Compiled 1 Solidity file successfully
```

### Step 6: Run Tests (Optional but Recommended)

```bash
npx hardhat test
```

All tests should pass.

### Step 7: Deploy Contract

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

**Save this information from output:**
```
Contract Address: 0xABCD1234...
College Wallet: 0x5678EFGH...
Deployer: 0x1234...
```

### Step 8: Verify Contract (Optional)

```bash
npx hardhat verify --network sepolia CONTRACT_ADDRESS "COLLEGE_WALLET_ADDRESS"
```

Replace with your actual addresses.

### Step 9: Save Deployment Artifacts

Important files created:
- `deployments/sepolia-deployment.json` - Deployment info
- `deployments/sepolia-abi.json` - Contract ABI
- `deployments/contract-info.json` - Complete contract info

**Keep these files safe!** You'll need them for backend setup.

---

## Backend Deployment

### Deploy to Render

#### Step 1: Prepare Repository

1. Push your code to GitHub:
```bash
git add .
git commit -m "Prepare for deployment"
git push origin main
```

2. Ensure `.gitignore` excludes sensitive files

#### Step 2: Create Render Account

1. Go to [Render.com](https://render.com/)
2. Sign up with GitHub
3. Authorize Render to access your repository

#### Step 3: Create Web Service

1. Click "New +" → "Web Service"

2. Connect your GitHub repository

3. Configure service:
   - **Name**: `hostel-backend`
   - **Region**: Choose closest to users
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Environment**: `Docker`
   - **Plan**: Free (or paid for production)

#### Step 4: Set Environment Variables

Click "Advanced" and add:

```
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
CONTRACT_ADDRESS=0xYourDeployedContractAddress
COLLEGE_WALLET_ADDRESS=0xYourCollegeWallet
FLASK_ENV=production
PORT=5000
```

#### Step 5: Upload Contract ABI

**Option A: Manual File Upload**
1. In Render dashboard, go to "Environment"
2. Add file: `contract_abi.json`
3. Copy contents from `smart-contract/deployments/sepolia-abi.json`

**Option B: Include in Repository**
```bash
cd backend
cp ../smart-contract/deployments/sepolia-abi.json contract_abi.json
git add contract_abi.json
git commit -m "Add contract ABI"
git push
```

#### Step 6: Deploy

1. Click "Create Web Service"

2. Wait for build to complete (5-10 minutes)

3. Check logs for errors

4. Service URL will be: `https://hostel-backend.onrender.com`

#### Step 7: Test Backend

```bash
curl https://your-backend.onrender.com/health
```

Expected response:
```json
{
  "status": "healthy",
  "web3_connected": true,
  "contract_address": "0x...",
  "network_chain_id": 11155111
}
```

---

## Frontend Deployment

### Option 1: Deploy to Render

#### Step 1: Create Static Site

1. In Render dashboard: "New +" → "Static Site"

2. Connect repository

3. Configure:
   - **Name**: `hostel-frontend`
   - **Branch**: `main`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `.next`

#### Step 2: Environment Variables

Add in Render dashboard:
```
NEXT_PUBLIC_API_URL=https://your-backend.onrender.com
NEXT_PUBLIC_CONTRACT_ADDRESS=0xYourContractAddress
NEXT_PUBLIC_CHAIN_ID=11155111
```

#### Step 3: Deploy

Click "Create Static Site" and wait for deployment.

### Option 2: Deploy to Vercel (Recommended for Next.js)

#### Step 1: Install Vercel CLI

```bash
npm i -g vercel
```

#### Step 2: Login to Vercel

```bash
vercel login
```

#### Step 3: Configure Frontend

```bash
cd frontend
cp .env.example .env.local
```

Edit `.env.local` with production values.

#### Step 4: Deploy

```bash
vercel --prod
```

#### Step 5: Set Environment Variables

In Vercel dashboard:
1. Go to project settings
2. Navigate to "Environment Variables"
3. Add all variables from `.env.local`

#### Step 6: Redeploy

```bash
vercel --prod
```

---

## Post-Deployment Setup

### 1. Add Initial Rooms

Connect to deployed contract using Hardhat console:

```bash
cd smart-contract
npx hardhat console --network sepolia
```

Add rooms:
```javascript
const contract = await ethers.getContractAt(
  "HostelAllocation",
  "YOUR_CONTRACT_ADDRESS"
);

// Add single room
await contract.addRoom(
  ethers.parseEther("0.01"),
  "A-101",
  "Single"
);

// Add double room
await contract.addRoom(
  ethers.parseEther("0.015"),
  "B-201",
  "Double"
);

// Add multiple rooms
const rooms = [
  { fee: "0.01", number: "A-102", type: "Single" },
  { fee: "0.01", number: "A-103", type: "Single" },
  { fee: "0.015", number: "B-202", type: "Double" },
];

for (const room of rooms) {
  await contract.addRoom(
    ethers.parseEther(room.fee),
    room.number,
    room.type
  );
  console.log(`Added room ${room.number}`);
}
```

### 2. Test Complete Flow

1. **Visit Frontend**: Go to your deployed frontend URL

2. **Connect MetaMask**: 
   - Switch to Sepolia network
   - Connect wallet

3. **View Rooms**: Should see rooms you just added

4. **Test Allocation** (with test account):
   - Click "Allocate Room"
   - Approve MetaMask transaction
   - Wait for confirmation
   - Verify allocation appears

5. **Verify on Etherscan**:
   - Go to `https://sepolia.etherscan.io/address/YOUR_CONTRACT_ADDRESS`
   - Check recent transactions

### 3. Configure CORS (if needed)

If frontend and backend are on different domains, ensure CORS is configured in backend `app.py`:

```python
CORS(app, resources={
    r"/*": {
        "origins": [
            "https://your-frontend.vercel.app",
            "https://your-frontend.onrender.com"
        ]
    }
})
```

---

## Verification

### Smart Contract Verification Checklist

- [ ] Contract deployed successfully
- [ ] Contract address saved
- [ ] Contract verified on Etherscan (optional)
- [ ] College wallet set correctly
- [ ] Test transaction successful

### Backend Verification Checklist

- [ ] Backend URL accessible
- [ ] `/health` endpoint returns success
- [ ] `/rooms` endpoint returns data
- [ ] Web3 connected successfully
- [ ] Contract ABI loaded
- [ ] Environment variables set

### Frontend Verification Checklist

- [ ] Frontend URL accessible
- [ ] MetaMask connection works
- [ ] Network switching works
- [ ] Rooms display correctly
- [ ] Allocation flow works end-to-end
- [ ] Responsive on mobile

### End-to-End Test

1. Connect wallet → ✓
2. View available rooms → ✓
3. Allocate a room → ✓
4. Pay fee via MetaMask → ✓
5. Transaction confirms → ✓
6. Allocation displays → ✓
7. Room marked as allocated → ✓
8. Transaction visible on Etherscan → ✓

---

## Monitoring and Maintenance

### Monitor Backend Logs

**Render:**
- Go to service dashboard
- Click "Logs" tab
- Monitor for errors

### Monitor Transactions

**Etherscan:**
- Visit: `https://sepolia.etherscan.io/address/YOUR_CONTRACT`
- View all transactions
- Verify payment flows

### Update Contract Address

If you redeploy the contract:

1. Update backend `.env`:
   ```
   CONTRACT_ADDRESS=NEW_CONTRACT_ADDRESS
   ```

2. Update frontend `.env`:
   ```
   NEXT_PUBLIC_CONTRACT_ADDRESS=NEW_CONTRACT_ADDRESS
   ```

3. Redeploy both services

### Backup Important Data

Regularly backup:
- Contract deployment info
- ABI files
- Environment variables (securely)
- Admin private keys (securely)

---

## Troubleshooting Deployment

### Backend Issues

**Problem**: "Contract not initialized"
```bash
# Check these in Render logs
1. CONTRACT_ADDRESS is set
2. contract_abi.json exists
3. RPC URL is valid
```

**Solution**:
- Re-upload ABI file
- Verify environment variables
- Check Alchemy API key

### Frontend Issues

**Problem**: "Cannot connect to backend"
```bash
# Check browser console
1. API URL is correct
2. CORS is configured
3. Backend is running
```

**Solution**:
- Update NEXT_PUBLIC_API_URL
- Configure CORS in backend
- Verify backend health

### Transaction Issues

**Problem**: "Transaction failed"
```bash
# Check MetaMask and Etherscan
1. Sufficient ETH for gas
2. Correct network (Sepolia)
3. Contract not paused
```

**Solution**:
- Get more Sepolia ETH
- Switch to Sepolia network
- Verify contract is active

---

## Production Checklist

Before going live:

- [ ] Smart contract audited (for real money)
- [ ] Environment variables secured
- [ ] HTTPS enabled on all services
- [ ] Error handling comprehensive
- [ ] Monitoring set up
- [ ] Backup procedures established
- [ ] Documentation complete
- [ ] User guide prepared
- [ ] Support channels ready
- [ ] Testing completed

---

## Support

For deployment issues:
- Check logs in Render/Vercel
- Review troubleshooting section
- Verify all environment variables
- Test each component independently

---

**Deployment Complete! 🎉**

Your Hostel Allocation System is now live on:
- Smart Contract: Sepolia Testnet
- Backend: Render/Your platform
- Frontend: Vercel/Render/Your platform