import os
import json
from flask import Flask, jsonify, request
from flask_cors import CORS
from web3 import Web3
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Configuration
RPC_URL = os.getenv("SEPOLIA_RPC_URL")
CONTRACT_ADDRESS = os.getenv("CONTRACT_ADDRESS")
PORT = int(os.getenv("PORT", 5000))

# Initialize Web3
if not RPC_URL:
    raise ValueError("Missing SEPOLIA_RPC_URL in .env")

w3 = Web3(Web3.HTTPProvider(RPC_URL))

# Load Contract ABI
try:
    with open("contract_abi.json", "r") as f:
        contract_json = json.load(f)
        contract_abi = contract_json["abi"] if "abi" in contract_json else contract_json
except FileNotFoundError:
    print("WARNING: contract_abi.json not found. Blockchain calls will fail.")
    contract_abi = []

# Initialize Contract
contract = None
if CONTRACT_ADDRESS and contract_abi:
    contract = w3.eth.contract(address=Web3.to_checksum_address(
        CONTRACT_ADDRESS), abi=contract_abi)


@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "healthy",
        "web3_connected": w3.is_connected(),
        "contract_loaded": contract is not None
    })


@app.route('/rooms', methods=['GET'])
def get_all_rooms():
    if not contract:
        return jsonify({"error": "Contract not initialized"}), 500

    try:
        # Get total rooms count
        total_rooms = contract.functions.getTotalRooms().call()
        rooms_data = []

        # Fetch each room (1-based index from Solidity)
        for i in range(1, total_rooms + 1):
            room = contract.functions.getRoom(i).call()
            # Solidity returns: (id, fee, isAllocated, number, type)
            rooms_data.append({
                "id": room[0],
                # Convert Wei to ETH
                "fee": str(Web3.from_wei(room[1], 'ether')),
                "isAllocated": room[2],
                "roomNumber": room[3],
                "roomType": room[4]
            })

        return jsonify({"rooms": rooms_data})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/rooms/available', methods=['GET'])
def get_available_rooms():
    if not contract:
        return jsonify({"error": "Contract not initialized"}), 500

    try:
        # Get array of available room IDs
        available_ids = contract.functions.getAvailableRooms().call()
        available_rooms = []

        for room_id in available_ids:
            room = contract.functions.getRoom(room_id).call()
            available_rooms.append({
                "id": room[0],
                "fee": str(Web3.from_wei(room[1], 'ether')),
                "isAllocated": room[2],
                "roomNumber": room[3],
                "roomType": room[4]
            })

        return jsonify({"rooms": available_rooms})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/allocation/<address>', methods=['GET'])
def get_allocation(address):
    if not contract:
        return jsonify({"error": "Contract not initialized"}), 500

    try:
        checksum_address = Web3.to_checksum_address(address)
        allocation = contract.functions.getAllocation(checksum_address).call()
        # Returns: (roomId, hasAllocated, timestamp, amountPaid)

        if not allocation[1]:  # hasAllocated is False
            return jsonify({"hasAllocated": False})

        return jsonify({
            "hasAllocated": True,
            "roomId": allocation[0],
            "timestamp": allocation[2],
            "amountPaid": str(Web3.from_wei(allocation[3], 'ether'))
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/stats', methods=['GET'])
def get_stats():
    if not contract:
        return jsonify({"error": "Contract not initialized"}), 500

    try:
        total = contract.functions.getTotalRooms().call()
        allocated = contract.functions.getAllocatedRoomsCount().call()

        return jsonify({
            "total_rooms": total,
            "allocated_rooms": allocated,
            "available_rooms": total - allocated,
            "occupancy_rate": f"{(allocated/total)*100:.1f}%" if total > 0 else "0%"
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    print(f"🚀 Server starting on port {PORT}")
    app.run(host='0.0.0.0', port=PORT, debug=True)
