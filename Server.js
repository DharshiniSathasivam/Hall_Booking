const express = require("express");
const app = express();
app.use(express.json());


let rooms = [];
let bookings = [];
let roomId = 1;
let bookingId = 1;

app.post("/room/create", (req, res) => {
    const { room_name, seats_available, amenities, price_per_hour } = req.body;
    if (!room_name || !seats_available || !amenities || !price_per_hour) {
        return res.status(400).json({ 
            message: "Please fill all fields" 
        });
    }
    const newRoom = {
        room_id       : roomId++,
        room_name     : room_name,
        seats_available: seats_available,
        amenities     : amenities,
        price_per_hour: price_per_hour
    };
     rooms.push(newRoom);
     res.status(201).json({ 
        message: "Room Created Successfully", 
        data: newRoom 
    });
});


app.post("/booking/create", (req, res) => {
    const { customer_name, date, start_time, end_time, room_id } = req.body;
    if (!customer_name || !date || !start_time || !end_time || !room_id) {
         return res.status(400).json({ 
            message: "Please fill all fields" 
        });
    }
     const room = rooms.find((r) => r.room_id === room_id);
      if (!room) {
        return res.status(404).json({ 
            message: "Room Not Found" 
        });
    }
    const isBooked = bookings.some((b) =>
        b.room_id === room_id &&
        b.date === date &&
        ((start_time >= b.start_time && start_time < b.end_time) ||
        (end_time > b.start_time && end_time <= b.end_time))
    );
    if (isBooked) {
        return res.status(409).json({ 
            message: "Room Already Booked for this Time" 
        });
    }
     const newBooking = {
        booking_id    : bookingId++,
        customer_name : customer_name,
        date          : date,
        start_time    : start_time,
        end_time      : end_time,
        room_id       : room_id,
        room_name     : room.room_name,
        booking_date  : new Date(),
        booking_status: "Booked"
    };
    bookings.push(newBooking);
    res.status(201).json({ 
        message: "Room Booked Successfully", 
        data: newBooking 
    });
});


app.get("/rooms", (req, res) => {
    const result = rooms.map((room) => {
         const roomBookings = bookings.filter((b) => 
            b.room_id === room.room_id
        );
        return {
            room_name    : room.room_name,
            booked_status: roomBookings.length > 0 ? "Booked" : "Available",
            bookings     : roomBookings
        };
    });
    res.status(200).json({ 
        message: "All Rooms", 
        data: result 
    });
});


app.get("/customers", (req, res) => {
    const result = bookings.map((b) => ({
        customer_name: b.customer_name,
        room_name    : b.room_name,
        date         : b.date,
        start_time   : b.start_time,
        end_time     : b.end_time
    }));
    res.status(200).json({ 
        message: "All Customers", 
        data: result 
    });
});


app.get("/customers/:name", (req, res) => {
    const name = req.params.name;
     const result = bookings.filter((b) => 
        b.customer_name.toLowerCase() === name.toLowerCase()
     );
     if (result.length === 0) {
        return res.status(404).json({ 
            message: "No Bookings Found" 
        });
    } res.status(200).json({
        message       : "Customer Bookings",
        customer_name : name,
        total_bookings: result.length,
        data          : result
    });
});


app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});