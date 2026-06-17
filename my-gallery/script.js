/* ==========================================
   ★ JS設定パネル ★
========================================== */
const SETTINGS = {
    DATA_URL: "data.json",
    FLAG_BASE_URL: "https://hatscripts.github.io/circle-flags/flags/",
    PLACEHOLDER_IMAGE: "https://placehold.jp/eeeeee/cccccc/600x400.png?text=Photo+",
    MAP_STYLE_URL: "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json",
    
    // ★追加：地図のピンの色を設定（Plotlyの時と同じ赤色）
    MARKER_COLOR: "#e53935"
};

let galleryData = {};
let currentImages = [];
let currentImageIndex = 0;
let map;

document.addEventListener("DOMContentLoaded", () => {
    loadDataAndInit();
    setupPopupEvents();
});

async function loadDataAndInit() {
    try {
        const response = await fetch(SETTINGS.DATA_URL);
        galleryData = await response.json();
        
        initMap();
        createFlagButtons();
        createViewAllList();
    } catch (error) {
        console.error("データの読み込みに失敗しました:", error);
    }
}

/* ==========================================
   地図を初期化する処理
========================================== */
function initMap() {
    map = new maplibregl.Map({
        container: 'map-container',
        style: SETTINGS.MAP_STYLE_URL,
        center: [10, 20],           
        zoom: 1.5,                  
        dragRotate: false           
    });

    // ★追加：地図の枠組みが読み込み終わったら、ピンを立てる処理を実行する
    map.on('load', () => {
        addMarkersToMap();
    });
}

/* ==========================================
   ★追加：JSONデータから地図にピンを立てる処理
========================================== */
function addMarkersToMap() {
    for (const countryCode in galleryData) {
        const data = galleryData[countryCode];

        // 万が一、データに緯度(lat)か経度(lng)が書き忘れてあったらエラーを防ぐためスキップ
        if (!data.lat || !data.lng) continue;

        // MapLibreの機能を使ってピン（マーカー）を作る
        const marker = new maplibregl.Marker({ color: SETTINGS.MARKER_COLOR })
            .setLngLat([data.lng, data.lat]) // [経度, 緯度] の順番で場所を指定
            .addTo(map);                     // 地図に追加

        // ★最強の魔法：ピンがクリックされたら、国旗ボタンと同じ showCountry() を実行！
        marker.getElement().addEventListener('click', () => {
            showCountry(countryCode);
        });
    }
}

/* ==========================================
   国旗ボタンと一覧リストを作る処理
========================================== */
function createFlagButtons() {
    const container = document.getElementById("flag-container");
    for (const countryCode in galleryData) {
        const countryInfo = galleryData[countryCode];
        const btn = document.createElement("button");
        btn.className = "flag-btn";
        const imgCode = countryCode.substring(0, 2); 
        
        const img = document.createElement("img");
        img.src = `${SETTINGS.FLAG_BASE_URL}${imgCode}.svg`;
        img.alt = countryInfo.name;
        btn.appendChild(img);

        btn.onclick = () => showCountry(countryCode);
        container.appendChild(btn);
    }
}

function createViewAllList() {
    const container = document.getElementById("view-all-grid");
    for (const countryCode in galleryData) {
        const data = galleryData[countryCode];
        const imgCode = countryCode.substring(0, 2); 
        const item = document.createElement("div");
        item.className = "view-all-item";
        item.innerHTML = `
            <img src="${SETTINGS.FLAG_BASE_URL}${imgCode}.svg" alt="${data.name}">
            <span class="view-all-item-name">${data.name}</span>
        `;
        item.onclick = () => showCountry(countryCode);
        container.appendChild(item);
    }
}

/* ==========================================
   ポップアップ表示とスライダー処理
========================================== */
function showCountry(countryCode) {
    const data = galleryData[countryCode];
    const imgCode = countryCode.substring(0, 2); 

    document.getElementById("popup-country-name").innerText = data.name;
    document.getElementById("popup-dish-name").innerText = data.dish;
    document.getElementById("popup-flag").src = `${SETTINGS.FLAG_BASE_URL}${imgCode}.svg`;

    currentImages = data.images;
    currentImageIndex = 0;
    updateSliderUI();

    document.getElementById("popup-overlay").style.display = "flex";
}

function updateSliderUI() {
    const mainImg = document.getElementById("popup-main-image");
    mainImg.src = `${SETTINGS.PLACEHOLDER_IMAGE}${currentImageIndex + 1}`;
    const hasMultipleImages = currentImages.length > 1;
    document.getElementById("slider-prev").style.display = hasMultipleImages ? "block" : "none";
    document.getElementById("slider-next").style.display = hasMultipleImages ? "block" : "none";
}

function changeImage(step) {
    currentImageIndex += step;
    if (currentImageIndex >= currentImages.length) {
        currentImageIndex = 0;
    } else if (currentImageIndex < 0) {
        currentImageIndex = currentImages.length - 1;
    }
    updateSliderUI();
}

function setupPopupEvents() {
    const popupOverlay = document.getElementById("popup-overlay");
    const popupCloseBtn = document.getElementById("popup-close");
    popupCloseBtn.onclick = () => popupOverlay.style.display = "none";
    popupOverlay.onclick = (event) => {
        if (event.target === popupOverlay) popupOverlay.style.display = "none";
    };
    document.getElementById("slider-prev").onclick = () => changeImage(-1);
    document.getElementById("slider-next").onclick = () => changeImage(1);

    const viewAllOverlay = document.getElementById("view-all-overlay");
    const viewMoreBtn = document.getElementById("view-more-btn");
    const viewAllCloseBtn = document.getElementById("view-all-close");
    viewMoreBtn.onclick = () => viewAllOverlay.style.display = "flex";
    viewAllCloseBtn.onclick = () => viewAllOverlay.style.display = "none";
    viewAllOverlay.onclick = (event) => {
        if (event.target === viewAllOverlay) viewAllOverlay.style.display = "none";
    };
}