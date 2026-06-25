const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let donations = [];
let totalMealsSaved = 0;

const mockNGOs = [
    { id: 1, name: "NGO A (Hope Shelter)", lat: 19.0820, lng: 72.8820, distance: "1.2 km", capacity: "100 meals" },
    { id: 2, name: "NGO B (Community Kitchen)", lat: 19.0650, lng: 72.8650, distance: "2.5 km", capacity: "50 meals" },
    { id: 3, name: "NGO C (Grace Foundation)", lat: 19.0950, lng: 72.8550, distance: "4.1 km", capacity: "200 meals" }
];

app.get('/api/sync', (req, res) => {
    res.json({
        mealsSaved: totalMealsSaved,
        foodSavedKg: Math.round(totalMealsSaved * 0.4),
        wasteReducedPct: Math.min(94, Math.round(15 + (totalMealsSaved * 0.1)))
    });
});

app.post('/api/report', (req, res) => {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Input text is required" });

    // Upgraded Regex: Now captures the number AND the unit (plates, kg, boxes, etc.)
    const quantityMatch = text.match(/(\d+)\s*(plates|kg|kgs|boxes|units|meals|portions)?/i);
    const quantity = quantityMatch ? parseInt(quantityMatch[1]) : 25;
    const unit = quantityMatch && quantityMatch[2] ? quantityMatch[2].toLowerCase() : 'units';

    let food = "Assorted Surplus";
    const foodItems = ["biryani", "sandwich", "bread", "rice", "fruit", "burger", "roti", "meals", "pizza", "dal", "curry", "cake"];
    for (let item of foodItems) {
        if (text.toLowerCase().includes(item)) {
            food = item.charAt(0).toUpperCase() + item.slice(1);
            break;
        }
    }

    const timeMatch = text.match(/(until|at|by|before)\s*(\d+\s*(?:PM|AM|pm|am))/i);
    const pickupTime = timeMatch ? timeMatch[2] : "9 PM";

    let safeHours = 8;
    let criticalUrgency = false;
    if (food.toLowerCase().includes("rice") || food.toLowerCase().includes("biryani") || food.toLowerCase().includes("dal")) safeHours = 6;
    else if (food.toLowerCase().includes("bread") || food.toLowerCase().includes("roti")) safeHours = 12;
    else if (food.toLowerCase().includes("fruit")) safeHours = 24;
    
    if (safeHours <= 6) criticalUrgency = true;

    // Simulate finding the best NGO based on current capacity
    const matchedNGO = mockNGOs[Math.floor(Math.random() * mockNGOs.length)]; 
    const donorLocation = { lat: 19.0760 + (Math.random() * 0.01), lng: 72.8777 + (Math.random() * 0.01) };

    const newDonation = {
        id: Date.now(),
        food, quantity, unit, pickupTime,
        safeUntil: `${safeHours} hours`,
        urgency: criticalUrgency ? "Urgent Pickup Required" : "Safe Zone Process",
        donorLocation, matchedNGO
    };

    donations.unshift(newDonation);
    totalMealsSaved += quantity;

    res.json({
        success: true,
        extracted: { food, quantity, unit, pickupTime },
        donation: newDonation,
        stats: {
            mealsSaved: totalMealsSaved,
            foodSavedKg: Math.round(totalMealsSaved * 0.4),
            wasteReducedPct: Math.min(94, Math.round(15 + (totalMealsSaved * 0.1)))
        }
    });
});

app.listen(PORT, () => console.log(`Plate2Purpose Server running at: http://localhost:${PORT}`));