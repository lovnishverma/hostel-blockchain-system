# Quick Start Guide

Get the Hostel Allocation System running in under 15 minutes!

## Prerequisites Checklist

Before starting, ensure you have:

- [ ] Node.js 18+ installed ([Download](https://nodejs.org/))
- [ ] Python 3.11+ installed ([Download](https://python.org/))
- [ ] Git installed ([Download](https://git-scm.com/))
- [ ] MetaMask extension installed ([Install](https://metamask.io/))
- [ ] Alchemy account created ([Sign up](https://alchemy.com/))
- [ ] Sepolia ETH in your wallet ([Get from faucet](https://sepoliafaucet.com/))

## Step-by-Step Setup

### 1. Clone Repository (2 minutes)

```bash
git clone https://github.com/yourusername/hostel-blockchain-system.git
cd hostel-blockchain-system
```

### 2. Setup Smart Contract (3 minutes)

```bash
cd smart-contract
npm install
cp .env.example .env
```

Edit `.env` and add:
```env
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
PRIVATE_KEY=your_metamask_private_key
```

Compile and test:
```bash
npm run compile
npm test
```

Deploy to Sepolia:
```bash
npm run deploy:sepolia
```

**📝 Save the contract address from output!**

### 3. Setup Backend (3 minutes)

```bash
cd ../backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Edit `.env`:
```env
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
CONTRACT_ADDRESS=0xYourContractAddress
COLLEGE_WALLET_ADDRESS=0xYourWalletAddress
```

Copy ABI:
```bash
cp ../smart-contract/deployments/sepolia-abi.json contract_abi.json
```

Run backend:
```bash
python app.py
```

### 4. Setup Frontend (3 minutes)

Open new terminal:
```bash
cd frontend
npm install
cp .env.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_CONTRACT_ADDRESS=0xYourContractAddress
NEXT_PUBLIC_CHAIN_ID=11155111
```

Run frontend:
```bash
npm run dev
```

### 5. Add Test Rooms (2 minutes)

New terminal:
```bash
cd smart-contract
npx hardhat console --network sepolia
```

In console:
```javascript
const contract = await ethers.getContractAt("HostelAllocation", "YOUR_CONTRACT_ADDRESS");

await contract.addRoom(ethers.parseEther("0.01"), "A-101", "Single");
await contract.addRoom(ethers.parseEther("0.015"), "B-201", "Double");
await contract.addRoom(ethers.parseEther("0.01"), "A-102", "Single");
```

### 6. Test the System (2 minutes)

1. Open browser: `http://localhost:3000`
2. Click "Connect Wallet"
3. Approve MetaMask connection
4. View available rooms
5. Click "Allocate Room"
6. Approve transaction in MetaMask
7. Wait for confirmation
8. See allocation success! ✅

## Quick Commands Reference

### Smart Contract
```bash
# Compile
npm run compile

# Test
npm test

# Deploy to Sepolia
npm run deploy:sepolia

# Hardhat console
npx hardhat console --network sepolia
```

### Backend
```bash
# Install dependencies
pip install -r requirements.txt

# Run development server
python app.py

# Test API
curl http://localhost:5000/health
```

### Frontend
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Common Issues & Solutions

### Issue: "MetaMask not detected"
**Solution**: Install MetaMask extension and refresh page

### Issue: "Please switch to Sepolia network"
**Solution**: 
1. Open MetaMask
2. Click network dropdown
3. Select "Sepolia Test Network"

### Issue: "Insufficient funds"
**Solution**: Get Sepolia ETH from [faucet](https://sepoliafaucet.com/)

### Issue: "Contract not initialized"
**Solution**: 
1. Check `CONTRACT_ADDRESS` in backend `.env`
2. Verify `contract_abi.json` exists
3. Restart backend

### Issue: "Transaction failed"
**Solutions**:
- Check room is still available
- Verify exact fee amount
- Ensure you haven't already allocated

## Verify Everything Works

Run these checks:

✅ **Smart Contract**
```bash
# Should show contract address
npx hardhat console --network sepolia
```

✅ **Backend**
```bash
curl http://localhost:5000/health
# Should return: {"status": "healthy", ...}
```

✅ **Frontend**
- Open http://localhost:3000
- Should see "Connect Wallet" button

✅ **End-to-End**
1. Connect wallet ✓
2. See rooms ✓
3. Allocate room ✓
4. Transaction confirms ✓
5. Allocation shows ✓

## What's Next?

Now that you have the system running:

1. **Explore the Code**
   - Read smart contract: `smart-contract/contracts/HostelAllocation.sol`
   - Check backend API: `backend/app.py`
   - View frontend: `frontend/app/page.tsx`

2. **Read Documentation**
   - [Full README](../README.md)
   - [Architecture Guide](ARCHITECTURE.md)
   - [Deployment Guide](DEPLOYMENT.md)

3. **Customize**
   - Modify fee structure
   - Change room types
   - Update UI styling
   - Add new features

4. **Deploy to Production**
   - Follow [Deployment Guide](DEPLOYMENT.md)
   - Deploy backend to Render
   - Deploy frontend to Vercel

## Getting Help

If you're stuck:

1. Check the [Troubleshooting section](../README.md#troubleshooting)
2. Review error messages carefully
3. Check browser console for errors
4. Verify all environment variables
5. Ensure all services are running

## Pro Tips

💡 **Development Workflow**
- Keep 3 terminals open: backend, frontend, hardhat console
- Use `npx hardhat test --watch` for continuous testing
- Check MetaMask activity tab for transaction history

💡 **Testing**
- Use different MetaMask accounts for student testing
- Reset Hardhat network with `npx hardhat clean`
- Check transactions on [Sepolia Etherscan](https://sepolia.etherscan.io)

💡 **Debugging**
- Backend logs show in terminal where `python app.py` runs
- Frontend errors show in browser console (F12)
- Smart contract errors show in MetaMask popup

## Success!

If all steps completed successfully:
- ✅ Smart contract deployed to Sepolia
- ✅ Backend running on http://localhost:5000
- ✅ Frontend running on http://localhost:3000
- ✅ Test allocation completed

You're ready to explore and customize the system!

---

**Time taken**: ~15 minutes  
**Difficulty**: Beginner-friendly  
**Next step**: Read the [full documentation](../README.md)