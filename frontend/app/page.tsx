'use client';

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { Toaster, toast } from 'react-hot-toast';

// Define types
interface Room {
    id: number;
    fee: string;
    isAllocated: boolean;
    roomNumber: string;
    roomType: string;
}

export default function Home() {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [account, setAccount] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [allocating, setAllocating] = useState<number | null>(null);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;

    // Minimal ABI for the function we need to call
    const CONTRACT_ABI = [
        "function applyForRoom(uint256 _roomId) public payable"
    ];

    useEffect(() => {
        fetchRooms();
        checkWalletConnection();
    }, []);

    const fetchRooms = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_URL}/rooms`);
            const data = await res.json();
            if (data.rooms) {
                setRooms(data.rooms);
            }
        } catch (error) {
            console.error("Failed to fetch rooms:", error);
            toast.error("Failed to load rooms");
        } finally {
            setLoading(false);
        }
    };

    const checkWalletConnection = async () => {
        if (typeof window.ethereum !== 'undefined') {
            try {
                const provider = new ethers.BrowserProvider(window.ethereum);
                const accounts = await provider.listAccounts();
                if (accounts.length > 0) {
                    setAccount(accounts[0].address);
                }
            } catch (err) {
                console.error(err);
            }
        }
    };

    const connectWallet = async () => {
        if (typeof window.ethereum === 'undefined') {
            toast.error("Please install MetaMask!");
            return;
        }
        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const accounts = await provider.send("eth_requestAccounts", []);
            setAccount(accounts[0]);
            toast.success("Wallet connected!");
        } catch (error) {
            toast.error("Failed to connect wallet");
        }
    };

    const allocateRoom = async (room: Room) => {
        if (!account) {
            toast.error("Please connect wallet first");
            return;
        }

        try {
            setAllocating(room.id);

            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const contract = new ethers.Contract(CONTRACT_ADDRESS!, CONTRACT_ABI, signer);

            // Convert fee string (ETH) to Wei
            const feeInWei = ethers.parseEther(room.fee);

            toast.loading("Please confirm transaction in MetaMask...", { id: "tx" });

            // Call smart contract
            const tx = await contract.applyForRoom(room.id, {
                value: feeInWei
            });

            toast.loading("Transaction submitted. Waiting for confirmation...", { id: "tx" });

            await tx.wait();

            toast.success(`Successfully allocated Room ${room.roomNumber}!`, { id: "tx" });

            // Refresh list
            fetchRooms();

        } catch (error: any) {
            console.error(error);
            const msg = error.reason || error.message || "Transaction failed";
            toast.error(msg, { id: "tx" });
        } finally {
            setAllocating(null);
        }
    };

    return (
        <main className="min-h-screen bg-gray-50 p-8">
            <Toaster position="top-right" />

            {/* Header */}
            <div className="max-w-6xl mx-auto flex justify-between items-center mb-12">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Hostel Allocation</h1>
                    <p className="text-gray-600">Blockchain-based secure room booking</p>
                </div>
                <button
                    onClick={connectWallet}
                    className={`px-6 py-2 rounded-lg font-medium transition-colors ${account
                            ? "bg-green-100 text-green-700 border border-green-200"
                            : "bg-blue-600 text-white hover:bg-blue-700"
                        }`}
                >
                    {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : "Connect Wallet"}
                </button>
            </div>

            {/* Room Grid */}
            <div className="max-w-6xl mx-auto">
                {loading ? (
                    <div className="text-center py-20">Loading rooms...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {rooms.map((room) => (
                            <div
                                key={room.id}
                                className={`bg-white rounded-xl shadow-sm border p-6 transition-all ${room.isAllocated ? "opacity-75 bg-gray-50" : "hover:shadow-md"
                                    }`}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-800">Room {room.roomNumber}</h3>
                                        <span className="inline-block px-2 py-1 text-xs font-semibold bg-gray-100 text-gray-600 rounded mt-1">
                                            {room.roomType}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-lg font-bold text-blue-600">{room.fee} ETH</p>
                                    </div>
                                </div>

                                <button
                                    onClick={() => allocateRoom(room)}
                                    disabled={room.isAllocated || allocating !== null}
                                    className={`w-full py-2 rounded-lg font-medium ${room.isAllocated
                                            ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                                            : "bg-blue-600 text-white hover:bg-blue-700 active:transform active:scale-95"
                                        }`}
                                >
                                    {room.isAllocated
                                        ? "Allocated"
                                        : allocating === room.id
                                            ? "Processing..."
                                            : "Allocate Room"
                                    }
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {!loading && rooms.length === 0 && (
                    <div className="text-center py-20 text-gray-500">
                        No rooms available. Admin needs to add rooms to the contract.
                    </div>
                )}
            </div>
        </main>
    );
}