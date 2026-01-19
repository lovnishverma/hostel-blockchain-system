# Project Hostel Blockchain System


## 📁 Directory Structure

```
hostel-blockchain-system/
├── smart-contract/     ✅ Complete Solidity + Hardhat setup
├── backend/            ✅ Complete Flask API with web3.py
├── frontend/           ✅ Complete Next.js + TypeScript app
├── docs/               ✅ Comprehensive documentation
├── infra/              ✅ Docker and deployment configs
├── README.md           ✅ Main documentation
├── LICENSE             ✅ MIT License
└── .gitignore          ✅ Proper ignore rules
```

## 🛠️ Technology Stack Implementation

### Blockchain (✅ Complete)
- [x] Solidity 0.8.20
- [x] Hardhat development framework
- [x] Comprehensive test suite
- [x] Deployment scripts
- [x] Contract verification support
- [x] Event emission
- [x] Access control
- [x] Security patterns

### Backend (✅ Complete)
- [x] Flask 3.0 framework
- [x] web3.py 6.15 integration
- [x] RESTful API endpoints (8 endpoints)
- [x] Error handling
- [x] CORS configuration
- [x] Environment variable management
- [x] Gunicorn production server
- [x] Docker containerization

### Frontend (✅ Complete)
- [x] Next.js 14.1 with App Router
- [x] TypeScript throughout
- [x] Tailwind CSS styling
- [x] Zustand state management
- [x] ethers.js 6.10 integration
- [x] MetaMask wallet connection
- [x] Transaction signing
- [x] Real-time updates
- [x] Responsive design
- [x] Toast notifications
- [x] Loading states
- [x] Error handling


## **Let's Run the Project Step-by-Step**

### **Step 1: Smart Contract Setup**

```powershell
# Navigate to smart contract folder
cd smart-contract

# Install dependencies
npm install

# Create environment file
copy .env.example .env
```

Now **edit the `.env` file**:

1. Open `.env` in Notepad or VS Code
2. You need to fill in 3 things:

**First, get Alchemy API Key:**
1. Go to https://alchemy.com/ → Sign up (free)
2. Click "Create new app"
   - Chain: Ethereum
   - Network: Sepolia
3. Click on your app → "API Key" → Copy it
4. Your RPC URL will be: `https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY`

**Second, get MetaMask Private Key:**
1. Open MetaMask extension
2. Click the 3 dots (top right) → Account Details
3. Click "Export Private Key"
4. Enter your password
5. Copy the key (remove `0x` at the beginning if present)

**Third, get Sepolia ETH:**
1. Copy your MetaMask wallet address
2. Go to https://sepoliafaucet.com/
3. Paste your address → Request ETH
4. Wait 1-2 minutes

Your `.env` should look like this:
```env
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/abc123yourkey
PRIVATE_KEY=1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
ETHERSCAN_API_KEY=
```

**Now compile and deploy:**

```powershell
# Compile the contract
npx hardhat compile

# Run tests (should show 32 passing)
npx hardhat test

# Deploy to Sepolia
npx hardhat run scripts/deploy.js --network sepolia
```

**⚠️ IMPORTANT:** After deployment, you'll see:
```
HostelAllocation deployed to: 0xABCD1234...
```
**SAVE THIS ADDRESS!** You'll need it for backend and frontend.

---

### **Step 2: Backend Setup**

Open a **NEW PowerShell window** (keep the first one open):

```powershell
# Navigate to backend folder
cd C:\Users\princ\Desktop\hostel-blockchain-system\backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\activate

# You should see (venv) in your prompt now

# Install dependencies
pip install -r requirements.txt

# Create environment file
copy .env.example .env
```

**Edit `backend\.env`:**
```env
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_SAME_ALCHEMY_KEY
CONTRACT_ADDRESS=0xYourContractAddressFromStep1
COLLEGE_WALLET_ADDRESS=0xYourMetaMaskWalletAddress
FLASK_ENV=development
PORT=5000
```

**Copy the ABI file:**
```powershell
copy ..\smart-contract\deployments\sepolia-abi.json contract_abi.json
```

**Start the backend:**
```powershell
python app.py
```

You should see:
```
✅ Connected to Ethereum network
✅ Contract ABI loaded
✅ Contract initialized at 0x...
Starting Flask server on port 5000
```

**Test it:** Open browser → http://localhost:5000/health

Should show: `{"status":"healthy",...}`

---

### **Step 3: Frontend Setup**

Open **ANOTHER NEW PowerShell window**:

```powershell
# Navigate to frontend folder
cd C:\Users\princ\Desktop\hostel-blockchain-system\frontend

# Install dependencies
npm install

# Create environment file
copy .env.example .env.local
```

**Edit `frontend\.env.local`:**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_CONTRACT_ADDRESS=0xYourContractAddressFromStep1
NEXT_PUBLIC_CHAIN_ID=11155111
```

**Start the frontend:**
```powershell
npm run dev
```

You should see:
```
▲ Next.js 14.1.0
- Local: http://localhost:3000
✓ Ready in 2.5s
```

**Open browser:** http://localhost:3000

---

### **Step 4: Add Rooms to Contract**

Open **ONE MORE PowerShell window**:

```powershell
cd C:\Users\princ\Desktop\hostel-blockchain-system\smart-contract

# Open Hardhat console
npx hardhat console --network sepolia
```

Once you see the `>` prompt, paste this (replace with YOUR contract address):

```javascript
const contract = await ethers.getContractAt("HostelAllocation", "0xYOUR_CONTRACT_ADDRESS");

// Add rooms (wait for each to confirm - about 15 seconds each)
await contract.addRoom(ethers.parseEther("0.01"), "A-101", "Single");
await contract.addRoom(ethers.parseEther("0.015"), "B-201", "Double");
await contract.addRoom(ethers.parseEther("0.01"), "A-102", "Single");
await contract.addRoom(ethers.parseEther("0.02"), "C-301", "Suite");
```

After each command, wait for it to show the transaction hash.

Type `.exit` when done.

---

### **Step 5: Use the Application! 🎉**

1. **Go to:** http://localhost:3000

2. **Setup MetaMask:**
   - Install MetaMask if not installed: https://metamask.io/
   - Click the network dropdown
   - Select "Sepolia Test Network"
   - (If not visible: Settings → Advanced → Show test networks → ON)

3. **Connect Wallet:**
   - Click "Connect Wallet" button on the page
   - MetaMask popup will appear
   - Click "Next" → "Connect"

4. **You should see:**
   - Your wallet address at top right
   - List of available rooms
   - Each room shows: Room Number, Type, and Fee

5. **Allocate a Room:**
   - Click "Allocate Room" on any room
   - MetaMask popup appears
   - Review the transaction
   - Click "Confirm"
   - Wait 15-30 seconds
   - **Success!** You'll see your allocated room details

6. **Verify on Blockchain:**
   - Go to: https://sepolia.etherscan.io/
   - Paste your contract address
   - See all transactions!

---

## **Your PowerShell Windows**

You should have **3 PowerShell windows open**:

```
Window 1 - Backend:
cd backend
.\venv\Scripts\activate
python app.py
[Keep this running]

Window 2 - Frontend:
cd frontend
npm run dev
[Keep this running]

Window 3 - Commands:
cd smart-contract
[Use this for adding rooms, running console, etc.]
```

---

## **Quick Troubleshooting**

### If backend shows "Contract not initialized":
```powershell
# Check these files exist:
dir contract_abi.json
# Should show the file

# Check .env has correct values
type .env

# Restart backend
python app.py
```

### If frontend can't connect to backend:
```powershell
# Make sure backend is running in Window 1
# Check http://localhost:5000/health in browser
```

### If MetaMask shows "Insufficient funds":
```powershell
# Get more Sepolia ETH from faucet
# Visit: https://sepoliafaucet.com/
```

---

## **Summary of What You Need**

Before starting, have these ready:
1. ✅ Alchemy API Key (from alchemy.com)
2. ✅ MetaMask Private Key (from MetaMask → Export)
3. ✅ Sepolia ETH (from sepoliafaucet.com)
4. ✅ Your MetaMask wallet address
5. ✅ Contract address (from deployment)

Then fill them into:
- `smart-contract\.env`
- `backend\.env`
- `frontend\.env.local`

---
