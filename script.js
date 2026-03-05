document.addEventListener("DOMContentLoaded", function () {
    const categories = ["Otm", "Cleave", "Tape", "Other"];
    const allImageData = {};
    let activeCat = "";
    let activeIdx = 0;
    let totalSoulsFound = 0;

    // --- 1. ADMIN SYSTEM & MASTER MEMORY ---
    const activateAdminMode = () => {
        document.body.classList.add('admin-mode');
        localStorage.setItem('nether-admin', 'true');
        const header = document.querySelector('.glow-text');
        if(header) header.innerText = "👑 MASTER ARCHIVES";
        console.log("Master recognized. Access granted.");
    };

    // Check URL (?mode=admin) or LocalStorage
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('mode') === 'admin' || localStorage.getItem('nether-admin') === 'true') {
        activateAdminMode();
    }

    // Secret Door: 3 Rapid clicks on bottom-right corner
    let doorClicks = 0;
    const secretDoor = document.getElementById('secret-portal');
    if(secretDoor) {
        secretDoor.addEventListener('click', () => {
            doorClicks++;
            if(doorClicks === 3) {
                activateAdminMode();
                doorClicks = 0;
            }
            setTimeout(() => { doorClicks = 0; }, 1500);
        });
    }

    // --- 2. PARALLAX & SOUND ---
    const playSoulSound = () => { 
        const s = document.getElementById('soul-sound'); 
        if(s) { s.volume = 0.3; s.play().catch(()=>{}); } 
    };

    document.addEventListener("mousemove", (e) => {
        const bg = document.getElementById("parallax-bg");
        if(bg) {
            let x = (window.innerWidth / 2 - e.pageX) / 45;
            let y = (window.innerHeight / 2 - e.pageY) / 45;
            bg.style.transform = `translate(${x}px, ${y}px)`;
        }
    });

    // --- 3. DYNAMIC FOLDER SCANNING ---
    categories.forEach(cat => {
        allImageData[cat] = [];
        const grid = document.getElementById(`${cat.toLowerCase()}-grid`);
        let i = 1;

        function scanFolder() {
            const img = new Image();
            img.onload = () => {
                const path = `gallery/${cat}/${i}.jpg`;
                allImageData[cat].push(path);
                totalSoulsFound++;
                
                // Update Soul Tickers
                if(document.getElementById('grand-total')) document.getElementById('grand-total').innerText = totalSoulsFound;
                if(document.getElementById('index-soul-total')) document.getElementById('index-soul-total').innerText = totalSoulsFound;

                if(grid) {
                    const wrap = document.createElement('div');
                    wrap.className = 'soul-wrapper';
                    wrap.setAttribute('data-id', i);
                    wrap.innerHTML = `<img src="${path}" onclick="openModal('${cat}', ${allImageData[cat].length - 1})"><div class="soul-id-label">Soul #${i}</div>`;
                    grid.appendChild(wrap);
                }
                i++;
                scanFolder();
            };
            img.onerror = () => {
                // Folder scan complete for this category
                updateSlideshowPreview(cat);
            };
            img.src = `gallery/${cat}/${i}.jpg`;
        }
        scanFolder();
    });

    // --- 4. CATEGORY SLIDESHOWS (25 SEC ROTATION) ---
    function updateSlideshowPreview(cat) {
        const slideContainer = document.getElementById(`${cat.toLowerCase()}-slideshow`);
        const pool = allImageData[cat];
        if (slideContainer && pool.length >= 4) {
            const randomSouls = [...pool].sort(() => 0.5 - Math.random()).slice(0, 4);
            slideContainer.innerHTML = "";
            randomSouls.forEach(src => {
                const img = document.createElement('img');
                img.src = src;
                slideContainer.appendChild(img);
            });
        }
    }

    // Set interval to rotate every 25 seconds
    setInterval(() => {
        categories.forEach(cat => updateSlideshowPreview(cat));
    }, 25000);

    // --- 5. MODAL & NAVIGATION ---
    window.openModal = (cat, idx) => {
        activeCat = cat;
        activeIdx = idx;
        document.getElementById("imageModal").style.display = "flex";
        navigateModal(0); // Load initial
    };

    window.closeModal = () => {
        document.getElementById("imageModal").style.display = "none";
    };

    window.navigateModal = (step) => {
        if (!activeCat || !allImageData[activeCat]) return;
        if(step !== 0) playSoulSound();
        
        activeIdx = (activeIdx + step + allImageData[activeCat].length) % allImageData[activeCat].length;
        const modalImg = document.getElementById("modalImage");
        modalImg.src = allImageData[activeCat][activeIdx];

        // Telegram Dispatch Logic
        const msg = `Master, I summon Soul #${activeIdx + 1} from the ${activeCat} Collection.`;
        const tgBtn = document.getElementById("tg-dispatch");
        if(tgBtn) tgBtn.href = `https://t.me/thedevilalive?text=${encodeURIComponent(msg)}`;
    };

    // Keyboard Controls
    document.addEventListener("keydown", (e) => {
        const modal = document.getElementById("imageModal");
        if (modal && modal.style.display === "flex") {
            if (e.key === "ArrowRight") navigateModal(1);
            if (e.key === "ArrowLeft") navigateModal(-1);
            if (e.key === "Escape") closeModal();
        }
    });

    // --- 6. UTILS (Search & Toggles) ---
    window.toggleGrid = (cat) => {
        const grid = document.getElementById(`${cat}-grid`);
        const search = document.getElementById(`${cat}-search-box`);
        if(!grid) return;
        
        const isHidden = (grid.style.display === "none" || grid.style.display === "");
        grid.style.display = isHidden ? "grid" : "none";
        if(search) search.style.display = isHidden ? "block" : "none";
    };

    window.filterFolder = (cat, val) => {
        const souls = document.querySelectorAll(`#${cat.toLowerCase()}-grid .soul-wrapper`);
        souls.forEach(s => {
            const id = s.getAttribute('data-id');
            s.style.display = (val === "" || id === val) ? "block" : "none";
        });
    };

    // --- 7. GUARDIAN GREETING (Time Logic) ---
    const greeting = document.getElementById('guardian-msg');
    if(greeting) {
        const hour = new Date().getHours();
        if(hour < 6 || hour > 21) greeting.innerText = "The spirits are loudest at this hour. Proceed with caution.";
        else if(hour < 12) greeting.innerText = "You wake the shadows early, mortal. Enter the archives.";
        else greeting.innerText = "The gate honors your presence. Explore the King's records.";
    }

    // --- 8. INITIALIZE PARTICLES ---
    if(document.getElementById('particles-js')) {
        particlesJS('particles-js', {
            "particles": {
                "number": { "value": 60 },
                "color": { "value": "#ff0000" },
                "shape": { "type": "circle" },
                "opacity": { "value": 0.5 },
                "size": { "value": 2 },
                "move": { "enable": true, "speed": 1.5, "direction": "top" }
            }
        });
    }

    // --- 9. PRELOADER EXIT ---
    window.onload = () => {
        const loader = document.getElementById("preloader");
        if(loader) {
            loader.style.opacity = "0";
            setTimeout(() => { loader.style.display = "none"; }, 800);
        }
    };
});