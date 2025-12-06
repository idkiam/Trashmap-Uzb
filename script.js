const SUPABASE_URL = 'https://rmyozvkbcfpylxeqovqd.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJteW96dmtjZnB5bHhlcW92cWQiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTcwMzA2NzU5MiwiZXhwIjoyMDE4NjQzNTkyfQ.-v1X5G8y5z4p4eenL8a3eL8a3eL8a3eL8a3eL8a3eL8';

const { createClient } = supabase;
const _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let currentLat, currentLon;

// Ташкент по центру
const map = L.map('map').setView([41.3111, 69.2797], 10);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

async function loadPoints() {
    const { data } = await _supabase.from('trash_points').select('*');
    data.forEach(p => {
        const m = L.marker([p.lat, p.lon]).addTo(map);
        let html = `<b>${p.description}</b><br>${new Date(p.created_at).toLocaleDateString('uz-UZ')}`;
        if (p.photo_url) html += `<br><img src="${p.photo_url}" style="max-width:100%;margin-top:8px;border-radius:8px;">`;
        m.bindPopup(html);
    });
}
loadPoints();

document.getElementById('add-btn').onclick = () => document.getElementById('modal').style.display = 'flex';
document.querySelector('.close').onclick = () => document.getElementById('modal').style.display = 'none';

document.getElementById('get-loc').onclick = () => {
    navigator.geolocation.getCurrentPosition(pos => {
        currentLat = pos.coords.latitude;
        currentLon = pos.coords.longitude;
        document.getElementById('loc-status').textContent = `Готово! ${currentLat.toFixed(5)}, ${currentLon.toFixed(5)}`;
        document.getElementById('send-btn').disabled = false;
    }, () => alert('Пожалуйста, разрешите местоположение!'));
};

document.getElementById('trash-form').onsubmit = async e => {
    e.preventDefault();
    document.getElementById('send-btn').textContent = 'Отправка…';

    let photoUrl = '';
    const file = document.getElementById('photo').files[0];
    if (file) {
        const { data, error } = await _supabase.storage.from('photos').upload('public/' + Date.now() + '.jpg', file);
        if (!error) photoUrl = SUPABASE_URL + '/storage/v1/object/public/photos/' + data.path;
    }

    await _supabase.from('trash_points').insert({
        lat: currentLat, lon: currentLon,
        description: document.getElementById('desc').value,
        photo_url: photoUrl
    });

    alert('Спасибо! Точка добавлена на карту!');
    document.getElementById('modal').style.display = 'none';
    setTimeout(() => location.reload(), 1200);
};