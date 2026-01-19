// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title HostelAllocation
 * @dev Smart contract for managing hostel room allocations and fee payments
 * @notice This contract allows college admin to add rooms and students to allocate rooms with payment
 */
contract HostelAllocation {
    
    // College wallet that receives all payments
    address payable public collegeWallet;
    
    // Room structure
    struct Room {
        uint256 roomId;
        uint256 fee;              // Fee in Wei
        bool isAllocated;
        string roomNumber;        // e.g., "A-101"
        string roomType;          // e.g., "Single", "Double"
    }
    
    // Allocation structure
    struct Allocation {
        uint256 roomId;
        bool hasAllocated;
        uint256 timestamp;
        uint256 amountPaid;
    }
    
    // State variables
    mapping(uint256 => Room) public rooms;
    mapping(address => Allocation) public allocations;
    uint256 public roomCount;
    
    // Events
    event RoomAdded(uint256 indexed roomId, uint256 fee, string roomNumber, string roomType);
    event RoomAllocated(address indexed student, uint256 indexed roomId, uint256 amount, uint256 timestamp);
    event CollegeWalletUpdated(address indexed oldWallet, address indexed newWallet);
    
    // Modifiers
    modifier onlyAdmin() {
        require(msg.sender == collegeWallet, "Only admin allowed");
        _;
    }
    
    modifier validRoomId(uint256 _roomId) {
        require(_roomId > 0 && _roomId <= roomCount, "Invalid room ID");
        _;
    }
    
    /**
     * @dev Constructor sets the college wallet address
     * @param _collegeWallet Address of the college wallet
     */
    constructor(address payable _collegeWallet) {
        require(_collegeWallet != address(0), "Invalid college wallet address");
        collegeWallet = _collegeWallet;
    }
    
    // ============== Admin Functions ==============
    
    /**
     * @dev Add a new hostel room
     * @param _fee Room fee in Wei
     * @param _roomNumber Room identifier (e.g., "A-101")
     * @param _roomType Type of room (e.g., "Single", "Double")
     */
    function addRoom(uint256 _fee, string memory _roomNumber, string memory _roomType) public onlyAdmin {
        require(_fee > 0, "Fee must be greater than 0");
        require(bytes(_roomNumber).length > 0, "Room number required");
        require(bytes(_roomType).length > 0, "Room type required");
        
        roomCount++;
        rooms[roomCount] = Room({
            roomId: roomCount,
            fee: _fee,
            isAllocated: false,
            roomNumber: _roomNumber,
            roomType: _roomType
        });
        
        emit RoomAdded(roomCount, _fee, _roomNumber, _roomType);
    }
    
    /**
     * @dev Update college wallet address
     * @param _newWallet New college wallet address
     */
    function updateCollegeWallet(address payable _newWallet) public onlyAdmin {
        require(_newWallet != address(0), "Invalid wallet address");
        address oldWallet = collegeWallet;
        collegeWallet = _newWallet;
        emit CollegeWalletUpdated(oldWallet, _newWallet);
    }
    
    // ============== Student Functions ==============
    
    /**
     * @dev Apply for a room and pay the hostel fee
     * @param _roomId ID of the room to allocate
     */
    function applyForRoom(uint256 _roomId) public payable validRoomId(_roomId) {
        Room storage room = rooms[_roomId];
        
        require(!room.isAllocated, "Room already allocated");
        require(!allocations[msg.sender].hasAllocated, "Student already has a room");
        require(msg.value == room.fee, "Incorrect hostel fee amount");
        
        // Mark room as allocated
        room.isAllocated = true;
        
        // Record allocation
        allocations[msg.sender] = Allocation({
            roomId: _roomId,
            hasAllocated: true,
            timestamp: block.timestamp,
            amountPaid: msg.value
        });
        
        // Transfer payment to college wallet
        collegeWallet.transfer(msg.value);
        
        emit RoomAllocated(msg.sender, _roomId, msg.value, block.timestamp);
    }
    
    // ============== View Functions ==============
    
    /**
     * @dev Get allocation details for the caller
     * @return roomId The allocated room ID
     * @return hasAllocated Whether student has allocated
     * @return timestamp When allocation was made
     * @return amountPaid Amount paid for allocation
     */
    function getMyAllocation() public view returns (
        uint256 roomId,
        bool hasAllocated,
        uint256 timestamp,
        uint256 amountPaid
    ) {
        Allocation memory alloc = allocations[msg.sender];
        return (alloc.roomId, alloc.hasAllocated, alloc.timestamp, alloc.amountPaid);
    }
    
    /**
     * @dev Get allocation details for a specific student
     * @param _student Address of the student
     * @return roomId The allocated room ID
     * @return hasAllocated Whether student has allocated
     * @return timestamp When allocation was made
     * @return amountPaid Amount paid for allocation
     */
    function getAllocation(address _student) public view returns (
        uint256 roomId,
        bool hasAllocated,
        uint256 timestamp,
        uint256 amountPaid
    ) {
        Allocation memory alloc = allocations[_student];
        return (alloc.roomId, alloc.hasAllocated, alloc.timestamp, alloc.amountPaid);
    }
    
    /**
     * @dev Get room details
     * @param _roomId ID of the room
     * @return roomId Room ID
     * @return fee Room fee in Wei
     * @return isAllocated Whether room is allocated
     * @return roomNumber Room identifier
     * @return roomType Type of room
     */
    function getRoom(uint256 _roomId) public view validRoomId(_roomId) returns (
        uint256 roomId,
        uint256 fee,
        bool isAllocated,
        string memory roomNumber,
        string memory roomType
    ) {
        Room memory room = rooms[_roomId];
        return (room.roomId, room.fee, room.isAllocated, room.roomNumber, room.roomType);
    }
    
    /**
     * @dev Get all available (unallocated) rooms
     * @return availableRoomIds Array of available room IDs
     */
    function getAvailableRooms() public view returns (uint256[] memory availableRoomIds) {
        uint256 availableCount = 0;
        
        // Count available rooms
        for (uint256 i = 1; i <= roomCount; i++) {
            if (!rooms[i].isAllocated) {
                availableCount++;
            }
        }
        
        // Create array of available room IDs
        availableRoomIds = new uint256[](availableCount);
        uint256 index = 0;
        
        for (uint256 i = 1; i <= roomCount; i++) {
            if (!rooms[i].isAllocated) {
                availableRoomIds[index] = i;
                index++;
            }
        }
        
        return availableRoomIds;
    }
    
    /**
     * @dev Get total number of rooms
     * @return Total room count
     */
    function getTotalRooms() public view returns (uint256) {
        return roomCount;
    }
    
    /**
     * @dev Get total number of allocated rooms
     * @return Total allocated rooms
     */
    function getAllocatedRoomsCount() public view returns (uint256) {
        uint256 count = 0;
        for (uint256 i = 1; i <= roomCount; i++) {
            if (rooms[i].isAllocated) {
                count++;
            }
        }
        return count;
    }
}
