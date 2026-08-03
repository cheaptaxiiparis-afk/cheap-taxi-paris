// Toggle Date and Time inputs visibility based on 'Now' vs 'Later' selection
function toggleDateTime(show) {
    document.getElementById('dateTimeContainer').style.display = show ? 'block' : 'none';
}

// Route distance mapping (Estimated distances in km for Paris airports to landmarks)
const routeInfo = {
    // CDG Airport Routes
    "CDG Airport-Eiffel Tower": { km: 35 },
    "CDG Airport-Louvre Museum": { km: 30 },
    "CDG Airport-Arc de Triomphe": { km: 32 },
    "CDG Airport-Notre-Dame Cathedral": { km: 33 },
    "CDG Airport-Musée d'Orsay": { km: 32 },
    "CDG Airport-Disneyland Park": { km: 45 },

    // Orly Airport Routes
    "Orly Airport-Eiffel Tower": { km: 20 },
    "Orly Airport-Louvre Museum": { km: 18 },
    "Orly Airport-Arc de Triomphe": { km: 22 },
    "Orly Airport-Notre-Dame Cathedral": { km: 18 },
    "Orly Airport-Musée d'Orsay": { km: 19 },
    "Orly Airport-Disneyland Park": { km: 50 },

    // Paris-Beauvais Airport Routes
    "Paris-Beauvais Airport-Eiffel Tower": { km: 85 },
    "Paris-Beauvais Airport-Louvre Museum": { km: 83 },
    "Paris-Beauvais Airport-Arc de Triomphe": { km: 82 },
    "Paris-Beauvais Airport-Notre-Dame Cathedral": { km: 85 },
    "Paris-Beauvais Airport-Musée d'Orsay": { km: 84 },
    "Paris-Beauvais Airport-Disneyland Park": { km: 110 }
};

// Calculate and update price and distance dynamically based on passenger tiers, return trips, and night surcharge (7 PM - 7 AM)
function calculatePrice() {
    const pickup = document.getElementById('pickup').value;
    const dropoff = document.getElementById('dropoff').value;
    const isReturn = document.querySelector('input[name="Trip Type"]:checked').value === 'Return';
    const passengers = parseInt(document.getElementById('passengers').value) || 1;
    const timing = document.querySelector('input[name="Timing"]:checked').value;
    const key = pickup + "-" + dropoff;
    
    if (routeInfo[key]) {
        let baseKm = routeInfo[key].km;
        let finalDistance = baseKm * (isReturn ? 2 : 1);

        // Rate per km based on passenger count tiers
        let ratePerKm = 1.70; // 1 to 4 passengers
        if (passengers >= 5 && passengers <= 7) {
            ratePerKm = 2.70;
        } else if (passengers >= 8 && passengers <= 14) {
            ratePerKm = 5.50;
        } else if (passengers >= 15 && passengers <= 20) {
            ratePerKm = 7.50;
        }

        let basePrice = finalDistance * ratePerKm;

        // Determine the hour to check for night surcharge
        let targetHour;
        if (timing === 'Later') {
            const timeInput = document.getElementById('bookTime').value; // e.g. "21:30"
            if (timeInput) {
                targetHour = parseInt(timeInput.split(':')[0]);
            } else {
                targetHour = new Date().getHours(); // Fallback if time isn't picked yet
            }
        } else {
            targetHour = new Date().getHours(); // Current time for "Now"
        }

        // Check if hour is between 7:00 PM (19:00) and 7:00 AM (07:00)
        const isNightTime = targetHour >= 19 || targetHour < 7;

        let finalPrice = basePrice;
        const nightNoticeElement = document.getElementById('nightNotice');

        if (isNightTime) {
            finalPrice = basePrice * 1.25; // 25% increase
            if (nightNoticeElement) nightNoticeElement.style.display = 'block'; // Shows the red alert box
        } else {
            if (nightNoticeElement) nightNoticeElement.style.display = 'none'; // Hides it during the day
        }

        document.getElementById('dist').innerText = finalDistance + " km";
        document.getElementById('price').innerText = "€" + finalPrice.toFixed(2);

        // Update hidden inputs for email form submission
        document.getElementById('hiddenDist').value = finalDistance + " km";
        document.getElementById('hiddenPrice').value = "€" + finalPrice.toFixed(2) + (isNightTime ? " (Includes 25% Night Surcharge)" : "");
    }
}

// Handle Booking submission (Triggers WhatsApp, Email, and the THANK YOU popup)
function handleBooking(event) {
    // Gather form values for WhatsApp
    const name = document.getElementById('custName').value;
    const phone = document.getElementById('number').value;
    const email = document.getElementById('custEmail').value;
    const tripType = document.querySelector('input[name="Trip Type"]:checked').value;
    const timing = document.querySelector('input[name="Timing"]:checked').value;
    const date = document.getElementById('bookDate').value || 'As soon as possible';
    const time = document.getElementById('bookTime').value || 'Now';
    const pickup = document.getElementById('pickup').value;
    const dropoff = document.getElementById('dropoff').value;
    const passengers = document.getElementById('passengers').value;
    const comments = document.getElementById('bookingComments').value || 'None';
    const distance = document.getElementById('dist').innerText;
    const price = document.getElementById('price').innerText;

    const myWhatsAppNumber = "94781160919"; 

    const whatsappMessage = `*New Booking Request - Cheap Taxi Paris*%0A` +
        `--------------------------------%0A` +
        `*Name:* ${name}%0A` +
        `*Phone:* ${phone}%0A` +
        `*Email:* ${email}%0A` +
        `*Trip:* ${tripType}%0A` +
        `*Timing:* ${timing} (${date} at ${time})%0A` +
        `*Pickup:* ${pickup}%0A` +
        `*Dropoff:* ${dropoff}%0A` +
        `*Passengers:* ${passengers}%0A` +
        `*Comments/Luggage:* ${comments}%0A` +
        `*Distance:* ${distance}%0A` +
        `*Price:* ${price}`;

    window.open(`https://wa.me/${myWhatsAppNumber}?text=${whatsappMessage}`, '_blank');
    document.getElementById('successModal').style.display = 'flex';
}

// Close Success Modal Function
function closeSuccessModal() {
    document.getElementById('successModal').style.display = 'none';
}

// Default 3 main clocks shown when nothing is typed
const defaultLocations = [
    { name: "France (Paris)", zone: "Europe/Paris" },
    { name: "United Kingdom (London)", zone: "Europe/London" },
    { name: "United States (New York)", zone: "America/New_York" }
];

// Full database containing 154 countries and territories for the search bar
const allWorldLocations = [
    { name: "Afghanistan (Kabul)", zone: "Asia/Kabul" },
    { name: "Albania (Tirana)", zone: "Europe/Tirane" },
    { name: "Algeria (Algiers)", zone: "Africa/Algiers" },
    { name: "Andorra (Andorra la Vella)", zone: "Europe/Andorra" },
    { name: "Angola (Luanda)", zone: "Africa/Luanda" },
    { name: "Antigua and Barbuda (St. John's)", zone: "America/Antigua" },
    { name: "Argentina (Buenos Aires)", zone: "America/Argentina/Buenos_Aires" },
    { name: "Armenia (Yerevan)", zone: "Asia/Yerevan" },
    { name: "Australia (Sydney)", zone: "Australia/Sydney" },
    { name: "Australia (Melbourne)", zone: "Australia/Melbourne" },
    { name: "Australia (Perth)", zone: "Australia/Perth" },
    { name: "Austria (Vienna)", zone: "Europe/Vienna" },
    { name: "Azerbaijan (Baku)", zone: "Asia/Baku" },
    { name: "Bahamas (Nassau)", zone: "America/Nassau" },
    { name: "Bahrain (Manama)", zone: "Asia/Bahrain" },
    { name: "Bangladesh (Dhaka)", zone: "Asia/Dhaka" },
    { name: "Barbados (Bridgetown)", zone: "America/Barbados" },
    { name: "Belarus (Minsk)", zone: "Europe/Minsk" },
    { name: "Belgium (Brussels)", zone: "Europe/Brussels" },
    { name: "Belize (Belmopan)", zone: "America/Belize" },
    { name: "Benin (Porto-Novo)", zone: "Africa/Porto-Novo" },
    { name: "Bhutan (Thimphu)", zone: "Asia/Thimphu" },
    { name: "Bolivia (La Paz)", zone: "America/La_Paz" },
    { name: "Bosnia and Herzegovina (Sarajevo)", zone: "Europe/Sarajevo" },
    { name: "Botswana (Gaborone)", zone: "Africa/Gaborone" },
    { name: "Brazil (Sao Paulo)", zone: "America/Sao_Paulo" },
    { name: "Brazil (Rio de Janeiro)", zone: "America/Sao_Paulo" },
    { name: "Brunei (Bandar Seri Begawan)", zone: "Asia/Brunei" },
    { name: "Bulgaria (Sofia)", zone: "Europe/Sofia" },
    { name: "Burkina Faso (Ouagadougou)", zone: "Africa/Ouagadougou" },
    { name: "Burundi (Bujumbura)", zone: "Africa/Bujumbura" },
    { name: "Cambodia (Phnom Penh)", zone: "Asia/Phnom_Penh" },
    { name: "Cameroon (Yaounde)", zone: "Africa/Douala" },
    { name: "Canada (Toronto)", zone: "America/Toronto" },
    { name: "Canada (Vancouver)", zone: "America/Vancouver" },
    { name: "Cape Verde (Praia)", zone: "Atlantic/Cape_Verde" },
    { name: "Central African Republic (Bangui)", zone: "Africa/Bangui" },
    { name: "Chad (N'Djamena)", zone: "Africa/Ndjamena" },
    { name: "Chile (Santiago)", zone: "America/Santiago" },
    { name: "China (Beijing)", zone: "Asia/Shanghai" },
    { name: "Colombia (Bogota)", zone: "America/Bogota" },
    { name: "Comoros (Moroni)", zone: "Indian/Comoro" },
    { name: "Congo (Brazzaville)", zone: "Africa/Brazzaville" },
    { name: "Costa Rica (San Jose)", zone: "America/Costa_Rica" },
    { name: "Croatia (Zagreb)", zone: "Europe/Zagreb" },
    { name: "Cuba (Havana)", zone: "America/Havana" },
    { name: "Cyprus (Nicosia)", zone: "Asia/Nicosia" },
    { name: "Czech Republic (Prague)", zone: "Europe/Prague" },
    { name: "Denmark (Copenhagen)", zone: "Europe/Copenhagen" },
    { name: "Djibouti (Djibouti)", zone: "Africa/Djibouti" },
    { name: "Dominica (Roseau)", zone: "America/Dominica" },
    { name: "Dominican Republic (Santo Domingo)", zone: "America/Santo_Domingo" },
    { name: "Ecuador (Quito)", zone: "America/Guayaquil" },
    { name: "Egypt (Cairo)", zone: "Africa/Cairo" },
    { name: "El Salvador (San Salvador)", zone: "America/El_Salvador" },
    { name: "Equatorial Guinea (Malabo)", zone: "Africa/Malabo" },
    { name: "Eritrea (Asmara)", zone: "Africa/Asmara" },
    { name: "Estonia (Tallinn)", zone: "Europe/Tallinn" },
    { name: "Eswatini (Mbabane)", zone: "Africa/Mbabane" },
    { name: "Ethiopia (Addis Ababa)", zone: "Africa/Addis_Ababa" },
    { name: "Fiji (Suva)", zone: "Pacific/Fiji" },
    { name: "Finland (Helsinki)", zone: "Europe/Helsinki" },
    { name: "France (Paris)", zone: "Europe/Paris" },
    { name: "Gabon (Libreville)", zone: "Africa/Libreville" },
    { name: "Gambia (Banjul)", zone: "Africa/Banjul" },
    { name: "Georgia (Tbilisi)", zone: "Asia/Tbilisi" },
    { name: "Germany (Berlin)", zone: "Europe/Berlin" },
    { name: "Ghana (Accra)", zone: "Africa/Accra" },
    { name: "Greece (Athens)", zone: "Europe/Athens" },
    { name: "Grenada (St. George's)", zone: "America/Grenada" },
    { name: "Guatemala (Guatemala City)", zone: "America/Guatemala" },
    { name: "Guinea (Conakry)", zone: "Africa/Conakry" },
    { name: "Guinea-Bissau (Bissau)", zone: "Africa/Bissau" },
    { name: "Guyana (Georgetown)", zone: "America/Guyana" },
    { name: "Haiti (Port-au-Prince)", zone: "America/Port-au-Prince" },
    { name: "Honduras (Tegucigalpa)", zone: "America/Tegucigalpa" },
    { name: "Hong Kong", zone: "Asia/Hong_Kong" },
    { name: "Hungary (Budapest)", zone: "Europe/Budapest" },
    { name: "Iceland (Reykjavik)", zone: "Atlantic/Reykjavik" },
    { name: "India (New Delhi / Mumbai)", zone: "Asia/Kolkata" },
    { name: "Indonesia (Jakarta)", zone: "Asia/Jakarta" },
    { name: "Iran (Tehran)", zone: "Asia/Tehran" },
    { name: "Iraq (Baghdad)", zone: "Asia/Baghdad" },
    { name: "Ireland (Dublin)", zone: "Europe/Dublin" },
    { name: "Israel (Jerusalem)", zone: "Asia/Jerusalem" },
    { name: "Italy (Rome)", zone: "Europe/Rome" },
    { name: "Jamaica (Kingston)", zone: "America/Jamaica" },
    { name: "Japan (Tokyo)", zone: "Asia/Tokyo" },
    { name: "Jordan (Amman)", zone: "Asia/Amman" },
    { name: "Kazakhstan (Astana)", zone: "Asia/Almaty" },
    { name: "Kenya (Nairobi)", zone: "Africa/Nairobi" },
    { name: "Kuwait", zone: "Asia/Kuwait" },
    { name: "Kyrgyzstan (Bishkek)", zone: "Asia/Bishkek" },
    { name: "Laos (Vientiane)", zone: "Asia/Vientiane" },
    { name: "Latvia (Riga)", zone: "Europe/Riga" },
    { name: "Lebanon (Beirut)", zone: "Asia/Beirut" },
    { name: "Lesotho (Maseru)", zone: "Africa/Maseru" },
    { name: "Liberia (Monrovia)", zone: "Africa/Monrovia" },
    { name: "Libya (Tripoli)", zone: "Africa/Tripoli" },
    { name: "Liechtenstein (Vaduz)", zone: "Europe/Vaduz" },
    { name: "Lithuania (Vilnius)", zone: "Europe/Vilnius" },
    { name: "Luxembourg", zone: "Europe/Luxembourg" },
    { name: "Macau", zone: "Asia/Macau" },
    { name: "Madagascar (Antananarivo)", zone: "Indian/Antananarivo" },
    { name: "Malawi (Lilongwe)", zone: "Africa/Blantyre" },
    { name: "Malaysia (Kuala Lumpur)", zone: "Asia/Kuala_Lumpur" },
    { name: "Maldives (Male)", zone: "Asia/Maldives" },
    { name: "Mali (Bamako)", zone: "Africa/Bamako" },
    { name: "Malta (Valletta)", zone: "Europe/Malta" },
    { name: "Mauritania (Nouakchott)", zone: "Africa/Nouakchott" },
    { name: "Mauritius (Port Louis)", zone: "Indian/Mauritius" },
    { name: "Mexico (Mexico City)", zone: "America/Mexico_City" },
    { name: "Moldova (Chisinau)", zone: "Europe/Chisinau" },
    { name: "Monaco", zone: "Europe/Monaco" },
    { name: "Mongolia (Ulaanbaatar)", zone: "Asia/Ulaanbaatar" },
    { name: "Montenegro (Podgorica)", zone: "Europe/Podgorica" },
    { name: "Morocco (Casablanca)", zone: "Africa/Casablanca" },
    { name: "Mozambique (Maputo)", zone: "Africa/Maputo" },
    { name: "Myanmar (Yangon)", zone: "Asia/Yangon" },
    { name: "Namibia (Windhoek)", zone: "Africa/Windhoek" },
    { name: "Nepal (Kathmandu)", zone: "Asia/Kathmandu" },
    { name: "Netherlands (Amsterdam)", zone: "Europe/Amsterdam" },
    { name: "New Zealand (Auckland)", zone: "Pacific/Auckland" },
    { name: "Nicaragua (Managua)", zone: "America/Managua" },
    { name: "Niger (Niamey)", zone: "Africa/Niamey" },
    { name: "Nigeria (Abuja)", zone: "Africa/Lagos" },
    { name: "North Korea (Pyongyang)", zone: "Asia/Pyongyang" },
    { name: "North Macedonia (Skopje)", zone: "Europe/Skopje" },
    { name: "Norway (Oslo)", zone: "Europe/Oslo" },
    { name: "Oman (Muscat)", zone: "Asia/Muscat" },
    { name: "Pakistan (Karachi)", zone: "Asia/Karachi" },
    { name: "Palestine (Gaza / Ramallah)", zone: "Asia/Hebron" },
    { name: "Panama (Panama City)", zone: "America/Panama" },
    { name: "Papua New Guinea (Port Moresby)", zone: "Pacific/Port_Moresby" },
    { name: "Paraguay (Asuncion)", zone: "America/Asuncion" },
    { name: "Peru (Lima)", zone: "America/Lima" },
    { name: "Philippines (Manila)", zone: "Asia/Manila" },
    { name: "Poland (Warsaw)", zone: "Europe/Warsaw" },
    { name: "Portugal (Lisbon)", zone: "Europe/Lisbon" },
    { name: "Qatar (Doha)", zone: "Asia/Qatar" },
    { name: "Romania (Bucharest)", zone: "Europe/Bucharest" },
    { name: "Russia (Moscow)", zone: "Europe/Moscow" },
    { name: "Russia (Vladivostok)", zone: "Asia/Vladivostok" },
    { name: "Rwanda (Kigali)", zone: "Africa/Kigali" },
    { name: "San Marino", zone: "Europe/San_Marino" },
    { name: "Saudi Arabia (Riyadh)", zone: "Asia/Riyadh" },
    { name: "Senegal (Dakar)", zone: "Africa/Dakar" },
    { name: "Serbia (Belgrade)", zone: "Europe/Belgrade" },
    { name: "Seychelles (Victoria)", zone: "Indian/Mahe" },
    { name: "Sierra Leone (Freetown)", zone: "Africa/Freetown" },
    { name: "Singapore", zone: "Asia/Singapore" },
    { name: "Slovakia (Bratislava)", zone: "Europe/Bratislava" },
    { name: "Slovenia (Ljubljana)", zone: "Europe/Ljubljana" },
    { name: "Somalia (Mogadishu)", zone: "Africa/Mogadishu" },
    { name: "South Africa (Johannesburg)", zone: "Africa/Johannesburg" },
    { name: "South Korea (Seoul)", zone: "Asia/Seoul" },
    { name: "South Sudan (Juba)", zone: "Africa/Juba" },
    { name: "Spain (Madrid)", zone: "Europe/Madrid" },
    { name: "Sri Lanka (Colombo)", zone: "Asia/Colombo" },
    { name: "Sudan (Khartoum)", zone: "Africa/Khartoum" },
    { name: "Suriname (Paramaribo)", zone: "America/Paramaribo" },
    { name: "Sweden (Stockholm)", zone: "Europe/Stockholm" },
    { name: "Switzerland (Zurich)", zone: "Europe/Zurich" },
    { name: "Syria (Damascus)", zone: "Asia/Damascus" },
    { name: "Taiwan (Taipei)", zone: "Asia/Taipei" },
    { name: "Tajikistan (Dushanbe)", zone: "Asia/Dushanbe" },
    { name: "Tanzania (Dar es Salaam)", zone: "Africa/Dar_es_Salaam" },
    { name: "Thailand (Bangkok)", zone: "Asia/Bangkok" },
    { name: "Timor-Leste (Dili)", zone: "Asia/Dili" },
    { name: "Togo (Lome)", zone: "Africa/Lome" },
    { name: "Tonga (Nuku'alofa)", zone: "Pacific/Tongatapu" },
    { name: "Trinidad and Tobago (Port of Spain)", zone: "America/Port_of_Spain" },
    { name: "Tunisia (Tunis)", zone: "Africa/Tunis" },
    { name: "Turkey (Istanbul)", zone: "Europe/Istanbul" },
    { name: "Turkmenistan (Ashgabat)", zone: "Asia/Ashgabat" },
    { name: "Uganda (Kampala)", zone: "Africa/Kampala" },
    { name: "Ukraine (Kyiv)", zone: "Europe/Kyiv" },
    { name: "United Arab Emirates (Dubai)", zone: "Asia/Dubai" },
    { name: "United Kingdom (London)", zone: "Europe/London" },
    { name: "United States (New York)", zone: "America/New_York" },
    { name: "United States (Los Angeles)", zone: "America/Los_Angeles" },
    { name: "Uruguay (Montevideo)", zone: "America/Montevideo" },
    { name: "Uzbekistan (Tashkent)", zone: "Asia/Tashkent" },
    { name: "Vatican City", zone: "Europe/Vatican" },
    { name: "Venezuela (Caracas)", zone: "America/Caracas" },
    { name: "Vietnam (Hanoi)", zone: "Asia/Bangkok" },
    { name: "Yemen (Sana'a)", zone: "Asia/Aden" },
    { name: "Zambia (Lusaka)", zone: "Africa/Lusaka" },
    { name: "Zimbabwe (Harare)", zone: "Africa/Harare" }
];

// Update and Render Clocks (Shows 3 defaults normally, or filters when typing)
function updateWorldClocks() {
    const grid = document.getElementById('clockGrid');
    const query = document.getElementById('countrySearch').value.toLowerCase().trim();
    
    let locationsToDisplay = [];

    if (query === "") {
        // Show only the 3 default clocks when search is empty
        locationsToDisplay = defaultLocations;
    } else {
        // Filter from the full list when customer types something
        locationsToDisplay = allWorldLocations.filter(item => 
            item.name.toLowerCase().includes(query)
        );
    }

    grid.innerHTML = '';

    if (locationsToDisplay.length === 0) {
        grid.innerHTML = '<p style="font-size: 13px; color: #868e96; text-align: center; margin: 10px 0;">No matching country found.</p>';
        return;
    }

    locationsToDisplay.forEach((loc, index) => {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-GB', { timeZone: loc.zone, hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const dateString = now.toLocaleDateString('en-GB', { timeZone: loc.zone, day: 'numeric', month: 'short' });

        const card = document.createElement('div');
        card.className = 'clock-card';
        card.innerHTML = `
            <h3>${loc.name}</h3>
            <div class="time-display" id="time-${index}">${timeString}</div>
            <div class="date-display" id="date-${index}">${dateString}</div>
        `;
        grid.appendChild(card);
    });
}

// Live filter trigger
function filterWorldClocks() {
    updateWorldClocks();
}

// Gallery Lightbox Functions
function openLightbox(src) {
    document.getElementById("myLightbox").style.display = "block";
    document.getElementById("fullImage").src = src;
}

function closeLightbox() {
    document.getElementById("myLightbox").style.display = "none";
}

// Contact Modal Functions
function openContactModal() {
    document.getElementById('contactModal').style.display = 'flex';
}

function closeContactModal() {
    document.getElementById('contactModal').style.display = 'none';
}

// FAQ Modal Functions
function openFaqModal() {
    document.getElementById('faqModal').style.display = 'flex';
}

function closeFaqModal() {
    document.getElementById('faqModal').style.display = 'none';
}

// Interactive Star Rating Logic
const stars = document.querySelectorAll('.star-rating .star');
const selectedRatingInput = document.getElementById('selectedRating');

stars.forEach((star, index) => {
    star.addEventListener('click', () => {
        const rating = index + 1;
        selectedRatingInput.value = rating;
        
        stars.forEach((s, i) => {
            if (i < rating) {
                s.classList.add('rated');
            } else {
                s.classList.remove('rated');
            }
        });
    });

    star.addEventListener('mouseover', () => {
        const rating = index + 1;
        stars.forEach((s, i) => {
            if (i < rating) {
                s.style.color = '#FFD700';
            } else {
                s.style.color = '#ccc';
            }
        });
    });
});

document.getElementById('starRating').addEventListener('mouseleave', () => {
    const currentRating = parseInt(selectedRatingInput.value) || 0;
    stars.forEach((s, i) => {
        if (i < currentRating) {
            s.style.color = '#FFD700';
        } else {
            s.style.color = '#ccc';
        }
    });
});

// Load saved reviews & start world clocks on page load
window.addEventListener('DOMContentLoaded', () => {
    loadReviews();
    updateWorldClocks();
    setInterval(updateWorldClocks, 1000);
});

// Submit Feedback Function
function submitFeedback() {
    const rating = parseInt(selectedRatingInput.value);
    const name = document.getElementById('feedbackName').value.trim();
    const comment = document.getElementById('feedbackComment').value.trim();

    if (rating === 0) {
        alert('Please select a star rating.');
        return;
    }
    if (!name) {
        alert('Please enter your name.');
        return;
    }
    if (!comment) {
        alert('Please write your comment.');
        return;
    }

    const newReview = {
        name: name,
        rating: rating,
        comment: comment,
        date: new Date().toLocaleDateString()
    };

    let reviews = JSON.parse(localStorage.getItem('taxiReviews')) || [];
    reviews.unshift(newReview);
    localStorage.setItem('taxiReviews', JSON.stringify(reviews));

    selectedRatingInput.value = '0';
    document.getElementById('feedbackName').value = '';
    document.getElementById('feedbackComment').value = '';
    stars.forEach(s => {
        s.classList.remove('rated');
        s.style.color = '#ccc';
    });

    loadReviews();
}

// Render Reviews to the Page with a Delete Option
function loadReviews() {
    const reviewsList = document.getElementById('reviewsList');
    let reviews = JSON.parse(localStorage.getItem('taxiReviews')) || [];

    if (reviews.length === 0) {
        reviews = [
            { name: "Marc Dupont", rating: 5, comment: "Fantastic service! The chauffeur was right on time at CDG airport and very polite.", date: "20/06/2026" },
            { name: "Sophie Martin", rating: 5, comment: "Very clean car, child seat was provided free as promised. Highly recommend!", date: "15/06/2026" }
        ];
        localStorage.setItem('taxiReviews', JSON.stringify(reviews));
    }

    reviewsList.innerHTML = '';
    reviews.forEach((rev, index) => {
        let starString = '★'.repeat(rev.rating) + '☆'.repeat(5 - rev.rating);
        
        const reviewCard = document.createElement('div');
        reviewCard.className = 'review-card';
        reviewCard.innerHTML = `
            <div class="review-header">
                <span class="review-author">${escapeHtml(rev.name)}</span>
                <span class="review-stars">${starString}</span>
            </div>
            <p class="review-comment">${escapeHtml(rev.comment)}</p>
        `;
        reviewsList.appendChild(reviewCard);
    });
}

// Function to delete a specific review by its index
function deleteReview(index) {
    let reviews = JSON.parse(localStorage.getItem('taxiReviews')) || [];
    reviews.splice(index, 1);
    localStorage.setItem('taxiReviews', JSON.stringify(reviews));
    loadReviews();
}

// Helper to prevent HTML injection
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}