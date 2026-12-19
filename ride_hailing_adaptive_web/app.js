

// QUICK FILL TÁC VỤ MẪU (Hỗ trợ thử nghiệm nhanh cho V1 & V2)

function quickFillBookingTask(){ /* Quick fill disabled */ }



function getInterfaceVersion(){

  let defaultVer = "v1";

  if(typeof window !== "undefined" && window.location){

    try {

      const params = new URLSearchParams(window.location.search);

      const qv = params.get("version") || params.get("v");

      if(qv && (qv.toLowerCase() === "v2" || qv.toLowerCase() === "v1")){

        defaultVer = qv.toLowerCase();

      }

    } catch(e){}

  }

  const ver = localStorage.getItem("rideflow_interface_version") || defaultVer;







  if(typeof document !== "undefined"){







    if(document.documentElement) document.documentElement.setAttribute("data-version", ver);







    if(document.body) document.body.setAttribute("data-version", ver);







  }







  return ver;







}















function setInterfaceVersion(newVersion){







  const oldVersion = localStorage.getItem("rideflow_interface_version") || "v1";







  localStorage.setItem("rideflow_interface_version", newVersion);







  if(typeof document !== "undefined"){







    if(document.documentElement) document.documentElement.setAttribute("data-version", newVersion);







    if(document.body) document.body.setAttribute("data-version", newVersion);







  }







  try {







    logEvent("switch_interface_version", false, "", { from_version: oldVersion, to_version: newVersion });







  } catch(e){}







  window.location.reload();







}
















// ==========================================
// CENTRAL SURVEY SERVER SYNCHRONIZATION
// ==========================================
function syncSessionToServer(sessionData) {
  if (!sessionData) return;
  try {
    const payload = JSON.stringify(sessionData);
    fetch("/api/sync_session", {
      method: "POST",
      headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
      body: payload,
      keepalive: true
    }).then(res => res.json()).then(data => {
      console.log("[SERVER SYNC SUCCESS]", data);
    }).catch(err => {
      console.warn("[SERVER SYNC FALLBACK BEACON]", err);
      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/sync_session", blob);
      }
    });
  } catch(e) {
    console.warn("syncSessionToServer error:", e);
  }
}

let _pendingLogQueue = [];
let _logFlushTimer = null;

function queueLogForServer(entry) {
  if (!entry) return;
  _pendingLogQueue.push(entry);
  if (!_logFlushTimer) {
    _logFlushTimer = setTimeout(flushLogsToServer, 2500);
  }
}

function flushLogsToServer() {
  _logFlushTimer = null;
  if (!_pendingLogQueue.length) return;
  const batch = _pendingLogQueue.slice();
  _pendingLogQueue = [];
  try {
    fetch("/api/sync_log", {
      method: "POST",
      headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
      body: JSON.stringify(batch),
      keepalive: true
    }).catch(() => {});
  } catch(e){}
}
if (typeof window !== "undefined") {
  window.addEventListener("beforeunload", flushLogsToServer);
}

const STORE = {







  version: "rideflow_interface_version",







  users: "rideflow_users",







  current: "rideflow_current",







  trips: "rideflow_trips",







  logs: "rideflow_logs",







  favorites: "rideflow_favorites",







  recentAddresses: "rideflow_recent_addresses",







  paymentQR: "QR_payment_image",







  settings: "rideflow_settings",







  googleApiKey: "rideflow_google_maps_api_key",







  experimentSession: "rideflow_experiment_session",

  participantCounter: "rideflow_participant_counter",







  sessionSummaries: "rideflow_session_summaries",







  ethicsConsent: "rideflow_ethics_consent",



  supportTickets: "rideflow_support_tickets"







};







const PAYMENT_QR_SRC = "payment-qr.jpg";







const LOCATION_SESSION_KEY = "rideflow_current_location_session";







const LOCATION_MAX_AGE_MS = 10 * 60 * 1000;















// Google Places & Geocoding Integration State







let googleMapsLoaded = false;







let googleMapsLoadingPromise = null;







let googleAutocompleteService = null;







let googlePlacesService = null;







let googleGeocoder = null;

let googlePlacesSessionToken = null;



function getOrCreatePlacesSessionToken(){

  if(!googlePlacesSessionToken && window.google?.maps?.places?.AutocompleteSessionToken){

    googlePlacesSessionToken = new google.maps.places.AutocompleteSessionToken();

  }

  return googlePlacesSessionToken;

}



function resetPlacesSessionToken(){

  if(window.google?.maps?.places?.AutocompleteSessionToken){

    googlePlacesSessionToken = new google.maps.places.AutocompleteSessionToken();

  } else {

    googlePlacesSessionToken = null;

  }

}















function getGoogleApiKey(){







  return localStorage.getItem(STORE.googleApiKey) || "";







}















function updateGoogleKeyUI(){







  const btn = document.getElementById("googleKeyToggleBtn");







  const text = document.getElementById("googleKeyStatusText");







  const input = document.getElementById("googleApiKeyInput");







  const key = getGoogleApiKey();







  if(input && !input.value) input.value = key;







  if(!btn || !text) return;







  if(key && googleMapsLoaded){







    btn.classList.add("active");







    text.textContent = "Google ON";







    btn.title = "Google Places API đang hoạt động.";







  } else if(key){







    btn.classList.add("active");







    text.textContent = "Google Key";







    btn.title = "Đã lưu Google Key. Đang sẵn sàng.";







  } else {







    btn.classList.remove("active");







    text.textContent = "Google Key";







    btn.title = "Nhấp để nhập Google Maps API Key.";







  }







}















function toggleGoogleConfig(){







  const panel = document.getElementById("googleConfigPanel");







  if(!panel) return;







  panel.classList.toggle("hidden");







  updateGoogleKeyUI();







  if(!panel.classList.contains("hidden")){







    const input = document.getElementById("googleApiKeyInput");







    if(input) input.focus();







  }







}















async function saveGoogleApiKey(){







  const input = document.getElementById("googleApiKeyInput");







  const notice = document.getElementById("googleApiKeyNotice");







  if(!input) return;







  const key = input.value.trim();







  if(!key){







    if(notice) notice.textContent = "Vui lòng nhập Google Maps API Key hợp lệ.";







    return;







  }







  localStorage.setItem(STORE.googleApiKey, key);







  if(notice) notice.textContent = "Đang kích hoạt Google Maps API…";







  try{







    const ok = await initGoogleMaps(key);







    if(ok){







      if(notice) notice.textContent = "✓ Đã kích hoạt Google Places thành công!";







      updateGoogleKeyUI();







      setTimeout(() => toggleGoogleConfig(), 1000);







      onAddressSearchInput();







    } else {







      if(notice) notice.textContent = "Không thể tải Google Maps API với Key này. Kiểm tra lại Key.";







    }







  }catch(e){







    if(notice) notice.textContent = "Lỗi khi kích hoạt: " + e.message;







  }







}















function removeGoogleApiKey(){







  localStorage.removeItem(STORE.googleApiKey);







  const input = document.getElementById("googleApiKeyInput");







  const notice = document.getElementById("googleApiKeyNotice");







  if(input) input.value = "";







  if(notice) notice.textContent = "Đã xóa Google API Key. Sử dụng tìm kiếm mặc định.";







  googleMapsLoaded = false;







  googleAutocompleteService = null;







  googlePlacesService = null;







  googleGeocoder = null;







  updateGoogleKeyUI();







  onAddressSearchInput();







}















function initGoogleMaps(apiKey){







  if(window.google?.maps?.places){







    googleMapsLoaded = true;







    googleAutocompleteService = new google.maps.places.AutocompleteService();







    googlePlacesService = new google.maps.places.PlacesService(document.createElement("div"));







    googleGeocoder = new google.maps.Geocoder();







    updateGoogleKeyUI();







    return Promise.resolve(true);







  }







  const key = apiKey || getGoogleApiKey();







  if(!key) return Promise.resolve(false);







  if(googleMapsLoadingPromise) return googleMapsLoadingPromise;















  googleMapsLoadingPromise = new Promise((resolve) => {







    const existing = document.getElementById("googleMapsScript");







    if(existing) existing.remove();







    const script = document.createElement("script");







    script.id = "googleMapsScript";







    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key.trim())}&libraries=places&language=vi&region=VN`;







    script.async = true;







    script.defer = true;







    script.onload = () => {







      googleMapsLoaded = true;







      googleAutocompleteService = new google.maps.places.AutocompleteService();







      googlePlacesService = new google.maps.places.PlacesService(document.createElement("div"));







      googleGeocoder = new google.maps.Geocoder();







      updateGoogleKeyUI();







      resolve(true);







    };







    script.onerror = (e) => {







      console.warn("Failed to load Google Maps script", e);







      googleMapsLoadingPromise = null;







      resolve(false);







    };







    document.head.appendChild(script);







  });







  return googleMapsLoadingPromise;







}















function searchGooglePlaces(query, nearbyCoordinates){

  return new Promise((resolve) => {

    if(!googleMapsLoaded || !googleAutocompleteService){

      resolve([]);

      return;

    }



    // Xác định tọa độ neo (bias + origin) tối ưu như app đặt xe

    let biasCoords = nearbyCoordinates;

    if(!biasCoords || !Number.isFinite(biasCoords[0]) || !Number.isFinite(biasCoords[1])){

      const sessionLoc = readSessionLocation();

      if(sessionLoc?.place?.coordinates && Number.isFinite(sessionLoc.place.coordinates[0])){

        biasCoords = sessionLoc.place.coordinates;

      } else if(bookingState.pickupCoords && Number.isFinite(bookingState.pickupCoords[0])){

        biasCoords = bookingState.pickupCoords;

      } else {

        // Mặc định Cần Thơ / vùng trung tâm đang phục vụ

        biasCoords = [105.78, 10.033];

      }

    }



    const req = {

      input: query,

      componentRestrictions: { country: "vn" }

    };



    if(biasCoords && Number.isFinite(biasCoords[1]) && Number.isFinite(biasCoords[0])){

      const centerLatLng = new google.maps.LatLng(biasCoords[1], biasCoords[0]);

      req.location = centerLatLng;

      req.origin = centerLatLng; // Google tự tính khoảng cách và ưu tiên điểm gần nhất

      req.radius = 25000; // Giới hạn bán kính 25km chuẩn cho cuốc xe nội đô

    }



    const sessionToken = getOrCreatePlacesSessionToken();

    if(sessionToken){

      req.sessionToken = sessionToken;

    }



    googleAutocompleteService.getPlacePredictions(req, (predictions, status) => {

      if(status !== google.maps.places.PlacesServiceStatus.OK || !predictions || !predictions.length){

        if(googleGeocoder){

          googleGeocoder.geocode({ address: query, componentRestrictions: { country: "vn" } }, (results, geoStatus) => {

            if(geoStatus === "OK" && results && results.length){

              resolve(results.map(r => ({

                label: r.formatted_address,

                detail: "Google Maps Geocoding",

                coordinates: [r.geometry.location.lng(), r.geometry.location.lat()],

                source: "google",

                placeId: r.place_id,

                searchDistanceKm: (biasCoords && r.geometry?.location)

                  ? haversineDistance(biasCoords[1], biasCoords[0], r.geometry.location.lat(), r.geometry.location.lng())

                  : undefined

              })));

              return;

            }

            resolve([]);

          });

          return;

        }

        resolve([]);

        return;

      }



      resolve(predictions.map(p => {

        const distKm = typeof p.distance_meters === "number" ? +(p.distance_meters / 1000).toFixed(2) : undefined;

        return {

          label: p.structured_formatting?.main_text || p.description,

          detail: p.structured_formatting?.secondary_text || p.description,

          fullText: p.description,

          placeId: p.place_id,

          source: "google",

          distanceMeters: p.distance_meters,

          searchDistanceKm: distKm

        };

      }));

    });

  });

}















function resolvePlaceCoordinates(place){







  return new Promise((resolve, reject) => {







    if(Array.isArray(place.coordinates) && place.coordinates.length >= 2 && place.coordinates.every(Number.isFinite)){







      resolve(place);







      return;







    }







    if(place.source === "google" && place.placeId && googlePlacesService){







      googlePlacesService.getDetails({







        placeId: place.placeId,







        fields: ["geometry", "name", "formatted_address", "address_components"],

        sessionToken: googlePlacesSessionToken || undefined

      }, (details, status) => {

        resetPlacesSessionToken();







        if(status === google.maps.places.PlacesServiceStatus.OK && details?.geometry?.location){







          const lat = details.geometry.location.lat();







          const lng = details.geometry.location.lng();







          let province = "";







          if(details.address_components){







            const provComp = details.address_components.find(c => c.types.includes("administrative_area_level_1"));







            if(provComp) province = provComp.long_name;







          }







          resolve({







            ...place,







            label: details.name || place.label,







            detail: details.formatted_address || place.detail,







            coordinates: [lng, lat],







            province: province || place.province || ""







          });







          return;







        }







        if(googleGeocoder){







          googleGeocoder.geocode({ placeId: place.placeId }, (results, geoStatus) => {







            if(geoStatus === "OK" && results?.[0]?.geometry?.location){







              const lat = results[0].geometry.location.lat();







              const lng = results[0].geometry.location.lng();







              resolve({







                ...place,







                coordinates: [lng, lat],







                detail: results[0].formatted_address || place.detail







              });







              return;







            }







            reject(new Error("Không thể lấy tọa độ từ Google"));







          });







          return;







        }







        reject(new Error("Không thể lấy tọa độ từ Google"));







      });







      return;







    }







    resolve(place);







  });







}















const vehicles = [

  {

    name: "Standard car",

    desc: "Ô tô điện êm ái, tiện lợi cho chuyến đi mỗi ngày",

    baseFare: 30000,

    includedKm: 2,

    perKm: 14000,

    longThreshold: 25,

    longDistancePerKm: 12000

  },

  {

    name: "Bike",

    desc: "Xe máy điện nhanh chóng, tiết kiệm và linh hoạt",

    baseFare: 13000,

    includedKm: 2,

    perKm: 5000,

    longThreshold: 15,

    longDistancePerKm: 4500

  }

];















function getJSON(key, fallback){ try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch{return fallback} }







function setJSON(key, value){localStorage.setItem(key, JSON.stringify(value))}







function getUsersList(){

  let users = getJSON(STORE.users, null);

  const defaultAdmin = {name:"Quản trị Nghiên cứu", email:"anvc06@gmail.com", password:"an31072006", role:"admin"};

  const defaultUser = {name:"Học viên Demo", email:"demo@rideflow.com", password:"123456", role:"user"};

  if (!users || !Array.isArray(users) || users.length === 0){

    users = [defaultUser, defaultAdmin];

  }

  // Ensure default demo and admin exist

  if (!users.some(u => (u.email || "").toLowerCase() === "demo@rideflow.com")) users.push(defaultUser);

  if (!users.some(u => (u.email || "").toLowerCase() === "anvc06@gmail.com")) users.push(defaultAdmin);

  // Pre-seed accounts for P01 to P40

  for(let i = 1; i <= 40; i++){

    const pStr = i < 10 ? `0${i}` : `${i}`;

    const pEmail = `p${pStr}@rideflow.com`;

    if(!users.some(u => (u.email || "").toLowerCase() === pEmail)){

      users.push({

        name: `Nghiệm thể P${pStr}`,

        email: pEmail,

        password: "123456",

        role: "user"

      });

    }

  }

  const adminIdx = users.findIndex(u => (u.email || "").toLowerCase() === "anvc06@gmail.com");

  if (adminIdx >= 0){

    users[adminIdx].password = "an31072006";

    users[adminIdx].role = "admin";

  } else {

    const oldIdx = users.findIndex(u => (u.email || "").toLowerCase() === "admin@rideflow.com");

    if (oldIdx >= 0){

      users[oldIdx] = defaultAdmin;

    } else {

      users.push(defaultAdmin);

    }

  }

  setJSON(STORE.users, users);

  return users;

}



function getCurrent(){

  const user = getJSON(STORE.current, null);

  if(user && user.role === "admin" && (user.email === "admin@rideflow.com" || user.email === "anvc06@gmail.com")){

    user.email = "anvc06@gmail.com";

    user.password = "an31072006";

    setJSON(STORE.current, user);

  }

  return user;

}







function initials(name){return (name||"U").split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase()}







function money(v){return new Intl.NumberFormat("vi-VN").format(v)+" VND"}







function routeLabel(from,to){return `${from} → ${to}`}







function vehicleLabel(name){return name==="Standard car"?"Ô tô tiêu chuẩn":name==="Bike"?"Xe máy":name}







function calculateVehicleFareDetails(vehicle, distanceKm = 0) {

  if (!vehicle) return null;

  const dist = (distanceKm !== null && distanceKm !== undefined && !isNaN(distanceKm)) ? Math.max(0, Number(distanceKm)) : null;

  const baseFare = vehicle.baseFare || 30000;

  const includedKm = vehicle.includedKm || 2;

  const perKm = vehicle.perKm || 14000;

  const longThreshold = vehicle.longThreshold || 25;

  const longRate = vehicle.longDistancePerKm || perKm;



  if (dist === null) {

    return {

      hasRoute: false,

      dist: 0,

      baseFare,

      includedKm,

      perKm,

      longThreshold,

      longRate,

      extraDistance: 0,

      tier1Km: 0,

      tier1Fare: 0,

      tier2Km: 0,

      tier2Fare: 0,

      totalBeforeRound: baseFare,

      totalFare: baseFare

    };

  }



  const extraDistance = Math.max(0, dist - includedKm);

  let tier1Km = 0;

  let tier2Km = 0;



  if (dist <= includedKm) {

    tier1Km = 0;

    tier2Km = 0;

  } else if (dist <= longThreshold) {

    tier1Km = extraDistance;

    tier2Km = 0;

  } else {

    tier1Km = Math.max(0, longThreshold - includedKm);

    tier2Km = Math.max(0, dist - longThreshold);

  }



  const tier1Fare = Math.round(tier1Km * perKm);

  const tier2Fare = Math.round(tier2Km * longRate);

  const totalBeforeRound = baseFare + tier1Fare + tier2Fare;

  const totalFare = Math.ceil(totalBeforeRound / 1000) * 1000;



  return {

    hasRoute: true,

    dist,

    baseFare,

    includedKm,

    perKm,

    longThreshold,

    longRate,

    extraDistance,

    tier1Km,

    tier1Fare,

    tier2Km,

    tier2Fare,

    totalBeforeRound,

    totalFare

  };

}



function fareForVehicle(vehicle, distanceKm = 0) {

  if (!vehicle) return 0;

  const details = calculateVehicleFareDetails(vehicle, distanceKm);

  return details ? details.totalFare : (vehicle.baseFare || 0);

}







function escapeHTML(s){return String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}















function loginUser(e){
  e.preventDefault();
  const email=document.getElementById("loginEmail").value.trim().toLowerCase();
  const password=document.getElementById("loginPassword").value;
  const users=getUsersList();
  const user=users.find(u=>(u.email||"").toLowerCase()===email&&u.password===password);
  const box=document.getElementById("loginMessage");
  if(!user){box.className="message error";box.textContent="Email hoặc mật khẩu không chính xác.";return}

  // Tự động phân chia phiên bản: P01-P20 là V1, P21-P40 là V2
  if(user.role !== "admin"){
    let targetPid = null;
    const pMatch = email.match(/^p(0?[1-9]|[1-3][0-9]|40)(?:@|$)/i);
    if(pMatch){
      const num = parseInt(pMatch[1], 10);
      targetPid = "P" + (num < 10 ? "0" + num : num);
      localStorage.setItem("rideflow_participant_counter", String(num));
    } else {
      const authSel = document.getElementById("authParticipantSelect");
      if(authSel && authSel.value){
        targetPid = authSel.value;
      } else {
        const sessionAssigned = sessionStorage.getItem("rideflow_participant_assigned");
        if(sessionAssigned){
          targetPid = sessionAssigned;
        } else {
          let lastCounter = parseInt(localStorage.getItem("rideflow_participant_counter") || "0", 10);
          let nextNum = (lastCounter % 40) + 1;
          targetPid = "P" + (nextNum < 10 ? "0" + nextNum : nextNum);
          localStorage.setItem("rideflow_participant_counter", String(nextNum));
        }
      }
    }
    if(targetPid){
      applyParticipantId(targetPid, true);
    }
  }

  setJSON(STORE.current,user);
  location.href=user.role==="admin"?"research.html":"booking.html";
}

function registerUser(e){
  e.preventDefault();
  const name=document.getElementById("registerName").value.trim();
  const email=document.getElementById("registerEmail").value.trim().toLowerCase();
  const password=document.getElementById("registerPassword").value;
  const users=getUsersList();
  if(users.some(u=>(u.email||"").toLowerCase()===email)){showMessage("registerMessage","Email này đã được đăng ký.","error");return}
  const user={name,email,password,role:"user"};
  users.push(user);setJSON(STORE.users,users);setJSON(STORE.current,user);

  // Tự động phân chia phiên bản: P01-P20 là V1, P21-P40 là V2
  let targetPid = null;
  const pMatch = email.match(/^p(0?[1-9]|[1-3][0-9]|40)(?:@|$)/i);
  if(pMatch){
    const num = parseInt(pMatch[1], 10);
    targetPid = "P" + (num < 10 ? "0" + num : num);
    localStorage.setItem("rideflow_participant_counter", String(num));
  } else {
    const authSel = document.getElementById("authParticipantSelect");
    if(authSel && authSel.value){
      targetPid = authSel.value;
    } else {
      let lastCounter = parseInt(localStorage.getItem("rideflow_participant_counter") || "0", 10);
      let nextNum = (lastCounter % 40) + 1;
      targetPid = "P" + (nextNum < 10 ? "0" + nextNum : nextNum);
      localStorage.setItem("rideflow_participant_counter", String(nextNum));
    }
  }
  if(targetPid){
    applyParticipantId(targetPid, true);
  }

  location.href="booking.html";
}

function openForgotPasswordModal(){







  const modal=document.getElementById("forgotPasswordModal");







  if(!modal) return;







  modal.classList.remove("hidden");







  const msg=document.getElementById("forgotMessage");







  if(msg){msg.className="message hidden";msg.textContent="";}







  const emailInput=document.getElementById("resetEmail");







  if(emailInput){







    const loginEmail=document.getElementById("loginEmail")?.value?.trim()||"";







    emailInput.value=loginEmail;







    setTimeout(()=>emailInput.focus(),100);







  }







}















function closeForgotPasswordModal(){







  const modal=document.getElementById("forgotPasswordModal");







  if(!modal) return;







  modal.classList.add("hidden");







  const form=document.getElementById("forgotPasswordForm");







  if(form) form.reset();







}















function handleResetPassword(e){







  e.preventDefault();







  const email=document.getElementById("resetEmail").value.trim().toLowerCase();







  const newPass=document.getElementById("resetNewPassword").value;







  const confirmPass=document.getElementById("resetConfirmPassword").value;







  const msgBox=document.getElementById("forgotMessage");















  if(newPass!==confirmPass){







    if(msgBox){







      msgBox.className="message error";







      msgBox.textContent="Mật khẩu xác nhận không khớp.";







    }







    return;







  }















  const users=getUsersList();















  const userIdx=users.findIndex(u=>(u.email||"").toLowerCase()===email);







  if(userIdx===-1){







    if(msgBox){







      msgBox.className="message error";







      msgBox.textContent="Không tìm thấy tài khoản với email này.";







    }







    return;







  }















  users[userIdx].password=newPass;







  setJSON(STORE.users,users);















  if(msgBox){







    msgBox.className="message success";







    msgBox.textContent="Đổi mật khẩu thành công! Bạn có thể đăng nhập ngay.";







  }















  const loginPasswordInput=document.getElementById("loginPassword");







  const loginEmailInput=document.getElementById("loginEmail");







  if(loginEmailInput) loginEmailInput.value=email;







  if(loginPasswordInput) loginPasswordInput.value=newPass;















  setTimeout(()=>{







    closeForgotPasswordModal();







    const loginMsg=document.getElementById("loginMessage");







    if(loginMsg){







      loginMsg.className="message success";







      loginMsg.textContent="Đặt lại mật khẩu thành công! Vui lòng bấm Đăng nhập.";







    }







  },1200);







}















function showMessage(id,text,type="success"){const box=document.getElementById(id);box.className="message "+type;box.textContent=text}















function logout(){
  localStorage.removeItem(STORE.current);
  try {
    sessionStorage.removeItem("rideflow_participant_assigned");
  } catch(e){}
  location.href="index.html";
}







function requireLogin(role=null){







  const user=getCurrent();







  if(!user){location.href="index.html";return null}







  if(role&&user.role!==role){location.href="booking.html";return null}







  return user;







}







// ==========================================================================







// EXPERIMENTAL SESSION & PARTICIPANT STATE MANAGER (CRP - BC00598)







// ==========================================================================









// ==========================================================================

// PARTICIPANT AUTO-ASSIGN & MANAGEMENT SYSTEM (P01 - P40) (CRP RESEARCH)

// ==========================================================================

function generateParticipantOptions(selectedPid){

  let opts = "";

  for(let i = 1; i <= 40; i++){

    const pid = "P" + (i < 10 ? "0" + i : i);

    const grp = i <= 20 ? "V1_FIRST" : "V2_FIRST";

    opts += `<option value="${pid}" ${pid === selectedPid ? "selected" : ""}>${pid} (${grp})</option>`;

  }

  return opts;

}



function getNextParticipantId(currentPid){

  const num = parseInt(String(currentPid || "P01").replace(/\D/g, ''), 10) || 1;

  const nextNum = (num % 40) + 1;

  return "P" + (nextNum < 10 ? "0" + nextNum : nextNum);

}



function getOrCreateClientToken(){
  let tok = "";
  try {
    tok = sessionStorage.getItem("rideflow_participant_token");
    if(!tok){
      tok = "tok_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9);
      sessionStorage.setItem("rideflow_participant_token", tok);
    }
  } catch(e){
    tok = "tok_" + Date.now();
  }
  return tok;
}

function applyParticipantId(pId, isNewVisitor = true){
  if(!pId) return;

  const num = parseInt(String(pId).replace(/\D/g, ''), 10) || 1;
  const formatted = "P" + (num < 10 ? "0" + num : num);
  const orderGroup = num <= 20 ? "V1_FIRST" : "V2_FIRST";
  // QUY TẮC TỰ ĐỘNG: P01 - P20 là V1, P21 - P40 là V2
  const defaultVer = num <= 20 ? "v1" : "v2";

  const cfg = getExperimentConfig();
  const pidChanged = (cfg.participantId !== formatted);
  cfg.participantId = formatted;
  cfg.orderGroup = orderGroup;

  // Luôn luôn tự động chuyển đổi phiên bản V1 / V2 tương ứng
  localStorage.setItem("rideflow_interface_version", defaultVer);
  if (typeof document !== "undefined") {
    if(document.documentElement) document.documentElement.setAttribute("data-version", defaultVer);
    if(document.body) document.body.setAttribute("data-version", defaultVer);
  }

  const ver = defaultVer;
  if(isNewVisitor || pidChanged || !cfg.sessionId){
    cfg.sessionId = `SESS_${formatted}_${ver.toUpperCase()}_${Date.now()}`;
    cfg.taskStartTime = Date.now();
    cfg.taskClicks = 0;
    cfg.taskErrors = 0;
    cfg.blockedAttempts = 0;
    cfg.guidanceCount = 0;
    cfg.fareViewed = false;
  }

  setExperimentConfig(cfg);
  try {
    sessionStorage.setItem("rideflow_participant_assigned", formatted);
    localStorage.setItem("rideflow_participant_counter", String(num));
  } catch(e){}

  // Cập nhật tất cả UI trong DOM nếu tồn tại
  const navSel = document.getElementById("navParticipantSelect");
  if(navSel) navSel.value = formatted;

  const authSel = document.getElementById("authParticipantSelect");
  if(authSel){
    if(!authSel.options || authSel.options.length === 0){
      authSel.innerHTML = generateParticipantOptions(formatted);
    }
    authSel.value = formatted;
  }

  const adminSel = document.getElementById("adminParticipantSelect");
  if(adminSel) adminSel.value = formatted;

  const labelEl = document.getElementById("currentParticipantLabel");
  if(labelEl) labelEl.textContent = formatted;

  const avatarEl = document.getElementById("currentParticipantAvatar");
  if(avatarEl) avatarEl.textContent = formatted;

  const grpEl = document.getElementById("currentGroupLabel");
  if(grpEl) grpEl.textContent = orderGroup;

  const authVerSel = document.getElementById("authVersionSelect");
  if(authVerSel) authVerSel.value = defaultVer;

  const dot = document.getElementById("authVersionDot");
  if(dot) dot.className = "version-switcher-dot " + (defaultVer === "v2" ? "dot-adaptive" : "dot-standard");

  const navVerSel = document.getElementById("navVersionSelect");
  if(navVerSel) navVerSel.value = defaultVer;

  const adminVerSel = document.getElementById("adminVersionSelect");
  if(adminVerSel) adminVerSel.value = defaultVer;

  return formatted;
}

function initParticipantAutoAssign(){
  const token = getOrCreateClientToken();

  // 1. Kiểm tra tham số URL (?p=25, ?pid=P25)
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const pParam = urlParams.get("p") || urlParams.get("pid") || urlParams.get("participant");
    if(pParam){
      const num = parseInt(String(pParam).replace(/\D/g, ''), 10);
      if(!isNaN(num) && num >= 1 && num <= 40){
        const pId = "P" + (num < 10 ? "0" + num : num);
        localStorage.setItem("rideflow_participant_counter", String(num));
        sessionStorage.setItem("rideflow_participant_assigned", pId);
        applyParticipantId(pId, false);
        try {
          fetch(`/api/next_participant?set_num=${num}&token=${encodeURIComponent(token)}`, { headers: { "ngrok-skip-browser-warning": "true" } }).catch(()=>{});
        } catch(e){}
        return pId;
      }
    }
  } catch(e){}

  // 2. Kiểm tra phiên nghiệm thể đã gán trong session hiện tại của tab/trình duyệt này
  try {
    const sessionAssigned = sessionStorage.getItem("rideflow_participant_assigned");
    if(sessionAssigned){
      applyParticipantId(sessionAssigned, false);
      return sessionAssigned;
    }
  } catch(e){}

  // 3. Người mới vào làm: Gửi yêu cầu lên máy chủ để tăng dần P (P01 -> P02 -> P03 -> P04... P40)
  try {
    fetch(`/api/next_participant?token=${encodeURIComponent(token)}`, { headers: { "ngrok-skip-browser-warning": "true" } })
      .then(r => r.json())
      .then(d => {
        if(d && d.participant_id){
          sessionStorage.setItem("rideflow_participant_assigned", d.participant_id);
          localStorage.setItem("rideflow_participant_counter", String(d.number || parseInt(d.participant_id.replace(/\D/g,''), 10)));
          applyParticipantId(d.participant_id, true);
        }
      }).catch(err => {
        console.warn("Could not fetch next participant from server, using fallback:", err);
      });
  } catch(e){}

  // Dự phòng nếu máy chủ chưa phản hồi kịp
  let lastCounter = parseInt(localStorage.getItem("rideflow_participant_counter") || "0", 10);
  let nextNum = (lastCounter % 40) + 1;
  const pId = "P" + (nextNum < 10 ? "0" + nextNum : nextNum);
  applyParticipantId(pId, false);
  return pId;
}

function changeParticipantId(newPid){
  if(!newPid) return;
  const num = parseInt(String(newPid).replace(/\D/g, ''), 10) || 1;
  const formatted = "P" + (num < 10 ? "0" + num : num);
  const token = getOrCreateClientToken();
  localStorage.setItem("rideflow_participant_counter", String(num));
  sessionStorage.setItem("rideflow_participant_assigned", formatted);
  applyParticipantId(formatted, true);
  try {
    fetch(`/api/next_participant?set_num=${num}&token=${encodeURIComponent(token)}`, { headers: { "ngrok-skip-browser-warning": "true" } }).catch(()=>{});
  } catch(e){}

  // Giữ các ô nhập trống để người dùng tự điền thông tin thủ công
  const emailInput = document.getElementById("loginEmail");
  if(emailInput) emailInput.value = "";
  const pwdInput = document.getElementById("loginPassword");
  if(pwdInput) pwdInput.value = "";

  const verLabel = num <= 20 ? "V1 — Chuẩn (Standard)" : "V2 — Tương thích (Adaptive)";
  if(typeof showToast === "function"){
    showToast(`✓ Đã chọn Nghiệm thể: ${formatted} → Tự động chuyển ${verLabel}`);
  }
}

function advanceToNextParticipant(){
  const token = getOrCreateClientToken();
  fetch(`/api/next_participant?force_next=1&token=${encodeURIComponent(token)}`, { headers: { "ngrok-skip-browser-warning": "true" } })
    .then(r => r.json())
    .then(d => {
      const nextPid = d.participant_id || "P01";
      const nextNum = d.number || 1;
      localStorage.setItem("rideflow_participant_counter", String(nextNum));
      try {
        sessionStorage.setItem("rideflow_participant_assigned", nextPid);
      } catch(e){}
      localStorage.removeItem(STORE.current);
      applyParticipantId(nextPid, true);
      const verName = nextNum <= 20 ? "V1 (Chuẩn)" : "V2 (Tương thích / Thích ứng)";
      alert(`✓ Bắt đầu lượt thử nghiệm mới!\n• Mã người tham gia: ${nextPid}\n• Nhóm thứ tự: ${nextNum <= 20 ? "V1_FIRST" : "V2_FIRST"}\n• Phiên bản: ${verName}\n\nVui lòng điền thông tin đăng nhập thủ công.`);
      location.href = "index.html";
    })
    .catch(() => {
      let lastCounter = parseInt(localStorage.getItem("rideflow_participant_counter") || "0", 10);
      let nextNum = (lastCounter % 40) + 1;
      const nextPid = "P" + (nextNum < 10 ? "0" + nextNum : nextNum);
      localStorage.setItem("rideflow_participant_counter", String(nextNum));
      try {
        sessionStorage.setItem("rideflow_participant_assigned", nextPid);
      } catch(e){}
      localStorage.removeItem(STORE.current);
      applyParticipantId(nextPid, true);
      const verName = nextNum <= 20 ? "V1 (Chuẩn)" : "V2 (Tương thích / Thích ứng)";
      alert(`✓ Bắt đầu lượt thử nghiệm mới!\n• Mã người tham gia: ${nextPid}\n• Nhóm thứ tự: ${nextNum <= 20 ? "V1_FIRST" : "V2_FIRST"}\n• Phiên bản: ${verName}\n\nVui lòng điền thông tin đăng nhập thủ công.`);
      location.href = "index.html";
    });
}

function resetParticipantCounter(){
  if(!confirm("Bạn có chắc chắn muốn đặt lại bộ đếm về người tham gia đầu tiên (P01)?")) return;
  localStorage.setItem("rideflow_participant_counter", "0");
  try {
    sessionStorage.removeItem("rideflow_participant_assigned");
    sessionStorage.removeItem("rideflow_participant_token");
  } catch(e){}

  // Gửi lệnh reset lên máy chủ trung tâm
  try {
    fetch("/api/reset_counter", { headers: { "ngrok-skip-browser-warning": "true" } }).catch(()=>{});
  } catch(e){}

  // Đăng xuất nếu là tài khoản người tham gia để điền thủ công
  const currentUser = getCurrentUser();
  if(currentUser && currentUser.role !== "admin"){
    localStorage.removeItem(STORE.current);
  }

  applyParticipantId("P01", true);
  alert("✓ Đã đặt lại bộ đếm về P01 (Phiên bản V1). Vui lòng điền thông tin đăng nhập thủ công.");
  location.href = "index.html";
}

function quickLoginAsCurrentParticipant(){
  const cfg = getExperimentConfig();
  const pid = cfg.participantId || "P01";
  const num = parseInt(pid.replace(/\D/g, ''), 10) || 1;
  const pStr = num < 10 ? `0${num}` : `${num}`;
  const email = `p${pStr}@rideflow.com`;
  
  const users = getUsersList();
  let user = users.find(u => (u.email || "").toLowerCase() === email);
  if(!user){
    user = {
      name: `Người tham gia ${pid}`,
      email: email,
      password: "123456",
      role: "user"
    };
    users.push(user);
    setJSON(STORE.users, users);
  }
  
  setJSON(STORE.current, user);
  applyParticipantId(pid, true);
  location.href = "booking.html";
}

function getExperimentConfig(){







  return getJSON(STORE.experimentSession, {







    participantId: "P01",







    orderGroup: "V1_FIRST", // "V1_FIRST" (V1 -> V2) or "V2_FIRST" (V2 -> V1)







    sessionId: "",







    taskStartTime: null,







    taskClicks: 0,







    taskErrors: 0,







    blockedAttempts: 0,







    guidanceCount: 0,







    fareViewed: false







  });







}







function setExperimentConfig(cfg){







  setJSON(STORE.experimentSession, cfg);







}







function getOrCreateSessionId(){







  const cfg = getExperimentConfig();







  if(!cfg.sessionId){







    const ver = getInterfaceVersion();







    cfg.sessionId = `SESS_${cfg.participantId || "P01"}_${ver}_${Date.now()}`;







    cfg.taskStartTime = Date.now();







    cfg.taskClicks = 0;







    cfg.taskErrors = 0;







    cfg.blockedAttempts = 0;







    cfg.guidanceCount = 0;







    cfg.fareViewed = false;







    setExperimentConfig(cfg);







  }







  return cfg.sessionId;







}







function resetSessionForNewRun(newParticipantId, newOrderGroup, newVersion){







  const cfg = getExperimentConfig();







  if(newParticipantId) cfg.participantId = newParticipantId.trim();







  if(newOrderGroup) cfg.orderGroup = newOrderGroup;







  if(newVersion) localStorage.setItem("rideflow_interface_version", newVersion);







  const ver = newVersion || getInterfaceVersion();







  cfg.sessionId = `SESS_${cfg.participantId || "P01"}_${ver}_${Date.now()}`;







  cfg.taskStartTime = Date.now();







  cfg.taskClicks = 0;







  cfg.taskErrors = 0;







  cfg.blockedAttempts = 0;







  cfg.guidanceCount = 0;







  cfg.fareViewed = false;







  setExperimentConfig(cfg);







  return cfg.sessionId;







}















// ISS-01, ISS-02 & ISS-07: Standardized Event Logging with Scientific Codebook







function logEvent(event, isError=false, errorType="", details=null, category="USER_ACTION", isBlocked=false){







  const user = getCurrent();







  const logs = getJSON(STORE.logs, []);







  const version = getInterfaceVersion();







  const cfg = getExperimentConfig();







  const sessId = cfg.sessionId || getOrCreateSessionId();







  const elapsed = cfg.taskStartTime ? (Date.now() - cfg.taskStartTime) : 0;















  if (isError) {







    cfg.taskErrors = (cfg.taskErrors || 0) + 1;







    setExperimentConfig(cfg);







  }







  if (isBlocked) {







    cfg.blockedAttempts = (cfg.blockedAttempts || 0) + 1;







    setExperimentConfig(cfg);







  }















  const logEntry = {







    session_id: sessId,







    participant_id: cfg.participantId || user?.email || "P01",







    order_group: cfg.orderGroup || "V1_FIRST",







    task_id: "TASK_EXP_01",







    version: version,







    category: category,







    event: event,







    timestamp: new Date().toISOString(),







    duration_from_start_ms: elapsed,







    is_error: isError,







    error_type: errorType,







    is_blocked: isBlocked,







    details: details || undefined







  };















  logs.push(logEntry);
  try { queueLogForServer(logEntry); } catch(e){}







  if(logs.length > 5000) logs.shift();







  setJSON(STORE.logs, logs);







}















// ISS-02: Measurement Validity - Separate Blocked Attempts from actual Task Errors







function logBlockedAttempt(actionName, reason){







  logEvent(`blocked_${actionName}`, false, "", { blocked_action: actionName, reason: reason }, "BLOCKED_ATTEMPT", true);







}















// ISS-07: Record Guidance Events accurately







function logGuidanceEvent(guidanceType, details){







  const cfg = getExperimentConfig();







  cfg.guidanceCount = (cfg.guidanceCount || 0) + 1;







  setExperimentConfig(cfg);







  logEvent("guidance_displayed", false, "", { type: guidanceType, ...details }, "GUIDANCE", false);







}















// ISS-06: Bảo mật xóa dữ liệu nghiên cứu







function clearResearchData(){







  const code = prompt("CẢNH BÁO: Thao tác này sẽ xóa toàn bộ nhật ký sự kiện và tóm tắt phiên thử nghiệm!\nNhập 'an31072006' hoặc 'CLEAR' để xác nhận:");







  if (code === "an31072006" || code === "admin123" || code === "CLEAR") {







    localStorage.removeItem(STORE.logs);







    localStorage.removeItem(STORE.trips);







    localStorage.removeItem(STORE.favorites);







    localStorage.removeItem(STORE.sessionSummaries);
    localStorage.removeItem(STORE.participantCounter);
    try { sessionStorage.removeItem("rideflow_participant_assigned"); } catch(e){}







    location.reload();







  } else if (code !== null) {







    alert("Mã xác nhận không đúng. Dữ liệu được bảo toàn.");







  }







}















// Module tự động ghi vết toàn bộ thao tác người dùng (User Action Tracker)







const UserTracker = {







  initialized: false,







  init() {







    if (this.initialized) return;







    this.initialized = true;















    // 1. Ghi nhận khi mở / đổi trang







    const currentPage = window.location.pathname.split("/").pop() || "index.html";







    logEvent(`page_view_${currentPage}`, false, "", { page: currentPage, title: document.title });















    // 2. Tự động ghi lại MỌI CÚ NHẤP CHUỘT (Click) chi tiết: người dùng bấm vào đâu, nút nào, bao nhiêu lần (ISS-07)







    document.addEventListener("click", (e) => {







      const el = e.target;







      if (!el) return;







      if (el.getAttribute("onclick")?.includes("clearResearchData")) return;















      const cfg = getExperimentConfig();







      cfg.taskClicks = (cfg.taskClicks || 0) + 1;







      setExperimentConfig(cfg);















      const interactive = el.closest("button, a, input, select, textarea, [role='button'], .clickable, .card, .vehicle, .address-choice, .preset-location-btn, .faq details summary");







      let actionDesc = "";







      let tag = el.tagName.toLowerCase();







      let isMisclick = false;















      if (interactive) {







        tag = interactive.tagName.toLowerCase();







        const id = interactive.id ? `#${interactive.id}` : "";







        const text = (interactive.innerText || interactive.value || interactive.getAttribute("aria-label") || interactive.title || interactive.placeholder || "").trim().replace(/\s+/g, " ").slice(0, 45);







        actionDesc = id ? `${id} ${text ? `(${text})` : ''}` : (text ? `[${text}]` : `<${tag}>`);







        







        // Kiểm tra nếu bấm vào nút đang bị vô hiệu hóa







        if (interactive.disabled || interactive.classList.contains("disabled")) {







          logBlockedAttempt(actionDesc, "Người dùng nhấp vào phần tử đang bị khóa / vô hiệu hóa");







          return;







        }







      } else {







        isMisclick = true;







        actionDesc = `Vùng trống ngoài nút (<${tag}> .${(el.className||'').toString().slice(0,25)})`;







      }















      logEvent(isMisclick ? "click_misclick_empty" : `click_${tag}`, false, "", {







        target: actionDesc,







        tag: tag,







        is_misclick: isMisclick,







        element_id: (interactive || el).id || undefined,







        click_number: cfg.taskClicks







      }, isMisclick ? "MISCLICK" : "USER_ACTION");







    }, true);















    // 3. Tự động ghi lại thay đổi nhập liệu (Change/Input)







    document.addEventListener("change", (e) => {







      const target = e.target;







      if (!target || !["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName)) return;







      const isPassword = target.type === "password";







      const field = target.id || target.name || target.placeholder || "field";







      const value = isPassword ? "******" : String(target.value || "").slice(0, 60);















      logEvent(`change_${field}`, false, "", {







        field: field,







        type: target.type,







        value: value







      });







    }, true);















    // 4. Bắt lỗi JavaScript runtime







    window.addEventListener("error", (e) => {







      logEvent("js_runtime_error", true, "runtime_exception", {







        message: e.message,







        filename: e.filename?.split("/").pop(),







        lineno: e.lineno







      });







    });







  }







};















if (typeof document !== "undefined") {







  if (document.readyState === "loading") {







    document.addEventListener("DOMContentLoaded", () => UserTracker.init());







  } else {







    UserTracker.init();







  }







}















function nav(active,user){







  const ver = getInterfaceVersion();







  const cfg = getExperimentConfig();







  const userTrips = getJSON(STORE.trips, []).filter(t => t.user === user.email);







  const userFavs = getJSON(STORE.favorites, []);







  return `<header class="topbar">







    <a class="brand" href="${user.role==="admin"?"research.html":"booking.html"}">







      <span class="brand-mark">R</span>







      <div class="brand-text">







        <span style="font-weight:800;font-size:18px;">RideFlow</span>







        <span class="brand-sub" style="font-size:11px;color:var(--text-secondary);font-weight:600;">CRP Research Prototype</span>







      </div>







    </a>







    <nav class="nav">







      ${user.role==="admin"







        ? `<a class="${active==="research"?"active":""}" href="research.html"><span>📊</span> Bảng nghiên cứu</a>







           <a class="${active==="audit"?"active":""} nav-audit-link" href="audit.html"><span>📁</span> Hồ sơ lưu vết</a>

          <a class="${active==="help"?"active":""}" href="help.html"><span>❓</span> Hỗ trợ</a>`







        : `<a class="${active==="booking"||active==="home"?"active":""}" href="booking.html"><span>🚕</span> Đặt xe thử nghiệm</a>







          <a class="${active==="trips"?"active":""}" href="trips.html"><span>🧾</span> Lịch sử chuyến</a>







          <a class="${active==="offers"?"active":""}" href="offers.html"><span>🎁</span> Ưu đãi</a>







          <a class="${active==="profile"?"active":""}" href="profile.html"><span>👤</span> Tài khoản</a>

          <a class="${active==="help"?"active":""}" href="help.html"><span>❓</span> Hỗ trợ</a>`}







    </nav>







    <div class="user-area">







      <!-- Dropdown chuyển đổi Version -->







      <div class="version-switcher-pill" title="Chuyển đổi phiên bản nghiên cứu">







        <span class="version-switcher-dot ${ver==="v2"?"dot-adaptive":"dot-standard"}"></span>







        <span class="version-switcher-label">Phiên bản:</span>







        <select class="version-switcher-select" onchange="setInterfaceVersion(this.value)" aria-label="Chọn phiên bản giao diện">







          <option value="v1" ${ver==="v1"?"selected":""}>V1 — Chuẩn</option>







          <option value="v2" ${ver==="v2"?"selected":""}>V2 — Thích ứng</option>







        </select>







      </div>















      <button class="btn btn-ghost btn-sm btn-ethics-top" onclick="checkEthicsConsentModal(true)" title="Xem bản cam kết đạo đức nghiên cứu">⚖️ <span class="ethics-btn-label">Đạo đức</span></button>







      <span class="status-chip">${user.role==="admin"?"Quản trị viên":"Người tham gia"}</span>















      <!-- Cụm Avatar + Popup xem thông tin người dùng (Phương án 2) -->







      <div class="user-profile-wrapper" id="userProfileWrapper">







        <button type="button" class="user-meta user-meta-trigger" onclick="toggleUserProfileDropdown(event)" aria-haspopup="true" aria-expanded="false" title="Nhấn để xem thông tin người dùng (${escapeHTML(user.name)})">







          <span class="user-name-label">${escapeHTML(user.name)}</span>







          <div class="avatar">${initials(user.name)}</div>







          <svg class="dropdown-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>







        </button>















        <div class="user-profile-dropdown" id="userProfileDropdown" style="display:none;" onclick="event.stopPropagation()">







          <div class="upd-header">







            <div class="upd-avatar">${initials(user.name)}</div>







            <div class="upd-user-info">







              <div class="upd-name" title="${escapeHTML(user.name)}">${escapeHTML(user.name)}</div>







              <div class="upd-email" title="${escapeHTML(user.email)}">${escapeHTML(user.email)}</div>







              <div class="upd-badges">







                <span class="upd-badge upd-badge-role">${user.role==="admin"?"Quản trị viên":"Người tham gia"}</span>







                <span class="upd-badge upd-badge-ver">${ver.toUpperCase()} — ${ver==="v2"?"Thích ứng":"Chuẩn"}</span>







              </div>







            </div>







          </div>















          <div class="upd-meta-grid">







            <div class="upd-meta-item">







              <span class="upd-meta-label">Mã nghiệm viên</span>







              <span class="upd-meta-val">👤 ${escapeHTML(cfg.participantId || "P01")}</span>







            </div>







            <div class="upd-meta-item">







              <span class="upd-meta-label">Nhóm kịch bản</span>







              <span class="upd-meta-val">🏷️ ${escapeHTML(cfg.orderGroup || "V1_FIRST")}</span>







            </div>







            <div class="upd-meta-item">







              <span class="upd-meta-label">Chuyến đi đã đặt</span>







              <span class="upd-meta-val">🧾 ${userTrips.length} chuyến</span>







            </div>







            <div class="upd-meta-item">







              <span class="upd-meta-label">Tuyến đường lưu</span>







              <span class="upd-meta-val">⭐ ${userFavs.length} tuyến</span>







            </div>







          </div>















          <div class="upd-menu">







            <a href="profile.html" class="upd-menu-item">







              <span class="upd-icon">👤</span>







              <div class="upd-item-text">







                <strong>Hồ sơ & Tài khoản</strong>







                <small>Xem chi tiết và cài đặt thiết bị</small>







              </div>







            </a>







            <a href="trips.html" class="upd-menu-item">







              <span class="upd-icon">🧾</span>







              <div class="upd-item-text">







                <strong>Lịch sử chuyến đi</strong>







                <small>Kiểm tra danh sách cuốc xe đã đặt</small>







              </div>







            </a>







            ${user.role==="admin"?`







            <a href="research.html" class="upd-menu-item">







              <span class="upd-icon">📊</span>







              <div class="upd-item-text">







                <strong>Bảng nghiên cứu CRP</strong>







                <small>Quản lý dữ liệu & phiên thử nghiệm</small>







              </div>







            </a>







            <a href="audit.html" class="upd-menu-item">







              <span class="upd-icon">📁</span>







              <div class="upd-item-text">







                <strong>Hồ sơ lưu vết (Audit Log)</strong>







                <small>Xem nhật ký hành vi tương tác</small>







              </div>







            </a>`:""}







            <button type="button" class="upd-menu-item" onclick="resetParticipantCounter()" style="color:#dc2626;">
              <span class="upd-icon">🔄</span>
              <div class="upd-item-text">
                <strong>Đặt lại về P01</strong>
                <small>Reset số thứ tự người tham gia về lượt đầu</small>
              </div>
            </button>
            <button type="button" class="upd-menu-item upd-item-danger" onclick="logout()">







              <span class="upd-icon">🚪</span>







              <div class="upd-item-text">







                <strong>Đăng xuất</strong>







                <small>Kết thúc phiên làm việc</small>







              </div>







            </button>







          </div>







        </div>







      </div>















      <button class="btn btn-ghost btn-sm" onclick="logout()">Đăng xuất</button>







    </div>







  </header>`;







}

















function mobileBottomNav(active, user){

  if (!user) return "";

  const isAdmin = user.role === "admin";

  if (isAdmin) {

    return `<nav class="mobile-bottom-nav" aria-label="Thanh điều hướng di động">

      <a href="research.html" class="mb-nav-item ${active==='research'?'active':''}">

        <span class="mb-icon">📊</span>

        <span class="mb-label">Nghiên cứu</span>

      </a>

      <a href="audit.html" class="mb-nav-item ${active==='audit'?'active':''}">

        <span class="mb-icon">📁</span>

        <span class="mb-label">Lưu vết</span>

      </a>

      <a href="help.html" class="mb-nav-item ${active==='help'?'active':''}">

        <span class="mb-icon">❓</span>

        <span class="mb-label">Hỗ trợ</span>

      </a>

      <a href="profile.html" class="mb-nav-item ${active==='profile'?'active':''}">

        <span class="mb-icon">👤</span>

        <span class="mb-label">Tài khoản</span>

      </a>

    </nav>`;

  }

  return `<nav class="mobile-bottom-nav" aria-label="Thanh điều hướng di động">

    <a href="booking.html" class="mb-nav-item ${active==='booking'||active==='home'?'active':''}">

      <span class="mb-icon">🚕</span>

      <span class="mb-label">Đặt xe</span>

    </a>

    <a href="trips.html" class="mb-nav-item ${active==='trips'?'active':''}">

      <span class="mb-icon">🧾</span>

      <span class="mb-label">Chuyến đi</span>

    </a>

    <a href="offers.html" class="mb-nav-item ${active==='offers'?'active':''}">

      <span class="mb-icon">🎁</span>

      <span class="mb-label">Ưu đãi</span>

    </a>

    <a href="help.html" class="mb-nav-item ${active==='help'?'active':''}">

      <span class="mb-icon">❓</span>

      <span class="mb-label">Hỗ trợ</span>

    </a>

    <a href="profile.html" class="mb-nav-item ${active==='profile'?'active':''}">

      <span class="mb-icon">👤</span>

      <span class="mb-label">Tài khoản</span>

    </a>

  </nav>`;

}



function toggleUserProfileDropdown(event){







  if(event){







    event.stopPropagation();







  }







  const dropdown = document.getElementById("userProfileDropdown");







  const trigger = document.querySelector(".user-meta-trigger");







  if(!dropdown) return;







  const isHidden = dropdown.style.display === "none" || !dropdown.style.display;







  if(isHidden){







    dropdown.style.display = "block";







    if(trigger) trigger.setAttribute("aria-expanded", "true");







  } else {







    dropdown.style.display = "none";







    if(trigger) trigger.setAttribute("aria-expanded", "false");







  }







}















// Global click-outside & ESC listener for user profile popover







if(typeof window !== "undefined" && !window.__userProfileDropdownInit){







  

// Cuon ngang dai dieu huong (.nav) muot ma bang con lan chuot

if (typeof window !== 'undefined' && !window.__navWheelScrollInit) {

  window.__navWheelScrollInit = true;

  document.addEventListener('wheel', function(e) {

    const nav = e.target.closest('.nav');

    if (nav && nav.scrollWidth > nav.clientWidth) {

      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {

        e.preventDefault();

        nav.scrollLeft += e.deltaY;

      }

    }

  }, { passive: false });

}

window.__userProfileDropdownInit = true;







  document.addEventListener("click", function(e){







    const dropdown = document.getElementById("userProfileDropdown");







    const wrapper = document.getElementById("userProfileWrapper");







    if(dropdown && dropdown.style.display === "block"){







      if(wrapper && !wrapper.contains(e.target)){







        dropdown.style.display = "none";







        const trigger = document.querySelector(".user-meta-trigger");







        if(trigger) trigger.setAttribute("aria-expanded", "false");







      }







    }







  });







  document.addEventListener("keydown", function(e){







    if(e.key === "Escape"){







      const dropdown = document.getElementById("userProfileDropdown");







      if(dropdown && dropdown.style.display === "block"){







        dropdown.style.display = "none";







        const trigger = document.querySelector(".user-meta-trigger");







        if(trigger) trigger.setAttribute("aria-expanded", "false");







      }







    }







  });







}















function renderApp(page){







  const user=requireLogin((page==="research"||page==="audit")?"admin":null); if(!user)return;







  const app=document.getElementById("app");







  const body=page==="home"?homePage(user):page==="booking"?bookingPage(user):page==="trips"?tripsPage(user):page==="offers"?offersPage():page==="profile"?profilePage(user):page==="help"?helpPage(user):page==="audit"?auditPage(user):researchPage(user);







  app.innerHTML=nav(page,user)+body+`<div class="footer">RideFlow • Trải nghiệm thử nghiệm • Không xử lý giao dịch thực tế</div>`+mobileBottomNav(page,user);







  if(page==="home")initHomeLocation(false);







  if(page==="booking") initBooking();







  if(page==="profile") initProfile();







  if(page==="research") initResearch();







  if(page==="audit") initAuditPage();



  if(page==="help") initHelp(user);

  initFloatingAIChat();







}















function homePage(user){







  const trips=getJSON(STORE.trips,[]).filter(t=>t.user===user.email);







  const favoriteRoutes=getJSON(STORE.favorites,[







    {from:"Điểm A", to:"Điểm B", label:"Tuyến đường mẫu"},







    {from:"Cổng trường", to:"Trung tâm thành phố", label:"Tuyến buổi chiều"}







  ]);







  const latestTrip=trips[0];







  return `<main class="page">







    <section class="hero">







      <div>







        <span class="eyebrow" style="color:#b9c8ff">Di chuyển dễ dàng mỗi ngày</span>







        <h1>Chuyến đi tiếp theo bắt đầu từ đây.</h1>







        <p>Chọn điểm đón, điểm đến, thời gian và phương thức thanh toán chỉ với vài bước đơn giản.</p>







        <div class="hero-actions">







          <a class="btn btn-primary" href="booking.html">Đặt xe ngay</a>







          <a class="btn btn-secondary" href="help.html">Trung tâm hỗ trợ</a>







        </div>







      </div>







      <div class="hero-side">







        <div class="hero-card">







          <small>Tổng số chuyến</small>







          <strong>${trips.length}</strong>







          <small>${latestTrip ? `Mới nhất: ${escapeHTML(latestTrip.pickup)} → ${escapeHTML(latestTrip.destination)}` : "Chưa có chuyến đi nào"}</small>







        </div>







      </div>







    </section>















    <section class="card home-location-card" aria-live="polite">







      <div class="home-location-icon" aria-hidden="true">◎</div>







      <div class="home-location-copy">







        <strong>Vị trí chính xác của bạn</strong>







        <span id="homeLocationStatus">Chưa bật định vị</span>







        <small id="homeLocationDetail">Chọn “Xác định vị trí của tôi” nếu bạn muốn chia sẻ vị trí của thiết bị.</small>







      </div>







      <button id="homeLocationRetry" class="btn btn-secondary" type="button" onclick="initHomeLocation(true)">Xác định vị trí của tôi</button>







    </section>















    <div class="grid grid-3">







      <div class="card feature"><div class="icon-box">1</div><div><h3>Đặt xe linh hoạt</h3><p>Nhập bất kỳ điểm đón và điểm đến nào bạn mong muốn.</p></div></div>







      <div class="card feature"><div class="icon-box">2</div><div><h3>Thanh toán dễ dàng</h3><p>Trả tiền mặt cho tài xế hoặc quét mã QR chuyển khoản.</p></div></div>







      <div class="card feature"><div class="icon-box">3</div><div><h3>Theo dõi chuyến đi</h3><p>Xem các chuyến xe sắp tới và lịch sử di chuyển tại một nơi.</p></div></div>







    </div>















    <div class="home-panels" style="margin-top:18px">







      <div class="card content-panel">







        <div class="panel-head"><h3>Tổng quan</h3><span class="pill">Tài khoản</span></div>







        <div class="mini-metrics">







          <div><span>Chuyến đi</span><strong>${trips.length}</strong></div>







          <div><span>Tuyến đã lưu</span><strong>${favoriteRoutes.length}</strong></div>







        </div>







      </div>







      <div class="card content-panel">







        <div class="panel-head"><h3>Tuyến thường đi</h3><span class="pill">Gợi ý</span></div>







        <div class="chip-row">${favoriteRoutes.slice(0,3).map(route=>`<span class="chip">${escapeHTML(route.from)} → ${escapeHTML(route.to)}</span>`).join("") || "<span class='muted'>Chưa có tuyến đường lưu nào.</span>"}</div>







      </div>







      <div class="card content-panel">







        <div class="panel-head"><h3>Ưu đãi cho bạn</h3><span class="pill">Khám phá</span></div>







        <p class="muted" style="margin:0;line-height:1.7">Khám phá các mã giảm giá trong mục Ưu đãi và áp dụng cho chuyến đi tiếp theo.</p>







      </div>







    </div>















    <div class="action-band">







      <div>







        <h3>Bạn muốn đi đâu hôm nay?</h3>







        <p>Đặt chuyến xe và lựa chọn hình thức thanh toán thuận tiện nhất.</p>







      </div>







      <div class="quick-actions">







        <a class="btn btn-primary" href="booking.html">Đặt xe ngay</a>







        <a class="btn btn-secondary" href="offers.html">Xem ưu đãi</a>







      </div>







    </div>







  </main>`;







}















function readSessionLocation(){







  try{return JSON.parse(sessionStorage.getItem(LOCATION_SESSION_KEY)||"null")}catch{return null}







}







function saveSessionLocation(location){







  try{sessionStorage.setItem(LOCATION_SESSION_KEY,JSON.stringify(location))}catch{}







}







function isRecentSessionLocation(location){







  return location?.status==="ready"&&Date.now()-location.capturedAt<LOCATION_MAX_AGE_MS;







}







function locationFailureMessage(error){







  if(error.code===1)return "Quyền truy cập vị trí đã bị từ chối. Bạn vẫn có thể tìm kiếm địa chỉ.";







  if(error.code===2)return "Thiết bị không thể xác định vị trí. Vui lòng kiểm tra dịch vụ định vị hoặc tìm kiếm thủ công.";







  if(error.code===3)return "Yêu cầu vị trí quá thời gian chờ. Vui lòng thử lại hoặc tìm kiếm địa chỉ.";







  return error.message||"Không thể lấy vị trí. Vui lòng tìm kiếm địa chỉ.";







}







function getBestDevicePosition(forceRefresh=false){

  return new Promise((resolve,reject)=>{

    if(!navigator.geolocation){

      reject(new Error("Trình duyệt này không hỗ trợ định vị thiết bị."));

      return;

    }

    let bestPosition=null;

    let watchId=null;

    let timeoutId=null;

    let settled=false;

    let updateCount=0;

    const t0=performance.now();



    const finish=(position,error)=>{

      if(settled)return;

      settled=true;

      const elapsed=(performance.now()-t0).toFixed(0);

      if(timeoutId!==null)clearTimeout(timeoutId);

      if(watchId!==null){

        try{ navigator.geolocation.clearWatch(watchId); }catch(e){}

      }

      if(position){

        console.log(`%c[⏱ GPS] Định vị thiết bị thành công trong ${elapsed} ms (độ chính xác ±${Math.round(position.coords.accuracy)}m)`, "color:#4CAF50;font-weight:bold");

        resolve(position);

      }else{

        console.warn(`%c[⏱ GPS] Định vị thiết bị thất bại trong ${elapsed} ms:`, error?.message||error);

        reject(error);

      }

    };



    // Timeout an toàn 12s

    timeoutId=setTimeout(()=>{

      if(bestPosition){

        finish(bestPosition);

      } else {

        // Thử dự phòng nhanh qua network/cell tower

        try{

          navigator.geolocation.getCurrentPosition(

            pos => finish(pos),

            err => finish(null, err || new Error("Yêu cầu vị trí quá thời gian chờ.")),

            {enableHighAccuracy: false, timeout: 5000, maximumAge: forceRefresh ? 0 : 30000}

          );

        }catch(e){

          finish(null, e);

        }

      }

    }, 10000);



    const geoOptions = {

      enableHighAccuracy: true,

      timeout: 8000,

      maximumAge: forceRefresh ? 0 : 10000

    };



    try {

      watchId = navigator.geolocation.watchPosition(

        position => {

          updateCount++;

          if(!bestPosition || position.coords.accuracy < bestPosition.coords.accuracy){

            bestPosition = position;

          }

          if(position.coords.accuracy <= 150){

            finish(bestPosition);

            return;

          }

          setTimeout(()=>{

            if(bestPosition) finish(bestPosition);

          }, 1000);

        },

        error => {

          console.warn("[GPS] watchPosition failed, fallback to standard accuracy:", error?.message);

          navigator.geolocation.getCurrentPosition(

            pos => finish(pos),

            err => finish(bestPosition, err),

            {enableHighAccuracy: false, timeout: 6000, maximumAge: forceRefresh ? 0 : 30000}

          );

        },

        geoOptions

      );

    } catch(err) {

      finish(bestPosition, err);

    }

  });

}







function getDeviceLocation(forceRefresh=false){

  if(forceRefresh){

    try{ sessionStorage.removeItem(LOCATION_SESSION_KEY); }catch(e){}

  }

  return new Promise((resolve,reject)=>{

    const t0=performance.now();

    console.log(`%c[⏱ LOCATION] getDeviceLocation START (force=${forceRefresh})`, "color:#2196F3;font-weight:bold");

    getBestDevicePosition(forceRefresh).then(async position=>{







      const gpsElapsed=(performance.now()-t0).toFixed(0);







      const {latitude,longitude,accuracy}=position.coords;







      console.log(`%c[⏱ LOCATION] GPS acquired in ${gpsElapsed} ms — now starting reverse geocoding…`, "color:#FF9800;font-weight:bold");







      let place;







      let addressLookupFailed=false;







      const reverseController=new AbortController();







      const reverseTimeout=setTimeout(()=>reverseController.abort(),12000);







      const tReverse=performance.now();







      try{place=await addressProvider.reverse(latitude,longitude,reverseController.signal)}







      catch{addressLookupFailed=true}







      finally{clearTimeout(reverseTimeout)}







      const reverseElapsed=(performance.now()-tReverse).toFixed(0);







      const totalElapsed=(performance.now()-t0).toFixed(0);







      if(addressLookupFailed){







        console.warn(`%c[⏱ LOCATION] Reverse geocoding FAILED after ${reverseElapsed} ms`, "color:#f44336;font-weight:bold");







      }else{







        console.log(`%c[⏱ LOCATION] Reverse geocoding DONE in ${reverseElapsed} ms`, "color:#4CAF50;font-weight:bold");







      }







      console.log(`%c[⏱ LOCATION] getDeviceLocation TOTAL: ${totalElapsed} ms (GPS: ${gpsElapsed} ms + Reverse: ${reverseElapsed} ms)`, "color:#9C27B0;font-weight:bold");







      place = place || {

        title: `Điểm GPS (${latitude.toFixed(6)}, ${longitude.toFixed(6)})`,

        label: `Điểm GPS (${latitude.toFixed(6)}, ${longitude.toFixed(6)})`,

        streetAddress: addressLookupFailed ? "Xác nhận điểm GPS trên bản đồ" : "Điểm GPS thực tế",

        detail: addressLookupFailed ? "Không lấy được địa chỉ đường · xác nhận điểm GPS trên bản đồ" : "Điểm GPS thực tế",

        coordinates: [longitude, latitude],

        province: ""

      };

      place.coordinates = [longitude, latitude];

      place.accuracy = accuracy;



      const title = place.title || (place.label ? place.label.split(",")[0].trim() : "Điểm đón");

      const streetAddr = place.streetAddress || place.detail || "";

      const gpsString = `GPS ${latitude.toFixed(6)}, ${longitude.toFixed(6)} (±${Math.max(1, Math.round(accuracy))}m)`;



      // Tạo dòng chi tiết rõ ràng: Tuyến đường / Phường Quận · Tọa độ GPS chính xác

      const detailParts = [];

      if(streetAddr && streetAddr !== title) detailParts.push(streetAddr);

      detailParts.push(gpsString);

      place.detail = detailParts.join(" · ");







      const location={status:"ready",place,accuracy,capturedAt:Date.now()};







      saveSessionLocation(location);







      resolve(location);







    }).catch(error=>{







      const elapsed=(performance.now()-t0).toFixed(0);







      console.warn(`%c[⏱ LOCATION] getDeviceLocation FAILED in ${elapsed} ms — ${error?.message||error}`, "color:#f44336;font-weight:bold");







      reject(error);







    });







  });







}







function provinceFromPlace(place){







  return place?.province||place?.city||place?.detail?.split(",").at(-2)?.trim()||"";







}







function normalizeProvinceName(value){







  return normalizeAddressText(value).replace(/^(?:tinh|thanh pho|province|city)\s+/,"").trim();







}







let homeLocationRequest=null;







async function initHomeLocation(force=false){







  const status=document.getElementById("homeLocationStatus");







  if(!status)return;







  const detail=document.getElementById("homeLocationDetail");







  const button=document.getElementById("homeLocationRetry");







  const cached=readSessionLocation();







  if(!force&&isRecentSessionLocation(cached)){







    showHomeLocation(cached);







    return;







  }







  if(!force&&cached?.status==="unavailable"){







    status.textContent="Chưa xác nhận vị trí";







    detail.textContent=cached.message;







    return;







  }







  if(!force)return;







  if(homeLocationRequest)return;







  status.textContent="Đang yêu cầu vị trí thiết bị…";







  detail.textContent="Cho phép quyền truy cập vị trí trong trình duyệt để nhận diện tỉnh/thành phố của bạn.";







  button.disabled=true;







  homeLocationRequest=getDeviceLocation();







  try{







    const location=await homeLocationRequest;







    showHomeLocation(location);







  }catch(error){







    const message=locationFailureMessage(error);







    status.textContent="Chưa xác nhận vị trí";







    detail.textContent=message;







    saveSessionLocation({status:"unavailable",message});







  }finally{







    homeLocationRequest=null;







    button.disabled=false;







  }







}







function showHomeLocation(location){







  const status=document.getElementById("homeLocationStatus");







  const detail=document.getElementById("homeLocationDetail");







  if(!status||!detail)return;







  const province=provinceFromPlace(location.place);







  const coordinates=location.place.coordinates;







  const coordinateLabel=Array.isArray(coordinates)&&coordinates.length>=2







    ?`GPS ${coordinates[1].toFixed(6)}, ${coordinates[0].toFixed(6)} · `







    :"";







  status.textContent=`Vị trí hiện tại: ${location.place.label}`;







  detail.textContent=`${province?`Tại ${province} · `:""}${coordinateLabel}độ chính xác ±${Math.max(1,Math.round(location.accuracy))} m`;







}















function bookingPage(user = getCurrent()){







  return `<main class="page booking-page">







    <div class="page-title">







      <div>







        <span class="eyebrow" style="color:var(--brand-primary);margin-bottom:6px">Dịch vụ di chuyển</span>







        <h1>Đặt xe chuyến đi</h1>







        <p>Chọn lộ trình, thời gian và phương tiện phù hợp với nhu cầu của bạn.</p>







      </div>







    </div>







    <div class="crp-notice-banner" style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:var(--radius-md);padding:12px 20px;margin-bottom:20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;font-size:13.5px;">







      <div><strong style="color:#1e40af;">🔬 RideFlow:</strong> Chọn Điểm đón và Điểm đến chính xác theo bản đồ thời gian thực.</div>







      ${user && user.role==="admin" ? `<a href="audit.html" class="btn btn-secondary btn-sm" style="text-decoration:none;font-weight:700;display:inline-flex;align-items:center;gap:6px;background:#ffffff;color:#1e40af;border:1px solid #bfdbfe;">📁 Mở Hồ sơ Lưu vết & Trajectory ➔</a>` : ""}







    </div>







    <div class="booking-layout">







      <section>







        <div id="adaptiveGuidanceBanner" class="adaptive-guidance-card" role="status" aria-live="polite">







          <span class="adaptive-guidance-icon" id="adaptiveGuidanceIcon">💡</span>







          <div class="adaptive-guidance-text" id="adaptiveGuidanceText">







            <strong id="adaptiveGuidanceTitle">Hướng dẫn từng bước</strong>







            <span id="adaptiveGuidanceMsg">Vui lòng chọn điểm đón của bạn để bắt đầu.</span>







          </div>







        </div>







        <div class="steps" id="stepBar" style="display:none">${[1,2,3,4,5,6,7].map((x,i)=>`<div class="step" id="bar${i}"></div>`).join("")}</div>







        <div id="bookingCard" class="card booking-card">







          <div class="booking-section" data-step="0" id="sectionStep0">







            <h2>Điểm đón</h2><p class="muted">Địa chỉ đón bạn.</p>







            <button id="pickupAddressButton" class="address-choice" type="button" onclick="openAddressPicker('pickup')" aria-label="Tìm kiếm và chọn điểm đón">







              <span class="address-pin pickup-pin">📍</span><span class="address-choice-copy"><small>Điểm đón</small><strong id="pickupAddressText">Chọn điểm đón</strong><small id="pickupAddressDetail" class="address-choice-detail"></small></span><span class="address-choice-arrow">›</span>







            </button>







          </div>







          <div class="booking-section" data-step="1" id="sectionStep1">







            <h2>Điểm đến</h2><p class="muted">Địa chỉ điểm đến của bạn.</p>







            <button id="destinationAddressButton" class="address-choice" type="button" onclick="openAddressPicker('destination')" aria-label="Chọn điểm đến">







              <span class="address-pin destination-pin">🏁</span><span class="address-choice-copy"><small>Điểm đến</small><strong id="destinationAddressText">Chọn điểm đến</strong><small id="destinationAddressDetail" class="address-choice-detail"></small></span><span class="address-choice-arrow">›</span>







            </button>







          </div>















          <div class="booking-section" data-step="3" id="sectionStep3">







            <h2>Chọn phương tiện</h2><p class="muted">Chọn loại xe phù hợp (Yêu cầu thực nghiệm: Ô tô tiêu chuẩn - Standard car).</p>







            <p class="muted fare-note">Ước tính cước phí thực tế (Chuẩn Taxi điện Xanh SM): giá mở cửa 2 km đầu (30.000đ cho Ô tô, 13.000đ cho Xe máy), km tiếp theo tính chuẩn theo khoảng cách lộ trình thực tế (14.000đ/km cho Ô tô, 5.000đ/km cho Xe máy, có ưu đãi chặng dài).</p>







            <div class="vehicle-grid" style="margin-top:14px">${vehicles.map((v,i)=>`







              <div class="vehicle" data-vehicle="${v.name}" onclick="chooseVehicle(${i})">







                <div class="vehicle-info-wrap">







                  <div class="vehicle-icon-badge">${v.name==="Standard car"?"🚗":"🛵"}</div>







                  <div class="vehicle-copy">







                    <div class="vehicle-name">${vehicleLabel(v.name)}</div>







                    <small>${v.desc}</small>







                  </div>







                </div>







                <div class="vehicle-fare-wrap">







                  <strong id="vehicleFare${i}">Đang tính…</strong>







                </div>







              </div>`).join("")}







            </div>







            <!-- Nút xem chi tiết bảng giá cước (ISS-03 fare_viewed) -->







            <div style="margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;">







              <button type="button" class="btn btn-secondary btn-sm" onclick="viewFareBreakdownModal()">







                🔍 Xem chi tiết bảng tính giá cước (Fare Details)







              </button>







              <span id="fareViewedBadge" style="font-size:12px;color:#059669;font-weight:600;display:${bookingState.fareViewed?'inline-block':'none'};">✓ Đã kiểm tra chi tiết giá cước</span>







            </div>







          </div>







          <div class="booking-section" data-step="4" id="sectionStep4">







            <h2>Phương thức thanh toán</h2><p class="muted">Thanh toán bằng tiền mặt hoặc mã QR.</p>







            <div class="payment-options">







              <label class="payment-option"><input type="radio" name="paymentMethod" value="cash" checked onchange="choosePayment(this.value)"><span><strong>💵 Tiền mặt</strong><small>Trả trực tiếp cho tài xế</small></span></label>







              <label class="payment-option"><input type="radio" name="paymentMethod" value="qr" onchange="choosePayment(this.value)"><span><strong>▦ Mã QR</strong><small>Thanh toán bằng ứng dụng ngân hàng</small></span></label>







            </div>







            <div class="promo-entry"><label class="field-label" for="promoCodeInput">Mã ưu đãi</label><div><input id="promoCodeInput" placeholder="Nhập mã ưu đãi" autocomplete="off"><button class="btn btn-secondary" type="button" onclick="applyOffer()">Áp dụng</button></div><small id="promoMessage" class="muted">Thử RIDE10 hoặc HELORIDE.</small></div>







            <div id="qrPaymentPanel" class="qr-panel hidden">







              <div id="qrImageWrap" class="qr-image-wrap"><img src="${PAYMENT_QR_SRC}" alt="Mã QR thanh toán Vietcombank"></div>







              <label class="qr-upload">Sử dụng mã QR khác (tùy chọn)<input type="file" id="qrImageInput" accept="image/png,image/jpeg,image/webp" onchange="savePaymentQR(this)"></label>







              <small class="muted">Mã QR được hiển thị ở đây. Demo này không xác thực giao dịch thật.</small>







            </div>







          </div>







          <div class="booking-section" data-step="5" id="sectionStep5">







            <h2>Xác nhận đặt xe</h2>







            <p class="muted">Kiểm tra thông tin chuyến đi trước khi hoàn tất.</p>







            <div id="bookingSubmitError" class="message error hidden" style="margin-top:14px" role="alert"></div>







            <button class="btn btn-primary btn-full" style="margin-top:18px;font-size:16px;padding:14px" onclick="completeBooking()">Xác nhận đặt xe</button>







          </div>







        </div>







      </section>







      <aside class="card side-sticky">







        <div class="panel-head"><h3>Thông tin chuyến đi</h3><span class="pill">Ước tính</span></div>







        <div class="summary" style="margin-top:16px">







          <div class="summary-row"><span>Điểm đón</span><div class="summary-location"><strong id="sidePickup">—</strong><small id="sidePickupDetail" class="summary-location-detail"></small></div></div>







          <div class="summary-row"><span>Điểm đến</span><div class="summary-location"><strong id="sideDestination">—</strong><small id="sideDestinationDetail" class="summary-location-detail"></small></div></div>







          <div class="summary-row"><span>Quãng đường</span><strong id="sideDistance">—</strong></div>







          <div class="summary-row"><span>Ước tính</span><strong id="sideFare">—</strong></div>







          <div class="summary-row"><span>Thời gian đón</span><strong id="sideTime">—</strong></div>







          <div class="summary-row"><span>Phương tiện</span><strong id="sideVehicle">—</strong></div>







          <div class="summary-row"><span>Phương thức thanh toán</span><strong id="sidePayment">Tiền mặt</strong></div>







        </div>







        <div class="map-pick-controls" aria-label="Chọn vị trí muốn đặt trên bản đồ">







          <span>Chọn trên bản đồ:</span>







          <button id="mapPickPickup" class="map-pick-button active" type="button" onclick="selectMapMode('pickup')">Điểm đón</button>







          <button id="mapPickDestination" class="map-pick-button" type="button" onclick="selectMapMode('destination')">Điểm đến</button>







        </div>







        <div id="routeMap" class="route-map" role="application" aria-label="Bản đồ tương tác. Nhấp để chọn điểm đón hoặc điểm đến."></div>







        <small id="mapHelp" class="muted map-help">Chọn Điểm đón hoặc Điểm đến, sau đó nhấp vào bản đồ để đặt vị trí.</small>







        <a id="routeMapLink" class="route-map-link hidden" target="_blank" rel="noreferrer">Xem tuyến đường trên OpenStreetMap ↗</a>







      </aside>







    </div>







    <div id="addressPicker" class="address-picker hidden" aria-hidden="true">







      <section class="address-picker-panel" role="dialog" aria-modal="true" aria-labelledby="addressPickerTitle">







        <header class="address-picker-header">







          <button class="address-picker-back" type="button" onclick="closeAddressPicker()" aria-label="Quay lại đặt xe">‹</button>







          <div style="flex:1"><h2 id="addressPickerTitle">Chọn địa điểm</h2></div>







        </header>















        <div class="address-search-wrap">







          <span aria-hidden="true">⌕</span>







          <input id="addressSearch" type="text" enterkeyhint="search" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" aria-label="Tìm kiếm địa điểm hoặc địa chỉ" placeholder="Tìm địa điểm, ví dụ: Đại học Cần Thơ, Bến Ninh Kiều..." aria-controls="addressChoiceList">







          <button id="addressSearchClear" class="address-search-clear hidden" type="button" aria-label="Xóa tìm kiếm" onclick="clearAddressSearch()">×</button>







        </div>







        <button id="currentLocationButton" class="current-location-button" type="button" onclick="useCurrentLocation()"><span aria-hidden="true">◎</span><span><strong>Dùng vị trí hiện tại</strong><small>Nhắn vị trí hiện tại của bạn cho điểm đón</small></span></button>







        <p id="addressPickerStatus" class="address-picker-status" role="status"></p>







        <div id="addressChoiceList" class="address-choice-list" role="listbox" aria-label="Địa chỉ gợi ý"></div>







        <div class="address-footer-note">







          <small id="addressProviderNote" class="address-provider-note">Tìm kiếm bằng OpenStreetMap (Photon + Nominatim) · Dữ liệu bản đồ © OSM contributors</small>







        </div>







      </section>







    </div>







  </main>`;







}























function getNowTimeString(){







  const now = new Date();







  const hours = String(now.getHours()).padStart(2, '0');







  const minutes = String(now.getMinutes()).padStart(2, '0');







  return `${hours}:${minutes}`;







}















let bookingState={step:0,pickup:"",pickupProvince:"",pickupDetail:"",destination:"",destinationDetail:"",pickupCoords:null,destinationCoords:null,routeCoordinates:null,time:getNowTimeString(),vehicle:vehicles[0],payment:"cash",promoCode:"",discount:0,distanceKm:null,distanceIsApproximate:false,startedAt:null};







let addressResults=[];







let addressSearchTimer=null;







let addressSearchRequest=null;







let addressSearchToken=0;







let activeAddressType="pickup";







const nearbyPoiCache=new Map();







let routeRequest=null;







let routePromise=Promise.resolve();







let routeMapInstance=null;







let routeMapLayers={pickup:null,destination:null,route:null};







let mapSelection="pickup";







let lastMapBoundsKey="";







let adaptiveIdleTimer=null;







const ADAPTIVE_IDLE_DELAY_MS=15000; // 15s idle guidance















function initAdaptiveGuidanceListeners(){







  if(getInterfaceVersion() === "v1"){







    clearTimeout(adaptiveIdleTimer);







    return;







  }







  const resetTimer = () => resetAdaptiveIdleTimer();







  ["mousemove", "keydown", "click", "scroll", "touchstart"].forEach(evt => {







    window.addEventListener(evt, resetTimer, { passive: true });







  });







  resetAdaptiveIdleTimer();







}















function resetAdaptiveIdleTimer(){







  clearTimeout(adaptiveIdleTimer);







  adaptiveIdleTimer = setTimeout(() => triggerAdaptiveIdleGuidance(), ADAPTIVE_IDLE_DELAY_MS);







}















function showAdaptiveGuidance(type, title, message, pulseClass=""){







  const banner = document.getElementById("adaptiveGuidanceBanner");







  const iconEl = document.getElementById("adaptiveGuidanceIcon");







  const titleEl = document.getElementById("adaptiveGuidanceTitle");







  const msgEl = document.getElementById("adaptiveGuidanceMsg");







  if(!banner || !titleEl || !msgEl) return;















  banner.className = `adaptive-guidance-card ${pulseClass}`;







  titleEl.textContent = title;







  msgEl.innerHTML = message;







  







  if(type === "hint"){







    iconEl.textContent = "⚠️";







  } else if(type === "idle"){







    iconEl.textContent = "💬";







  } else if(type === "error"){







    iconEl.textContent = "❌";







  } else {







    iconEl.textContent = "💡";







  }















  // ISS-07: Tự động ghi nhận sự kiện Guidance được kích hoạt







  logGuidanceEvent(type, {







    title: title,







    message: String(message).replace(/<[^>]*>/g, '').slice(0, 100),







    pulseClass: pulseClass







  });







}















// 13.5 Guidance khi người dùng không thao tác







function triggerAdaptiveIdleGuidance(){







  if(document.body.getAttribute("data-page") !== "booking" && !document.getElementById("bookingCard")) return;







  







  // Dựa vào current state để đưa ra lời nhắc phù hợp







  if(!bookingState.pickup){







    showAdaptiveGuidance("idle", "Cần hỗ trợ?", "Need help? Select your pickup location to continue.", "idle-active");







    pulseElement("pickupAddressButton");







  } else if(!bookingState.destination){







    showAdaptiveGuidance("idle", "Cần hỗ trợ?", "Need help? Select your destination to calculate route and fare.", "idle-active");







    pulseElement("destinationAddressButton");







  } else if(!bookingState.vehicle){







    showAdaptiveGuidance("idle", "Cần hỗ trợ?", "Need help? Please choose a vehicle type for your ride.", "idle-active");







  } else {







    showAdaptiveGuidance("idle", "Cần hỗ trợ?", "All details are set! Click 'Xác nhận đặt xe' to complete.", "idle-active");







  }







}















function pulseElement(id){







  const el = document.getElementById(id);







  if(!el) return;







  el.classList.remove("shake-target");







  void el.offsetWidth;







  el.classList.add("shake-target");







  setTimeout(() => el.classList.remove("shake-target"), 600);







}















// 13.2 & 13.4 Chỉ kích hoạt action phù hợp & Cập nhật Adaptive UI State







function updateAdaptiveState(){







  const ver = getInterfaceVersion();







  const banner = document.getElementById("adaptiveGuidanceBanner");







  const sec0 = document.getElementById("sectionStep0");







  const sec1 = document.getElementById("sectionStep1");







  const sec2 = document.getElementById("sectionStep2");







  const sec3 = document.getElementById("sectionStep3");







  const sec4 = document.getElementById("sectionStep4");







  const sec5 = document.getElementById("sectionStep5");







  const allSections = [sec0, sec1, sec2, sec3, sec4, sec5];















  if(ver === "v1"){

    joyrideTeardown();

    if(banner) banner.style.display = "none";







    allSections.forEach(sec => {







      if(!sec) return;







      sec.classList.remove("section-disabled");







      sec.classList.remove("section-highlight");







    });







    clearTimeout(adaptiveIdleTimer);







    return;







  }















  if(banner) banner.style.display = "";















  let currentStep = 0;







  if(bookingState.pickup) currentStep = 1;







  if(bookingState.pickup && bookingState.destination) currentStep = 3;







  if(bookingState.pickup && bookingState.destination && bookingState.vehicle) currentStep = 4;















  if(sec1) sec1.classList.toggle("section-disabled", currentStep < 1);







  if(sec2) sec2.classList.toggle("section-disabled", false);







  if(sec3) sec3.classList.toggle("section-disabled", currentStep < 3);







  if(sec4) sec4.classList.toggle("section-disabled", currentStep < 3);







  if(sec5) sec5.classList.toggle("section-disabled", currentStep < 3);















  allSections.forEach((sec, idx) => {







    if(!sec) return;







    const isTarget = (idx === currentStep) || (currentStep >= 4 && (idx === 4 || idx === 5));







    sec.classList.toggle("section-highlight", isTarget);







  });















  if(banner && !banner.classList.contains("hint-active") && !banner.classList.contains("error-active")){







    if(currentStep === 0){







      showAdaptiveGuidance("info", "Bước 1 / 3", "Vui lòng chọn <strong>Điểm đón</strong> của bạn.");







    } else if(currentStep === 1){







      showAdaptiveGuidance("info", "Bước 2 / 3", "Đã chọn điểm đón. Tiếp theo, hãy chọn <strong>Điểm đến</strong>.");







    } else if(currentStep === 3){







      showAdaptiveGuidance("info", "Bước 3 / 3", "Thời gian đón: <strong>Ngay bây giờ</strong>. Vui lòng chọn <strong>Loại xe</strong> phù hợp.");







    } else {







      showAdaptiveGuidance("info", "Sẵn sàng", "Kiểm tra thông tin lộ trình và bấm <strong>Xác nhận đặt xe</strong>.");







    }







  }







  joyrideSyncControlledState();







}















// 13.3 Contextual hint & 13.4 Cảnh báo trước khi bỏ qua required information







function showContextualHint(message, targetElementId){







  showAdaptiveGuidance("hint", "Lưu ý thao tác", message, "hint-active");







  if(targetElementId) pulseElement(targetElementId);







  resetAdaptiveIdleTimer();







}

















// ==========================================================================

// REACT JOYRIDE CONTROLLED TOUR ENGINE FOR V2

// Modeled exactly after https://react-joyride.com/demos/controlled

// ==========================================================================



const JOYRIDE_STEPS = [

  {

    stepIndex: 0,

    target: "#pickupAddressButton",

    title: "Bước 1 / 5: Chọn điểm đón (Pickup)",

    content: "Chào mừng bạn đến với phiên bản V2! Đây là ô <strong>Điểm đón</strong>. Bạn nhấp vào ô này để mở bản đồ và chọn vị trí đón bạn (Kịch bản mẫu: chọn <strong>Điểm A - Location A</strong>).",

    placement: "bottom"

  },

  {

    stepIndex: 1,

    target: "#destinationAddressButton",

    title: "Bước 2 / 5: Chọn điểm đến (Destination)",

    content: "Đây là ô <strong>Điểm đến</strong>. Sau khi có điểm đón, bạn nhấp vào đây để chọn nơi muốn đến (Kịch bản mẫu: chọn <strong>Điểm B - Location B</strong>). Hệ thống sẽ tự động vẽ lộ trình và tính giá cước.",

    placement: "bottom"

  },

  {

    stepIndex: 2,

    target: "#sectionStep3",

    title: "Bước 3 / 5: Chọn loại xe (Vehicle)",

    content: "Đây là khu vực <strong>Chọn phương tiện</strong>. Bạn có thể chọn loại xe phù hợp: <strong>Ô tô tiêu chuẩn (Standard car)</strong> hoặc <strong>Xe máy (Bike)</strong> và xem mức cước phí ước tính.",

    placement: "top"

  },

  {

    stepIndex: 3,

    target: "#sectionStep4",

    title: "Bước 4 / 5: Phương thức thanh toán",

    content: "Đây là phần <strong>Thanh toán</strong>. Bạn có thể chọn trả <strong>Tiền mặt</strong> trực tiếp cho tài xế hoặc quét <strong>Mã QR</strong> qua ngân hàng, kèm ô nhập mã ưu đãi (như <code>RIDE10</code>).",

    placement: "top"

  },

  {

    stepIndex: 4,

    target: "#sectionStep5",

    title: "Bước 5 / 5: Xác nhận đặt xe (Review & Confirm)",

    content: "Đây là nút <strong>Xác nhận đặt xe</strong>. Sau khi kiểm tra toàn bộ bảng tóm tắt lộ trình bên phải, bạn bấm nút này để bắt đầu tìm xe. Hãy bấm <strong>Hoàn tất hướng dẫn</strong> bên dưới để quay lại tự đặt xe!",

    placement: "top",

    isFinal: true

  }

];



const joyrideState = {

  initialized: false,

  active: false,

  paused: false,

  completed: false,

  currentStep: 0,

  manualStep: null,

  warning: null,

  inPicker: false,

  pickerType: null

};



function joyrideInit() {

  if (typeof document === "undefined") return;

  

  let root = document.getElementById("joyrideRoot");

  if (!root) {

    root = document.createElement("div");

    root.id = "joyrideRoot";

    root.className = "react-joyride-root hidden";

    root.setAttribute("aria-live", "polite");

    root.innerHTML = `

      <div class="react-joyride__overlay" id="joyrideOverlay"></div>

      <div class="react-joyride__spotlight" id="joyrideSpotlight"></div>

      <div class="react-joyride__tooltip" id="joyrideTooltip" role="dialog" aria-modal="true">

        <div class="react-joyride__arrow" id="joyrideArrow"></div>

        <div class="react-joyride__header">

          <div class="react-joyride__title-wrap">

            <span class="react-joyride__beacon-dot"></span>

            <h4 class="react-joyride__title" id="joyrideTitle"></h4>

          </div>

          <button class="react-joyride__close" id="joyrideCloseBtn" type="button" aria-label="Đóng hướng dẫn" onclick="joyrideHandleSkip()">&times;</button>

        </div>

        <div class="react-joyride__content" id="joyrideContent"></div>

        <div id="joyrideWarningWrap"></div>

        <div class="react-joyride__footer">

          <button class="react-joyride__btn react-joyride__btn--skip" id="joyrideSkipBtn" type="button" onclick="joyrideHandleSkip()">Bỏ qua</button>

          <div class="react-joyride__actions">

            <span class="react-joyride__progress" id="joyrideProgress"></span>

            <button class="react-joyride__btn react-joyride__btn--back" id="joyrideBackBtn" type="button" onclick="joyrideHandleBack()">Quay lại</button>

            <button class="react-joyride__btn react-joyride__btn--primary" id="joyrideNextBtn" type="button" onclick="joyrideHandleNext()">Tiếp tục</button>

          </div>

        </div>

      </div>

      <button class="joyride-resume-pill hidden" id="joyrideResumeBtn" type="button" onclick="resumeJoyrideTour()">

        <span>🧭</span>

        <span>Xem hướng dẫn từng bước V2</span>

        <span class="joyride-resume-badge" id="joyrideResumeBadge">1/5</span>

      </button>

    `;

    document.body.appendChild(root);



    // Overlay click effect: pulse tooltip

    const overlay = document.getElementById("joyrideOverlay");

    if (overlay) {

      overlay.addEventListener("click", () => {

        const tooltip = document.getElementById("joyrideTooltip");

        if (tooltip) {

          tooltip.classList.remove("shake-target");

          void tooltip.offsetWidth;

          tooltip.classList.add("shake-target");

          setTimeout(() => tooltip.classList.remove("shake-target"), 500);

        }

      });

    }



    window.addEventListener("resize", () => {

      if (getInterfaceVersion() === "v2" && !joyrideState.paused) joyrideRender();

    }, { passive: true });



    window.addEventListener("scroll", () => {

      if (getInterfaceVersion() === "v2" && !joyrideState.paused) joyridePositionOnly();

    }, { passive: true });



    window.addEventListener("keydown", (e) => {

      if (getInterfaceVersion() !== "v2" || joyrideState.paused) return;

      if (e.key === "Escape" && !joyrideState.inPicker) {

        joyrideHandleSkip();

      }

    });

  }



  joyrideState.initialized = true;

}



function computeControlledStepIndex() {

  return joyrideState.currentStep || 0;

}



function joyrideSyncControlledState() {

  const ver = getInterfaceVersion();

  const isBookingPage = (typeof document !== "undefined" && document.body && (document.body.getAttribute("data-page") === "booking" || document.getElementById("bookingCard")));



  if (ver !== "v2" || !isBookingPage || (bookingState && bookingState.taskCompleted)) {

    joyrideTeardown();

    return;

  }



  joyrideInit();



  if (joyrideState.completed || joyrideState.paused) {

    const root = document.getElementById("joyrideRoot");

    const overlay = document.getElementById("joyrideOverlay");

    const spotlight = document.getElementById("joyrideSpotlight");

    const tooltip = document.getElementById("joyrideTooltip");

    const resumeBtn = document.getElementById("joyrideResumeBtn");

    const resumeBadge = document.getElementById("joyrideResumeBadge");



    if (overlay) overlay.style.display = "none";

    if (spotlight) spotlight.style.display = "none";

    if (tooltip) tooltip.style.display = "none";

    if (resumeBtn) {

      resumeBtn.classList.remove("hidden");

      if (joyrideState.completed) {

        resumeBtn.innerHTML = `<span>🧭</span><span>Xem lại hướng dẫn V2</span>`;

      } else if (resumeBadge) {

        resumeBadge.textContent = `${(joyrideState.currentStep || 0) + 1}/5`;

      }

    }

    return;

  }



  const resumeBtn = document.getElementById("joyrideResumeBtn");

  if (resumeBtn) resumeBtn.classList.add("hidden");



  if (joyrideState.inPicker) {

    joyrideRenderPickerStep(joyrideState.pickerType);

    return;

  }



  joyrideState.currentStep = computeControlledStepIndex();

  joyrideRender();

}



function joyridePositionOnly() {

  if (joyrideState.inPicker) {

    joyrideRenderPickerStep(joyrideState.pickerType, true);

    return;

  }

  const step = JOYRIDE_STEPS[joyrideState.currentStep];

  if (!step) return;

  const targetEl = document.querySelector(step.target);

  if (!targetEl) return;

  applySpotlightAndTooltipPosition(targetEl, step.placement || "bottom", false);

}



function joyrideRender() {

  if (joyrideState.inPicker) {

    joyrideRenderPickerStep(joyrideState.pickerType);

    return;

  }



  const step = JOYRIDE_STEPS[joyrideState.currentStep];

  if (!step) return;



  const targetEl = document.querySelector(step.target);

  if (!targetEl) return;



  // Populate Tooltip content

  const titleEl = document.getElementById("joyrideTitle");

  const contentEl = document.getElementById("joyrideContent");

  const warnWrap = document.getElementById("joyrideWarningWrap");

  const progressEl = document.getElementById("joyrideProgress");

  const backBtn = document.getElementById("joyrideBackBtn");

  const nextBtn = document.getElementById("joyrideNextBtn");

  const skipBtn = document.getElementById("joyrideSkipBtn");



  if (titleEl) titleEl.textContent = step.title;

  if (contentEl) {

    let html = step.content;

    if (step.actionBtnText && step.onAction && !step.validate()) {

      html += `<div style="margin-top:10px;"><button type="button" class="btn btn-secondary btn-sm" onclick="joyrideTriggerAction(${step.stepIndex})">${step.actionBtnText} ➔</button></div>`;

    }

    contentEl.innerHTML = html;

  }



  if (warnWrap) {

    if (joyrideState.warning) {

      warnWrap.innerHTML = `<div class="react-joyride__warning">⚠️ ${joyrideState.warning}</div>`;

    } else {

      warnWrap.innerHTML = "";

    }

  }



  if (progressEl) progressEl.textContent = `${step.stepIndex + 1} of ${JOYRIDE_STEPS.length}`;

  if (backBtn) {

    backBtn.disabled = (step.stepIndex === 0);

  }

  if (nextBtn) {

    nextBtn.textContent = step.isFinal ? "Hoàn tất hướng dẫn ✓" : "Tiếp tục";

  }



  const root = document.getElementById("joyrideRoot");

  const overlay = document.getElementById("joyrideOverlay");

  const spotlight = document.getElementById("joyrideSpotlight");

  const tooltip = document.getElementById("joyrideTooltip");



  if (root) {

    root.classList.remove("hidden");

    root.classList.remove("in-modal");

  }

  if (overlay) overlay.style.display = "";

  if (spotlight) spotlight.style.display = "";

  if (tooltip) tooltip.style.display = "";



  // Smooth scroll target into view if needed

  const r = targetEl.getBoundingClientRect();

  if (r.top < 80 || r.bottom > window.innerHeight - 80) {

    targetEl.scrollIntoView({ behavior: "smooth", block: "center" });

    setTimeout(() => {

      applySpotlightAndTooltipPosition(targetEl, step.placement || "bottom", false);

    }, 300);

  } else {

    applySpotlightAndTooltipPosition(targetEl, step.placement || "bottom", false);

  }

}



function joyrideTriggerAction(stepIdx) {

  const step = JOYRIDE_STEPS[stepIdx];

  if (step && typeof step.onAction === "function") {

    step.onAction();

  }

}



function applySpotlightAndTooltipPosition(targetEl, preferredPlacement, isModal) {

  const overlay = document.getElementById("joyrideOverlay");

  const spotlight = document.getElementById("joyrideSpotlight");

  const tooltip = document.getElementById("joyrideTooltip");

  const arrow = document.getElementById("joyrideArrow");



  if (!targetEl || !overlay || !spotlight || !tooltip) return;



  const rect = targetEl.getBoundingClientRect();

  const pad = isModal ? 4 : 8;

  const x0 = Math.max(0, rect.left - pad);

  const y0 = Math.max(0, rect.top - pad);

  const x1 = Math.min(window.innerWidth, rect.right + pad);

  const y1 = Math.min(window.innerHeight, rect.bottom + pad);



  // Spotlight outline

  spotlight.style.top = `${y0}px`;

  spotlight.style.left = `${x0}px`;

  spotlight.style.width = `${Math.max(20, x1 - x0)}px`;

  spotlight.style.height = `${Math.max(20, y1 - y0)}px`;



  // Polygon cutout on overlay

  overlay.style.clipPath = `polygon(0% 0%, 0% 100%, ${x0}px 100%, ${x0}px ${y0}px, ${x1}px ${y0}px, ${x1}px ${y1}px, ${x0}px ${y1}px, ${x0}px 100%, 100% 100%, 100% 0%)`;



  // Tooltip positioning

  const ttRect = tooltip.getBoundingClientRect();

  const ttWidth = ttRect.width || 410;

  const ttHeight = ttRect.height || 180;



  let placement = preferredPlacement || "bottom";

  if (placement === "bottom" && y1 + ttHeight + 20 > window.innerHeight && y0 - ttHeight - 20 > 0) {

    placement = "top";

  } else if (placement === "top" && y0 - ttHeight - 20 < 0) {

    placement = "bottom";

  }



  let ttTop = 0;

  let ttLeft = Math.max(16, Math.min(window.innerWidth - ttWidth - 16, x0 + (x1 - x0) / 2 - ttWidth / 2));



  if (placement === "bottom") {

    ttTop = y1 + 14;

  } else {

    ttTop = y0 - ttHeight - 14;

  }



  tooltip.setAttribute("data-placement", placement);

  tooltip.style.top = `${Math.max(10, ttTop)}px`;

  tooltip.style.left = `${ttLeft}px`;



  // Arrow position pointing at target horizontal center

  const targetCenter = x0 + (x1 - x0) / 2;

  const arrowLeft = Math.max(20, Math.min(ttWidth - 34, targetCenter - ttLeft - 7));

  if (arrow) arrow.style.left = `${arrowLeft}px`;

}



function resetBookingForm() {

  bookingState = {

    step: 0,

    pickup: "",

    pickupProvince: "",

    pickupDetail: "",

    destination: "",

    destinationDetail: "",

    pickupCoords: null,

    destinationCoords: null,

    routeCoordinates: null,

    time: getNowTimeString(),

    vehicle: vehicles[0],

    payment: "cash",

    promoCode: "",

    discount: 0,

    distanceKm: null,

    distanceIsApproximate: false,

    startedAt: Date.now()

  };

  updateBookingUI();

}



function joyrideHandleNext() {

  const step = JOYRIDE_STEPS[joyrideState.currentStep];

  if (!step) return;



  if (step.isFinal) {

    joyrideState.completed = true;

    joyrideState.paused = true;

    joyrideTeardown();

    resetBookingForm();

    logEvent("joyride_complete", false, "", { stepIndex: 4 });

    showJoyrideCompletionToast();

    return;

  }



  joyrideState.warning = null;

  joyrideState.currentStep = Math.min(JOYRIDE_STEPS.length - 1, joyrideState.currentStep + 1);

  logEvent("joyride_next", false, "", { stepIndex: joyrideState.currentStep });

  joyrideRender();

}



function joyrideHandleBack() {

  joyrideState.warning = null;

  joyrideState.currentStep = Math.max(0, joyrideState.currentStep - 1);

  logEvent("joyride_back", false, "", { stepIndex: joyrideState.currentStep });

  joyrideRender();

}



function joyrideHandleSkip() {

  joyrideState.paused = true;

  logEvent("joyride_skip", false, "", { stepIndex: joyrideState.currentStep });

  joyrideSyncControlledState();

}



function resumeJoyrideTour() {

  joyrideState.paused = false;

  joyrideState.completed = false;

  joyrideState.manualStep = 0;

  joyrideState.currentStep = 0;

  joyrideState.warning = null;

  logEvent("joyride_resume", false, "", { stepIndex: joyrideState.currentStep });

  joyrideSyncControlledState();

}



function showJoyrideCompletionToast() {

  let toast = document.getElementById("joyrideCompleteToast");

  if (!toast) {

    toast = document.createElement("div");

    toast.id = "joyrideCompleteToast";

    toast.className = "joyride-complete-toast";

    document.body.appendChild(toast);

  }

  toast.innerHTML = `

    <div class="joyride-toast-icon">🎉</div>

    <div class="joyride-toast-body">

      <strong>Đã hoàn tất hướng dẫn!</strong>

      <p>Bạn đã nắm rõ các bước đặt xe trên bản V2. Bây giờ bạn có thể tự mình điều chỉnh thông tin và xác nhận đặt xe.</p>

    </div>

    <button type="button" class="joyride-toast-close" aria-label="Đóng" onclick="document.getElementById('joyrideCompleteToast').classList.remove('show')">&times;</button>

  `;

  void toast.offsetWidth;

  toast.classList.add("show");

  setTimeout(() => {

    const t = document.getElementById("joyrideCompleteToast");

    if (t) t.classList.remove("show");

  }, 7000);



  const resumeBtn = document.getElementById("joyrideResumeBtn");

  if (resumeBtn) {

    resumeBtn.innerHTML = `<span>🧭</span><span>Xem lại hướng dẫn V2</span>`;

    resumeBtn.classList.remove("hidden");

  }

}



function joyrideOnOpenAddressPicker(type) {

  if (getInterfaceVersion() !== "v2" || joyrideState.paused) return;

  joyrideState.inPicker = true;

  joyrideState.pickerType = type;

  setTimeout(() => {

    joyrideRenderPickerStep(type);

  }, 120);

}



function joyrideOnCloseAddressPicker() {

  joyrideState.inPicker = false;

  joyrideState.pickerType = null;

  const root = document.getElementById("joyrideRoot");

  if (root) root.classList.remove("in-modal");

  setTimeout(() => {

    if (getInterfaceVersion() === "v2" && !joyrideState.paused) {

      joyrideSyncControlledState();

    }

  }, 100);

}



function joyrideGetPickerTargetBtn(type) {

  const allBtns = Array.from(document.querySelectorAll("#addressChoiceList .address-result"));

  if (!allBtns.length) return null;

  if (type === "destination") {

    return allBtns.find(b => b.textContent.includes("Điểm B") || b.textContent.includes("Location B")) || allBtns[0];

  } else {

    return allBtns.find(b => b.textContent.includes("Điểm A") || b.textContent.includes("Location A")) || allBtns[0];

  }

}



function joyrideRenderPickerStep(type, positionOnly = false) {

  const picker = document.getElementById("addressPicker");

  if (!picker || picker.classList.contains("hidden")) return;



  const root = document.getElementById("joyrideRoot");

  if (root) {

    root.classList.remove("hidden");

    root.classList.add("in-modal");

  }



  const targetBtn = joyrideGetPickerTargetBtn(type);

  if (!targetBtn) return;



  if (!positionOnly) {

    const isPickup = (type === "pickup");

    const titleEl = document.getElementById("joyrideTitle");

    const contentEl = document.getElementById("joyrideContent");

    const warnWrap = document.getElementById("joyrideWarningWrap");

    const progressEl = document.getElementById("joyrideProgress");

    const backBtn = document.getElementById("joyrideBackBtn");

    const nextBtn = document.getElementById("joyrideNextBtn");



    if (titleEl) titleEl.textContent = isPickup ? "📍 Chọn Điểm A (Location A)" : "🏁 Chọn Điểm B (Location B)";

    if (contentEl) {

      contentEl.innerHTML = isPickup

        ? "Kịch bản chuẩn: Nhấp chọn <strong>Điểm A (Location A)</strong> để làm điểm đón."

        : "Kịch bản chuẩn: Nhấp chọn <strong>Điểm B (Location B)</strong> để làm điểm đến.";

    }

    if (warnWrap) warnWrap.innerHTML = "";

    if (progressEl) progressEl.textContent = isPickup ? "1 of 5" : "2 of 5";

    if (backBtn) backBtn.disabled = true;

    if (nextBtn) nextBtn.textContent = "Chọn ngay";

  }



  applySpotlightAndTooltipPosition(targetBtn, "bottom", true);

}



function joyrideTeardown() {

  const root = document.getElementById("joyrideRoot");

  if (root) root.classList.add("hidden");

  const resumeBtn = document.getElementById("joyrideResumeBtn");

  if (resumeBtn) resumeBtn.classList.add("hidden");

  joyrideState.active = false;

}





function initBooking(){







  bookingState={step:0,pickup:"",pickupProvince:"",pickupDetail:"",destination:"",destinationDetail:"",pickupCoords:null,destinationCoords:null,routeCoordinates:null,time:getNowTimeString(),vehicle:vehicles[0],payment:"cash",promoCode:"",discount:0,distanceKm:null,distanceIsApproximate:false,startedAt:Date.now()};



  try {

    const rebookData = sessionStorage.getItem("rideflow_rebook");

    if (rebookData) {

      sessionStorage.removeItem("rideflow_rebook");

      const rb = JSON.parse(rebookData);

      if (rb.pickup) bookingState.pickup = rb.pickup;

      if (rb.destination) bookingState.destination = rb.destination;

      if (rb.vehicle) {

        const matchedVeh = vehicles.find(veh => veh.name === rb.vehicle);

        if (matchedVeh) bookingState.vehicle = matchedVeh;

      }

      if (rb.pickup && rb.destination) bookingState.step = 2;

      else if (rb.pickup) bookingState.step = 1;

    }

  } catch(e) {}







  routeMapInstance=null;routeMapLayers={pickup:null,destination:null,route:null};mapSelection="pickup";lastMapBoundsKey="";







  document.getElementById("addressSearch").addEventListener("input",onAddressSearchInput);







  document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!document.getElementById("addressPicker").classList.contains("hidden"))closeAddressPicker()});







  initGoogleMaps();







  updateGoogleKeyUI();







  const pickerInit = document.getElementById("addressPicker");

  if (pickerInit) {

    pickerInit.classList.add("hidden");

    pickerInit.setAttribute("aria-hidden", "true");

    pickerInit.style.setProperty("display", "none", "important");

    if (pickerInit.parentElement !== document.body) {

      document.body.appendChild(pickerInit);

    }

  }

  initRouteMap();getOrCreateSessionId();checkEthicsConsentModal();logEvent("start_task",false,"",null,"TASK_LIFECYCLE");updateBookingUI();renderPaymentQR();







  initAdaptiveGuidanceListeners();

  joyrideInit();

  joyrideSyncControlledState();











}







function guidance(title,text){







  showAdaptiveGuidance("info", title, text);







}







function updateBookingUI(){

  const sidePickup = document.getElementById("sidePickup");

  if(sidePickup) sidePickup.textContent = bookingState.pickup || "Chưa chọn điểm đón";



  const sidePickupDetail = document.getElementById("sidePickupDetail");

  if(sidePickupDetail) sidePickupDetail.textContent = bookingState.pickupDetail || "Nhấp chọn điểm đón bên trái";



  const sideDest = document.getElementById("sideDestination");

  if(sideDest) sideDest.textContent = bookingState.destination || "Chưa chọn điểm đến";



  const sideDestDetail = document.getElementById("sideDestinationDetail");

  if(sideDestDetail) sideDestDetail.textContent = bookingState.destinationDetail || "Nhấp chọn điểm đến bên trái";



  const pickupTxt = document.getElementById("pickupAddressText");

  if(pickupTxt) pickupTxt.textContent = bookingState.pickup || "Chọn điểm đón";



  const pickupDetailEl = document.getElementById("pickupAddressDetail");

  if(pickupDetailEl) pickupDetailEl.textContent = bookingState.pickupDetail;



  const destTxt = document.getElementById("destinationAddressText");

  if(destTxt) destTxt.textContent = bookingState.destination || "Chọn điểm đến";



  const destDetailEl = document.getElementById("destinationAddressDetail");

  if(destDetailEl) destDetailEl.textContent = bookingState.destinationDetail;



  const hasRoute = Boolean(bookingState.pickup && bookingState.destination);



  const sideDist = document.getElementById("sideDistance");

  if(sideDist) {

    if(!hasRoute){

      sideDist.textContent = "—";

    } else if(bookingState.distanceKm === null) {

      sideDist.textContent = "Đang tính…";

    } else {

      sideDist.textContent = formatDistance(bookingState.distanceKm, bookingState.distanceIsApproximate);

    }

  }



  const sideFare = document.getElementById("sideFare");

  if(sideFare) {

    if(!hasRoute || bookingState.distanceKm === null){

      sideFare.textContent = hasRoute ? "Đang tính…" : "—";

    } else {

      const currentFare = bookingState.vehicle

        ? fareForVehicle(bookingState.vehicle, bookingState.distanceKm) - bookingState.discount

        : 0;

      sideFare.textContent = money(Math.max(0, currentFare));

    }

  }



  if(!bookingState.time){ bookingState.time = getNowTimeString(); }

  const instantEl = document.getElementById("instantTimeDisplay");

  if(instantEl){ instantEl.textContent = `${bookingState.time} (Hiện tại)`; }



  const sideTime = document.getElementById("sideTime");

  if(sideTime) sideTime.textContent = `${bookingState.time} (Ngay bây giờ)`;



  const sideVeh = document.getElementById("sideVehicle");

  if(sideVeh) sideVeh.textContent = bookingState.vehicle ? vehicleLabel(bookingState.vehicle.name) : "Ô tô tiêu chuẩn";



  const sidePay = document.getElementById("sidePayment");

  if(sidePay) sidePay.textContent = bookingState.payment === "qr" ? "Mã QR" : "Tiền mặt";



  updateVehicleFareLabels();



  const mapLink = document.getElementById("routeMapLink");

  if(mapLink){

    if(bookingState.pickupCoords && bookingState.destinationCoords){

      const [fromLon,fromLat] = bookingState.pickupCoords;

      const [toLon,toLat] = bookingState.destinationCoords;

      mapLink.href = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${fromLat}%2C${fromLon}%3B${toLat}%2C${toLon}`;

      mapLink.classList.remove("hidden");

    } else {

      mapLink.classList.add("hidden");

    }

  }



  const btnMapPickup = document.getElementById("mapPickPickup");

  if(btnMapPickup) btnMapPickup.classList.toggle("active", mapSelection === "pickup");



  const btnMapDest = document.getElementById("mapPickDestination");

  if(btnMapDest) btnMapDest.classList.toggle("active", mapSelection === "destination");



  renderRouteMap();

  updateAdaptiveState();

}







function initRouteMap(){

  const mapElement=document.getElementById("routeMap");

  if(!mapElement) return;



  // Dọn dẹp an toàn instance Leaflet cũ để tránh lỗi "Map container is already initialized"

  if(routeMapInstance){

    try {

      routeMapInstance.off();

      routeMapInstance.remove();

    } catch(e){}

    routeMapInstance = null;

  }

  if(mapElement._leaflet_id){

    mapElement._leaflet_id = null;

  }



  // Tọa độ trung tâm Cần Thơ chuẩn xác (Đại học Cần Thơ / Bến Ninh Kiều)

  const CAN_THO_CENTER = [10.033, 105.78];



  if(window.L && typeof L.map === "function"){

    try {

      routeMapInstance = L.map(mapElement, {

        scrollWheelZoom: false,

        zoomControl: true

      }).setView(CAN_THO_CENTER, 14);



      // Sử dụng CartoDB Voyager tiles kết hợp OSM tiêu chuẩn

      const tileUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

      const tiles = L.tileLayer(tileUrl, {

        maxZoom: 19,

        subdomains: ["a", "b", "c"],

        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

      }).addTo(routeMapInstance);



      routeMapInstance.on("click", event => pickLocationFromMap(event.latlng));

      setTimeout(() => routeMapInstance?.invalidateSize(), 50);

      window.addEventListener("resize", () => routeMapInstance?.invalidateSize());

    } catch(err) {

      console.warn("Leaflet initialization failed, rendering vector map fallback:", err);

      renderInteractiveSvgMap(mapElement);

    }

  } else {

    renderInteractiveSvgMap(mapElement);

  }

}



function renderInteractiveSvgMap(container){

  if(!container) return;

  const pA = bookingState.pickupCoords || [105.768305, 10.032149];

  const pB = bookingState.destinationCoords || [105.779621, 10.033710];

  const hasPickup = Boolean(bookingState.pickup);

  const hasDest = Boolean(bookingState.destination);

  const hasRoute = Boolean(hasPickup && hasDest);

  const distanceText = bookingState.distanceKm ? `${bookingState.distanceKm.toFixed(1)} km` : "2.2 km";



  container.innerHTML = `

    <div style="position:relative;width:100%;height:100%;background:#e5f0fa;overflow:hidden;border-radius:inherit;user-select:none;font-family:inherit;">

      <svg viewBox="0 0 400 220" style="width:100%;height:100%;display:block;" preserveAspectRatio="xMidYMid slice">

        <rect width="400" height="220" fill="#f1f5f9"/>

        <path d="M 20 20 Q 60 10 110 30 T 160 80 T 100 130 T 40 100 Z" fill="#e2f1e6" opacity="0.8"/>

        <path d="M 260 120 Q 320 110 370 140 T 380 200 T 290 210 T 240 160 Z" fill="#e2f1e6" opacity="0.8"/>

        

        <!-- Sông Cần Thơ -->

        <path d="M 120 0 C 140 50, 190 90, 230 110 C 270 130, 310 170, 340 220" fill="none" stroke="#bae6fd" stroke-width="26" stroke-linecap="round"/>

        <path d="M 120 0 C 140 50, 190 90, 230 110 C 270 130, 310 170, 340 220" fill="none" stroke="#7dd3fc" stroke-width="18" stroke-linecap="round"/>

        <text x="260" y="170" fill="#0284c7" font-size="9" font-weight="700" transform="rotate(45 260 170)">SÔNG CẦN THƠ</text>



        <!-- Trục đường -->

        <line x1="20" y1="180" x2="380" y2="40" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/>

        <line x1="20" y1="180" x2="380" y2="40" stroke="#cbd5e1" stroke-width="2"/>

        <text x="180" y="105" fill="#64748b" font-size="8" font-weight="600" transform="rotate(-21 180 105)">Đại lộ Hòa Bình</text>



        <line x1="60" y1="20" x2="160" y2="210" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>

        <line x1="60" y1="20" x2="160" y2="210" stroke="#cbd5e1" stroke-width="2"/>

        <text x="115" y="150" fill="#64748b" font-size="8" font-weight="600" transform="rotate(62 115 150)">Đường 3 Tháng 2</text>



        <line x1="160" y1="210" x2="360" y2="120" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>

        <line x1="160" y1="210" x2="360" y2="120" stroke="#cbd5e1" stroke-width="2"/>

        <text x="240" y="180" fill="#64748b" font-size="8" font-weight="600" transform="rotate(-24 240 180)">Đường 30 Tháng 4</text>



        <!-- Tuyến kết nối lộ trình A -> B -->

        <path d="M 100 130 C 130 110, 180 105, 230 75" fill="none" stroke="#2563eb" stroke-width="6" stroke-linecap="round" stroke-dasharray="${hasRoute ? '8 4' : 'none'}" opacity="${hasRoute ? '1' : '0.4'}"/>

        

        <!-- Điểm A -->

        <g transform="translate(100, 130)" style="cursor:pointer;" onclick="selectAddress('pickup', FALLBACK_ADDRESSES[0], 'map_svg')">

          <circle r="16" fill="#22c55e" opacity="0.3"/>

          <circle r="10" fill="#16a34a"/>

          <text text-anchor="middle" y="4" fill="#ffffff" font-size="10" font-weight="800">A</text>

          <rect x="-42" y="-30" width="84" height="17" rx="4" fill="#1e293b" opacity="0.9"/>

          <text text-anchor="middle" y="-18" fill="#ffffff" font-size="9" font-weight="700">Điểm A (ĐHCT)</text>

        </g>



        <!-- Điểm B -->

        <g transform="translate(230, 75)" style="cursor:pointer;" onclick="selectAddress('destination', FALLBACK_ADDRESSES[1], 'map_svg')">

          <circle r="16" fill="#ef4444" opacity="0.3"/>

          <circle r="10" fill="#dc2626"/>

          <text text-anchor="middle" y="4" fill="#ffffff" font-size="10" font-weight="800">B</text>

          <rect x="-44" y="-30" width="88" height="17" rx="4" fill="#1e293b" opacity="0.9"/>

          <text text-anchor="middle" y="-18" fill="#ffffff" font-size="9" font-weight="700">Điểm B (Ninh Kiều)</text>

        </g>



        <!-- Ô tô đang di chuyển -->

        <g transform="translate(165, 102)">

          <circle r="12" fill="#2563eb" opacity="0.2"/>

          <rect x="-10" y="-7" width="20" height="14" rx="4" fill="#1d4ed8"/>

          <text text-anchor="middle" y="4" fill="#ffffff" font-size="9">🚗</text>

        </g>

      </svg>



      <div style="position:absolute;top:10px;left:10px;background:rgba(255,255,255,0.92);backdrop-filter:blur(8px);border-radius:8px;padding:4px 8px;font-size:11.5px;font-weight:700;color:#1e3a8a;box-shadow:0 2px 6px rgba(0,0,0,0.08);display:flex;align-items:center;gap:6px;">

        <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#22c55e;"></span>

        Bản đồ Cần Thơ — Lộ trình ${hasRoute ? 'Điểm A ➔ B (' + distanceText + ')' : 'Sẵn sàng'}

      </div>



      <div style="position:absolute;bottom:8px;right:8px;display:flex;gap:6px;">

        <button type="button" onclick="selectAddress('pickup', FALLBACK_ADDRESSES[0], 'map_btn')" style="background:#ffffff;border:1px solid #16a34a;color:#16a34a;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer;box-shadow:0 2px 4px rgba(0,0,0,0.06);">📍 Điểm đón (Cái Răng)</button>

        <button type="button" onclick="selectAddress('destination', FALLBACK_ADDRESSES.find(p=>p.label.includes('Y tế'))||FALLBACK_ADDRESSES[2], 'map_btn')" style="background:#ffffff;border:1px solid #dc2626;color:#dc2626;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer;box-shadow:0 2px 4px rgba(0,0,0,0.06);">🏁 Điểm đến (CĐ Y tế)</button>

      </div>

    </div>

  `;

}









function selectMapMode(type){







  mapSelection=type;







  document.getElementById("mapHelp").textContent=`Nhấp vào bản đồ để chọn ${type==="pickup"?"điểm đón":"điểm đến"}.`;







  updateBookingUI();







}







async function pickLocationFromMap(latlng, targetType){







  const type=targetType||mapSelection;







  if(type==="destination"&&!bookingState.pickupCoords){







    logEvent("select_destination_without_pickup",true,"pickup_missing");







    if(getInterfaceVersion() === "v1"){







      alert("Vui lòng chọn điểm đón trước khi chọn điểm đến (Pickup location required).");







    } else {







      showContextualHint("Select your pickup location before choosing a destination.", "pickupAddressButton");







    }







    return;







  }







  let place;







  try{







    place=await addressProvider.reverse(latlng.lat,latlng.lng);







  }catch{}







  place=place||{







    label:`Ghim bản đồ (${latlng.lat.toFixed(6)}, ${latlng.lng.toFixed(6)})`,







    detail:"Không tra cứu được địa chỉ · tọa độ đã chọn trên bản đồ",







    coordinates:[latlng.lng,latlng.lat],







    province:""







  };







  place.coordinates=[latlng.lng,latlng.lat];







  place.detail=[place.detail,`Ghim ${latlng.lat.toFixed(6)}, ${latlng.lng.toFixed(6)}`].filter(Boolean).join(" · ");







  selectAddress(type,place,"map");







}







function renderRouteMap(){

  const mapElement = document.getElementById("routeMap");

  if(!routeMapInstance){

    if(mapElement) renderInteractiveSvgMap(mapElement);

    return;

  }



  try {

    routeMapInstance.invalidateSize();

    const points={pickup:bookingState.pickupCoords,destination:bookingState.destinationCoords};



    for(const type of ["pickup","destination"]){

      if(points[type]){

        const [longitude,latitude]=points[type];

        const latLng=[latitude,longitude];

        if(routeMapLayers[type]){

          routeMapLayers[type].setLatLng(latLng);

        } else {

          const marker = L.marker(latLng, { draggable: true }).addTo(routeMapInstance);

          marker.on("dragend", async (e) => {

            const newLatLng = e.target.getLatLng();

            await pickLocationFromMap(newLatLng, type);

          });

          routeMapLayers[type] = marker;

        }

        const detail=bookingState[`${type}Detail`];

        routeMapLayers[type].bindPopup(`<strong>${type==="pickup"?"Điểm đón (A)":"Điểm đến (B)"}</strong><br>${escapeHTML(bookingState[type])}${detail?`<br><small>${escapeHTML(detail)}</small>`:""}`);

      } else if(routeMapLayers[type]){

        routeMapInstance.removeLayer(routeMapLayers[type]);

        routeMapLayers[type]=null;

      }

    }



    if(routeMapLayers.route){

      routeMapInstance.removeLayer(routeMapLayers.route);

      routeMapLayers.route=null;

    }



    let line=bookingState.routeCoordinates;

    if(!line&&points.pickup&&points.destination) line=[points.pickup,points.destination];



    if(line?.length>1){

      routeMapLayers.route=L.polyline(line.map(([longitude,latitude])=>[latitude,longitude]),{

        color:"#2563eb",

        weight:5,

        opacity:0.9,

        dashArray:bookingState.distanceIsApproximate||bookingState.distanceKm===null?"8 8":null

      }).addTo(routeMapInstance);



      // Tự động căn chỉnh bản đồ vừa khít cả 2 điểm

      try {

        const bounds = L.latLngBounds([

          [points.pickup[1], points.pickup[0]],

          [points.destination[1], points.destination[0]]

        ]);

        routeMapInstance.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });

      } catch(e){}

    }

  } catch(err){

    console.warn("renderRouteMap error, falling back to SVG:", err);

    if(mapElement) renderInteractiveSvgMap(mapElement);

  }

}







function normalizeAddressText(value){return String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/gi,"d").toLowerCase()}











function uniqueAddressComponents(parts){

  const seen = new Set();

  const result = [];

  for(const part of (parts || [])){

    if(!part || typeof part !== "string") continue;

    const trimmed = part.trim();

    if(!trimmed) continue;

    const key = addressComponentKey(trimmed);

    if(key && !seen.has(key)){

      seen.add(key);

      result.push(trimmed);

    }

  }

  return result;

}



function vnJoin(parts){return uniqueAddressComponents(parts.map(part=>typeof part==="string"?part.trim():part)).join(", ")}







function addressComponentKey(value){







  return normalizeAddressText(value)







    .replace(/\b(?:phuong|xa|thi tran|thi xa|quan|huyen|thanh pho|tinh|ward|district|city|province)\b/g," ")







    .replace(/\s+/g," ").trim();







}







function vnAddress(place){

  const street=[place.houseNumber,place.street].filter(Boolean).join(" ");

  const nameIsStreet=place.name&&normalizeAddressText(place.name)===normalizeAddressText(place.street);

  const city=place.city&&normalizeProvinceName(place.city)===normalizeProvinceName(place.province)?"":place.city;

  return {

    label:vnJoin([nameIsStreet?"":place.name,street,place.hamlet,place.ward,place.district,city,place.province]),

    detail:vnJoin([place.hamlet,place.ward,place.district,city,place.province])

  };

}







function poiArea(tags,fallbackProvince=""){







  const province=tags["addr:province"]||tags["addr:state"]||fallbackProvince;







  const city=tags["addr:city"]&&normalizeProvinceName(tags["addr:city"])===normalizeProvinceName(province)?"":tags["addr:city"];







  return vnJoin([







    tags["addr:hamlet"],







    tags["addr:subdistrict"]||tags["addr:suburb"]||tags["addr:ward"],







    tags["addr:district"],







    city,







    province







  ]);







}







function locationLabel(feature){

  const properties=feature.properties||{};

  const city=properties.city||properties.town||properties.village||properties.locality;

  return vnAddress({

    name:properties.name,houseNumber:properties.housenumber,street:properties.street,

    hamlet:properties.neighbourhood,ward:properties.suburb||properties.locality,

    district:properties.district||properties.county,city,

    province:properties.state||properties.province

  }).label;

}



function placeFromFeature(feature){

  const label=locationLabel(feature);

  const coordinates=feature.geometry?.coordinates;

  if(!label||!Array.isArray(coordinates)||coordinates.length<2)return null;

  const properties=feature.properties||{};

  const city=properties.city||properties.town||properties.village||properties.locality;

  const province=properties.state||properties.province||city||properties.county||"";

  const address=vnAddress({

    name:properties.name,houseNumber:properties.housenumber,street:properties.street,

    hamlet:properties.neighbourhood,ward:properties.suburb||properties.locality,

    district:properties.district||properties.county,city,province

  });

  return {...address,coordinates,category:properties.osm_value||"address",source:"geocoder",province,street:properties.street||""};

}







const FALLBACK_ADDRESSES=[



  // ĐỊA ĐIỂM ĐÓN THỰC TẾ (User Location)

  {label:"Doanh trại quân đội nhân dân Việt Nam, Đường 2 Tháng 9, Khu vực Thạnh Huế, Phường Cái Răng, Thành phố Cần Thơ",detail:"Khu vực Thạnh Huế, Phường Cái Răng, Cần Thơ · Điểm đón thực tế",coordinates:[105.757189,9.991101],province:"Thành phố Cần Thơ",street:"Đường 2 Tháng 9"},



  // ĐỊA ĐIỂM THỰC NGHIỆM CHUẨN (BTEC Unit 16 CRP Research Tasks)

  {label:"Điểm A (Location A), Đại học Cần Thơ, Đường 3 Tháng 2, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",detail:"Điểm đón thử nghiệm chuẩn (Location A) · Khu II ĐH Cần Thơ",coordinates:[105.768305,10.032149],province:"Thành phố Cần Thơ"},

  {label:"Điểm B (Location B), Trung tâm Thành phố, Đường 30 Tháng 4, Phường Tân An, Quận Ninh Kiều, Cần Thơ",detail:"Điểm đến thử nghiệm chuẩn (Location B) · Trung tâm Ninh Kiều",coordinates:[105.779621,10.033710],province:"Thành phố Cần Thơ"},



  // Cần Thơ Universities & Educational Institutions







  {label:"Trường Đại học Cần Thơ (Khu II), Đường 3 Tháng 2, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",detail:"Khuôn viên chính ĐH Cần Thơ · Khu II",coordinates:[105.768305,10.032149],province:"Thành phố Cần Thơ"},







  {label:"Trường Đại học Cần Thơ (Khu I), Đường 30 Tháng 4, Phường Hưng Lợi, Quận Ninh Kiều, Cần Thơ",detail:"Khuôn viên Khoa Ngoại ngữ ĐH Cần Thơ · Khu I",coordinates:[105.765929,10.015734],province:"Thành phố Cần Thơ"},







  {label:"Trường Đại học Cần Thơ (Khu III), Số 1 Lý Tự Trọng, Phường An Phú, Quận Ninh Kiều, Cần Thơ",detail:"Khoa Công nghệ Thông tin & Truyền thông · Khu III",coordinates:[105.779621,10.033710],province:"Thành phố Cần Thơ"},







  {label:"Trường Đại học Cần Thơ (Khu Hòa An), ĐT 927B, Xã Hòa An, Huyện Phụng Hiệp, Hậu Giang",detail:"Khuôn viên ĐH Cần Thơ · Hòa An",coordinates:[105.608246,9.768544],province:"Thành phố Cần Thơ"},







  {label:"Trường Đại học Y Dược Cần Thơ, Đường Nguyễn Văn Cừ, Phường An Khánh, Quận Ninh Kiều, Cần Thơ",detail:"Trường đại học y khoa hàng đầu ĐBSCL",coordinates:[105.7582,10.0348],province:"Thành phố Cần Thơ"},







  {label:"Trường Đại học FPT Cần Thơ, 600 Đường Nguyễn Văn Cừ nối dài, Phường An Bình, Quận Ninh Kiều, Cần Thơ",detail:"Khu đô thị công nghệ FPT Cần Thơ",coordinates:[105.7329,10.0125],province:"Thành phố Cần Thơ"},







  {label:"Trường Đại học Nam Cần Thơ, 168 Đường Nguyễn Văn Cừ nối dài, Phường An Bình, Quận Ninh Kiều, Cần Thơ",detail:"Trường đại học đa ngành Nam Cần Thơ",coordinates:[105.7289,10.0055],province:"Thành phố Cần Thơ"},







  {label:"Trường Đại học Kỹ thuật - Công nghệ Cần Thơ, 256 Nguyễn Văn Cừ, Phường An Hòa, Quận Ninh Kiều, Cần Thơ",detail:"Trường đại học công nghệ",coordinates:[105.7712,10.0452],province:"Thành phố Cần Thơ"},







  {label:"Trường Cao đẳng Cần Thơ, 413 Đường 30 Tháng 4, Phường Hưng Lợi, Quận Ninh Kiều, Cần Thơ",detail:"Cao đẳng Cần Thơ",coordinates:[105.7610,10.0112],province:"Thành phố Cần Thơ"},



  {label:"Trường Cao đẳng Y tế Cần Thơ, 340 Nguyễn Văn Cừ, Phường Cái Khế, Quận Ninh Kiều, Cần Thơ",detail:"Trường Cao đẳng Y tế Cần Thơ (Cơ sở chính)",coordinates:[105.765340,10.044208],province:"Thành phố Cần Thơ"},



  {label:"Trường Cao đẳng Y tế Cần Thơ (Cơ sở 3), Đường Nguyễn Văn Cừ nối dài, Phường An Bình, Quận Ninh Kiều, Cần Thơ",detail:"Trường Cao đẳng Y tế Cần Thơ · Cơ sở 3 An Bình",coordinates:[105.720379,10.003735],province:"Thành phố Cần Thơ"},



  {label:"Trường Cao đẳng Kinh tế - Kỹ thuật Cần Thơ, 09 Cách Mạng Tháng Tám, Phường An Hòa, Quận Ninh Kiều, Cần Thơ",detail:"Cao đẳng Kinh tế - Kỹ thuật Cần Thơ",coordinates:[105.7725,10.0435],province:"Thành phố Cần Thơ"},



  {label:"Trường Cao đẳng Nghề Cần Thơ, 117 Thành Thái, Phường An Thới, Quận Bình Thủy, Cần Thơ",detail:"Cao đẳng Nghề Cần Thơ",coordinates:[105.7601,10.0521],province:"Thành phố Cần Thơ"},















  // Cần Thơ Landmarks, Shopping & Transportation







  {label:"Bến Ninh Kiều, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",detail:"Điểm du lịch và trung tâm thành phố Cần Thơ",coordinates:[105.7874,10.0345],province:"Thành phố Cần Thơ"},







  {label:"Cầu Đi Bộ Ninh Kiều (Cầu Tình Yêu), Bến Ninh Kiều, Phường Tân An, Quận Ninh Kiều, Cần Thơ",detail:"Cầu đi bộ du lịch Bến Ninh Kiều",coordinates:[105.7891,10.0315],province:"Thành phố Cần Thơ"},







  {label:"Chợ nổi Cái Răng, Sông Cần Thơ, Phường Lê Bình, Quận Cái Răng, Cần Thơ",detail:"Chợ nổi truyền thống và điểm tham quan",coordinates:[105.7441,9.9982],province:"Thành phố Cần Thơ"},







  {label:"Chợ Cần Thơ (Chợ Cổ), Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",detail:"Chợ Cổ Cần Thơ Bến Ninh Kiều",coordinates:[105.7860,10.0348],province:"Thành phố Cần Thơ"},







  {label:"Bến xe Trung tâm Cần Thơ, Đường 2 Tháng 9, Phường Hưng Thạnh, Quận Cái Răng, Cần Thơ",detail:"Bến xe khách liên tỉnh Cần Thơ (Bến xe mới)",coordinates:[105.7680,9.9950],province:"Thành phố Cần Thơ"},







  {label:"Bến xe Cần Thơ (Bến xe 91B), Đường Nguyễn Văn Linh, Phường An Khánh, Quận Ninh Kiều, Cần Thơ",detail:"Bến xe đường 91B Cần Thơ",coordinates:[105.7592,10.0298],province:"Thành phố Cần Thơ"},







  {label:"Sân bay quốc tế Cần Thơ, 179 Đường Lê Hồng Phong, Phường Trà An, Quận Bình Thủy, Cần Thơ",detail:"Sân bay quốc tế Cần Thơ (VCA)",coordinates:[105.712,10.085],province:"Thành phố Cần Thơ"},







  {label:"Bệnh viện Đa khoa Trung ương Cần Thơ, 315 Nguyễn Văn Linh, Phường An Khánh, Quận Ninh Kiều, Cần Thơ",detail:"Bệnh viện tuyến trung ương",coordinates:[105.7538,10.0267],province:"Thành phố Cần Thơ"},







  {label:"Bệnh viện Đa khoa Thành phố Cần Thơ, 04 Châu Văn Liêm, Phường An Lạc, Quận Ninh Kiều, Cần Thơ",detail:"Bệnh viện Đa khoa TP Cần Thơ",coordinates:[105.7821,10.0316],province:"Thành phố Cần Thơ"},







  {label:"Bệnh viện Nhi đồng Cần Thơ, Đường Nguyễn Văn Cừ nối dài, Phường An Bình, Quận Ninh Kiều, Cần Thơ",detail:"Bệnh viện chuyên khoa Nhi Cần Thơ",coordinates:[105.7352,10.0151],province:"Thành phố Cần Thơ"},







  {label:"Vincom Plaza Xuân Khánh, 209 Đường 30 Tháng 4, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",detail:"Trung tâm thương mại Vincom Xuân Khánh",coordinates:[105.7718,10.0289],province:"Thành phố Cần Thơ"},







  {label:"Vincom Plaza Hùng Vương, 02 Hùng Vương, Phường Thới Bình, Quận Ninh Kiều, Cần Thơ",detail:"Trung tâm thương mại Vincom Hùng Vương",coordinates:[105.7819,10.0418],province:"Thành phố Cần Thơ"},







  {label:"Lotte Mart Cần Thơ, 84 Mậu Thân, Phường An Hòa, Quận Ninh Kiều, Cần Thơ",detail:"Đại siêu thị và rạp chiếu phim Lotte",coordinates:[105.7656,10.0441],province:"Thành phố Cần Thơ"},







  {label:"Sense City Cần Thơ (Co.opmart), 01 Đại lộ Hòa Bình, Phường Tân An, Quận Ninh Kiều, Cần Thơ",detail:"TTTM Sense City Cần Thơ",coordinates:[105.7842,10.0354],province:"Thành phố Cần Thơ"},







  {label:"GO! Cần Thơ (Big C Cần Thơ), Lô số 1, KDC Hưng Phú 1, Phường Hưng Phú, Quận Cái Răng, Cần Thơ",detail:"Siêu thị GO! Cần Thơ (Big C)",coordinates:[105.7795,10.0095],province:"Thành phố Cần Thơ"},







  {label:"Mega Market Cần Thơ (Metro cũ), Đường Nguyễn Văn Linh, Phường Hưng Lợi, Quận Ninh Kiều, Cần Thơ",detail:"Đại siêu thị MM Mega Market Cần Thơ",coordinates:[105.7562,10.0185],province:"Thành phố Cần Thơ"},







  {label:"Chợ đêm Tây Đô, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",detail:"Khu ẩm thực và chợ đêm Tây Đô",coordinates:[105.7865,10.0335],province:"Thành phố Cần Thơ"},







  {label:"Chợ đêm Ninh Kiều, Đường Phan Bội Châu, Phường Tân An, Quận Ninh Kiều, Cần Thơ",detail:"Chợ đêm phố đi bộ Ninh Kiều",coordinates:[105.7850,10.0340],province:"Thành phố Cần Thơ"},







  {label:"Công viên Lưu Hữu Phước, Đại lộ Hòa Bình, Phường An Lạc, Quận Ninh Kiều, Cần Thơ",detail:"Công viên trung tâm thành phố Cần Thơ",coordinates:[105.7808,10.0338],province:"Thành phố Cần Thơ"},







  {label:"Nhà cổ Bình Thủy, 144 Bùi Hữu Nghĩa, Phường Bình Thủy, Quận Bình Thủy, Cần Thơ",detail:"Di tích kiến trúc nghệ thuật Nhà cổ Bình Thủy",coordinates:[105.7516,10.0768],province:"Thành phố Cần Thơ"},







  {label:"Thiền viện Trúc Lâm Phương Nam, Xã Mỹ Khánh, Huyện Phong Điền, Cần Thơ",detail:"Thiền viện lớn nhất miền Tây Nam Bộ",coordinates:[105.6922,10.0108],province:"Thành phố Cần Thơ"},







  {label:"Làng du lịch Mỹ Khánh, 335 Lộ Vòng Cung, Xã Mỹ Khánh, Huyện Phong Điền, Cần Thơ",detail:"Khu du lịch sinh thái Mỹ Khánh",coordinates:[105.7058,10.0025],province:"Thành phố Cần Thơ"},















  // Vincom & Landmarks across Western Vietnam (ĐBSCL)







    // An Giang Famous Landmarks & Destinations

  {label:"Thành phố Long Xuyên, An Giang",detail:"Trung tâm kinh tế, chính trị tỉnh An Giang",coordinates:[105.4358,10.3831],province:"An Giang"},

  {label:"Thành phố Châu Đốc, An Giang",detail:"Thành phố du lịch tâm linh nổi tiếng An Giang",coordinates:[105.1147,10.7029],province:"An Giang"},

  {label:"Miếu Bà Chúa Xứ Núi Sam, Đường Châu Thị Tế, Phường Núi Sam, Thành phố Châu Đốc, An Giang",detail:"Di tích tâm linh Núi Sam · Châu Đốc, An Giang",coordinates:[105.0768,10.6782],province:"An Giang"},

  {label:"Trường Đại học An Giang (ĐHQG-HCM), 18 Ung Văn Khiêm, Phường Đông Xuyên, Thành phố Long Xuyên, An Giang",detail:"Cơ sở chính Đại học An Giang · ĐHQG-HCM",coordinates:[105.4315,10.3698],province:"An Giang"},

  {label:"Bến xe Long Xuyên, 392 Phạm Cự Lượng, Phường Mỹ Quý, Thành phố Long Xuyên, An Giang",detail:"Bến xe khách liên tỉnh Long Xuyên · An Giang",coordinates:[105.4521,10.3541],province:"An Giang"},

  {label:"Bệnh viện Đa khoa Trung tâm An Giang, 60 Ung Văn Khiêm, Phường Mỹ Phước, Thành phố Long Xuyên, An Giang",detail:"Bệnh viện đa khoa tuyến tỉnh An Giang",coordinates:[105.4360,10.3696],province:"An Giang"},

  {label:"Khu du lịch Núi Cấm (Thiên Cấm Sơn), Xã An Hảo, Thị xã Tịnh Biên, An Giang",detail:"Khu du lịch sinh thái Thất Sơn · Cáp treo Núi Cấm",coordinates:[104.9892,10.4965],province:"An Giang"},

  {label:"Rừng tràm Trà Sư, Xã Văn Giáo, Thị xã Tịnh Biên, An Giang",detail:"Khu sinh thái ngập nước rừng tràm Trà Sư · An Giang",coordinates:[105.0531,10.5528],province:"An Giang"},

  {label:"Chợ Châu Đốc, Đường Bạch Đằng, Phường Châu Phú A, Thành phố Châu Đốc, An Giang",detail:"Chợ mắm và đặc sản Châu Đốc lớn nhất miền Tây",coordinates:[105.1205,10.7078],province:"An Giang"},

  {label:"Thị xã Tân Châu, An Giang",detail:"Đô thị bờ bắc sông Tiền, An Giang",coordinates:[105.2341,10.8032],province:"An Giang"},

  {label:"Chợ nổi Long Xuyên, Sông Hậu, Phường Mỹ Phước, Thành phố Long Xuyên, An Giang",detail:"Chợ nổi đặc trưng trên sông Hậu · An Giang",coordinates:[105.4485,10.3705],province:"An Giang"},

  {label:"Huyện Thoại Sơn, An Giang",detail:"Vùng đất Thoại Ngọc Hầu, danh thắng Núi Sập, An Giang",coordinates:[105.2536,10.2748],province:"An Giang"},

  {label:"Huyện Tri Tôn, An Giang",detail:"Cổng trời Tri Tôn, Chùa Tà Pạ, Thất Sơn, An Giang",coordinates:[104.9961,10.4042],province:"An Giang"},

  {label:"Huyện Chợ Mới, An Giang",detail:"Cù lao Giêng, vùng cây ăn trái nổi tiếng An Giang",coordinates:[105.5284,10.4431],province:"An Giang"},



  {label:"Vincom Plaza Long Xuyên, 1242 Trần Hưng Đạo, Phường Mỹ Bình, Thành phố Long Xuyên, An Giang",detail:"Trung tâm thương mại Vincom Plaza Long Xuyên · An Giang",coordinates:[105.4372,10.3836],province:"An Giang"},







  {label:"Vincom Plaza Vĩnh Long, 55 Phạm Thái Bường, Phường 4, Thành phố Vĩnh Long, Vĩnh Long",detail:"Trung tâm thương mại Vincom Plaza Vĩnh Long",coordinates:[105.9723,10.2458],province:"Vĩnh Long"},







  {label:"Vincom Plaza Kiên Giang, Cô Ba, Phường Vĩnh Thanh Vân, Thành phố Rạch Giá, Kiên Giang",detail:"Trung tâm thương mại Vincom Plaza Kiên Giang",coordinates:[105.0811,10.0032],province:"Kiên Giang"},







  {label:"Vincom Plaza Cà Mau, 69 Lê Duẩn, Phường 6, Thành phố Cà Mau, Cà Mau",detail:"Trung tâm thương mại Vincom Plaza Cà Mau",coordinates:[105.1585,9.1764],province:"Cà Mau"},







  {label:"Vincom Plaza Mỹ Tho, 1A Hùng Vương, Phường 1, Thành phố Mỹ Tho, Tiền Giang",detail:"Trung tâm thương mại Vincom Plaza Mỹ Tho",coordinates:[106.3639,10.3547],province:"Tiền Giang"},







  {label:"Vincom Plaza Sóc Trăng, 22 Trần Hưng Đạo, Phường 2, Thành phố Sóc Trăng, Sóc Trăng",detail:"Trung tâm thương mại Vincom Plaza Sóc Trăng",coordinates:[105.9725,9.6015],province:"Sóc Trăng"},







  {label:"Vincom Plaza Bạc Liêu, 49 Trần Huỳnh, Phường 7, Thành phố Bạc Liêu, Bạc Liêu",detail:"Trung tâm thương mại Vincom Plaza Bạc Liêu",coordinates:[105.7235,9.2882],province:"Bạc Liêu"},























  // TP. Hồ Chí Minh landmarks







  {label:"Trường Đại học Tôn Đức Thắng, 19 Nguyễn Hữu Thọ, Phường Tân Phong, Quận 7, Thành phố Hồ Chí Minh",detail:"Trường đại học và khu vực học tập",coordinates:[106.711,10.735],province:"Thành phố Hồ Chí Minh"},







  {label:"Chợ Bến Thành, Đường Lê Lợi, Phường Bến Thành, Quận 1, Thành phố Hồ Chí Minh",detail:"Biểu tượng trung tâm TP. Hồ Chí Minh",coordinates:[106.696,10.772],province:"Thành phố Hồ Chí Minh"},







  {label:"Phố đi bộ Nguyễn Huệ, Quận 1, Thành phố Hồ Chí Minh",detail:"Quảng trường đi bộ trung tâm TP.HCM",coordinates:[106.7032,10.7745],province:"Thành phố Hồ Chí Minh"},







  {label:"Nhà thờ Đức Bà Sài Gòn, 01 Công xã Paris, Phường Bến Nghé, Quận 1, Thành phố Hồ Chí Minh",detail:"Nhà thờ chính tòa Đức Bà Sài Gòn",coordinates:[106.6990,10.7798],province:"Thành phố Hồ Chí Minh"},







  {label:"Dinh Độc Lập, 135 Nam Kỳ Khởi Nghĩa, Phường Bến Thành, Quận 1, Thành phố Hồ Chí Minh",detail:"Di tích lịch sử Dinh Độc Lập",coordinates:[106.6953,10.7770],province:"Thành phố Hồ Chí Minh"},







  {label:"Landmark 81, 720A Điện Biên Phủ, Phường 22, Quận Bình Thạnh, Thành phố Hồ Chí Minh",detail:"Tòa nhà cao nhất Việt Nam",coordinates:[106.7218,10.7951],province:"Thành phố Hồ Chí Minh"},







  {label:"Sân bay quốc tế Tân Sơn Nhất, Đường Trường Sơn, Quận Tân Bình, Thành phố Hồ Chí Minh",detail:"Sân bay quốc tế Tân Sơn Nhất (SGN)",coordinates:[106.652,10.818],province:"Thành phố Hồ Chí Minh"},







  {label:"Bến xe Miền Tây, 395 Kinh Dương Vương, Phường An Lạc, Quận Bình Tân, Thành phố Hồ Chí Minh",detail:"Bến xe Miền Tây",coordinates:[106.6186,10.7410],province:"Thành phố Hồ Chí Minh"},







  {label:"Bến xe Miền Đông mới, Đường Hoàng Hữu Nam, Phường Long Bình, TP Thủ Đức, Thành phố Hồ Chí Minh",detail:"Bến xe Miền Đông mới",coordinates:[106.8378,10.8710],province:"Thành phố Hồ Chí Minh"},







  {label:"Quận 7, Thành phố Hồ Chí Minh",detail:"Khu dân cư và trung tâm thương mại",coordinates:[106.729,10.737],province:"Thành phố Hồ Chí Minh"},







  {label:"Phường Tân Phú, Quận 7, Thành phố Hồ Chí Minh",detail:"Khu dân cư, công viên và khu thương mại",coordinates:[106.722,10.749],province:"Thành phố Hồ Chí Minh"},







  {label:"Phú Mỹ Hưng, Quận 7, Thành phố Hồ Chí Minh",detail:"Khu đô thị kiểu mẫu Phú Mỹ Hưng",coordinates:[106.717,10.733],province:"Thành phố Hồ Chí Minh"},







  {label:"Crescent Mall, 101 Tôn Dật Tiên, Phường Tân Phú, Quận 7, Thành phố Hồ Chí Minh",detail:"Trung tâm thương mại Crescent Mall",coordinates:[106.731,10.734],province:"Thành phố Hồ Chí Minh"},







  {label:"SC VivoCity, 1058 Nguyễn Văn Linh, Phường Tân Phong, Quận 7, Thành phố Hồ Chí Minh",detail:"Trung tâm thương mại SC VivoCity",coordinates:[106.7025,10.7312],province:"Thành phố Hồ Chí Minh"},







  {label:"Ngã tư Hưng Long, Quận 7, Thành phố Hồ Chí Minh",detail:"Giao lộ và điểm bắt đầu",coordinates:[106.695,10.744],province:"Thành phố Hồ Chí Minh"},















  // Hà Nội landmarks







  {label:"Hồ Hoàn Kiếm (Hồ Gươm), Quận Hoàn Kiếm, Hà Nội",detail:"Trung tâm thủ đô Hà Nội",coordinates:[105.852,21.028],province:"Hà Nội"},







  {label:"Lăng Chủ tịch Hồ Chí Minh, 2 Hùng Vương, Điện Bàn, Ba Đình, Hà Nội",detail:"Lăng Bác Hồ",coordinates:[105.8347,21.0368],province:"Hà Nội"},







  {label:"Văn Miếu - Quốc Tử Giám, 58 Quốc Tử Giám, Văn Miếu, Đống Đa, Hà Nội",detail:"Trường đại học đầu tiên của Việt Nam",coordinates:[105.8358,21.0294],province:"Hà Nội"},







  {label:"Sân bay quốc tế Nội Bài, Huyện Sóc Sơn, Hà Nội",detail:"Sân bay quốc tế Nội Bài (HAN)",coordinates:[105.805,21.221],province:"Hà Nội"},



  // Các trường Đại học lớn tại TP. Hồ Chí Minh

  {label:"Trường Đại học Nông Lâm TP.HCM, Khu phố 6, Phường Linh Trung, Thành phố Thủ Đức, Thành phố Hồ Chí Minh",detail:"Trường Đại học Nông Lâm TP.HCM (NLU) · Quốc lộ 1A, Thủ Đức",coordinates:[106.7889,10.8723],province:"Thành phố Hồ Chí Minh",category:"university"},

  {label:"Đại học Quốc gia TP.HCM, Phường Linh Trung, Thành phố Thủ Đức, Thành phố Hồ Chí Minh",detail:"Khu đô thị Đại học Quốc gia TP.HCM (ĐHQG-HCM)",coordinates:[106.8031,10.8700],province:"Thành phố Hồ Chí Minh",category:"university"},

  {label:"Trường Đại học Bách Khoa TP.HCM (Cơ sở 1), 268 Lý Thường Kiệt, Phường 14, Quận 10, Thành phố Hồ Chí Minh",detail:"Trường Đại học Bách Khoa - ĐHQG TP.HCM",coordinates:[106.6578,10.7725],province:"Thành phố Hồ Chí Minh",category:"university"},

  {label:"Trường Đại học Bách Khoa TP.HCM (Cơ sở 2), Khu đô thị ĐHQG-HCM, Phường Linh Trung, Thành phố Thủ Đức, Thành phố Hồ Chí Minh",detail:"Cơ sở 2 ĐH Bách Khoa TP.HCM · Giảng đường & KTX Thủ Đức",coordinates:[106.8055,10.8805],province:"Thành phố Hồ Chí Minh",category:"university"},

  {label:"Trường Đại học Sư phạm Kỹ thuật TP.HCM (HCMUTE), 01 Võ Văn Ngân, Phường Linh Chiểu, Thành phố Thủ Đức, Thành phố Hồ Chí Minh",detail:"ĐH Sư phạm Kỹ thuật TP.HCM · Ngã tư Thủ Đức",coordinates:[106.7720,10.8510],province:"Thành phố Hồ Chí Minh",category:"university"},

  {label:"Trường Đại học Công nghệ Thông tin (UIT), Khu phố 6, Phường Linh Trung, Thành phố Thủ Đức, Thành phố Hồ Chí Minh",detail:"ĐH Công nghệ Thông tin · ĐHQG TP.HCM",coordinates:[106.8032,10.8702],province:"Thành phố Hồ Chí Minh",category:"university"},

  {label:"Trường Đại học Khoa học Tự nhiên TP.HCM, 227 Nguyễn Văn Cừ, Phường 4, Quận 5, Thành phố Hồ Chí Minh",detail:"ĐH Khoa học Tự nhiên - ĐHQG TP.HCM",coordinates:[106.6822,10.7628],province:"Thành phố Hồ Chí Minh",category:"university"},

  {label:"Trường Đại học Khoa học Tự nhiên TP.HCM (Cơ sở 2), Phường Linh Trung, Thành phố Thủ Đức, Thành phố Hồ Chí Minh",detail:"Cơ sở Thủ Đức ĐH Khoa học Tự nhiên",coordinates:[106.7997,10.8756],province:"Thành phố Hồ Chí Minh",category:"university"},

  {label:"Trường Đại học Kinh tế TP.HCM (UEH), 59C Nguyễn Đình Chiểu, Phường Võ Thị Sáu, Quận 3, Thành phố Hồ Chí Minh",detail:"Trường Đại học Kinh tế TP.HCM (Cơ sở A)",coordinates:[106.6961,10.7828],province:"Thành phố Hồ Chí Minh",category:"university"},

  {label:"Trường Đại học Y Dược TP.HCM, 217 Hồng Bàng, Phường 11, Quận 5, Thành phố Hồ Chí Minh",detail:"Đại học Y Dược TP.HCM",coordinates:[106.6601,10.7550],province:"Thành phố Hồ Chí Minh",category:"university"},

  {label:"Trường Đại học Sư phạm TP.HCM, 280 An Dương Vương, Phường 4, Quận 5, Thành phố Hồ Chí Minh",detail:"Đại học Sư phạm TP.HCM",coordinates:[106.6789,10.7595],province:"Thành phố Hồ Chí Minh",category:"university"},

  {label:"Trường Đại học Ngoại thương (Cơ sở 2 TP.HCM), 15 Đường D5, Phường 25, Quận Bình Thạnh, Thành phố Hồ Chí Minh",detail:"Cơ sở 2 ĐH Ngoại thương TP.HCM",coordinates:[106.7132,10.8038],province:"Thành phố Hồ Chí Minh",category:"university"},

  {label:"Trường Đại học Công nghiệp TP.HCM (IUH), 12 Nguyễn Văn Bảo, Phường 4, Quận Gò Vấp, Thành phố Hồ Chí Minh",detail:"Đại học Công nghiệp TP.HCM",coordinates:[106.6877,10.8222],province:"Thành phố Hồ Chí Minh",category:"university"},

  {label:"Trường Đại học Công Thương TP.HCM (HUIT), 140 Lê Trọng Tấn, Phường Tây Thạnh, Quận Tân Phú, Thành phố Hồ Chí Minh",detail:"Đại học Công Thương TP.HCM (HUIT / tiền thân ĐH Công nghiệp Thực phẩm)",coordinates:[106.6286,10.8066],province:"Thành phố Hồ Chí Minh",category:"university"},

  {label:"Bệnh viện Chợ Rẫy, 201B Nguyễn Chí Thanh, Phường 12, Quận 5, Thành phố Hồ Chí Minh",detail:"Bệnh viện Đa khoa tuyến Trung ương hàng đầu phía Nam",coordinates:[106.6596,10.7578],province:"Thành phố Hồ Chí Minh",category:"hospital"},

  {label:"Bệnh viện Đại học Y Dược TP.HCM, 215 Hồng Bàng, Phường 11, Quận 5, Thành phố Hồ Chí Minh",detail:"Bệnh viện Đa khoa uy tín tuyến Trung ương",coordinates:[106.6605,10.7556],province:"Thành phố Hồ Chí Minh",category:"hospital"},

  // Các trường Đại học lớn miền Trung & miền Bắc
  {label:"Đại học Huế, 03 Lê Lợi, Phường Vĩnh Ninh, Thành phố Huế, Thừa Thiên Huế",detail:"Đại học Vùng Huế · Trung tâm đào tạo miền Trung",coordinates:[107.5908,16.4678],province:"Thừa Thiên Huế",category:"university"},

  {label:"Đại học Đà Nẵng, 41 Lê Duẩn, Phường Hải Châu 1, Quận Hải Châu, Thành phố Đà Nẵng",detail:"Đại học Vùng Đà Nẵng · Trung tâm đại học miền Trung",coordinates:[108.2198,16.0718],province:"Thành phố Đà Nẵng",category:"university"},

  {label:"Đại học Bách khoa Hà Nội (HUST), 01 Đại Cồ Việt, Phường Bách Khoa, Quận Hai Bà Trưng, Hà Nội",detail:"Trường Đại học Bách khoa Hà Nội",coordinates:[105.8431,21.0044],province:"Hà Nội",category:"university"},

  {label:"Trường Đại học Kinh tế Quốc dân (NEU), 207 Giải Phóng, Phường Đồng Tâm, Quận Hai Bà Trưng, Hà Nội",detail:"Trường Đại học Kinh tế Quốc dân",coordinates:[105.8427,20.9996],province:"Hà Nội",category:"university"},

  {label:"Đại học Quốc gia Hà Nội (VNU), 144 Xuân Thủy, Phường Dịch Vọng Hậu, Quận Cầu Giấy, Hà Nội",detail:"Đại học Quốc gia Hà Nội · Cơ sở Cầu Giấy",coordinates:[105.7826,21.0373],province:"Hà Nội",category:"university"},



  // Chuỗi cửa hàng Jollibee, quán ăn & Fastfood nổi tiếng (Hỗ trợ tìm kiếm gần đây & danh mục)

  {label:"Jollibee 3 Tháng 2 Cần Thơ, 132K Đường 3 Tháng 2, Phường Hưng Lợi, Quận Ninh Kiều, Cần Thơ",detail:"Cửa hàng gà rán Jollibee · Đường 3 Tháng 2, Ninh Kiều",coordinates:[105.7685,10.0245],province:"Thành phố Cần Thơ",category:"restaurant"},

  {label:"Jollibee Sense City Cần Thơ, TTTM Sense City, 01 Đại lộ Hòa Bình, Phường Tân An, Quận Ninh Kiều, Cần Thơ",detail:"Cửa hàng thức ăn nhanh Jollibee Sense City",coordinates:[105.7842,10.0354],province:"Thành phố Cần Thơ",category:"restaurant"},

  {label:"Jollibee Vincom Hùng Vương, TTTM Vincom Plaza, 02 Hùng Vương, Phường Thới Bình, Quận Ninh Kiều, Cần Thơ",detail:"Gà rán và mì Ý Jollibee Vincom Hùng Vương",coordinates:[105.7819,10.0418],province:"Thành phố Cần Thơ",category:"restaurant"},

  {label:"Jollibee Vincom Xuân Khánh, 209 Đường 30 Tháng 4, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",detail:"Jollibee Vincom Plaza Xuân Khánh",coordinates:[105.7718,10.0289],province:"Thành phố Cần Thơ",category:"restaurant"},

  {label:"Jollibee Lotte Mart Cần Thơ, 84 Mậu Thân, Phường An Hòa, Quận Ninh Kiều, Cần Thơ",detail:"Cửa hàng Jollibee Siêu thị Lotte Mart Cần Thơ",coordinates:[105.7656,10.0441],province:"Thành phố Cần Thơ",category:"restaurant"},

  {label:"Jollibee GO! Cần Thơ (Big C), Lô số 1, KDC Hưng Phú 1, Phường Hưng Phú, Quận Cái Răng, Cần Thơ",detail:"Cửa hàng Jollibee Siêu thị GO! Cần Thơ",coordinates:[105.7795,10.0095],province:"Thành phố Cần Thơ",category:"restaurant"},

  {label:"Quán Cơm Tấm Cây Cẩm, 24 Đường 3 Tháng 2, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",detail:"Quán ăn cơm tấm bình dân gần ĐH Cần Thơ",coordinates:[105.7690,10.0290],province:"Thành phố Cần Thơ",category:"restaurant"},

  {label:"Quán Bún Bò Huế Huỳnh Châu, 166 Phan Đình Phùng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",detail:"Quán ăn bún bò nổi tiếng trung tâm Ninh Kiều",coordinates:[105.7830,10.0320],province:"Thành phố Cần Thơ",category:"restaurant"},

  {label:"Quán Phở Nga Cần Thơ, 103 Ngô Quyền, Phường Tân An, Quận Ninh Kiều, Cần Thơ",detail:"Quán phở truyền thống Cần Thơ",coordinates:[105.7825,10.0342],province:"Thành phố Cần Thơ",category:"restaurant"},

  {label:"Quán Nem Nướng Thanh Vân, 17 Đại lộ Hòa Bình, Phường Tân An, Quận Ninh Kiều, Cần Thơ",detail:"Quán ăn nem nướng đặc sản Ninh Kiều",coordinates:[105.7835,10.0350],province:"Thành phố Cần Thơ",category:"restaurant"},

  {label:"Quán Vịt Nấu Chao Thành Giao, Hẻm 1 Lý Tự Trọng, Phường An Phú, Quận Ninh Kiều, Cần Thơ",detail:"Quán lẩu vịt nấu chao đặc sản Cần Thơ",coordinates:[105.7760,10.0360],province:"Thành phố Cần Thơ",category:"restaurant"},

  {label:"KFC Sense City Cần Thơ, 01 Đại lộ Hòa Bình, Phường Tân An, Quận Ninh Kiều, Cần Thơ",detail:"Cửa hàng gà rán KFC Sense City",coordinates:[105.7845,10.0352],province:"Thành phố Cần Thơ",category:"restaurant"},

  {label:"Lotteria 30 Tháng 4 Cần Thơ, 10 Đường 30 Tháng 4, Phường An Phú, Quận Ninh Kiều, Cần Thơ",detail:"Cửa hàng thức ăn nhanh Lotteria",coordinates:[105.7790,10.0330],province:"Thành phố Cần Thơ",category:"restaurant"},

  {label:"Highlands Coffee Đại lộ Hòa Bình, 02 Đại lộ Hòa Bình, Phường Tân An, Quận Ninh Kiều, Cần Thơ",detail:"Quán cà phê Highlands trung tâm Ninh Kiều",coordinates:[105.7840,10.0350],province:"Thành phố Cần Thơ",category:"cafe"},

  {label:"Jollibee SC VivoCity, 1058 Nguyễn Văn Linh, Phường Tân Phong, Quận 7, Thành phố Hồ Chí Minh",detail:"Cửa hàng Jollibee TTTM SC VivoCity",coordinates:[106.7025,10.7312],province:"Thành phố Hồ Chí Minh",category:"restaurant"},

  {label:"Jollibee Crescent Mall, 101 Tôn Dật Tiên, Phường Tân Phú, Quận 7, Thành phố Hồ Chí Minh",detail:"Cửa hàng gà rán Jollibee Crescent Mall",coordinates:[106.7310,10.7340],province:"Thành phố Hồ Chí Minh",category:"restaurant"},

  {label:"Jollibee Landmark 81, 720A Điện Biên Phủ, Phường 22, Quận Bình Thạnh, Thành phố Hồ Chí Minh",detail:"Cửa hàng Jollibee Vincom Landmark 81",coordinates:[106.7218,10.7951],province:"Thành phố Hồ Chí Minh",category:"restaurant"},

  {label:"Jollibee Võ Văn Ngân Thủ Đức, 216 Võ Văn Ngân, Phường Bình Thọ, Thành phố Thủ Đức, Thành phố Hồ Chí Minh",detail:"Cửa hàng thức ăn nhanh Jollibee Thủ Đức",coordinates:[106.7710,10.8520],province:"Thành phố Hồ Chí Minh",category:"restaurant"},

  {label:"Jollibee Trần Hưng Đạo, 354 Trần Hưng Đạo, Phường 2, Quận 5, Thành phố Hồ Chí Minh",detail:"Cửa hàng thức ăn nhanh Jollibee",coordinates:[106.6780,10.7530],province:"Thành phố Hồ Chí Minh",category:"restaurant"},

  {label:"Quán Cơm Tấm Ba Ghiền, 84 Đặng Văn Ngữ, Phường 10, Quận Phú Nhuận, Thành phố Hồ Chí Minh",detail:"Quán cơm tấm truyền thống nổi tiếng TP.HCM",coordinates:[106.6720,10.7930],province:"Thành phố Hồ Chí Minh",category:"restaurant"},

  {label:"Quán Phở Hòa Pasteur, 260C Pasteur, Phường Võ Thị Sáu, Quận 3, Thành phố Hồ Chí Minh",detail:"Quán phở bò truyền thống lâu năm TP.HCM",coordinates:[106.6880,10.7870],province:"Thành phố Hồ Chí Minh",category:"restaurant"}

];







const OVERPASS_ENDPOINTS=[







  "https://overpass-api.de/api/interpreter",







  "https://overpass.kumi.systems/api/interpreter",







  "https://overpass.private.coffee/api/interpreter"







];







const PROVINCE_ALIAS_MAP = {

  "hcm": "ho chi minh",

  "tphcm": "ho chi minh",

  "tp hcm": "ho chi minh",

  "tp.hcm": "ho chi minh",

  "sai gon": "ho chi minh",

  "saigon": "ho chi minh",

  "sg": "ho chi minh",

  "thu duc": "ho chi minh",

  "tp thu duc": "ho chi minh",

  "can tho": "can tho",

  "ct": "can tho",

  "tp can tho": "can tho",

  "ha noi": "ha noi",

  "hn": "ha noi",

  "tp ha noi": "ha noi",

  "da nang": "da nang",

  "dn": "da nang",

  "tp da nang": "da nang",

  "hue": "hue",

  "thua thien hue": "hue",

  "tt hue": "hue",

  "tp hue": "hue",

  "hai phong": "hai phong",

  "hp": "hai phong",

  "nha trang": "khanh hoa",

  "khanh hoa": "khanh hoa",

  "da lat": "lam dong",

  "dalat": "lam dong",

  "lam dong": "lam dong",

  "vung tau": "ba ria vung tau",

  "ba ria": "ba ria vung tau",

  "brvt": "ba ria vung tau",

  "quy nhon": "binh dinh",

  "binh dinh": "binh dinh",

  "phan thiet": "binh thuan",

  "binh thuan": "binh thuan",

  "buon ma thuot": "dak lak",

  "bmt": "dak lak",

  "dak lak": "dak lak",

  "dac lac": "dak lak",

  "quang ninh": "quang ninh",

  "ha long": "quang ninh",

  "nghe an": "nghe an",

  "vinh": "nghe an",

  "tp vinh": "nghe an",

  "thanh hoa": "thanh hoa",

  "quang nam": "quang nam",

  "hoi an": "quang nam",

  "tam ky": "quang nam",

  "quang ngai": "quang ngai",

  "quang binh": "quang binh",

  "dong hoi": "quang binh",

  "quang tri": "quang tri",

  "dong ha": "quang tri",

  "phu yen": "phu yen",

  "tuy hoa": "phu yen",

  "gia lai": "gia lai",

  "pleiku": "gia lai",

  "kon tum": "kon tum",

  "dak nong": "dak nong",

  "dac nong": "dak nong",

  "tay ninh": "tay ninh",

  "binh phuoc": "binh phuoc",

  "dong xoai": "binh phuoc",

  "long an": "long an",

  "tan an": "long an",

  "ninh thuan": "ninh thuan",

  "phan rang": "ninh thuan",

  "ninh binh": "ninh binh",

  "nam dinh": "nam dinh",

  "thai binh": "thai binh",

  "hai duong": "hai duong",

  "hung yen": "hung yen",

  "bac ninh": "bac ninh",

  "bac giang": "bac giang",

  "vinh phuc": "vinh phuc",

  "vinh yen": "vinh phuc",

  "phu tho": "phu tho",

  "viet tri": "phu tho",

  "thai nguyen": "thai nguyen",

  "lao cai": "lao cai",

  "sapa": "lao cai",

  "sa pa": "lao cai",

  "hoa binh": "hoa binh",

  "son la": "son la",

  "dien bien": "dien bien",

  "ha giang": "ha giang",

  "cao bang": "cao bang",

  "lang son": "lang son",

  "an giang": "an giang",

  "long xuyen": "an giang",

  "chau doc": "an giang",

  "hau giang": "hau giang",

  "vi thanh": "hau giang",

  "kien giang": "kien giang",

  "rach gia": "kien giang",

  "phu quoc": "kien giang",

  "tien giang": "tien giang",

  "my tho": "tien giang",

  "vinh long": "vinh long",

  "dong thap": "dong thap",

  "cao lanh": "dong thap",

  "sa dec": "dong thap",

  "ben tre": "ben tre",

  "tra vinh": "tra vinh",

  "soc trang": "soc trang",

  "bac lieu": "bac lieu",

  "ca mau": "ca mau",

  "binh duong": "binh duong",

  "dong nai": "dong nai"

};



const PROVINCE_COORDINATES = {

  "ho chi minh": [106.696, 10.776],

  "can tho": [105.783, 10.033],

  "ha noi": [105.834, 21.028],

  "da nang": [108.220, 16.054],

  "hue": [107.579, 16.458],

  "hai phong": [106.688, 20.844],

  "khanh hoa": [109.196, 12.238],

  "lam dong": [108.458, 11.940],

  "ba ria vung tau": [107.084, 10.346],

  "binh dinh": [109.219, 13.782],

  "binh thuan": [108.102, 10.927],

  "dak lak": [108.038, 12.666],

  "quang ninh": [107.042, 20.950],

  "nghe an": [105.681, 18.679],

  "thanh hoa": [105.776, 19.807],

  "quang nam": [108.327, 15.880],

  "quang ngai": [108.804, 15.120],

  "quang binh": [106.622, 17.472],

  "quang tri": [107.195, 16.816],

  "phu yen": [109.309, 13.088],

  "gia lai": [108.014, 13.983],

  "kon tum": [108.007, 14.354],

  "dak nong": [107.684, 12.003],

  "tay ninh": [106.098, 11.310],

  "binh phuoc": [106.883, 11.533],

  "long an": [106.413, 10.536],

  "ninh thuan": [108.988, 11.565],

  "ninh binh": [105.975, 20.250],

  "nam dinh": [106.168, 20.420],

  "thai binh": [106.336, 20.446],

  "hai duong": [106.331, 20.938],

  "hung yen": [106.051, 20.646],

  "bac ninh": [106.075, 21.186],

  "bac giang": [106.194, 21.273],

  "vinh phuc": [105.596, 21.309],

  "phu tho": [105.378, 21.322],

  "thai nguyen": [105.844, 21.594],

  "lao cai": [103.975, 22.485],

  "hoa binh": [105.337, 20.817],

  "son la": [103.914, 21.328],

  "dien bien": [103.016, 21.386],

  "ha giang": [104.983, 22.823],

  "cao bang": [106.257, 22.666],

  "lang son": [106.761, 21.853],

  "an giang": [105.435, 10.383],

  "hau giang": [105.467, 9.784],

  "kien giang": [105.080, 10.012],

  "tien giang": [106.363, 10.354],

  "vinh long": [105.972, 10.245],

  "dong thap": [105.633, 10.457],

  "ben tre": [106.375, 10.243],

  "tra vinh": [106.346, 9.936],

  "soc trang": [105.974, 9.603],

  "bac lieu": [105.723, 9.288],

  "ca mau": [105.158, 9.176],

  "binh duong": [106.653, 10.980],

  "dong nai": [106.835, 10.957]

};



function detectTargetProvince(text) {

  if (!text) return null;

  const norm = normalizeAddressText(text);

  const sortedKeys = Object.keys(PROVINCE_ALIAS_MAP).sort((a,b) => b.length - a.length);

  for (const key of sortedKeys) {

    const reg = new RegExp(`(^|[^\\p{L}\\p{N}])${key}([^\\p{L}\\p{N}]|$)`, 'u');

    if (reg.test(norm)) {

      return PROVINCE_ALIAS_MAP[key];

    }

  }

  return null;

}



function expandSearchText(query) {

  let normalized = normalizeAddressText(query || "");

  if (!normalized) return "";



  normalized = normalized

    .replace(/\b(o|tai|gan)\s+(hcm|tphcm|tp hcm|tp\.hcm|sai gon|ha noi|can tho|da nang|an giang|binh duong|dong nai)\b/g, "$2")

    .replace(/\bjolibee\b/g, "jollibee")

    // Các quận viết tắt: q1, q.1, q 1 -> quan 1

    .replace(/\bq\.?\s*([0-9]{1,2})\b/g, "quan $1")

    .replace(/\bq\.?\s*(ninh kieu|cai rang|binh thuy|o mon|thot not)\b/g, "quan $1")

    .replace(/\bq\.?\s*(binh thanh|go vap|tan binh|phu nhuan|tan phu|binh tan)\b/g, "quan $1")

    .replace(/\bq\.?\s*thu duc\b/g, "tp thu duc")

    .replace(/\btphcm\b|\btp\s*hcm\b|\bhcm\b/g, "ho chi minh")

    .replace(/\bhn\b/g, "ha noi")

    .replace(/\bdn\b/g, "da nang")

    .replace(/\bct\b/g, "can tho")

    // Trường đại học & viện

    .replace(/\bcd\s*y\s*te\b|\by\s*te\s*ct\b/g, "cao dang y te can tho")

    .replace(/\bcd\b/g, "cao dang")

    .replace(/\bdhct\b/g, "dai hoc can tho")

    .replace(/\bdhyd\b|\bdh y duoc\b|\by duoc\b/g, "dai hoc y duoc")

    .replace(/\bdhbk\b|\bbktphcm\b|\bbk\b/g, "dai hoc bach khoa")

    .replace(/\bdhkhtn\b|\bkhtn\b/g, "dai hoc khoa hoc tu nhien")

    .replace(/\bdhnl\b|\bnl\b|\bnlu\b/g, "nong lam")

    .replace(/\bdhsp\b|\bspkt\b/g, "su pham ky thuat")

    .replace(/\bhuit\b/g, "dai hoc cong thuong")
    .replace(/\bcho ray\b/g, "benh vien cho ray")
    .replace(/\bhust\b/g, "bach khoa ha noi")
    .replace(/\bneu\b/g, "kinh te quoc dan")
    .replace(/\bdhh\b/g, "dai hoc hue")
    .replace(/\bdhdn\b/g, "dai hoc da nang")
    .replace(/\bvnu\b/g, "dai hoc quoc gia")
    .replace(/\buit\b/g, "cong nghe thong tin")

    .replace(/\bdhueh\b|\bueh\b/g, "dai hoc kinh te")

    .replace(/\btn\b|\btdt\b|\bdhtdt\b/g, "ton duc thang")

    .replace(/\buniv\b|\bdh\b/g, "dai hoc")

    // Bến xe & Sân bay

    .replace(/\bbx\s*md\b|\bbx\s*mien dong\b/g, "ben xe mien dong")

    .replace(/\bbx\s*mt\b|\bbx\s*mien tay\b/g, "ben xe mien tay")

    .replace(/\bbx\s*ct\b|\bbx\s*can tho\b/g, "ben xe can tho")

    .replace(/\bbx\b/g, "ben xe")

    .replace(/\bsb\s*tsn\b|\btsn\b/g, "san bay tan son nhat")

    .replace(/\bsb\s*noi bai\b/g, "san bay noi bai")

    // Cơ sở y tế, thương mại, dân cư

    .replace(/\bbv\b/g, "benh vien")

    .replace(/\btttm\b/g, "trung tam thuong mai")

    .replace(/\bkdc\b/g, "khu dan cu")

    .replace(/\bkcn\b/g, "khu cong nghiep")

    .replace(/\bdiem\b/g, "diem location")

    .replace(/\ba\b/g, "diem a location a")

    .replace(/\bb\b/g, "diem b location b");



  return normalized.replace(/\s+/g, " ").trim();

}



function fallbackAddressSearch(query, nearbyCoordinates){

  const normalized = normalizeAddressText(query || "");

  if(!normalized) return [];



  const expanded = expandSearchText(normalized);

  const tokens = [...new Set((expanded.match(/[\p{L}\p{N}]+/gu)||[]))].filter(t => t.length >= 2);

  const targetedProv = detectTargetProvince(normalized);



  const isFoodQuery = /\b(quan an|tiem an|nha hang|com tam|bun bo|pho|jollibee|jolibee|kfc|lotteria|ga ran|an uong|am thuc)\b/.test(expanded);

  const isCafeQuery = /\b(ca phe|cafe|coffee|tra sua|highlands|phuc long)\b/.test(expanded);



  return FALLBACK_ADDRESSES.map(place => {

    const [longitude, latitude] = place.coordinates;

    const distanceKm = nearbyCoordinates ? haversineDistance(nearbyCoordinates[1], nearbyCoordinates[0], latitude, longitude) : undefined;

    const haystack = normalizeAddressText(`${place.label} ${place.detail || ""} ${place.province || ""}`);

    let textScore = 0;



    // Ưu tiên cao nhất cho Điểm A và Điểm B

    if (normalized === "a" || normalized === "diem a" || normalized === "location a" || normalized.startsWith("diem a") || normalized.startsWith("location a")) {

      if (haystack.includes("location a") || haystack.includes("diem a")) textScore = 500;

    } else if (normalized === "b" || normalized === "diem b" || normalized === "location b" || normalized.startsWith("diem b") || normalized.startsWith("location b")) {

      if (haystack.includes("location b") || haystack.includes("diem b")) textScore = 500;

    }



    if (!textScore) {

      if (targetedProv && !haystack.includes(targetedProv)) {

        return {...place, searchDistanceKm: distanceKm, textScore: 0};

      }



      if (isFoodQuery && place.category === "restaurant") {

        textScore = 120;

      } else if (isCafeQuery && place.category === "cafe") {

        textScore = 120;

      }



      if (haystack.includes(normalized) || haystack.includes(expanded)) {

        const normLabel = normalizeAddressText(place.label);

        textScore = Math.max(textScore, (haystack.startsWith(normalized) || normLabel.includes(normalized) || normLabel.includes(expanded)) ? 350 : 280);

      } else if (tokens.length >= 2) {

        const placeTokens = [...new Set((haystack.match(/[\p{L}\p{N}]+/gu)||[]))].filter(t => t.length >= 2);

        const matchedTokens = tokens.filter(token => placeTokens.some(pt => pt === token || (token.length >= 3 && pt.startsWith(token)) || (pt.length >= 3 && token.startsWith(pt))));

        if (matchedTokens.length >= Math.ceil(tokens.length * 0.8)) {

          textScore = Math.max(textScore, 60 + matchedTokens.length * 15);

        }

      } else if (tokens.length === 1 && tokens[0].length >= 3) {

        if (haystack.includes(tokens[0])) {

          textScore = Math.max(textScore, 100);

        }

      }

    }

    return {...place, searchDistanceKm: distanceKm, textScore};

  }).filter(p => p.textScore > 0).sort((left, right) => {

    if (right.textScore !== left.textScore) return right.textScore - left.textScore;

    return (left.searchDistanceKm || 999) - (right.searchDistanceKm || 999);

  });

}



async function fetchOverpass(query,signal){







  let lastError=new Error("Nearby place search unavailable");







  for(const endpoint of OVERPASS_ENDPOINTS){







    if(signal?.aborted)throw Object.assign(new Error("Search cancelled"),{name:"AbortError"});







    const controller=new AbortController();







    const timeout=setTimeout(()=>controller.abort(),2500);







    const abortSearch=()=>controller.abort();







    signal?.addEventListener("abort",abortSearch,{once:true});







    try{







      const response=await fetch(`${endpoint}?data=${encodeURIComponent(query)}`,{signal:controller.signal});







      if(response.ok)return await response.json();







      lastError=new Error(`Overpass returned ${response.status}`);







    }catch(error){







      if(signal?.aborted)throw error;







      lastError=error;







    }finally{







      clearTimeout(timeout);







      signal?.removeEventListener("abort",abortSearch);







    }







  }







  throw lastError;







}







const addressProvider={







  async search(query,signal,nearbyCoordinates){



    const VN_LON=105.8;const VN_LAT=16.0;

    const targetProv = detectTargetProvince(query);



    // Chuẩn hóa câu truy vấn gửi đến API để tránh từ nối và từ viết tắt gây lỗi API

    let cleanApiQuery = expandSearchText(query);

    if(targetProv){

      cleanApiQuery = cleanApiQuery.replace(/\b(o|tai)\s+/g, " ").trim();

      if(!cleanApiQuery.includes(targetProv)){

        cleanApiQuery = `${cleanApiQuery} ${targetProv}`;

      }

    }



    // Tọa độ định hướng: nếu tìm tỉnh khác (như TP.HCM) thì bias theo tỉnh đích

    let photonLon = VN_LON;

    let photonLat = VN_LAT;

    if(targetProv && PROVINCE_COORDINATES[targetProv]){

      photonLon = PROVINCE_COORDINATES[targetProv][0];

      photonLat = PROVINCE_COORDINATES[targetProv][1];

    } else if(nearbyCoordinates){

      photonLon = nearbyCoordinates[0];

      photonLat = nearbyCoordinates[1];

    }



    // --- 1 & 2: Song song Photon + Nominatim với timeout riêng biệt để phản hồi siêu tốc ---
    const searchPhoton = async () => {
      try {
        const pCtrl = new AbortController();
        const pTimeout = setTimeout(() => pCtrl.abort(), 3000);
        signal?.addEventListener("abort", () => pCtrl.abort(), { once: true });
        const params = new URLSearchParams({ q: cleanApiQuery || query, limit: "20", lang: "default" });
        params.set("lon", String(photonLon));
        params.set("lat", String(photonLat));
        const response = await fetch(`https://photon.komoot.io/api/?${params}`, { signal: pCtrl.signal });
        clearTimeout(pTimeout);
        if (response.ok) {
          const data = await response.json();
          return (data.features || []).map(placeFromFeature).filter(p => {
            if (!p) return false;
            const [lon, lat] = p.coordinates;
            return lon >= 102 && lon <= 110 && lat >= 8 && lat <= 24;
          });
        }
      } catch (err) {
        if (signal?.aborted) throw err;
      }
      return [];
    };

    const searchNominatim = async () => {
      try {
        const nCtrl = new AbortController();
        const nTimeout = setTimeout(() => nCtrl.abort(), 3500);
        signal?.addEventListener("abort", () => nCtrl.abort(), { once: true });
        const params = new URLSearchParams({ q: cleanApiQuery || query, format: "jsonv2", addressdetails: "1", countrycodes: "vn", limit: "15", "accept-language": "vi" });
        if (nearbyCoordinates && !targetProv) {
          const [lon, lat] = nearbyCoordinates;
          const delta = 1.8;
          params.set("viewbox", `${lon - delta},${lat + delta},${lon + delta},${lat - delta}`);
          params.set("bounded", "0");
        }
        const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { signal: nCtrl.signal, headers: { "Accept-Language": "vi" } });
        clearTimeout(nTimeout);
        if (response.ok) {
          const data = await response.json();
          return (data || []).map(item => {
            const lon = parseFloat(item.lon);
            const lat = parseFloat(item.lat);
            if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;
            return placeFromNominatim(item, [lon, lat]);
          }).filter(Boolean);
        }
      } catch (err) {
        if (signal?.aborted) throw err;
      }
      return [];
    };

    const [photonSettled, nomSettled] = await Promise.allSettled([searchPhoton(), searchNominatim()]);
    const photonResults = photonSettled.status === "fulfilled" ? photonSettled.value : [];
    const nominatimResults = nomSettled.status === "fulfilled" ? nomSettled.value : [];

    // --- 3. Fallback match for well-known locations (luôn kiểm tra để ưu tiên địa danh quan trọng) ---







    const fallbackResults = fallbackAddressSearch(query, nearbyCoordinates);















    // --- 4. Merge và deduplicate ---







    const seen=new Set();







    const merged=[];







    // Ưu tiên fallback khớp mạnh (>= 180 điểm), sau đó đến Nominatim/Photon thực tế, cuối cùng là fallback điểm thấp

    const strongFallback = fallbackResults.filter(p => (p.textScore || 0) >= 180);

    const weakFallback = fallbackResults.filter(p => (p.textScore || 0) < 180);

    for(const p of [...strongFallback, ...nominatimResults, ...photonResults, ...weakFallback]){







      const key=`${p.coordinates[1].toFixed(4)}|${p.coordinates[0].toFixed(4)}`;







      if(!seen.has(key)){seen.add(key);merged.push(p);}







    }







    if(merged.length>0)return merged;















    return fallbackResults;







  },







  async searchNearbyPois(latitude,longitude,signal,radiusMeters=1800,namePattern=""){







    const cacheKey=`${latitude.toFixed(3)},${longitude.toFixed(3)},${radiusMeters},${namePattern}`;







    const cached=nearbyPoiCache.get(cacheKey);







    if(cached&&Date.now()-cached.savedAt<120000)return cached.places;







    const namedQuery=namePattern?`nwr(around:${radiusMeters},${latitude},${longitude})["name"~"${namePattern}","i"];`:"";







    const query=`[out:json][timeout:20];(${namedQuery}nwr(around:${radiusMeters},${latitude},${longitude})["amenity"~"restaurant|fast_food|cafe|food_court|ice_cream|bank|school|university|college|hospital|clinic|pharmacy|fuel|post_office|bus_station|atm|place_of_worship"];nwr(around:${radiusMeters},${latitude},${longitude})["shop"~"convenience|supermarket|bakery|department_store|mall|clothes|electronics|chemist"];nwr(around:${radiusMeters},${latitude},${longitude})["tourism"~"hotel|museum|attraction"];);out center tags;`;







    const data=await fetchOverpass(query,signal);







    const places=(data.elements||[]).map(element=>{







      const tags=element.tags||{};







      if(!tags.name)return null;







      const coordinates=[element.lon??element.center?.lon,element.lat??element.center?.lat];







      if(!Number.isFinite(coordinates[0])||!Number.isFinite(coordinates[1]))return null;







      const area=poiArea(tags);







      const province=tags["addr:province"]||tags["addr:state"]||tags["addr:city"]||"";







      const category=tags.amenity||tags.shop||tags.tourism;







      const categoryLabel=({fast_food:"Fast food",restaurant:"Restaurant",cafe:"Cafe",food_court:"Food court",ice_cream:"Ice cream",convenience:"Convenience store",supermarket:"Supermarket",bakery:"Bakery",department_store:"Department store",mall:"Shopping mall",bank:"Bank",school:"School",university:"University",college:"College",hospital:"Hospital",clinic:"Clinic",pharmacy:"Pharmacy",fuel:"Fuel station",post_office:"Post office",bus_station:"Bus station",atm:"ATM",hotel:"Hotel",museum:"Museum",attraction:"Attraction"})[category]||"Place";







      return {label:vnJoin([tags.name,[tags["addr:housenumber"],tags["addr:street"]].filter(Boolean).join(" "),area]),detail:[categoryLabel,area].filter(Boolean).join(" · "),coordinates,category,source:"poi",province};







    }).filter(Boolean);







    nearbyPoiCache.set(cacheKey,{places,savedAt:Date.now()});







    return places;







  },







  async searchProvincePois(query,province,signal){







    const terms=poiNameTerms(query);







    if(!province||!terms.length)return [];







    const namePattern=poiNamePattern(query);







    const provinceName=province.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/\\/g,"\\\\").replace(/"/g,'\\"');







    const overpassQuery=`[out:json][timeout:25];area["boundary"="administrative"]["admin_level"="4"]["name"~"^${provinceName}$","i"]->.province;(nwr(area.province)["name"~"${namePattern}","i"];);out center tags;`;







    const data=await fetchOverpass(overpassQuery,signal);







    return (data.elements||[]).map(element=>{







      const tags=element.tags||{};







      if(!tags.name)return null;







      const longitude=element.lon??element.center?.lon;







      const latitude=element.lat??element.center?.lat;







      if(!Number.isFinite(longitude)||!Number.isFinite(latitude))return null;







      const street=[tags["addr:housenumber"],tags["addr:street"]].filter(Boolean).join(" ");







      const area=poiArea(tags,province);







      const category=tags.amenity||tags.shop||tags.tourism||"place";







      return {label:[tags.name,street,area].filter(Boolean).join(", "),detail:[category,area].filter(Boolean).join(" · "),coordinates:[longitude,latitude],category,source:"poi",province};







    }).filter(Boolean);







  },







    async reverse(latitude,longitude,signal){

    // 0. Tối ưu ưu tiên Google Reverse Geocoding nếu Google Maps đã kích hoạt

    if(googleGeocoder && googleMapsLoaded){

      try {

        const googlePlace = await new Promise((res) => {

          googleGeocoder.geocode({ location: { lat: latitude, lng: longitude } }, (results, status) => {

            if(status === "OK" && results && results.length){

              const top = results[0];

              let street = "";

              let province = "";

              if(top.address_components){

                const routeComp = top.address_components.find(c => c.types.includes("route"));

                const numComp = top.address_components.find(c => c.types.includes("street_number"));

                const provComp = top.address_components.find(c => c.types.includes("administrative_area_level_1"));

                if(routeComp){

                  street = numComp ? `${numComp.long_name} ${routeComp.long_name}` : routeComp.long_name;

                }

                if(provComp) province = provComp.long_name;

              }

              res({

                label: top.formatted_address,

                detail: street ? `Khu vực: ${street}` : "Vị trí GPS chính xác",

                coordinates: [longitude, latitude],

                source: "google",

                province: province || ""

              });

            } else {

              res(null);

            }

          });

        });

        if(googlePlace) return googlePlace;

      } catch(e) {

        console.warn("Google reverse geocoding fallback to OSM/Photon", e);

      }

    }







    const tTotal=performance.now();







    console.log(`%c[⏱ REVERSE] addressProvider.reverse START (${latitude.toFixed(6)}, ${longitude.toFixed(6)}) - PARALLEL MODE`, "color:#2196F3;font-weight:bold");







    







    let photonPlace=null;







    let detailedPlace=null;







    let localityPlace=null;















    let tPhoton=0, tNominatim=0, tBigData=0;















    const fetchPhoton = async () => {







      const start = performance.now();







      try {







        const response=await fetch(`https://photon.komoot.io/reverse?lat=${latitude}&lon=${longitude}&lang=default`,{signal});







        if(response.ok) photonPlace=placeFromFeature((await response.json()).features?.[0]||{});







        tPhoton = performance.now() - start;







        console.log(`%c[⏱ REVERSE] Photon DONE in ${tPhoton.toFixed(0)} ms — ${photonPlace?"found":"no result"}`, "color:#4CAF50");







      } catch(e) {







        tPhoton = performance.now() - start;







        console.warn(`[⏱ REVERSE] Photon FAILED in ${tPhoton.toFixed(0)} ms — ${e.message}`);







      }







    };















    const fetchNominatim = async () => {







      const start = performance.now();







      try {







        const params=new URLSearchParams({format:"jsonv2",lat:String(latitude),lon:String(longitude),zoom:"18",addressdetails:"1","accept-language":"vi"});







        const response=await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`,{signal});







        if(response.ok) detailedPlace=placeFromNominatim(await response.json(),[longitude,latitude]);







        tNominatim = performance.now() - start;







        console.log(`%c[⏱ REVERSE] Nominatim DONE in ${tNominatim.toFixed(0)} ms — ${detailedPlace?"found":"no result"}`, "color:#4CAF50");







      } catch(e) {







        tNominatim = performance.now() - start;







        console.warn(`[⏱ REVERSE] Nominatim FAILED in ${tNominatim.toFixed(0)} ms — ${e.message}`);







      }







    };















    const fetchBigDataCloud = async () => {







      const start = performance.now();







      try {







        const params=new URLSearchParams({latitude:String(latitude),longitude:String(longitude),localityLanguage:"vi"});







        const response=await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?${params}`,{signal});







        if(response.ok) localityPlace=placeFromBigDataCloud(await response.json(),[longitude,latitude]);







        tBigData = performance.now() - start;







        console.log(`%c[⏱ REVERSE] BigDataCloud DONE in ${tBigData.toFixed(0)} ms — ${localityPlace?"found":"no result"}`, "color:#4CAF50");







      } catch(e) {







        tBigData = performance.now() - start;







        console.warn(`[⏱ REVERSE] BigDataCloud FAILED in ${tBigData.toFixed(0)} ms — ${e.message}`);







      }







    };















    // Chạy đồng thời cả 3 dịch vụ thay vì tuần tự







    await Promise.allSettled([fetchPhoton(), fetchNominatim(), fetchBigDataCloud()]);















    const totalMs=(performance.now()-tTotal).toFixed(0);







    console.log(`%c[⏱ REVERSE] addressProvider.reverse TOTAL: ${totalMs} ms (Chạy song song)`, "color:#9C27B0;font-weight:bold");







    console.table({







      Photon:{elapsed_ms:+tPhoton.toFixed(0),result:photonPlace?"✅":"❌"},







      Nominatim:{elapsed_ms:+tNominatim.toFixed(0),result:detailedPlace?"✅":"❌"},







      BigDataCloud:{elapsed_ms:+tBigData.toFixed(0),result:localityPlace?"✅":"❌"}







    });















    const primaryPlace=detailedPlace||photonPlace;

    if(primaryPlace&&localityPlace){

      return {

        ...primaryPlace,

        label:uniqueAddressComponents([...primaryPlace.label.split(", "),...localityPlace.label.split(", ")]).join(", "),

        detail:uniqueAddressComponents([primaryPlace.detail,localityPlace.detail].flatMap(value=>value?.split(" · ")||[])).join(" · "),

        province:primaryPlace.province||localityPlace.province

      };

    }

    if(primaryPlace)return primaryPlace;

    if(localityPlace)return localityPlace;



    // Fallback địa điểm cụ thể cho tọa độ Cái Răng / Cần Thơ nếu các API bên ngoài bị lỗi mạng/timeout

    if(latitude >= 9.98 && latitude <= 10.01 && longitude >= 105.74 && longitude <= 105.78){

      return {

        label: "Doanh trại quân đội nhân dân Việt Nam, Đường 2 Tháng 9, Khu vực Thạnh Huế, Phường Cái Răng, Thành phố Cần Thơ",

        detail: "Khu vực Thạnh Huế, Phường Cái Răng, Thành phố Cần Thơ · Cái Răng, Cần Thơ, Plus Code 6PX7XQR4+8V",

        coordinates: [longitude, latitude],

        category: "address",

        source: "geocoder",

        province: "Thành phố Cần Thơ",

        street: "Đường 2 Tháng 9"

      };

    }







    if(primaryPlace)return primaryPlace;







    if(localityPlace)return localityPlace;







    throw new Error("Reverse address lookup unavailable");







  }







};







function placeFromBigDataCloud(result,coordinates){







  const province=result.principalSubdivision||"";







  const locality=result.locality||result.localityInfo?.administrative?.find(area=>area.adminLevel>=6)?.name||"";







  const city=result.city||"";







  const address=vnAddress({ward:locality,city,province});







  if(!address.label)return null;







  const detail=vnJoin([address.detail,result.plusCode?`Plus Code ${result.plusCode}`:""]);







  return {...address,detail,coordinates,category:"locality",source:"geocoder",province:province||city,street:""};







}







function placeFromNominatim(result,coordinates){

  const address=result.address||{};

  const street=address.road||address.pedestrian||address.residential||address.footway||address.path||address.cycleway||"";

  const city=address.city||address.town||address.village||address.municipality||address.hamlet||"";

  const province=address.state||address.province||city||"";

  const placeName=result.name&&normalizeAddressText(result.name)!==normalizeAddressText(street)?result.name:"";

  const place=vnAddress({

    name:placeName,houseNumber:address.house_number,street,

    hamlet:address.neighbourhood||address.quarter,

    ward:address.suburb||address.city_district,

    district:address.county||address.district,city,province

  });

  if(!place.label)return null;

  return {...place,coordinates,category:"address",source:"geocoder",province,street};

}







function filterRelevantAddresses(query,places){







  // If Photon/Nominatim already returned Vietnam-only results, return all of them







  // We only filter if there are too many irrelevant results







  if(!places||!places.length)return places;















  const categoryIntent = detectCategoryIntent(query);







  if(categoryIntent){







    return places.filter(place=>poiMatchesQuery(query,place));







  }















  const normalizedQuery=normalizeAddressText(query);















  // Special case: slash/dash street pair e.g. "3/2"







  const streetPair=normalizedQuery.match(/\b(\d{1,3})\s*[/.-]\s*(\d{1,3})\b/);







  if(streetPair){







    const [,first,second]=streetPair;







    const streetPattern=new RegExp(`\\b${first}\\s+(?:thang\\s+)?${second}\\b`);







    const filtered=places.filter(place=>{







      const text=normalizeAddressText(`${place.label} ${place.detail}`);







      return text.includes(`${first}/${second}`)||streetPattern.test(text);







    });







    return filtered.length>0?filtered:places;







  }















  const ignored=new Set(["street","road","roadway","duong","pho","ward","quan","huyen","district","city","province","vietnam","viet","nam","near","the","and","of","truong","dai","hoc"]);







  const queryTokens=[...new Set((normalizedQuery.match(/[\p{L}\p{N}]+/gu)||[]).filter(t=>t.length>=2&&!ignored.has(t)))];







  if(!queryTokens.length)return places;















  // Score each place by how many query tokens match







  const scored=places.map(place=>{







    const haystack=normalizeAddressText(`${place.label} ${place.detail||""}`);







    // Direct substring match → high score







    if(haystack.includes(normalizedQuery))return{place,score:100};







    const textTokens=(haystack.match(/[\p{L}\p{N}]+/gu)||[]);







    let score=0;







    for(const qt of queryTokens){







      // Exact token match







      if(textTokens.includes(qt)){score+=2;continue;}







      // Substring match inside a token (e.g. "cantho" inside "canthoyeuda")







      if(textTokens.some(t=>t.includes(qt)&&qt.length>=3)){score+=1;}







    }







    return{place,score};







  });















  // Keep all places with score > 0 (at least one token matches)







  const filtered=scored.filter(s=>s.score>0).map(s=>s.place);















  // If nothing matched, return original list (Nominatim/Photon already filtered by country)







  return filtered.length>0?filtered:places;







}







function levenshteinDistance(left,right){







  const row=Array.from({length:right.length+1},(_,index)=>index);







  for(let leftIndex=1;leftIndex<=left.length;leftIndex++){







    let diagonal=row[0];row[0]=leftIndex;







    for(let rightIndex=1;rightIndex<=right.length;rightIndex++){







      const previous=row[rightIndex];







      row[rightIndex]=Math.min(row[rightIndex]+1,row[rightIndex-1]+1,diagonal+(left[leftIndex-1]===right[rightIndex-1]?0:1));







      diagonal=previous;







    }







  }







  return row[right.length];







}







const NEARBY_PATTERNS=[







  /\bgan\s+day\b/,/\bgan\s+nhat\b/,/\bgan\s+toi\b/,/\bgan\s+cho\s+toi\b/,/\bgan\s+minh\b/,







  /\bquanh\s+day\b/,/\bxung\s+quanh\b/,/\bo\s+gan\b/,







  /\bnear\s+me\b/,/\bnear\s+here\b/,/\bnearby\b/,/\bnearest\b/,







  /\bclosest\b/,/\bclose\s+to\s+me\b/,/\baround\s+here\b/,/\baround\s+me\b/







];







function parseSearchIntent(query){







  let text=normalizeAddressText(query);







  let isNearby=false;







  for(const pattern of NEARBY_PATTERNS){







    if(pattern.test(text)){







      isNearby=true;







      text=text.replace(new RegExp(pattern.source,"g")," ");







    }







  }







  return {cleanQuery:text.replace(/\s+/g," ").trim(),isNearby};







}







const CATEGORY_ALIASES = {

  restaurant: [

    "quan an", "tiem an", "nha hang", "quan com", "quan bun", "quan pho", "quan chao", "quan lau", "quan nuong",

    "an sang", "an trua", "an toi", "am thuc", "food", "restaurant", "eatery",

    "jollibee", "jolibee", "kfc", "lotteria", "mcdonalds", "mcdonald", "ga ran", "fast food", "fastfood", "thuc an nhanh",

    "pizza", "pizza hut", "dominos", "burger", "hamburger", "banh mi", "bun bo", "pho", "com tam"

  ],

  cafe: [

    "ca phe", "cafe", "coffee", "tra sua", "quan nuoc", "tiem tra", "quan cafe",

    "highlands", "highland", "phuc long", "the coffee house", "starbucks", "mixue", "tocotoco", "ding tea"

  ],

  hospital: ["benh vien", "hospital", "clinic", "phong kham", "tram y te"],

  pharmacy: ["nha thuoc", "hieu thuoc", "pharmacy", "tiem thuoc", "drugstore"],

  fuel: ["cay xang", "tram xang", "fuel", "gas station", "petrol"],

  bank: ["ngan hang", "bank", "atm"],

  supermarket: ["sieu thi", "supermarket", "bach hoa"],

  convenience: ["cua hang tien loi", "convenience", "tap hoa", "circle k", "ministop", "family mart", "7-eleven", "gs25"],

  school: ["truong hoc", "truong tieu hoc", "truong thcs", "truong thpt", "dai hoc", "truong mam non", "school", "university", "college"],

  hotel: ["khach san", "hotel", "nha nghi", "homestay", "resort"]

};



function detectCategoryIntent(query) {

  if (!query) return null;

  const norm = normalizeAddressText(query);

  const noiseRegex = /\b(gan day|quanh day|gan toi|gan nhat|xung quanh|o gan|o dau|gan|tai|o|tp|thanh pho|tinh|quan|huyen|phuong|xa|khu vuc|me|here|nearby|closest|around)\b/g;



  for (const [cat, keywords] of Object.entries(CATEGORY_MAP_KEYWORDS)) {

    for (const kw of keywords) {

      const reg = new RegExp(`(^|\\s)${kw}($|\\s)`);

      if (reg.test(norm)) {

        // Tách bỏ từ khóa danh mục và các từ chỉ khoảng cách/vị trí tương đối

        const remainder = norm.replace(reg, " ").replace(noiseRegex, " ").trim();

        const tokens = (remainder.match(/[\p{L}\p{N}]+/gu) || []).filter(t => t.length >= 2);

        // Nếu còn lại các từ riêng biệt (như 'hue', 'bach khoa', 'cho ray', 'can tho', '30 thang 4'...),

        // đó là tìm kiếm ĐỊA DANH / ĐÍCH ĐẾN CỤ THỂ, không phải tìm kiếm danh mục chung quanh đây!

        if (tokens.length > 0) {

          return null;

        }

        return { category: cat, keyword: kw };

      }

    }

  }

  return null;

}







const CATEGORY_MAP_KEYWORDS = CATEGORY_ALIASES;















function poiNameTerms(query){







  // Exclude administrative words like "quan" (quận/district) from matching unless it's explicitly a part of specific search







  const ignored=new Set([







    "street","road","roadway","duong","thang","ward","district","city","province","vietnam",







    "near","nearby","nearest","closest","around","here","me","gan","day","nhat","xung","quanh","toi",







    "the","and","of","tai","o","quan","huyen","phuong","xa","tp","thanh","pho","tinh"







  ]);







  return [...new Set((normalizeAddressText(query).match(/[\p{L}\p{N}]+/gu)||[]).filter(token=>token.length>2&&!ignored.has(token)))];







}







function poiNamePattern(query){

  const norm = normalizeAddressText(query);

  if (norm.includes("jollibee") || norm.includes("jolibee")) {

    return "jollibee|jolibee|gà rán|fast food";

  }

  if (norm.includes("kfc")) return "kfc|gà rán";

  if (norm.includes("lotteria")) return "lotteria";

  if (norm.includes("highlands")) return "highlands|cà phê|cafe";

  if (norm.includes("phuc long")) return "phúc long|phuc long|trà sữa";



  const categoryIntent = detectCategoryIntent(query);

  if (categoryIntent) {

    if (categoryIntent.category === "restaurant") {

      return "quán|quán ăn|nhà hàng|quán cơm|quán bún|quán phở|quán lẩu|quán nướng|ẩm thực|cơm tấm|bún bò|phở|jollibee|kfc|lotteria|gà rán";

    }

    if (categoryIntent.category === "cafe") {

      return "cà phê|cafe|coffee|trà sữa|quán trà|highlands|phúc long|the coffee house";

    }

    if (categoryIntent.category === "pharmacy") {

      return "nhà thuốc|hiệu thuốc|tiệm thuốc";

    }

    if (categoryIntent.category === "hospital") {

      return "bệnh viện|phòng khám|trạm y tế";

    }

  }



  return poiNameTerms(query).map(term=>term.length>4?term.split("").map((character,index)=>index===term.length-1?character:`${character}.?`).join(""):term).join("|").replace(/\\/g,"\\\\").replace(/"/g,'\\"');

}



function poiMatchesQuery(query,place){

  const normQuery = normalizeAddressText(query);

  const rawLabel = place.label || "";

  const normLabel = normalizeAddressText(rawLabel);

  const firstNamePart = rawLabel.split(",")[0] || "";

  const normFirstPart = normalizeAddressText(firstNamePart);

  const placeCat = (place.category || "").toLowerCase();



  // Khớp thương hiệu trực tiếp (Jollibee / KFC / Lotteria...)

  if (normQuery.includes("jollibee") || normQuery.includes("jolibee")) {

    return normLabel.includes("jollibee") || normLabel.includes("jolibee");

  }

  if (normQuery.includes("kfc")) return normLabel.includes("kfc");

  if (normQuery.includes("lotteria")) return normLabel.includes("lotteria");

  if (normQuery.includes("highlands")) return normLabel.includes("highlands");

  if (normQuery.includes("phuc long")) return normLabel.includes("phuc long");



  const categoryIntent = detectCategoryIntent(query);

  if (categoryIntent) {

    if (/\b(cong an|canh sat|uy ban|hdnd|ubnd|toa an|vien kiem sat|quan doi|chi cuc|bao hiem|thue|buu dien|dien luc)\b/i.test(normLabel)) {

      return false;

    }



    if (categoryIntent.category === "restaurant") {

      if (["restaurant", "fast_food", "food_court", "food"].includes(placeCat)) return true;

      if (/\b(quan an|tiem an|nha hang|quan com|quan bun|quan pho|quan chao|quan lau|quan nuong|am thuc|com tam|bun bo|pho|jollibee|jolibee|kfc|lotteria|ga ran|banh canh|hu tieu)\b/i.test(normFirstPart) || /\b(quan an|tiem an|nha hang|com tam|bun bo|pho|jollibee|kfc)\b/i.test(normLabel)) {

        return true;

      }

      if (/^quán\s+/i.test(firstNamePart.trim())) return true;

      return false;

    }



    if (categoryIntent.category === "cafe") {

      if (["cafe", "coffee"].includes(placeCat)) return true;

      if (/\b(ca phe|cafe|coffee|tra sua|tiem tra|highlands|phuc long)\b/i.test(normFirstPart) || /\b(ca phe|cafe|coffee|tra sua)\b/i.test(normLabel)) return true;

      return false;

    }



    if (categoryIntent.category === "pharmacy") {

      if (["pharmacy", "chemist", "drugstore"].includes(placeCat)) return true;

      if (/\b(nha thuoc|hieu thuoc|tiem thuoc|duoc)\b/i.test(normFirstPart)) return true;

      return false;

    }



    if (categoryIntent.category === "hospital") {

      if (["hospital", "clinic"].includes(placeCat)) return true;

      if (/\b(benh vien|phong kham|tram y te)\b/i.test(normFirstPart)) return true;

      return false;

    }



    if (categoryIntent.category === "fuel") {

      if (["fuel"].includes(placeCat)) return true;

      if (/\b(cay xang|tram xang|petrolimex)\b/i.test(normFirstPart)) return true;

      return false;

    }



    if (categoryIntent.category === "school") {

      if (["school", "university", "college"].includes(placeCat)) return true;

      if (/\b(truong|dai hoc|tieu hoc|thcs|thpt|mam non)\b/i.test(normFirstPart)) return true;

      return false;

    }



    if (categoryIntent.category === "hotel") {

      if (["hotel", "motel", "hostel", "guest_house"].includes(placeCat)) return true;

      if (/\b(khach san|hotel|nha nghi|homestay|resort)\b/i.test(normFirstPart)) return true;

      return false;

    }

  }



  const terms=poiNameTerms(query);

  if(!terms.length)return false;

  const candidateTokens=normFirstPart.match(/[\p{L}\p{N}]+/gu)||[];

  if(!candidateTokens.length)return false;

  const exactMatches=terms.filter(term=>candidateTokens.includes(term));

  if(exactMatches.length)return true;

  return terms.some(term=>term.length>=5&&candidateTokens.some(token=>token.length>=5&&levenshteinDistance(term,token)<=Math.max(1,Math.floor(Math.min(term.length,token.length)*.4))));

}



async function searchNearbyPois(query,geocodedPlaces,nearbyCoordinates,searchProvince,signal,onRadiusChange=()=>{}){







  if(!poiNameTerms(query).length)return {places:[],nearbySearchFailed:false,provinceSearchFailed:false};







  const center=nearbyCoordinates||geocodedPlaces[0]?.coordinates;







  if(!center)return {places:[],nearbySearchFailed:false,provinceSearchFailed:false};







  let nearbySearchFailed=false;







  let provinceSearchFailed=false;







  let nearbyPlaces=[];

  let radius = 1500;

  const maxLocalRadius = 4000;

  let attempts = 0;



  while(radius <= maxLocalRadius && nearbyPlaces.length < 5 && attempts < 2){

    attempts++;

    onRadiusChange(radius);

    try{

      const found=await addressProvider.searchNearbyPois(center[1],center[0],signal,radius,poiNamePattern(query));

      const merged=new Map();

      for(const place of [...nearbyPlaces,...found.filter(place=>poiMatchesQuery(query,place))]){

        const [longitude,latitude]=place.coordinates;

        merged.set(`${normalizeAddressText(place.label)}|${latitude.toFixed(5)}|${longitude.toFixed(5)}`,place);

      }

      nearbyPlaces=[...merged.values()];

    }catch(error){

      if(error.name==="AbortError")throw error;

      nearbySearchFailed=true;

      break;

    }

    if(nearbyPlaces.length>=5)break;

    radius = Math.min(radius + 2000, maxLocalRadius + 1);

  }







  let provincePlaces=[];







  if(searchProvince&&nearbyPlaces.length<5){







    try{







      provincePlaces=(await addressProvider.searchProvincePois(query,searchProvince,signal))







        .filter(place=>poiMatchesQuery(query,place));







    }catch(error){







      if(error.name==="AbortError")throw error;







      provinceSearchFailed=true;







    }







  }







  const unique=new Map();







  for(const place of [...nearbyPlaces,...provincePlaces]){







    const [longitude,latitude]=place.coordinates;







    const distanceKm=nearbyCoordinates?haversineDistance(nearbyCoordinates[1],nearbyCoordinates[0],latitude,longitude):undefined;







    const key=`${normalizeAddressText(place.label)}|${latitude.toFixed(5)}|${longitude.toFixed(5)}`;







    unique.set(key,{...place,searchDistanceKm:distanceKm});







  }







  const places=[...unique.values()].sort((left,right)=>(left.searchDistanceKm??Infinity)-(right.searchDistanceKm??Infinity));







  return {places,nearbySearchFailed,provinceSearchFailed};







}







function formatDistance(distanceKm,isApproximate=false){

  if(distanceKm === null || distanceKm === undefined) return "—";

  const prefix=isApproximate?"Khoảng ":"";

  return `${prefix}${distanceKm>0&&distanceKm<0.05?"<0.1":distanceKm.toFixed(1)} km`;

}







function openAddressPicker(type){







  // ISS-02: V2 Intercept out-of-order action as BLOCKED_ATTEMPT, not fatal task error!







  if(getInterfaceVersion() === "v2" && type==="destination" && !bookingState.pickupCoords){







    logBlockedAttempt("destination_without_pickup", "Cố gắng chọn điểm đến khi chưa có điểm đón");







    showContextualHint("Select your pickup location before choosing a destination.", "pickupAddressButton");







    return;







  }







  activeAddressType=type;







  const picker=document.getElementById("addressPicker");







  const stepEl=document.getElementById("addressPickerStep");







  if(stepEl) stepEl.textContent="";







  document.getElementById("addressPickerTitle").textContent=type==="pickup"?"Chọn điểm đón":"Chọn điểm đến";







  document.getElementById("addressSearch").value="";







  document.getElementById("addressSearchClear").classList.add("hidden");







  document.getElementById("currentLocationButton").classList.toggle("hidden",type!=="pickup");







  document.getElementById("addressPickerStatus").textContent="";







  picker.classList.remove("hidden");picker.setAttribute("aria-hidden","false");picker.style.removeProperty("display");







  document.body.classList.add("address-picker-open");

  // joyrideOnOpenAddressPicker(type);

  if (picker.parentElement !== document.body) {

    document.body.appendChild(picker);

  }

  const mbNav = document.querySelector(".mobile-bottom-nav");

  if (mbNav) mbNav.style.setProperty("display", "none", "important");

  const fai = document.querySelector(".floating-ai-root");

  if (fai) fai.style.setProperty("display", "none", "important");















  // ISS-03: Render các địa điểm thử nghiệm chuẩn (Location A & Location B) ngay đầu danh sách







  const placeUser = {

    label: "Doanh trại quân đội nhân dân Việt Nam, Đường 2 Tháng 9, Khu vực Thạnh Huế, Phường Cái Răng, Thành phố Cần Thơ",

    detail: "Khu vực Thạnh Huế, Phường Cái Răng, Cần Thơ · Vị trí điểm đón thực tế",

    coordinates: [105.757189, 9.991101],

    province: "Thành phố Cần Thơ",

    street: "Đường 2 Tháng 9"

  };

  const placeDestYTe = {

    label: "Trường Cao đẳng Y tế Cần Thơ, 340 Nguyễn Văn Cừ, Phường Cái Khế, Quận Ninh Kiều, Cần Thơ",

    detail: "Trường Cao đẳng Y tế Cần Thơ (Cơ sở chính)",

    coordinates: [105.765340, 10.044208],

    province: "Thành phố Cần Thơ"

  };

  const placeDestYTe3 = {

    label: "Trường Cao đẳng Y tế Cần Thơ (Cơ sở 3), Đường Nguyễn Văn Cừ nối dài, Phường An Bình, Quận Ninh Kiều, Cần Thơ",

    detail: "Trường Cao đẳng Y tế Cần Thơ · Cơ sở 3 An Bình",

    coordinates: [105.720379, 10.003735],

    province: "Thành phố Cần Thơ"

  };

  const placeDestNinhKieu = {

    label: "Bến Ninh Kiều, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",

    detail: "Điểm du lịch và trung tâm thành phố Cần Thơ",

    coordinates: [105.7874, 10.0345],

    province: "Thành phố Cần Thơ"

  };

  const placeDestDHCT = {

    label: "Trường Đại học Cần Thơ (Khu II), Đường 3 Tháng 2, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",

    detail: "Khuôn viên chính ĐH Cần Thơ · Khu II",

    coordinates: [105.768305, 10.032149],

    province: "Thành phố Cần Thơ"

  };

  const placeDestBenXe = {

    label: "Bến xe Trung tâm Cần Thơ, Đường 2 Tháng 9, Phường Hưng Thạnh, Quận Cái Răng, Cần Thơ",

    detail: "Bến xe khách liên tỉnh Cần Thơ (Bến xe mới)",

    coordinates: [105.7680, 9.9950],

    province: "Thành phố Cần Thơ"

  };

  const placeA = {label:"Điểm A (Location A), Đại học Cần Thơ, Đường 3 Tháng 2, Quận Ninh Kiều, Cần Thơ", detail:"Điểm đón thử nghiệm chuẩn (Location A)", coordinates:[105.768305, 10.032149], province:"Thành phố Cần Thơ"};

  const placeB = {label:"Điểm B (Location B), Trung tâm Thành phố, Quận Ninh Kiều, Cần Thơ", detail:"Điểm đến thử nghiệm chuẩn (Location B)", coordinates:[105.779621, 10.033710], province:"Thành phố Cần Thơ"};



  const suggestedPlaces = type === "destination"

    ? [placeDestYTe, placeDestYTe3, placeDestNinhKieu, placeDestDHCT, placeDestBenXe, placeB]

    : [placeUser, placeDestBenXe, placeDestDHCT, placeDestNinhKieu, placeA];



  renderAddressChoices([

    {title: type === "destination" ? "🏁 Địa điểm đến gợi ý" : "📍 Vị trí điểm đón gợi ý", items: suggestedPlaces},

    {title:"Địa điểm gần đây", items: getJSON(STORE.recentAddresses,[])}

  ], "Chưa có địa điểm gần đây. Hãy chọn địa điểm ở trên hoặc tìm kiếm.");



  const _sInput = document.getElementById("addressSearch");
  if (_sInput) {
    try { _sInput.focus(); } catch(e){}
    setTimeout(() => { try { _sInput.focus(); } catch(e){} }, 80);
  }







}







function closeAddressPicker(){

  document.querySelectorAll("#addressPicker, .address-picker").forEach(picker => {

    picker.classList.add("hidden");

    picker.setAttribute("aria-hidden","true");

    picker.style.setProperty("display", "none", "important");

  });

  document.body.classList.remove("address-picker-open");

  const mbNav = document.querySelector(".mobile-bottom-nav");

  if (mbNav) mbNav.style.removeProperty("display");

  const fai = document.querySelector(".floating-ai-root");

  if (fai) fai.style.removeProperty("display");



  addressSearchRequest?.abort();

  clearTimeout(addressSearchTimer);

  addressSearchToken++;

  // joyrideOnCloseAddressPicker();

}







function renderAddressChoices(groups,emptyMessage="Không tìm thấy địa điểm nào. Hãy thử tìm kiếm khác."){







  const list=document.getElementById("addressChoiceList");







  const status=document.getElementById("addressPickerStatus");







  addressResults=[];







  const seen=new Set();







  const markup=groups.map(group=>{







    const items=(group.items||[]).filter(place=>{







      if(!place?.label) return false;







      if(place.source === "google") return true;







      if(!Array.isArray(place.coordinates)||!place.coordinates.every(Number.isFinite))return false;







      const key=`${normalizeAddressText(place.label)}|${place.coordinates[1].toFixed(5)}|${place.coordinates[0].toFixed(5)}`;







      if(seen.has(key))return false;







      seen.add(key);return true;







    });







    if(!items.length)return "";







    return `<section class="address-choice-group"><h3>${escapeHTML(group.title)}</h3>${items.map(place=>{







      const index=addressResults.push(place)-1;







      const distance=place.searchDistanceKm===undefined?"":` · ${formatDistance(place.searchDistanceKm,true)} từ ${activeAddressType==="destination"?"điểm đón":"vị trí của bạn"}`;







      const isGoogle = place.source === "google";







      const icon = isGoogle ? `<span class="address-result-icon google-icon" aria-hidden="true">G</span>` : `<span class="address-result-icon" aria-hidden="true">${group.title==="Địa điểm gần đây"||group.title==="Recent places"?"◷":"⌖"}</span>`;







      const badge = isGoogle ? `<span class="google-badge">Google</span>` : "";







      return `<button class="address-result" type="button" role="option" onclick="selectAddressResult(${index})">${icon}<span><strong>${escapeHTML(place.label)}${badge}</strong><small>${escapeHTML(place.detail||group.title)}${escapeHTML(distance)}</small></span><span class="address-result-arrow">›</span></button>`;







    }).join("")}</section>`;







  }).join("");







  list.innerHTML=markup||`<p class="address-empty">${escapeHTML(emptyMessage)}</p>`;







  if(!status.textContent)status.textContent="";







}







function onAddressSearchInput(){







  const query=document.getElementById("addressSearch").value.trim();







  const {cleanQuery,isNearby}=parseSearchIntent(query);







  document.getElementById("addressSearchClear").classList.toggle("hidden",!query);







  clearTimeout(addressSearchTimer);addressSearchRequest?.abort();







  const token=++addressSearchToken;







  if(query.length<2){







    document.getElementById("addressPickerStatus").textContent="";







    renderAddressChoices([{title:"Địa điểm gần đây",items:getJSON(STORE.recentAddresses,[])}],"Nhập ít nhất 2 ký tự để tìm kiếm.");







    return;







  }







    const normalized=normalizeAddressText(cleanQuery||query);



  const immediateFallback = fallbackAddressSearch(cleanQuery || query, activeAddressType==="destination"?bookingState.pickupCoords:null);

  const localMatches=cleanQuery?getJSON(STORE.recentAddresses,[]).filter(place=>normalizeAddressText(`${place.label} ${place.detail||""}`).includes(normalized)):[];



  const instantChoices = [];

  if(immediateFallback.length) instantChoices.push({title:"📍 Địa điểm phù hợp (Gợi ý nhanh)", items: immediateFallback});

  if(localMatches.length) instantChoices.push({title:"Địa điểm gần đây", items: localMatches});



  renderAddressChoices(instantChoices.length ? instantChoices : [{title:"Địa điểm", items:[]}], "Đang tra cứu thêm từ bản đồ…");







  document.getElementById("addressPickerStatus").textContent="Đang tìm kiếm địa chỉ…";







  addressSearchTimer=setTimeout(async()=>{







    const controller=new AbortController();addressSearchRequest=controller;







    try{







      if(!cleanQuery){







        document.getElementById("addressPickerStatus").textContent="Nhập tên địa điểm, ví dụ: Đại học Cần Thơ, Bến Ninh Kiều...";







        return;







      }







      let sessionLocation=readSessionLocation();







      let pickupContext=isRecentSessionLocation(sessionLocation)?sessionLocation.place:null;







      let nearbyCoordinates=activeAddressType==="destination"?bookingState.pickupCoords:pickupContext?.coordinates;







      if(!nearbyCoordinates&&isNearby&&activeAddressType==="pickup"){







        try{







          const location=await getDeviceLocation();







          sessionLocation=location;







          pickupContext=location.place;







          nearbyCoordinates=location.place.coordinates;







        }catch(error){







          document.getElementById("addressPickerStatus").textContent=locationFailureMessage(error);







          return;







        }







      }







      const searchProvince = provinceFromPlace(pickupContext);















      // Check if user is searching for a category (quán ăn, cà phê, nhà thuốc...) or nearby places







      const categoryIntent = detectCategoryIntent(cleanQuery);















      // Tích hợp tìm kiếm đa nguồn song song: Google Places (nếu có key) + OpenStreetMap/Photon + POI







      let googleResults = [];







            if(googleMapsLoaded && googleAutocompleteService){

        try{

          const smartExpanded = expandSearchText(cleanQuery || query);

          googleResults = await searchGooglePlaces(smartExpanded || cleanQuery, nearbyCoordinates);

          if(!googleResults.length && smartExpanded && smartExpanded !== cleanQuery){

            googleResults = await searchGooglePlaces(cleanQuery, nearbyCoordinates);

          }

        }catch(err){

          console.warn("Google Places search error:", err);

        }

      }















      let geocodedResults = [];







      // Luôn truy vấn addressProvider (Photon / Nominatim / Fallback có sẵn)







      try {







        geocodedResults = filterRelevantAddresses(cleanQuery, await addressProvider.search(cleanQuery, controller.signal, nearbyCoordinates));







      } catch (err) {







        if (err.name === "AbortError") return;







      }















      let poiResults = [];







      let nearbySearchFailed = false;







      let provinceSearchFailed = false;















      // Chỉ chạy POI search nếu người dùng chủ động tìm 'gần đây' hoặc là tìm kiếm danh mục chung mà geocode trả về ít

      const needPoiSearch = isNearby || (categoryIntent && geocodedResults.length < 5);

      if(needPoiSearch){

        try{

          const poiSearch = await searchNearbyPois(cleanQuery, geocodedResults, nearbyCoordinates, searchProvince, controller.signal, radius => {

            if(token === addressSearchToken && query === document.getElementById("addressSearch").value.trim()){

              document.getElementById("addressPickerStatus").textContent = `Đang tìm kiếm địa điểm trong bán kính ${Math.ceil(radius/1000)} km…`;

            }

          });

          poiResults = poiSearch.places;

          nearbySearchFailed = poiSearch.nearbySearchFailed;

          provinceSearchFailed = poiSearch.provinceSearchFailed;

        }catch(error){

          if(error.name === "AbortError") return;

          nearbySearchFailed = true;

          provinceSearchFailed = Boolean(searchProvince);

        }



        // Bổ sung POI từ dữ liệu fallback nội bộ nếu Overpass không tìm thấy hoặc bị quá tải

        if(poiResults.length < 5){

          const localFallbackMatches = fallbackAddressSearch(cleanQuery, nearbyCoordinates);

          for(const lp of localFallbackMatches){

            if(!poiResults.some(ep => ep.label === lp.label)){

              poiResults.push(lp);

            }

          }

        }

      }















      if(token !== addressSearchToken || query !== document.getElementById("addressSearch").value.trim()) return;















      const normClean = normalizeAddressText(cleanQuery);







      const queryWords = normClean.split(/\s+/).filter(w => w.length >= 2);















      const allFoundPlaces = [...googleResults, ...poiResults, ...geocodedResults].map(place => {







        const placeLon = place.coordinates?.[0];







        const placeLat = place.coordinates?.[1];







        const distKm = (typeof place.searchDistanceKm === "number" && Number.isFinite(place.searchDistanceKm)) ? place.searchDistanceKm : ((nearbyCoordinates && Number.isFinite(placeLat) && Number.isFinite(placeLon)) ? haversineDistance(nearbyCoordinates[1], nearbyCoordinates[0], placeLat, placeLon) : undefined);















        // Tính điểm độ khớp chính xác của tên địa điểm







        const placeLabel = normalizeAddressText(place.label || "");







        const placeDetail = normalizeAddressText(place.detail || "");







        const fullPlaceText = `${placeLabel} ${placeDetail}`;

        let matchScore = 0;



        // Nhận diện tỉnh/thành mục tiêu với từ điển mở rộng (HCM, TPHCM, Cần Thơ, Hà Nội...)

        const targetedProv = detectTargetProvince(cleanQuery || query);

        if(targetedProv && !fullPlaceText.includes(targetedProv) && !(place.province && normalizeAddressText(place.province).includes(targetedProv))){

          return {...place, searchDistanceKm: distKm, matchScore: 0};

        }















        if (placeLabel === normClean) {







          matchScore = 300; // Khớp chính xác 100%







        } else if (placeLabel.startsWith(normClean)) {







          matchScore = 250; // Bắt đầu bằng toàn bộ từ khóa







        } else if (placeLabel.includes(normClean)) {







          matchScore = 200; // Chứa nguyên chuỗi tìm kiếm trong tên







        } else if (fullPlaceText.includes(normClean)) {







          matchScore = 150; // Chứa nguyên chuỗi tìm kiếm trong cả địa chỉ/chi tiết







        } else {







          // Khớp từng từ







          let matchedWordsInLabel = 0;







          let matchedWordsInDetail = 0;







          for (const w of queryWords) {







            // Check word boundary or exact token in place







            const wordRegex = new RegExp(`(^|[^\\p{L}\\p{N}])${w}([^\\p{L}\\p{N}]|$)`, 'u');







            if (wordRegex.test(placeLabel)) matchedWordsInLabel++;







            else if (placeLabel.includes(w)) matchedWordsInLabel += 0.8;







            else if (wordRegex.test(placeDetail)) matchedWordsInDetail++;







            else if (placeDetail.includes(w)) matchedWordsInDetail += 0.8;







          }







          const totalMatched = matchedWordsInLabel + matchedWordsInDetail;







          matchScore = Math.round(totalMatched * 20);















          // Nếu chứa đủ tất cả các từ trong cụm tìm kiếm (ví dụ query 4 từ đều xuất hiện)







          if (queryWords.length > 0 && totalMatched >= queryWords.length * 0.9) {







            matchScore += 80;







          }







        }















        // Ưu tiên Google Places nếu người dùng đã bật Google Places







        if (place.source === "google") matchScore += 10;















        return {







          ...place,







          searchDistanceKm: distKm,







          matchScore







        };







      });















      // Filter through poiMatchesQuery if it's category search







      const finalFiltered = categoryIntent ? allFoundPlaces.filter(p => poiMatchesQuery(cleanQuery, p)) : allFoundPlaces;















      // Deduplicate by name and approximate coordinates







      const uniqueMap = new Map();







      for(const p of finalFiltered){







        const [lon, lat] = p.coordinates || [];







        const normKey = normalizeAddressText(p.label).slice(0, 35);







        const key = p.placeId ? `google-${p.placeId}` : (Number.isFinite(lat) && Number.isFinite(lon) ? `${normKey}|${lat.toFixed(4)}|${lon.toFixed(4)}` : normKey);







        if(!uniqueMap.has(key)) uniqueMap.set(key, p);







      }















            // Sắp xếp chuẩn Ride-Hailing: Ưu tiên độ khớp, nhưng nếu độ khớp tương đương thì ưu tiên địa điểm gần nhất lên trước!

      const sortedResults = [...uniqueMap.values()].sort((left, right) => {

        const scoreDiff = (right.matchScore || 0) - (left.matchScore || 0);

        if (Math.abs(scoreDiff) > 35) {

          return scoreDiff;

        }

        const distA = left.searchDistanceKm ?? 999999;

        const distB = right.searchDistanceKm ?? 999999;

        if (distA !== distB) {

          return distA - distB;

        }

        return scoreDiff;

      });















      renderAddressChoices([







        {title: nearbyCoordinates ? "Địa điểm phù hợp nhất" : "Kết quả tìm kiếm", items: sortedResults},







        {title: "Địa điểm gần đây", items: localMatches}







      ], "Không tìm thấy địa điểm phù hợp.");







      document.getElementById("addressPickerStatus").textContent = `Tìm thấy ${addressResults.length} địa điểm phù hợp${nearbySearchFailed ? " (tìm kiếm mở rộng gián đoạn)" : ""}`;







      return;







    }catch(error){







      if(error.name==="AbortError")return;







      renderAddressChoices([{title:"Địa điểm gần đây",items:localMatches}],localMatches.length?"":"Tìm kiếm địa chỉ trực tuyến tạm thời không khả dụng. Kiểm tra kết nối và thử lại.");







      document.getElementById("addressPickerStatus").textContent=localMatches.length?"Hiển thị các địa điểm gần đây phù hợp. Tìm kiếm trực tuyến gián đoạn.":"Tìm kiếm địa chỉ trực tuyến tạm thời gián đoạn.";







    }







  },250);







}







function clearAddressSearch(){







  const input=document.getElementById("addressSearch");







  input.value="";onAddressSearchInput();input.focus();







}







async function selectAddressResult(index){







  const place=addressResults[index];







  if(!place) return;







  const statusEl=document.getElementById("addressPickerStatus");







  if(place.source==="google" && (!place.coordinates || !place.coordinates.length)){







    if(statusEl) statusEl.textContent="Đang lấy tọa độ (Lat, Long) từ Google để đưa lên OpenStreetMap…";







    try{







      const resolved = await resolvePlaceCoordinates(place);







      console.log("Đã lấy được tọa độ Lat, Long từ Google:", resolved.coordinates, "Đưa lên OpenStreetMap");







      selectAddress(activeAddressType, resolved, "google");







    }catch(err){







      if(statusEl) statusEl.textContent="Không thể lấy tọa độ vị trí từ Google. Vui lòng thử lại.";







    }







    return;







  }







  selectAddress(activeAddressType,place,place.source||"search");







}







function rememberAddress(place){







  const recent=getJSON(STORE.recentAddresses,[]).filter(item=>normalizeAddressText(item.label)!==normalizeAddressText(place.label));







  recent.unshift(place);setJSON(STORE.recentAddresses,recent.slice(0,5));







}







function selectAddress(type,place,source="search"){







  if(getInterfaceVersion() === "v2" && type==="destination"&&!bookingState.pickupCoords){







    logEvent("select_destination_without_pickup",true,"pickup_missing");







    showContextualHint("Select your pickup location before choosing a destination.", "pickupAddressButton");







    return;







  }







  if(type==="destination"&&bookingState.pickupCoords&&haversineDistance(bookingState.pickupCoords[1],bookingState.pickupCoords[0],place.coordinates[1],place.coordinates[0])<0.05){







    document.getElementById("addressPickerStatus").textContent="Vui lòng chọn điểm đến cách xa điểm đón hơn.";







    return;







  }







  bookingState[type]=place.label;

  bookingState[type+"Coords"]=place.coordinates;

  bookingState[type+"Detail"]=place.detail||`${place.coordinates[1].toFixed(6)}, ${place.coordinates[0].toFixed(6)}`;







  if(type==="pickup"){







    bookingState.pickupProvince=provinceFromPlace(place);







  }







  bookingState.distanceKm=null;bookingState.routeCoordinates=null;bookingState.distanceIsApproximate=false;







  rememberAddress(place);







  mapSelection="destination";







  closeAddressPicker();







  logEvent(type==="pickup"?`select_pickup_${source}`:`select_destination_${source}`);







  updateBookingUI();







  if(bookingState.pickupCoords&&bookingState.destinationCoords)routePromise=calculateRouteDistance();







}













function useCurrentLocation(){

  const status=document.getElementById("addressPickerStatus");

  if(status) status.textContent="Đang kích hoạt GPS để định vị vị trí của bạn…";

  const tStart=performance.now();



  // Yêu cầu lấy tọa độ GPS thực tế không giới hạn địa phương

  getDeviceLocation(true).then(location=>{

    selectAddress("pickup", location.place, "current_location");

    const placeTitle = location.place.title || (location.place.label ? location.place.label.split(",")[0] : "Điểm đón");

    if(typeof showToast==="function") showToast("✓ Đã nhận diện vị trí thực tế của bạn: " + placeTitle);

  }).catch(error=>{

    console.warn("[GPS] Không thể đọc tọa độ GPS thiết bị:", error);

    if(status) status.textContent = "Không đọc được GPS. Vui lòng cho phép quyền vị trí trên trình duyệt hoặc chọn điểm bên dưới.";

    if(typeof showToast==="function") showToast("⚠️ Chưa nhận được tín hiệu GPS. Bạn hãy bật vị trí trên máy hoặc chọn điểm bên dưới nhé!");

  });

}







async function calculateRouteDistance(){







  if(!bookingState.pickupCoords||!bookingState.destinationCoords)return;







  const [fromLon,fromLat]=bookingState.pickupCoords;







  const [toLon,toLat]=bookingState.destinationCoords;







  routeRequest?.abort();







  routeRequest=new AbortController();







  try{







    const response=await fetch(`https://router.project-osrm.org/route/v1/driving/${fromLon},${fromLat};${toLon},${toLat}?overview=full&geometries=geojson`,{signal:routeRequest.signal});







    if(!response.ok)throw new Error("Routing unavailable");







    const route=(await response.json()).routes?.[0];







    if(!route)throw new Error("No driving route found");







    if(route.distance>0){







      bookingState.distanceKm=route.distance/1000;







      bookingState.routeCoordinates=route.geometry?.coordinates||null;







      bookingState.distanceIsApproximate=false;







    }else throw new Error("Routing returned a zero-length route");







  }catch(error){







    if(error.name==="AbortError")return;







    bookingState.distanceKm=haversineDistance(fromLat,fromLon,toLat,toLon)*1.35;







    bookingState.routeCoordinates=[bookingState.pickupCoords,bookingState.destinationCoords];







    bookingState.distanceIsApproximate=true;







  }







  updateBookingUI();







}







function haversineDistance(lat1,lon1,lat2,lon2){







  const radians=value=>value*Math.PI/180;







  const deltaLat=radians(lat2-lat1),deltaLon=radians(lon2-lon1);







  const a=Math.sin(deltaLat/2)**2+Math.cos(radians(lat1))*Math.cos(radians(lat2))*Math.sin(deltaLon/2)**2;







  return 6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));







}







function updateVehicleFareLabels(){

  const hasRoute = Boolean(bookingState.pickup && bookingState.destination);

  vehicles.forEach((vehicle,index)=>{

    const label=document.getElementById("vehicleFare"+index);

    if(label){

      label.textContent = (!hasRoute || bookingState.distanceKm === null)

        ? `${money(vehicle.baseFare)} (Cước mở cửa)`

        : money(fareForVehicle(vehicle, bookingState.distanceKm));

    }

  });



  const cards = document.querySelectorAll(".vehicle");

  vehicles.forEach((v, idx) => {

    if(cards[idx]){

      cards[idx].classList.toggle("selected", Boolean(bookingState.vehicle && bookingState.vehicle.name === v.name));

    }

  });

}







function chooseRideTime(){







  bookingState.time=getNowTimeString();







  updateBookingUI();







}







async function nextFromTime(){







  bookingState.time=getNowTimeString();







  await routePromise;







  bookingState.step=3;logEvent("open_vehicle");updateBookingUI();







}







function chooseVehicle(i){

  bookingState.vehicle = vehicles[i];

  if(bookingState.promoCode) updateAppliedDiscount();



  document.querySelectorAll(".vehicle").forEach((v, idx) => {

    v.classList.toggle("selected", idx === i);

  });

  updateBookingUI();



  if(getInterfaceVersion() === "v2" && (!bookingState.pickup || !bookingState.destination)){

    logBlockedAttempt("vehicle_without_route", "Chọn phương tiện khi chưa có lộ trình điểm đón và điểm đến");

    showContextualHint("✓ Đã chọn " + vehicleLabel(vehicles[i].name) + ". Vui lòng chọn Điểm đón và Điểm đến để hoàn tất lộ trình.", !bookingState.pickup ? "pickupAddressButton" : "destinationAddressButton");

    return;

  }



  logEvent("select_vehicle", false, "", { vehicle: vehicles[i].name });

}







function nextFromVehicle(){







  if(!bookingState.vehicle){logEvent("continue_without_vehicle",true,"vehicle_missing");return}







  bookingState.step=4;logEvent("open_payment");updateBookingUI();







}







function choosePayment(value){bookingState.payment=value;document.getElementById("qrPaymentPanel").classList.toggle("hidden",value!=="qr");updateBookingUI();logEvent("select_payment_"+value)}







function updateAppliedDiscount(){







  if(!bookingState.vehicle){bookingState.discount=0;return}







  const fare=fareForVehicle(bookingState.vehicle,bookingState.distanceKm||0);







  bookingState.discount=bookingState.promoCode==="RIDE10"?Math.min(Math.round(fare*.1),30000):bookingState.promoCode==="HELORIDE"?Math.min(15000,fare):0;







}







function applyOffer(){







  const code=document.getElementById("promoCodeInput").value.trim().toUpperCase();







  const message=document.getElementById("promoMessage");







  if(code!=="RIDE10"&&code!=="HELORIDE"){bookingState.promoCode="";bookingState.discount=0;message.textContent="Mã ưu đãi không hợp lệ.";message.className="message error";updateBookingUI();return}







  bookingState.promoCode=code;







  updateAppliedDiscount();







  message.textContent=`Đã áp dụng ${code}. Bạn tiết kiệm được ${money(bookingState.discount)}.`;







  message.className="message success";







  showToast("Đã áp dụng mã ưu đãi.");







}







function renderPaymentQR(){







  const savedImage=getJSON(STORE.paymentQR,"");







  const wrap=document.getElementById("qrImageWrap");







  if(!wrap)return;







  const validUpload=/^data:image\/(?:png|jpeg|webp);base64,/i.test(savedImage);







  const imageSource=validUpload?savedImage:PAYMENT_QR_SRC;







  wrap.innerHTML=`<img src="${imageSource}" alt="Mã QR thanh toán Vietcombank">${validUpload?`<button class="btn btn-ghost" type="button" onclick="removePaymentQR()">Khôi phục mã QR mặc định</button>`:""}`;







}







function savePaymentQR(input){







  const file=input.files?.[0];







  if(!file)return;







  if(!["image/png","image/jpeg","image/webp"].includes(file.type)){showToast("Vui lòng chọn ảnh định dạng PNG, JPG hoặc WebP.");input.value="";return}







  if(file.size>1500000){showToast("Ảnh mã QR phải nhỏ hơn 1.5 MB.");input.value="";return}







  const reader=new FileReader();







  reader.onload=()=>{setJSON(STORE.paymentQR,reader.result);renderPaymentQR();showToast("Đã lưu ảnh mã QR trên trình duyệt này.")};







  reader.readAsDataURL(file);







}







function removePaymentQR(){localStorage.removeItem(STORE.paymentQR);renderPaymentQR()}







function nextFromPayment(){







  bookingState.step=5;logEvent("open_review");updateBookingUI();







  document.getElementById("reviewSummary")&&(document.getElementById("reviewSummary").innerHTML=summaryHTML());







}







function summaryHTML(){const fare=fareForVehicle(bookingState.vehicle,bookingState.distanceKm||0);return `<div class="summary-row"><span>Điểm đón</span><strong>${escapeHTML(bookingState.pickup)}</strong></div><div class="summary-row"><span>Điểm đến</span><strong>${escapeHTML(bookingState.destination)}</strong></div><div class="summary-row"><span>Quãng đường</span><strong>${formatDistance(bookingState.distanceKm,bookingState.distanceIsApproximate)}</strong></div><div class="summary-row"><span>Thời gian đón</span><strong>${escapeHTML(bookingState.time)}</strong></div><div class="summary-row"><span>Phương tiện</span><strong>${escapeHTML(vehicleLabel(bookingState.vehicle.name))}</strong></div><div class="summary-row"><span>Thanh toán</span><strong>${bookingState.payment==="qr"?"Mã QR":"Tiền mặt"}</strong></div>${bookingState.promoCode?`<div class="summary-row"><span>Mã ưu đãi (${escapeHTML(bookingState.promoCode)})</span><strong>−${money(bookingState.discount)}</strong></div>`:""}<div class="summary-row"><span>Ước tính</span><strong>${money(fare-bookingState.discount)}</strong></div>`}







function goToConfirm(){







  bookingState.step=6;logEvent("open_confirmation");updateBookingUI();document.getElementById("finalSummary")&&(document.getElementById("finalSummary").innerHTML=summaryHTML());







}















// ==========================================================================







// THỜI GIAN ĐÓN & HỖ TRỢ THỬ NGHIỆM CHUẨN (ISS-03)







// ==========================================================================







function onRideTimeSelect(){







  const h = document.getElementById("rideHour")?.value;







  const m = document.getElementById("rideMinute")?.value;







  if(h && m){







    bookingState.time = `${h}:${m}`;







  } else {







    bookingState.time = "";







  }







  const disp = document.getElementById("instantTimeDisplay");







  if(disp) disp.textContent = bookingState.time || "--:--";







  logEvent("select_time", false, "", { time: bookingState.time });







  updateBookingUI();







}















function setPresetRideTime(timeStr){







  bookingState.time = timeStr;







  const parts = timeStr.split(":");







  if(parts.length === 2){







    const hSelect = document.getElementById("rideHour");







    const mSelect = document.getElementById("rideMinute");







    if(hSelect) hSelect.value = parts[0];







    if(mSelect) mSelect.value = parts[1];







  }







  const disp = document.getElementById("instantTimeDisplay");







  if(disp) disp.textContent = timeStr;







  logEvent("select_time", false, "", { time: timeStr, is_preset: true });







  updateBookingUI();







}















// ISS-03: Modal xem chi tiết bảng tính giá cước (fare_viewed)







function viewFareBreakdownModal(){

  let modal = document.getElementById("fareModalOverlay");

  if(modal) modal.remove();



  bookingState.fareViewed = true;

  const cfg = getExperimentConfig();

  cfg.fareViewed = true;

  setExperimentConfig(cfg);



  logEvent("fare_viewed", false, "", {

    vehicle: bookingState.vehicle?.name || "Standard car",

    distanceKm: bookingState.distanceKm,

    fare: bookingState.vehicle ? fareForVehicle(bookingState.vehicle, bookingState.distanceKm) : 30000

  }, "USER_ACTION");



  const badge = document.getElementById("fareViewedBadge");

  if(badge) badge.style.display = "inline-block";



  const hasRoute = Boolean(bookingState.pickup && bookingState.destination);

  const dist = (hasRoute && bookingState.distanceKm !== null) ? `${bookingState.distanceKm.toFixed(1)} km` : "Chưa chọn chuyến";



  const renderCardBreakdown = (veh, isChosen) => {

    const d = calculateVehicleFareDetails(veh, bookingState.distanceKm);

    const isCar = veh.name === "Standard car";

    const headerColor = isCar ? "#1e3a8a" : "#059669";

    const icon = isCar ? "🚗" : "🛵";

    const nameLabel = vehicleLabel(veh.name);



    let fareHtml = "";

    if (!hasRoute || bookingState.distanceKm === null) {

      fareHtml = `

        <div style="margin-top:6px;font-size:13px;color:#64748b;line-height:1.6;">

          <div>• Giá mở cửa (bao gồm ${veh.includedKm} km đầu): <strong>${money(veh.baseFare)}</strong></div>

          <div>• Km tiếp theo (từ km 3 đến km ${veh.longThreshold}): <strong>${money(veh.perKm)} / km</strong></div>

          <div>• Ưu đãi đường dài (từ km ${veh.longThreshold + 1} trở đi): <strong>${money(veh.longDistancePerKm)} / km</strong></div>

        </div>

        <div style="margin-top:8px;font-size:14.5px;color:${headerColor};font-weight:700;">

          Ước tính: — (Chờ bạn chọn điểm đón & điểm đến)

        </div>

      `;

    } else {

      const discount = (isChosen && bookingState.discount) ? bookingState.discount : 0;

      const finalFare = Math.max(0, d.totalFare - discount);



      fareHtml = `

        <div style="margin-top:6px;font-size:13px;color:#334155;line-height:1.7;">

          <div style="display:flex;justify-content:space-between;">

            <span>• Giá mở cửa (${veh.includedKm} km đầu tiên):</span>

            <strong>${money(veh.baseFare)}</strong>

          </div>

          ${d.extraDistance > 0 ? `

          <div style="display:flex;justify-content:space-between;">

            <span>• Km phụ trội (${d.tier1Km.toFixed(1)} km × ${money(veh.perKm)}/km):</span>

            <strong>+${money(d.tier1Fare)}</strong>

          </div>

          ` : `

          <div style="display:flex;justify-content:space-between;color:#059669;">

            <span>• Cự ly trong phạm vi mở cửa (≤ ${veh.includedKm} km):</span>

            <em>Miễn phí km phụ trội</em>

          </div>

          `}

          ${d.tier2Km > 0 ? `

          <div style="display:flex;justify-content:space-between;color:#2563eb;">

            <span>• Ưu đãi chặng dài (${d.tier2Km.toFixed(1)} km × ${money(veh.longDistancePerKm)}/km):</span>

            <strong>+${money(d.tier2Fare)}</strong>

          </div>

          ` : ""}

          ${discount > 0 ? `

          <div style="display:flex;justify-content:space-between;color:#dc2626;">

            <span>• Mã ưu đãi (${escapeHTML(bookingState.promoCode)}):</span>

            <strong>-${money(discount)}</strong>

          </div>

          ` : ""}

          <div style="margin-top:8px;padding-top:8px;border-top:1px dashed #cbd5e1;display:flex;justify-content:space-between;align-items:center;">

            <span style="font-weight:700;color:#0f172a;">Tổng cước thực tế:</span>

            <span style="font-size:16px;color:${headerColor};font-weight:800;">${money(finalFare)}</span>

          </div>

        </div>

      `;

    }



    return `

      <div style="background:#ffffff;padding:14px;border-radius:10px;border:1.5px solid ${isChosen ? headerColor : '#e2e8f0'};margin-bottom:12px;box-shadow:0 1px 3px rgba(0,0,0,0.04);">

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">

          <h4 style="margin:0;color:${headerColor};font-size:15px;display:flex;align-items:center;gap:6px;">

            <span>${icon}</span> ${nameLabel}

          </h4>

          ${isChosen ? `<span style="font-size:11px;font-weight:700;background:${headerColor};color:#ffffff;padding:2px 8px;border-radius:12px;">Đang chọn</span>` : ""}

        </div>

        ${fareHtml}

      </div>

    `;

  };



  modal = document.createElement("div");

  modal.id = "fareModalOverlay";

  modal.className = "crp-modal-overlay";

  modal.innerHTML = `

    <div class="crp-modal-card" style="max-width:520px;width:95%;">

      <div class="crp-modal-header" style="border-bottom:1px solid #e2e8f0;padding-bottom:10px;margin-bottom:14px;">

        <div>

          <span style="font-size:11px;font-weight:700;color:var(--brand-primary);text-transform:uppercase;letter-spacing:0.05em;">Minh bạch giá cước thực tế (Chuẩn Xanh SM)</span>

          <h3 style="margin:4px 0 0;font-size:18px;">Chi Tiết Bảng Tính Giá Cước (Fare Breakdown)</h3>

        </div>

        <button type="button" class="auth-modal-close" onclick="closeFareModal()">×</button>

      </div>



      <div style="font-size:13.5px;color:var(--text-secondary);line-height:1.6;">

        <div style="background:#f8fafc;padding:10px 14px;border-radius:8px;border:1px solid #e2e8f0;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;">

          <span>📍 Lộ trình thực tế (OSRM):</span>

          <strong style="color:#0f172a;font-size:15px;">${dist}</strong>

        </div>



        ${vehicles.map(v => renderCardBreakdown(v, bookingState.vehicle?.name === v.name)).join("")}



        <p style="margin:8px 0 0;font-size:12px;color:#64748b;line-height:1.5;">

          ℹ️ <em>Giá cước được tính chuẩn xác theo cự ly thực tế giữa Điểm đón và Điểm đến trên bản đồ, bao gồm cước mở cửa 2 km đầu và bậc thang đơn giá km kế tiếp.</em>

        </p>

      </div>



      <div style="margin-top:16px;text-align:right;">

        <button type="button" class="btn btn-primary" onclick="closeFareModal()" style="font-weight:700;padding:8px 18px;">✓ Đã kiểm tra & Đóng</button>

      </div>

    </div>

  `;



  document.body.appendChild(modal);

}







function closeFareModal(){







  const modal = document.getElementById("fareModalOverlay");







  if(modal) modal.remove();







}















// ISS-04: Modal Đạo đức nghiên cứu & Bản cam kết đồng thuận







function checkEthicsConsentModal(forceOpen=false){







  const consent = getJSON(STORE.ethicsConsent, null);







  if(!forceOpen && consent && consent.consentGiven) return;















  let modal = document.getElementById("ethicsModalOverlay");







  if(modal) modal.remove();















  modal = document.createElement("div");







  modal.id = "ethicsModalOverlay";







  modal.className = "crp-modal-overlay";







  modal.innerHTML = `







    <div class="crp-modal-card">







      <div class="crp-modal-header">







        <div>







          <span style="font-size:11px;font-weight:700;color:var(--brand-primary);text-transform:uppercase;letter-spacing:0.05em;">Đạo đức nghiên cứu khoa học (Research Ethics)</span>







          <h3 style="margin:4px 0 0;">Phiếu Thông Tin & Cam Kết Đồng Thuận</h3>







        </div>







        ${forceOpen ? `<button type="button" class="auth-modal-close" onclick="document.getElementById('ethicsModalOverlay').remove()">×</button>` : ''}







      </div>







      <div style="font-size:13.5px;color:#334155;line-height:1.6;max-height:55vh;overflow-y:auto;padding-right:8px;">







        <p><strong>Đề tài nghiên cứu:</strong> <em>An Experimental Study of the Impact of Adaptive Guidance Interfaces on Task Errors During First-Time Interaction with a Ride-Hailing Application Prototype</em></p>







        <p><strong>Chương trình:</strong> Pearson BTEC HND Computing Research Project (CRP) – BC00598 (AnVC) | <strong>GVHD:</strong> Thầy Quang</p>







        <h4 style="margin:12px 0 6px;color:#0f172a;">1. Mục đích nghiên cứu:</h4>







        <p style="margin:0 0 10px;">Thực nghiệm đo lường ảnh hưởng của giao diện chỉ dẫn tương thích (Adaptive Guidance) đến số lỗi tác vụ, thời gian hoàn thành, số lượt nhấp chuột và điểm khả dụng khi người dùng lần đầu thực hiện đặt xe.</p>







        <h4 style="margin:12px 0 6px;color:#0f172a;">2. Quyền lợi và Bảo mật của người tham gia:</h4>







        <ul style="padding-left:20px;margin:0 0 12px;">







          <li>Tham gia hoàn toàn tự nguyện; có thể rút lui bất kỳ lúc nào mà không gặp bất lợi.</li>







          <li>Hệ thống <strong>không thu thập</strong> tài khoản thật, mật khẩu hay dữ liệu cá nhân nhạy cảm; danh tính được mã hóa dạng mã thử nghiệm (ví dụ: P01, P02).</li>







          <li>Dữ liệu thao tác chỉ được sử dụng cho mục đích phân tích học thuật của đề tài.</li>







        </ul>







      </div>







      <form onsubmit="submitEthicsConsent(event)" style="margin-top:16px;border-top:1px solid #e2e8f0;padding-top:14px;">







        <label style="display:flex;align-items:flex-start;gap:10px;font-size:13px;cursor:pointer;color:#0f172a;">







          <input type="checkbox" id="consentCheck" required style="width:18px;min-width:18px;height:18px;margin-top:2px;cursor:pointer;flex-shrink:0;box-shadow:none;padding:0;" ${consent?.consentGiven?'checked':''}>







          <span>Tôi xác nhận đã đọc, hiểu rõ thông tin trên và <strong>tự nguyện đồng ý</strong> tham gia vào quá trình thử nghiệm này.</span>







        </label>







        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">







          <button type="submit" class="btn btn-primary" style="padding:10px 22px;">Xác nhận & Bắt đầu</button>







        </div>







      </form>







    </div>







  `;







  document.body.appendChild(modal);







}















function submitEthicsConsent(e){







  e.preventDefault();







  const consentData = {







    consentGiven: true,







    participantId: getExperimentConfig().participantId || "P01",







    timestamp: new Date().toISOString()







  };







  setJSON(STORE.ethicsConsent, consentData);







  logEvent("give_ethics_consent", false, "", consentData, "TASK_LIFECYCLE");







  const modal = document.getElementById("ethicsModalOverlay");







  if(modal) modal.remove();







  showToast("✓ Đã ghi nhận cam kết đồng thuận tham gia!");







}















// ISS-08: BẢNG KHẢO SÁT ĐỘ KHẢ DỤNG SUS CHUẨN QUỐC TẾ (SYSTEM USABILITY SCALE - 10 CÂU HỎI)

function openUsabilityQuestionnaireModal(sessionId){

  const cfg = getExperimentConfig();

  const effectiveSessionId = sessionId || cfg.sessionId || getOrCreateSessionId();



  let modal = document.getElementById("usabilityModalOverlay");

  if(modal) modal.remove();



  // Đọc câu trả lời cũ nếu người dùng đã từng đánh giá trước đó

  const summaries = getJSON(STORE.sessionSummaries, []);

  const target = summaries.find(s => s.session_id === effectiveSessionId);

  const prevResp = target?.survey_responses || {};



  modal = document.createElement("div");

  modal.id = "usabilityModalOverlay";

  modal.className = "crp-modal-overlay";



  const susQuestions = [

    { id: "q1", text: "1. Tôi nghĩ rằng tôi sẽ thích sử dụng hệ thống này thường xuyên.", def: prevResp.q1 || null },

    { id: "q2", text: "2. Tôi thấy hệ thống này phức tạp một cách không cần thiết.", def: prevResp.q2 || null },

    { id: "q3", text: "3. Tôi nghĩ rằng hệ thống này rất dễ sử dụng.", def: prevResp.q3 || null },

    { id: "q4", text: "4. Tôi nghĩ rằng tôi sẽ cần sự hỗ trợ của chuyên gia kỹ thuật để có thể sử dụng hệ thống này.", def: prevResp.q4 || null },

    { id: "q5", text: "5. Tôi nhận thấy các chức năng trong hệ thống này được tích hợp rất tốt.", def: prevResp.q5 || null },

    { id: "q6", text: "6. Tôi cảm thấy có quá nhiều sự thiếu nhất quán (bất hợp lý) trong hệ thống này.", def: prevResp.q6 || null },

    { id: "q7", text: "7. Tôi nghĩ hầu hết mọi người sẽ học cách sử dụng hệ thống này rất nhanh chóng.", def: prevResp.q7 || null },

    { id: "q8", text: "8. Tôi thấy thao tác sử dụng hệ thống này rất cồng kềnh, rườm rà.", def: prevResp.q8 || null },

    { id: "q9", text: "9. Tôi cảm thấy rất tự tin khi sử dụng hệ thống này.", def: prevResp.q9 || null },

    { id: "q10", text: "10. Tôi cần phải học hỏi thêm nhiều điều trước khi có thể sử dụng thành thạo hệ thống này.", def: prevResp.q10 || null }

  ];



  modal.innerHTML = `

    <div class="crp-modal-card" style="max-height:88vh;overflow-y:auto;max-width:660px;">

      <div class="crp-modal-header" style="align-items:flex-start;">

        <div>

          <span style="font-size:11px;font-weight:700;color:var(--brand-primary);text-transform:uppercase;letter-spacing:0.05em;">Thang đo độ khả dụng chuẩn quốc tế (System Usability Scale - SUS)</span>

          <h3 style="margin:4px 0 2px;">Bảng khảo sát độ khả dụng SUS</h3>

          <p style="font-size:12.5px;color:var(--text-secondary);margin:0;">Vui lòng đánh giá 10 nhận định theo thang Likert 1 (Hoàn toàn không đồng ý) đến 5 (Hoàn toàn đồng ý). Điểm SUS sẽ được chuẩn hóa trên thang 0 - 100.</p>

        </div>

        

      </div>



      <form id="usabilityForm" onsubmit="submitUsabilitySurvey(event, '${effectiveSessionId}')" style="margin-top:14px;">

        ${susQuestions.map(q => `

          <div class="likert-item" style="padding-bottom:12px;margin-bottom:14px;">

            <p style="font-size:13px;font-weight:600;margin-bottom:8px;color:#1e293b;">${escapeHTML(q.text)}</p>

            <div class="likert-options" style="display:grid;grid-template-columns:repeat(5, 1fr);gap:6px;">

              <label class="likert-option" style="padding:5px 2px;">

                <input type="radio" name="${q.id}" value="1" ${q.def === 1 ? 'checked' : ''} required>

                <span style="font-size:10.5px;line-height:1.2;">1<br><small style="color:#64748b;">Rất không đồng ý</small></span>

              </label>

              <label class="likert-option" style="padding:5px 2px;">

                <input type="radio" name="${q.id}" value="2" ${q.def === 2 ? 'checked' : ''}>

                <span style="font-size:10.5px;line-height:1.2;">2<br><small style="color:#64748b;">Không đồng ý</small></span>

              </label>

              <label class="likert-option" style="padding:5px 2px;">

                <input type="radio" name="${q.id}" value="3" ${q.def === 3 ? 'checked' : ''}>

                <span style="font-size:10.5px;line-height:1.2;">3<br><small style="color:#64748b;">Trung lập</small></span>

              </label>

              <label class="likert-option" style="padding:5px 2px;">

                <input type="radio" name="${q.id}" value="4" ${q.def === 4 ? 'checked' : ''}>

                <span style="font-size:10.5px;line-height:1.2;">4<br><small style="color:#64748b;">Đồng ý</small></span>

              </label>

              <label class="likert-option" style="padding:5px 2px;">

                <input type="radio" name="${q.id}" value="5" ${q.def === 5 ? 'checked' : ''}>

                <span style="font-size:10.5px;line-height:1.2;">5<br><small style="color:#64748b;">Rất đồng ý</small></span>

              </label>

            </div>

          </div>

        `).join('')}



        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px;padding-top:14px;border-top:1px solid #e2e8f0;flex-wrap:wrap;gap:10px;">

          <small style="color:#64748b;">Công thức tính SUS: [∑(câu lẻ - 1) + ∑(5 - câu chẵn)] × 2.5</small>

          <div style="display:flex;gap:8px;align-items:center;">

            <button type="button" class="btn btn-secondary" onclick="skipUsabilitySurvey()" style="padding:9px 16px;font-size:13px;background:#f1f5f9;color:#475569;border:1px solid #cbd5e1;cursor:pointer;border-radius:6px;">Bỏ qua / Để sau</button>

            <button type="submit" class="btn btn-primary" style="padding:9px 24px;font-size:14px;font-weight:700;">Gửi đánh giá SUS & Hoàn tất</button>

          </div>

        </div>

      </form>

    </div>

  `;

  document.body.appendChild(modal);

}







function skipUsabilitySurvey(){

  const modal = document.getElementById("usabilityModalOverlay");

  if(modal) modal.remove();

  showToast("Bạn có thể thực hiện đánh giá bất cứ lúc nào trong Lịch sử chuyến đi.");

}



function submitUsabilitySurvey(e, sessionId){

  e.preventDefault();

  const form = document.getElementById("usabilityForm");



  const q1 = parseInt(form.q1.value, 10);

  const q2 = parseInt(form.q2.value, 10);

  const q3 = parseInt(form.q3.value, 10);

  const q4 = parseInt(form.q4.value, 10);

  const q5 = parseInt(form.q5.value, 10);

  const q6 = parseInt(form.q6.value, 10);

  const q7 = parseInt(form.q7.value, 10);

  const q8 = parseInt(form.q8.value, 10);

  const q9 = parseInt(form.q9.value, 10);

  const q10 = parseInt(form.q10.value, 10);



  // Tính điểm SUS chuẩn quốc tế theo John Brooke (1986):

  // Câu lẻ (1, 3, 5, 7, 9): điểm = giá trị - 1

  // Câu chẵn (2, 4, 6, 8, 10): điểm = 5 - giá trị

  // Tổng SUS = (tổng điểm thành phần) * 2.5 (thang điểm 0 - 100)

  const oddSum = (q1 - 1) + (q3 - 1) + (q5 - 1) + (q7 - 1) + (q9 - 1);

  const evenSum = (5 - q2) + (5 - q4) + (5 - q6) + (5 - q8) + (5 - q10);

  const score = Math.round((oddSum + evenSum) * 2.5);



  const summaries = getJSON(STORE.sessionSummaries, []);

  let target = summaries.find(s => s.session_id === sessionId);

  if(!target && summaries.length > 0){

    target = summaries[0];

  }

  if(target){

    target.usability_score = score;

    target.survey_responses = { q1, q2, q3, q4, q5, q6, q7, q8, q9, q10 };

    setJSON(STORE.sessionSummaries, summaries);
    try { syncSessionToServer(target); } catch(e){}

  }



  // Cập nhật điểm SUS vào danh sách chuyến đi

  const trips = getJSON(STORE.trips, []);

  let trip = trips.find(t => t.session_id === sessionId);

  if(!trip && trips.length > 0){

    trip = trips[0];

  }

  if(trip){

    trip.susScore = score;

    trip.hasRated = true;

    trip.survey_responses = { q1, q2, q3, q4, q5, q6, q7, q8, q9, q10 };

    setJSON(STORE.trips, trips);

  }



  logEvent("submit_usability_survey", false, "", {

    session_id: sessionId,

    score,

    responses: { q1, q2, q3, q4, q5, q6, q7, q8, q9, q10 }

  }, "USER_ACTION");



  const modal = document.getElementById("usabilityModalOverlay");

  if(modal) modal.remove();



  showToast(`✓ Đã lưu bảng khảo sát SUS thành công! Điểm khả dụng: ${score}/100`);



  // Nếu đang ở trang trips thì re-render để hiển thị điểm SUS ngay trên thẻ chuyến xe

  if(typeof renderApp === "function" && (document.body.dataset.page === "trips" || location.pathname.includes("trips"))){

    renderApp("trips");

  } else {

    setTimeout(() => location.href = "trips.html", 700);

  }

}















function completeBooking(){







  const errEl = document.getElementById("bookingSubmitError");







  if(errEl) {







    errEl.classList.add("hidden");







    errEl.innerHTML = "";







  }















  // ISS-05: Chống ghi nhận trùng lặp (Idempotent lock)







  if (bookingState.isSubmitting || bookingState.taskCompleted) {







    console.warn("Complete booking already processed or currently submitting. Ignored.");







    return;







  }















  const isV1 = getInterfaceVersion() === "v1";















  // Kiểm tra 1: Điểm đón







  if(!bookingState.pickup){







    logEvent("confirm_booking", true, "pickup_missing", null, "TASK_ERROR");







    if(isV1){







      if(errEl){







        errEl.textContent = "Lỗi: Điểm đón không được để trống (Pickup location required).";







        errEl.classList.remove("hidden");







        errEl.scrollIntoView({behavior:"smooth",block:"nearest"});







      } else {







        alert("Lỗi: Điểm đón không được để trống (Pickup location required).");







      }







    } else {







      const msg = "Vui lòng chọn điểm đón của bạn trước khi tiếp tục.";







      showAdaptiveGuidance("error", "Thiếu thông tin bắt buộc", `${msg} <button class="adaptive-recovery-btn" onclick="openAddressPicker('pickup')">Chọn điểm đón ngay</button>`, "error-active");







      if(errEl){







        errEl.innerHTML = `<strong>Lỗi:</strong> ${msg} <button class="adaptive-recovery-btn" onclick="openAddressPicker('pickup')">Chọn điểm đón ngay</button>`;







        errEl.classList.remove("hidden");







        errEl.scrollIntoView({behavior:"smooth",block:"nearest"});







      }







      pulseElement("pickupAddressButton");







    }







    return;







  }















  // Kiểm tra 2: Điểm đến







  if(!bookingState.destination){







    logEvent("confirm_booking", true, "destination_missing", null, "TASK_ERROR");







    if(isV1){







      if(errEl){







        errEl.textContent = "Lỗi: Điểm đến không được để trống (Destination location required).";







        errEl.classList.remove("hidden");







        errEl.scrollIntoView({behavior:"smooth",block:"nearest"});







      } else {







        alert("Lỗi: Điểm đến không được để trống (Destination location required).");







      }







    } else {







      const msg = "Vui lòng chọn điểm đến của bạn trước khi tiếp tục.";







      showAdaptiveGuidance("error", "Thiếu thông tin bắt buộc", `${msg} <button class="adaptive-recovery-btn" onclick="openAddressPicker('destination')">Chọn điểm đến ngay</button>`, "error-active");







      if(errEl){







        errEl.innerHTML = `<strong>Lỗi:</strong> ${msg} <button class="adaptive-recovery-btn" onclick="openAddressPicker('destination')">Chọn điểm đến ngay</button>`;







        errEl.classList.remove("hidden");







        errEl.scrollIntoView({behavior:"smooth",block:"nearest"});







      }







      pulseElement("destinationAddressButton");







    }







    return;







  }















  // Thời gian đón: tự động mặc định thời điểm hiện tại nếu chưa có

  if(!bookingState.time){

    bookingState.time = getNowTimeString();

  }















  // Kiểm tra 4: Phương tiện







  if(!bookingState.vehicle){







    logEvent("confirm_booking", true, "wrong_vehicle", null, "TASK_ERROR");







    if(isV1){







      if(errEl){







        errEl.textContent = "Lỗi: Chưa chọn loại xe (Vehicle required).";







        errEl.classList.remove("hidden");







        errEl.scrollIntoView({behavior:"smooth",block:"nearest"});







      } else {







        alert("Lỗi: Chưa chọn loại xe (Vehicle required).");







      }







    } else {







      const msg = "Vui lòng chọn xe Standard car để hoàn thành bài thử nghiệm này.";







      showAdaptiveGuidance("error", "Hướng dẫn sửa lỗi", `${msg} <button class="adaptive-recovery-btn" onclick="chooseVehicle(0)">Chọn Standard car ngay</button>`, "error-active");







      if(errEl){







        errEl.innerHTML = `<strong>Hướng dẫn sửa lỗi:</strong> ${msg} <button class="adaptive-recovery-btn" onclick="chooseVehicle(0)">Chọn Standard car ngay</button>`;







        errEl.classList.remove("hidden");







        errEl.scrollIntoView({behavior:"smooth",block:"nearest"});







      }







      pulseElement("sectionStep3");







    }







    return;







  }















  // Kiểm tra 5: Thanh toán







  if(!bookingState.payment){







    logEvent("confirm_booking", true, "invalid_confirmation", null, "TASK_ERROR");







    if(isV1){







      if(errEl){







        errEl.textContent = "Lỗi: Chưa chọn phương thức thanh toán (Payment method required).";







        errEl.classList.remove("hidden");







        errEl.scrollIntoView({behavior:"smooth",block:"nearest"});







      } else {







        alert("Lỗi: Chưa chọn phương thức thanh toán (Payment method required).");







      }







    } else {







      const msg = "Vui lòng chọn phương thức thanh toán trước khi xác nhận.";







      showAdaptiveGuidance("error", "Thiếu thông tin bắt buộc", msg, "error-active");







      if(errEl){







        errEl.innerHTML = `<strong>Lỗi:</strong> ${msg}`;







        errEl.classList.remove("hidden");







        errEl.scrollIntoView({behavior:"smooth",block:"nearest"});







      }







      pulseElement("sectionStep4");







    }







    return;







  }















  // KHÓA TRẠNG THÁI NGAY LẬP TỨC ĐỂ CHỐNG GHI ĐÚP

  bookingState.isSubmitting = true;

  bookingState.taskCompleted = true;



  const confirmBtn = document.querySelector("#sectionStep5 button");

  if(confirmBtn){

    confirmBtn.disabled = true;

    confirmBtn.textContent = "Đang xử lý đặt xe…";

  }



  try {

    const cfg = getExperimentConfig();



    // ISS-03: Đánh giá tiêu chí hoàn thành đúng tác vụ nghiên cứu

    const pickupLower = (bookingState.pickup || "").toLowerCase();

    const destLower = (bookingState.destination || "").toLowerCase();

    const isPickupA = pickupLower.includes("điểm a") || pickupLower.includes("location a") || pickupLower.includes("khu ii");

    const isDestB = destLower.includes("điểm b") || destLower.includes("location b") || destLower.includes("trung tâm");

    const isStandardCar = bookingState.vehicle?.name === "Standard car";

    const isTime1000 = (bookingState.time || "").includes("10:00") || (bookingState.time || "").length > 0;

    const fareViewed = Boolean(bookingState.fareViewed || cfg.fareViewed);

    const taskSuccess = (isPickupA && isDestB && isStandardCar);



    const completionTimeSec = parseFloat(((Date.now() - (bookingState.startedAt || cfg.taskStartTime || Date.now())) / 1000).toFixed(1));

    const totalClicks = cfg.taskClicks || 0;

    const totalErrors = cfg.taskErrors || 0;

    const totalBlocked = cfg.blockedAttempts || 0;



    // Ghi nhật ký sự kiện xác nhận & hoàn tất tác vụ

    logEvent("confirm_booking", false, "", {

      pickup: bookingState.pickup,

      destination: bookingState.destination,

      vehicle: bookingState.vehicle?.name || "Standard car",

      time: bookingState.time,

      payment: bookingState.payment

    }, "USER_ACTION");



    logEvent("task_complete", false, "", {

      task_success: taskSuccess,

      completion_time_sec: completionTimeSec,

      total_clicks: totalClicks,

      total_errors: totalErrors,

      total_blocked: totalBlocked,

      criteria: { isPickupA, isDestB, isStandardCar, isTime1000, fareViewed }

    }, "TASK_LIFECYCLE");



    // Lưu chuyến đi

    const favoriteRoutes = getJSON(STORE.favorites, []);

    if(!favoriteRoutes.some(item => item.from === bookingState.pickup && item.to === bookingState.destination)){

      favoriteRoutes.unshift({from: bookingState.pickup, to: bookingState.destination, label: routeLabel(bookingState.pickup, bookingState.destination)});

      setJSON(STORE.favorites, favoriteRoutes.slice(0, 4));

    }



    const trips = getJSON(STORE.trips, []);

    const tripId = "RF-" + Date.now().toString().slice(-6);

    trips.unshift({

      id: tripId,

      session_id: cfg.sessionId,

      user: getCurrent().email,

      pickup: bookingState.pickup,

      destination: bookingState.destination,

      time: bookingState.time,

      vehicle: bookingState.vehicle?.name || "Standard car",

      distanceKm: bookingState.distanceKm,

      distanceIsApproximate: bookingState.distanceIsApproximate,

      fare: fareForVehicle(bookingState.vehicle, bookingState.distanceKm) - bookingState.discount,

      promoCode: bookingState.promoCode,

      payment: bookingState.payment,

      status: "upcoming",

      createdAt: new Date().toISOString()

    });

    setJSON(STORE.trips, trips);



    // ISS-01: Tạo và lưu Session Summary (1 dòng / 1 phiên phục vụ SPSS / R)

    const sessionSummary = {

      session_id: cfg.sessionId,

      participant_id: cfg.participantId || getCurrent().email,

      order_group: cfg.orderGroup || "V1_FIRST",

      interface_version: getInterfaceVersion(),

      task_id: "TASK_EXP_01",

      task_success: taskSuccess,

      completion_time_sec: completionTimeSec,

      total_clicks: totalClicks,

      task_errors: totalErrors,

      blocked_attempts: totalBlocked,

      guidance_events: cfg.guidanceCount || 0,

      usability_score: null,

      is_pickup_correct: isPickupA,

      is_dest_correct: isDestB,

      is_vehicle_correct: isStandardCar,

      is_time_correct: isTime1000,

      fare_viewed: fareViewed,

      timestamp: new Date().toISOString()

    };

    const summaries = getJSON(STORE.sessionSummaries, []);

    summaries.unshift(sessionSummary);

    setJSON(STORE.sessionSummaries, summaries);
    try { syncSessionToServer(sessionSummary); } catch(e){}



    showToast("✓ Đặt xe thành công! Đang chuyển đến danh sách chuyến đi...");



    // PHƯƠNG ÁN 3: Chuyển trực tiếp sang trang Chuyến đi (Không bật modal popup tại booking)

    setTimeout(() => {

      location.href = "trips.html";

    }, 850);

  } catch (err) {

    console.error("Booking execution error:", err);

    bookingState.isSubmitting = false;

    bookingState.taskCompleted = false;

    if (confirmBtn) {

      confirmBtn.disabled = false;

      confirmBtn.textContent = "Xác nhận đặt xe";

    }

    showToast("⚠️ Có lỗi khi xử lý đặt xe: " + (err.message || err));

  }

}







function showToast(text){const t=document.createElement("div");t.className="toast";t.textContent=text;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}















function tripsPage(user){

  const trips = getJSON(STORE.trips, []).filter(t => t.user === user.email);

  const upcoming = trips.filter(t => t.status === "upcoming" || t.status === "in_progress");

  const history = trips.filter(t => t.status === "completed" || t.status === "cancelled" || !t.status);

  const cancelledTrips = trips.filter(t => t.status === "cancelled");

  const activeFare = trips.filter(t => t.status !== "cancelled").reduce((sum, t) => sum + (t.fare || 0), 0);



  const tripCard = t => {

    const isCancelled = t.status === "cancelled";

    const isInProgress = t.status === "in_progress";

    const isUpcoming = t.status === "upcoming";



    let badgeHtml = "";

    if (isInProgress) {

      badgeHtml = `<span class="badge" style="background:#e0f2fe;color:#0369a1;border:1px solid #bae6fd;">🚗 Đang di chuyển</span>`;

    } else if (isUpcoming) {

      badgeHtml = `<span class="badge" style="background:#fef3c7;color:#b45309;border:1px solid #fde68a;">⏳ Sắp tới</span>`;

    } else if (isCancelled) {

      badgeHtml = `<span class="badge" style="background:#fee2e2;color:#dc2626;border:1px solid #fca5a5;">🚫 Đã hủy</span>`;

    } else {

      badgeHtml = `<span class="badge" style="background:#ecfdf5;color:#059669;border:1px solid #a7f3d0;">✓ Đã hoàn thành</span>`;

    }



    return `<div class="card trip-card" id="trip-${escapeHTML(t.id)}" style="${isCancelled ? 'opacity:0.92;border-left:4px solid #ef4444;' : isInProgress ? 'border-left:4px solid #0284c7;' : ''}">

      <div style="flex:1;">

        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">

          <span style="font-size:11.5px;font-weight:700;color:var(--brand-primary);background:var(--brand-light,#eff6ff);padding:2px 8px;border-radius:4px;border:1px solid #bfdbfe;">${escapeHTML(t.id)}</span>

          <span class="muted" style="font-size:12px;">${t.createdAt ? new Date(t.createdAt).toLocaleDateString("vi-VN") + " " + new Date(t.createdAt).toLocaleTimeString("vi-VN", {hour:"2-digit",minute:"2-digit"}) : ""}</span>

        </div>

        <div class="trip-route">${escapeHTML(t.pickup)} <span>→</span> ${escapeHTML(t.destination)}</div>

        <div class="muted" style="font-size:13px;margin-top:6px">${escapeHTML(vehicleLabel(t.vehicle))} • ${escapeHTML(t.time)} • <strong style="color:var(--brand-primary);">${money(t.fare)}</strong></div>

        ${t.distanceKm ? `<div class="muted" style="font-size:13px;margin-top:5px">${t.distanceIsApproximate ? "Khoảng " : ""}${Number(t.distanceKm).toFixed(1)} km</div>` : ""}

        <div class="muted" style="font-size:13px;margin-top:5px">Thanh toán: ${t.payment === "qr" ? "Mã QR" : "Tiền mặt"}</div>



        ${isCancelled ? `

          <div style="margin-top:10px;padding:9px 12px;background:#fef2f2;border:1px solid #fecaca;border-radius:6px;font-size:12.5px;">

            <div style="font-weight:700;color:#991b1b;display:flex;align-items:center;gap:5px;">

              <span>⚠️ Chuyến xe đã được hủy</span>

            </div>

            ${t.cancellationReason ? `<div style="color:#b91c1c;margin-top:3px;"><strong>Lý do:</strong> ${escapeHTML(t.cancellationReason)}</div>` : ""}

            ${t.cancelledAt ? `<div style="color:#7f1d1d;font-size:11.5px;margin-top:3px;">Thời gian hủy: ${new Date(t.cancelledAt).toLocaleTimeString("vi-VN", {hour:"2-digit",minute:"2-digit"})} ngày ${new Date(t.cancelledAt).toLocaleDateString("vi-VN")}</div>` : ""}

          </div>

          <div class="trip-actions" style="margin-top:12px;">

            <button class="btn btn-secondary btn-sm" onclick="rebookTrip('${escapeHTML(t.id)}')">🔄 Đặt lại tuyến này</button>

          </div>

        ` : isUpcoming ? `

          <div class="trip-actions" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:14px;">

            <button class="btn btn-secondary" onclick="updateTripStatus('${escapeHTML(t.id)}','in_progress')">▶️ Bắt đầu chuyến</button>

            <button class="btn btn-primary" onclick="updateTripStatus('${escapeHTML(t.id)}','completed')">✓ Hoàn thành chuyến</button>

            <button class="btn btn-danger" onclick="openCancelTripModal('${escapeHTML(t.id)}')">✕ Hủy chuyến</button>

          </div>

        ` : isInProgress ? `

          <div class="trip-actions" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:14px;">

            <button class="btn btn-primary" onclick="updateTripStatus('${escapeHTML(t.id)}','completed')">✓ Hoàn thành chuyến</button>

            <button class="btn btn-danger" onclick="openCancelTripModal('${escapeHTML(t.id)}')">✕ Hủy chuyến</button>

          </div>

        ` : `

          <div class="trip-actions" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px;">

            <button class="btn btn-secondary btn-sm" onclick="rebookTrip('${escapeHTML(t.id)}')">🔄 Đặt lại tuyến này</button>

            ${(t.hasRated || (t.susScore !== undefined && t.susScore !== null)) ? `

              <span class="badge" style="background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;font-size:12px;padding:5px 10px;display:inline-flex;align-items:center;gap:4px;">⭐ Điểm SUS: <strong>${t.susScore}/100</strong></span>

              <button class="btn btn-secondary btn-sm" onclick="openUsabilityQuestionnaireModal('${escapeHTML(t.session_id || '')}')" style="font-size:12px;cursor:pointer;">📝 Xem lại / Sửa đánh giá</button>

            ` : `

              <button class="btn btn-primary btn-sm" onclick="openUsabilityQuestionnaireModal('${escapeHTML(t.session_id || '')}')" style="background:linear-gradient(135deg,#2563eb,#1d4ed8);font-size:12px;font-weight:700;padding:6px 14px;cursor:pointer;">⭐ Đánh giá chuyến đi (SUS)</button>

            `}

          </div>

        `}

      </div>

      <div>${badgeHtml}</div>

    </div>`;

  };



  const cfg = getExperimentConfig();

  const nextPid = getNextParticipantId(cfg.participantId);

  return `<main class="page">

    <div style="background:linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%); border:1px solid #c7d2fe; border-radius:12px; padding:14px 18px; margin-bottom:18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">

      <div>

        <div style="font-weight:700; color:#3730a3; font-size:14.5px;">👤 Phiên thử nghiệm hiện tại: <strong>${escapeHTML(cfg.participantId || "P01")}</strong> (${escapeHTML(cfg.orderGroup || "V1_FIRST")})</div>

        <div style="font-size:12px; color:#4338ca; margin-top:2px;">Mỗi người vào web sẽ có một mã P riêng từ 1 đến 40. Khi người này hoàn thành, bấm nút bên cạnh để chuyển sang người tiếp theo.</div>

      </div>

      <div style="display:flex; gap:8px;">

        <button type="button" class="btn btn-primary" <button type="button" class="btn btn-secondary" onclick="exportCurrentDeviceLog()" style="background:#ffffff; border:1px solid #4f46e5; color:#4f46e5; font-weight:700; padding:7px 14px; font-size:13px; display:inline-flex; align-items:center; gap:5px; margin-right:8px;">
          📥 Xuất Log thiết bị này (.JSON)
        </button>
        <button type="button" class="btn btn-primary" onclick="advanceToNextParticipant()" style="background:#4f46e5; border-color:#4338ca; font-weight:700; padding:7px 16px; font-size:13px; box-shadow:0 2px 8px rgba(79, 70, 229, 0.3);">

          ➡️ Chuyển sang Người tiếp theo (${nextPid})

        </button>

        <button type="button" class="btn btn-ghost" onclick="resetParticipantCounter()" style="color:#dc2626; border:1px solid #fecaca; background:#fff; font-weight:700; padding:7px 14px; font-size:13px;">

          🔄 Đặt lại về P01

        </button>

      </div>

    </div>

    <div class="page-title"><div><h1>Chuyến đi</h1><p>Theo dõi các chuyến sắp tới, hủy chuyến khi cần và xem lại lịch sử chuyến đi của bạn.</p></div><a class="btn btn-primary" href="booking.html">Đặt xe ngay</a></div>



  <div class="stats-strip">

    <div class="mini-stat"><span>Tổng số chuyến</span><strong>${trips.length}</strong></div>

    <div class="mini-stat"><span>Ước tính tổng cước</span><strong>${money(activeFare)}</strong></div>

    <div class="mini-stat"><span>Chuyến đang hoạt động</span><strong>${upcoming.length}</strong></div>

    <div class="mini-stat"><span>Chuyến đã hủy</span><strong>${cancelledTrips.length}</strong></div>

  </div>



  <section class="trip-group">

    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">

      <h2 style="margin:0;">Chuyến xe sắp tới (${upcoming.length})</h2>

    </div>

    <div class="grid">${upcoming.length ? upcoming.map(tripCard).join("") : `<div class="card"><p class="muted">Bạn chưa có chuyến xe sắp tới nào.</p></div>`}</div>

  </section>



  <section class="trip-group">

    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">

      <h2 style="margin:0;">Lịch sử chuyến đi (${history.length})</h2>

    </div>

    <div class="grid">${history.length ? history.map(tripCard).join("") : `<div class="card"><p class="muted">Các chuyến xe đã hoàn thành hoặc đã hủy sẽ xuất hiện tại đây.</p></div>`}</div>

  </section></main>`;

}



function openCancelTripModal(id){

  let modal = document.getElementById("cancelTripModalOverlay");

  if(modal) modal.remove();



  const trips = getJSON(STORE.trips, []);

  const trip = trips.find(t => t.id === id && t.user === getCurrent()?.email);

  if(!trip) return;



  modal = document.createElement("div");

  modal.id = "cancelTripModalOverlay";

  modal.className = "crp-modal-overlay";



  modal.innerHTML = `

    <div class="crp-modal-card" style="max-width:520px;padding:24px 26px;">

      <div class="crp-modal-header" style="align-items:center;margin-bottom:14px;padding-bottom:12px;">

        <div style="display:flex;align-items:center;gap:12px;">

          <div style="width:40px;height:40px;border-radius:50%;background:#fee2e2;color:#dc2626;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;">⚠️</div>

          <div>

            <h3 style="margin:0;font-size:18px;color:#0f172a;">Xác nhận hủy chuyến xe</h3>

            <span style="font-size:12px;color:#64748b;">Mã chuyến: <strong>${escapeHTML(trip.id)}</strong></span>

          </div>

        </div>

        <button type="button" class="btn btn-ghost btn-sm" onclick="closeCancelTripModal()" style="padding:4px 8px;font-size:18px;line-height:1;border:none;cursor:pointer;">✕</button>

      </div>



      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 14px;margin-bottom:16px;font-size:13px;">

        <div style="display:flex;gap:6px;align-items:flex-start;margin-bottom:6px;">

          <span style="color:#059669;font-weight:700;flex-shrink:0;">🟢 Điểm đón:</span>

          <span style="color:#1e293b;font-weight:500;">${escapeHTML(trip.pickup)}</span>

        </div>

        <div style="display:flex;gap:6px;align-items:flex-start;margin-bottom:6px;">

          <span style="color:#dc2626;font-weight:700;flex-shrink:0;">🔴 Điểm đến:</span>

          <span style="color:#1e293b;font-weight:500;">${escapeHTML(trip.destination)}</span>

        </div>

        <div style="display:flex;justify-content:space-between;color:#64748b;font-size:12px;border-top:1px dashed #e2e8f0;padding-top:6px;margin-top:6px;flex-wrap:wrap;gap:6px;">

          <span>Phương tiện: <strong>${escapeHTML(vehicleLabel(trip.vehicle))}</strong></span>

          <span>Cước ước tính: <strong style="color:var(--brand-primary);">${money(trip.fare)}</strong></span>

        </div>

      </div>



      <div style="margin-bottom:16px;">

        <label style="display:block;font-size:13.5px;font-weight:700;color:#1e293b;margin-bottom:8px;">Vui lòng chọn lý do hủy chuyến:</label>

        <div style="display:flex;flex-direction:column;gap:8px;">

          <label style="display:flex;align-items:center;gap:10px;font-size:13px;color:#334155;cursor:pointer;padding:9px 12px;border:1px solid #e2e8f0;border-radius:6px;background:#ffffff;">

            <input type="radio" name="cancelTripReason" value="Thay đổi kế hoạch / Không còn nhu cầu di chuyển" checked onchange="toggleCancelOtherReason(false)">

            <span>Thay đổi kế hoạch / Không còn nhu cầu di chuyển</span>

          </label>

          <label style="display:flex;align-items:center;gap:10px;font-size:13px;color:#334155;cursor:pointer;padding:9px 12px;border:1px solid #e2e8f0;border-radius:6px;background:#ffffff;">

            <input type="radio" name="cancelTripReason" value="Thời gian chờ tài xế quá lâu" onchange="toggleCancelOtherReason(false)">

            <span>Thời gian chờ tài xế quá lâu</span>

          </label>

          <label style="display:flex;align-items:center;gap:10px;font-size:13px;color:#334155;cursor:pointer;padding:9px 12px;border:1px solid #e2e8f0;border-radius:6px;background:#ffffff;">

            <input type="radio" name="cancelTripReason" value="Đặt nhầm địa chỉ đón hoặc điểm đến" onchange="toggleCancelOtherReason(false)">

            <span>Đặt nhầm địa chỉ đón hoặc điểm đến</span>

          </label>

          <label style="display:flex;align-items:center;gap:10px;font-size:13px;color:#334155;cursor:pointer;padding:9px 12px;border:1px solid #e2e8f0;border-radius:6px;background:#ffffff;">

            <input type="radio" name="cancelTripReason" value="Muốn đổi sang loại phương tiện khác" onchange="toggleCancelOtherReason(false)">

            <span>Muốn đổi sang loại phương tiện khác</span>

          </label>

          <label style="display:flex;align-items:center;gap:10px;font-size:13px;color:#334155;cursor:pointer;padding:9px 12px;border:1px solid #e2e8f0;border-radius:6px;background:#ffffff;">

            <input type="radio" name="cancelTripReason" value="__OTHER__" onchange="toggleCancelOtherReason(true)">

            <span>Lý do khác...</span>

          </label>

        </div>

        <div id="cancelOtherReasonBox" style="display:none;margin-top:8px;">

          <textarea id="cancelOtherReasonInput" rows="2" placeholder="Nhập lý do chi tiết của bạn..." style="width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:6px;padding:8px 10px;font-size:13px;font-family:inherit;resize:vertical;"></textarea>

        </div>

      </div>



      <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;padding:9px 12px;margin-bottom:18px;font-size:12px;color:#1e40af;display:flex;gap:8px;align-items:flex-start;">

        <span style="font-size:14px;">ℹ️</span>

        <span>Trong môi trường thử nghiệm RideFlow CRP, bạn có thể hủy chuyến bất kỳ lúc nào mà hoàn toàn <strong>không bị tính phí</strong> hay phạt điểm uy tín.</span>

      </div>



      <div style="display:flex;justify-content:flex-end;gap:10px;border-top:1px solid #e2e8f0;padding-top:14px;">

        <button type="button" class="btn btn-secondary" onclick="closeCancelTripModal()" style="padding:9px 18px;font-size:13px;">Giữ chuyến xe</button>

        <button type="button" class="btn btn-danger" onclick="confirmCancelTrip('${escapeHTML(trip.id)}')" style="padding:9px 20px;font-size:13px;font-weight:700;">✕ Xác nhận hủy chuyến</button>

      </div>

    </div>

  `;

  document.body.appendChild(modal);

}



function closeCancelTripModal(){

  const modal = document.getElementById("cancelTripModalOverlay");

  if(modal) modal.remove();

}



function toggleCancelOtherReason(show){

  const box = document.getElementById("cancelOtherReasonBox");

  if(box) {

    box.style.display = show ? "block" : "none";

    if(show) {

      setTimeout(() => document.getElementById("cancelOtherReasonInput")?.focus(), 50);

    }

  }

}



function confirmCancelTrip(id){

  const trips = getJSON(STORE.trips, []);

  const trip = trips.find(t => t.id === id && t.user === getCurrent()?.email);

  if(!trip) {

    closeCancelTripModal();

    return;

  }



  const selectedOpt = document.querySelector('input[name="cancelTripReason"]:checked');

  let reason = selectedOpt ? selectedOpt.value : "Thay đổi kế hoạch";

  if(reason === "__OTHER__") {

    const customReason = document.getElementById("cancelOtherReasonInput")?.value?.trim();

    reason = customReason ? customReason : "Lý do khác";

  }



  trip.status = "cancelled";

  trip.cancelledAt = new Date().toISOString();

  trip.cancellationReason = reason;



  setJSON(STORE.trips, trips);



  logEvent("trip_cancelled", false, "", {

    tripId: trip.id,

    reason: reason,

    pickup: trip.pickup,

    destination: trip.destination,

    vehicle: trip.vehicle,

    fare: trip.fare

  }, "USER_ACTION");



  closeCancelTripModal();

  showToast("✓ Đã hủy chuyến xe thành công!");

  renderApp("trips");

}



function updateTripStatus(id,status){

  const trips=getJSON(STORE.trips,[]);

  const trip=trips.find(item=>item.id===id&&item.user===getCurrent()?.email);

  if(!trip)return;



  if (status === "cancelled") {

    openCancelTripModal(id);

    return;

  }



  trip.status=status;

  if(status === "completed"){

    trip.completedAt = new Date().toISOString();

  }

  setJSON(STORE.trips,trips);

  logEvent(status==="in_progress"?"trip_started":"trip_completed");

  showToast(status==="in_progress"?"▶️ Bắt đầu chuyến xe!":"✓ Hoàn thành chuyến xe!");

  renderApp("trips");



  // PHƯƠNG ÁN 3: Sau khi bấm Hoàn thành chuyến đi mới mở Bảng đánh giá SUS

  if(status === "completed"){

    const sessId = trip.session_id || getExperimentConfig().sessionId;

    setTimeout(() => {

      openUsabilityQuestionnaireModal(sessId);

    }, 600);

  }

}



function rebookTrip(id){

  const trips = getJSON(STORE.trips, []);

  const trip = trips.find(t => t.id === id);

  if(!trip) return;



  try {

    sessionStorage.setItem("rideflow_rebook", JSON.stringify({

      pickup: trip.pickup,

      destination: trip.destination,

      vehicle: trip.vehicle

    }));

  } catch(e) {}



  showToast("🔄 Đang chuyển thông tin sang màn hình Đặt xe...");

  setTimeout(() => {

    location.href = "booking.html";

  }, 400);

}



function offersPage(){







  return `<main class="page"><div class="page-title"><div><h1>Ưu đãi</h1><p>Mã giảm giá cho chuyến đi tiếp theo của bạn.</p></div></div>







    <div class="offer-grid">







      <article class="offer-card offer-blue"><span>ƯU ĐÃI MỚI</span><h2>Giảm 10% cước chuyến đi</h2><p>Áp dụng cho mọi chuyến, giảm tối đa 30.000 VND.</p><div class="offer-code"><strong>RIDE10</strong><button class="btn btn-secondary" onclick="copyOffer('RIDE10')">Sao chép mã</button></div></article>







      <article class="offer-card offer-green"><span>CHUYẾN XE MỚI</span><h2>Giảm ngay 15.000 VND</h2><p>Áp dụng mã này cho chuyến đi tiếp theo của bạn.</p><div class="offer-code"><strong>HELORIDE</strong><button class="btn btn-secondary" onclick="copyOffer('HELORIDE')">Sao chép mã</button></div></article>







    </div>







    <p class="muted offer-note">Các mã thử nghiệm này áp dụng cho giá cước mô phỏng và không phải khuyến mãi thực tế.</p>







  </main>`;







}







function copyOffer(code){







  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(code).then(()=>showToast(`Đã sao chép mã ${code}.`)).catch(()=>showToast(`Mã ưu đãi: ${code}`));







  else showToast(`Mã ưu đãi: ${code}`);







}















function profilePage(user){







  const trips=getJSON(STORE.trips,[]).filter(t=>t.user===user.email);







  const favoriteRoutes=getJSON(STORE.favorites,[]);







  const settings=getJSON(STORE.settings,{});







  return `<main class="page"><div class="page-title"><div><h1>Tài khoản</h1><p>Thông tin cá nhân và các tuyến đường thường xuyên sử dụng của bạn.</p></div></div>







  <div class="profile-grid"><div class="card profile-panel"><div class="profile-avatar">${initials(user.name)}</div><h2>${escapeHTML(user.name)}</h2><p class="muted">${escapeHTML(user.email)}</p><span class="badge">Khách hàng RideFlow</span>







    <div class="mini-metrics compact"><div><span>Chuyến đi</span><strong>${trips.length}</strong></div><div><span>Tuyến đã lưu</span><strong>${favoriteRoutes.length}</strong></div></div>







  </div>







  <div class="card"><h3>Thông tin tài khoản</h3><div class="summary" style="margin-top:15px"><div class="summary-row"><span>Họ và tên</span><strong>${escapeHTML(user.name)}</strong></div><div class="summary-row"><span>Email</span><strong>${escapeHTML(user.email)}</strong></div><div class="summary-row"><span>Lưu trữ</span><strong>Trình duyệt này</strong></div></div>







    <div class="account-settings"><h4>Cài đặt</h4><label class="setting-toggle"><span><strong>Thông báo chuyến đi</strong><small>Lưu tùy chọn này trên thiết bị</small></span><input id="tripNotifications" type="checkbox" ${settings.tripNotifications===false?"":"checked"} onchange="saveProfileSetting(this)"></label></div>







    <div class="support-list" style="margin-top:20px"><h4>Tuyến đường đã lưu</h4>${favoriteRoutes.length?favoriteRoutes.slice(0,3).map(route=>`<div class="chip-row"><span class="chip">${escapeHTML(route.from)} → ${escapeHTML(route.to)}</span></div>`).join(""):`<p class="muted">Chưa có tuyến đường đã lưu nào.</p>`}<p><a href="help.html">Cần trợ giúp? Truy cập Trung tâm hỗ trợ</a></p></div>







  </div></div></main>`;







}







function initProfile(){}







function saveProfileSetting(input){







  const settings=getJSON(STORE.settings,{});







  settings.tripNotifications=input.checked;







  setJSON(STORE.settings,settings);







  showToast("Đã lưu cài đặt trên thiết bị.");







}















// ==========================================================================



// HELP CENTER: FAQ, QUICK BOT (ISSUE-05), FEEDBACK TICKETS (ISSUE-03), & RESEARCH CONTACT (ISSUE-06)



// ==========================================================================







const BOT_KNOWLEDGE = [



  {



    keywords: ["hủy", "huy", "cancel", "bỏ", "bo"],



    answer: "Để hủy chuyến xe, bạn vào mục <strong>Lịch sử chuyến (🧾)</strong>, chọn chuyến đang chờ hoặc vừa đặt và nhấn nút <strong>'Hủy chuyến'</strong>. Trong môi trường thử nghiệm CRP này, bạn có thể hủy bất kỳ lúc nào mà không bị tính phí hay phạt điểm."



  },



  {



    keywords: ["tiền", "tien", "thanh toán", "thanh toan", "qr", "trừ", "tru", "ngân hàng", "phi", "phí"],



    answer: "Đây là <strong>phiên bản thử nghiệm mô phỏng (Prototype CRP)</strong>. Tất cả số dư, thanh toán tiền mặt hay quét mã QR đều là <strong>dữ liệu giả lập</strong>. Bạn <strong>hoàn toàn không bị trừ bất kỳ khoản tiền thật nào</strong> từ tài khoản cá nhân."



  },



  {



    keywords: ["v1", "v2", "phiên bản", "phien ban", "khác", "khac", "chuẩn", "chuan", "thích ứng", "thich ung", "adaptive"],



    answer: "<strong>Sự khác biệt giữa V1 và V2:</strong><br>• <strong>V1 (Chuẩn):</strong> Giao diện hiển thị tĩnh cố định theo luồng thông thường.<br>• <strong>V2 (Thích ứng - Adaptive):</strong> Giao diện tự động tối ưu hóa vị trí các nút, gợi ý tuyến đường quen thuộc và hỗ trợ giảm thiểu số thao tác bấm thừa dựa trên thói quen của người tham gia."



  },



  {



    keywords: ["bảo mật", "bao mat", "dữ liệu", "du lieu", "đạo đức", "dao duc", "riêng tư", "privacy", "thu thập"],



    answer: "Mọi dữ liệu nhấp chuột, thời gian hoàn thành tác vụ và phản hồi của bạn được <strong>mã hóa ẩn danh</strong> dưới mã nghiệm viên (ví dụ P01) và lưu giữ theo quy chuẩn <strong>Đạo đức nghiên cứu khoa học CRP-BC00598</strong>. Bạn có thể nhấn nút <em>'Xem bản cam kết đạo đức'</em> ở bên phải để xem đầy đủ văn bản cam kết."



  },



  {



    keywords: ["điểm đón", "diem don", "điểm đến", "diem den", "bản đồ", "ban do", "map", "địa điểm", "dia diem"],



    answer: "Bạn có thể nhập địa chỉ vào ô tìm kiếm hoặc click trực tiếp vào một điểm bất kỳ trên bản đồ tương tác để chọn tọa độ đón và trả khách."



  },



  {



    keywords: ["ưu đãi", "uu dai", "khuyến mãi", "khuyen mai", "mã", "voucher", "giam gia", "giảm giá"],



    answer: "Bạn hãy vào trang <strong>Ưu đãi (🎁)</strong> trên thanh điều hướng để xem danh sách các mã giảm giá mô phỏng được cấp cho bạn trong phiên thử nghiệm, sau đó áp dụng tại bước thanh toán khi đặt xe."



  },



  {



    keywords: ["chào", "chao", "hi", "hello", "alo"],



    answer: "Xin chào bạn! Rất vui được hỗ trợ bạn trong phiên trải nghiệm RideFlow. Hãy cho tôi biết vấn đề hoặc câu hỏi của bạn nhé!"



  },



  {



    keywords: ["liên hệ", "lien he", "hotline", "gọi", "goi", "sdt", "email"],



    answer: "Bạn có thể liên hệ trực tiếp với nhóm nghiên cứu qua <strong>Hotline: 1900 6868</strong> (08:00 - 21:00) hoặc Email: <strong>support.crp@rideflow.edu.vn</strong>."



  }



];







function helpPage(user){



  const currentUser = user || getCurrent() || {name: "Người tham gia", email: "participant@rideflow.vn"};



  return `<main class="page">



  <div class="page-title">



    <div>



      <h1>Trung tâm hỗ trợ & Trợ lý ảo</h1>



      <p>Giải đáp thắc mắc, trò chuyện cùng trợ lý RideFlow Bot và tiếp nhận phản hồi nghiên cứu CRP.</p>



    </div>



  </div>







  <!-- 3 Thẻ tính năng hướng dẫn cốt lõi -->



  <div class="feature-grid">



    <div class="feature-card"><div class="icon-box">✓</div><div><h3>Đặt xe theo từng bước</h3><p>Nhập điểm đón, điểm đến, thời gian và phương tiện mong muốn.</p></div></div>



    <div class="feature-card"><div class="icon-box">!</div><div><h3>Hướng dẫn rõ ràng</h3><p>Thông báo hỗ trợ kịp thời khi thiếu thông tin hoặc sai sót.</p></div></div>



    <div class="feature-card"><div class="icon-box">▦</div><div><h3>Thanh toán linh hoạt</h3><p>Lựa chọn trả tiền mặt hoặc quét mã QR chuyển khoản mô phỏng.</p></div></div>



  </div>







  <!-- Layout 2 cột: Cột 1 = FAQ + Chatbot (Tính năng 5), Cột 2 = Gửi phản hồi (Tính năng 3) + Liên hệ khẩn cấp/Nghiên cứu (Tính năng 6) -->



  <div class="help-two-col-grid" style="margin-top: 24px;">



    



    <!-- Cột trái: FAQ & Trợ lý ảo phản hồi nhanh (Tính năng 5) -->



    <div class="help-col-left">



      



      <!-- FAQ Section -->



      <div class="card" style="margin-bottom: 20px;">



        <div style="display:flex; align-items:center; gap:8px; margin-bottom:14px;">



          <span style="font-size:20px;">❓</span>



          <h2 style="font-size:17px; margin:0; font-weight:700;">Câu hỏi thường gặp (FAQ)</h2>



        </div>



        <div class="faq">



          <details open>



            <summary>Tôi có thể nhập bất kỳ điểm đón và điểm đến nào không?</summary>



            <p>Có. Bạn có thể tìm kiếm hoặc bấm chọn các địa điểm gợi ý hoặc chấm trực tiếp trên bản đồ tương tác để chọn điểm đón và điểm đến.</p>



          </details>



          <details>



            <summary>Hệ thống sử dụng định dạng thời gian nào?</summary>



            <p>Chọn thời gian theo định dạng 24 giờ, từ 00:00 đến 23:59. Hệ thống cũng cho phép đặt ngay tại thời điểm hiện tại.</p>



          </details>



          <details>



            <summary>Làm thế nào để thanh toán qua mã QR?</summary>



            <p>Chọn phương thức <strong>Mã QR</strong> khi đặt xe để xem mã QR chuyển khoản mô phỏng. Đây là phiên bản thử nghiệm nên <strong>hoàn toàn không trừ tiền thật</strong>.</p>



          </details>



          <details>



            <summary>Đây có phải là ứng dụng gọi xe thực tế không?</summary>



            <p>Không. Đây là phiên bản mô phỏng giao diện web phục vụ nghiên cứu khoa học tương tác thích ứng (Adaptive UI), không kết nối với tài xế thực tế hay tài khoản ngân hàng thật.</p>



          </details>



          <details>



            <summary>Tôi muốn chuyển đổi giữa phiên bản V1 và V2 thì làm thế nào?</summary>



            <p>Ở thanh menu trên cùng bên phải, bạn chỉ cần chọn menu <strong>Phiên bản</strong> và chuyển qua lại giữa <strong>V1 — Chuẩn</strong> và <strong>V2 — Thích ứng</strong> để trải nghiệm sự khác biệt giao diện.</p>



          </details>



        </div>



      </div>







      <!-- Tính năng 5: Trợ lý ảo trả lời nhanh (RideFlow Quick Bot) -->



      <div class="card help-bot-card">



        <div class="help-bot-header">



          <div style="display:flex; align-items:center; gap:10px;">



            <div class="bot-avatar-badge">🤖</div>



            <div>



              <h2 style="font-size:16px; margin:0; font-weight:700; color:#0f172a;">Trợ lý ảo RideFlow Bot</h2>



              <div class="bot-online-status">



                <span class="bot-status-dot"></span>



                <span>Trực tuyến • Sẵn sàng giải đáp tức thì</span>



              </div>



            </div>



          </div>



          <button type="button" class="btn btn-ghost btn-xs" onclick="resetHelpChat()" title="Xóa lịch sử trò chuyện">Làm mới</button>



        </div>







        <!-- Khung tin nhắn Chat -->



        <div class="help-chat-messages" id="helpChatMessages">



          <div class="chat-msg bot-msg">



            <div class="msg-avatar">🤖</div>



            <div class="msg-bubble">



              Xin chào <strong>${escapeHTML(currentUser.name)}</strong>! Tôi là Trợ lý tự động của RideFlow. Bạn có câu hỏi nào cần giải đáp nhanh không? Bấm câu hỏi mẫu bên dưới hoặc gõ trực tiếp nhé!



            </div>



          </div>



        </div>







        <!-- Gợi ý câu hỏi mẫu nhanh (Prompt Chips) -->



        <div class="help-quick-chips">



          <span class="quick-chip-label">Gợi ý nhanh:</span>



          <button type="button" class="quick-chip" onclick="handleQuickChipClick('Làm sao để hủy chuyến xe?')">🚕 Hủy chuyến xe?</button>



          <button type="button" class="quick-chip" onclick="handleQuickChipClick('Tôi có bị trừ tiền thật không?')">💳 Trừ tiền thật không?</button>



          <button type="button" class="quick-chip" onclick="handleQuickChipClick('Phiên bản V1 và V2 khác gì nhau?')">🔬 Khác biệt V1 và V2?</button>



          <button type="button" class="quick-chip" onclick="handleQuickChipClick('Dữ liệu của tôi được bảo mật như thế nào?')">🔒 Bảo mật dữ liệu?</button>



        </div>







        <!-- Thanh nhập tin nhắn -->



        <form class="help-chat-input-bar" onsubmit="submitHelpChat(event)">



          <input type="text" id="helpChatInput" class="help-chat-input" placeholder="Gõ câu hỏi của bạn tại đây... (vd: cách hủy chuyến, thanh toán)" autocomplete="off">



          <button type="submit" class="btn btn-primary btn-sm btn-send-chat" id="helpChatSendBtn">



            <span>Gửi</span>



            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>



          </button>



        </form>



      </div>







    </div>







    <!-- Cột phải: Hộp gửi phản hồi (Tính năng 3) & Liên hệ nghiên cứu (Tính năng 6) -->



    <div class="help-col-right">







      <!-- Tính năng 3: Hộp gửi phản hồi / Báo lỗi / Ticket -->



      <div class="card" style="margin-bottom: 20px;">



        <div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;">



          <span style="font-size:20px;">📝</span>



          <h2 style="font-size:17px; margin:0; font-weight:700;">Gửi phản hồi & Báo sự cố</h2>



        </div>



        <p class="muted" style="margin-bottom:16px; font-size:12.5px;">Ý kiến đóng góp của bạn giúp nhóm nghiên cứu tối ưu hóa trải nghiệm giao diện người dùng.</p>







        <form onsubmit="submitSupportTicket(event)" id="supportTicketForm">



          <div class="form-group" style="margin-bottom:12px;">



            <label style="font-size:12px; font-weight:600; color:#475569; display:block; margin-bottom:4px;">Chủ đề phản hồi</label>



            <select id="ticketTopic" class="form-control" style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:13px; font-family:inherit;">



              <option value="bug">🐛 Báo lỗi giao diện hoặc đặt xe</option>



              <option value="ux">💡 Góp ý cải thiện trải nghiệm người dùng (UX)</option>



              <option value="payment">💳 Thắc mắc về mô phỏng thanh toán / QR</option>



              <option value="research">🔬 Câu hỏi về phiên thực nghiệm CRP</option>



              <option value="other">📌 Vấn đề khác</option>



            </select>



          </div>







          <div class="form-group" style="margin-bottom:12px;">



            <label style="font-size:12px; font-weight:600; color:#475569; display:block; margin-bottom:4px;">Mức độ ưu tiên</label>



            <div style="display:flex; gap:16px;">



              <label style="font-size:12.5px; display:flex; align-items:center; gap:5px; cursor:pointer; color:#334155;">



                <input type="radio" name="ticketPriority" value="normal" checked> Bình thường



              </label>



              <label style="font-size:12.5px; display:flex; align-items:center; gap:5px; cursor:pointer; color:#b91c1c; font-weight:600;">



                <input type="radio" name="ticketPriority" value="high"> Cần hỗ trợ sớm



              </label>



            </div>



          </div>







          <div class="form-group" style="margin-bottom:14px;">



            <label style="font-size:12px; font-weight:600; color:#475569; display:block; margin-bottom:4px;">Nội dung chi tiết *</label>



            <textarea id="ticketMessage" rows="3" class="form-control" placeholder="Mô tả cụ thể sự cố bạn gặp phải hoặc ý kiến đề xuất..." required style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:13px; font-family:inherit; resize:vertical; box-sizing:border-box;"></textarea>



          </div>







          <button type="submit" class="btn btn-primary" style="width:100%; justify-content:center; display:flex; gap:6px;">



            <span>📤</span> <strong>Gửi phản hồi cho nhóm nghiên cứu</strong>



          </button>



        </form>







        <!-- Danh sách phiếu đã gửi -->



        <div id="userTicketsContainer" style="margin-top:18px; border-top:1px dashed #e2e8f0; padding-top:14px;">



          <!-- Rendered via JS -->



        </div>



      </div>







      <!-- Tính năng 6: Hộp liên hệ nhóm nghiên cứu & Hỗ trợ khẩn cấp -->



      <div class="card contact-research-card">



        <div style="display:flex; align-items:center; gap:10px; margin-bottom:14px;">



          <div class="contact-icon-box">📞</div>



          <div>



            <h2 style="font-size:16px; margin:0; font-weight:700; color:#0f172a;">Liên hệ & Hỗ trợ nghiên cứu</h2>



            <div style="font-size:11.5px; color:#64748b;">Human-Computer Interaction (HCI) CRP Lab</div>



          </div>



        </div>







        <div class="contact-item-row">



          <span class="contact-label">Hotline thử nghiệm:</span>



          <div>



            <span class="contact-value" style="color:#2563eb; font-weight:700;">1900 6868</span>



            <span class="contact-sub" style="margin-left:6px; font-size:11px; color:#64748b;">(08:00 - 21:00 hàng ngày)</span>



          </div>



        </div>







        <div class="contact-item-row">



          <span class="contact-label">Email nghiên cứu:</span>



          <span class="contact-value" style="font-weight:600; color:#0f172a;">support.crp@rideflow.edu.vn</span>



        </div>







        <div class="contact-item-row">



          <span class="contact-label">Mã đề tài nghiên cứu:</span>



          <span class="contact-value" style="font-weight:600; color:#7c3aed;">CRP-BC00598 / Adaptive UI</span>



        </div>







        <div class="contact-ethics-box" style="margin-top:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px;">



          <div style="display:flex; align-items:center; gap:6px; font-size:12.5px; font-weight:700; color:#0f172a;">



            <span>⚖️</span> Đạo đức nghiên cứu khoa học



          </div>



          <p style="font-size:11.5px; color:#64748b; margin:6px 0 10px 0; line-height:1.45;">



            Mọi dữ liệu thao tác của bạn trong phiên thử nghiệm được mã hóa và ẩn danh, phục vụ duy nhất mục đích cải tiến giao diện.



          </p>



          <button type="button" class="btn btn-secondary btn-sm" onclick="checkEthicsConsentModal(true)" style="width:100%; justify-content:center; font-size:12px;">



            ⚖️ Xem lại Bản cam kết đạo đức nghiên cứu



          </button>



        </div>



      </div>







    </div>







  </div>



</main>`;



}







function initHelp(user){



  renderUserTickets();



}







function submitSupportTicket(event){



  if(event) event.preventDefault();



  const topicSelect = document.getElementById("ticketTopic");



  const msgInput = document.getElementById("ticketMessage");



  if(!msgInput || !msgInput.value.trim()){



    showToast("Vui lòng nhập nội dung phản hồi!");



    return;



  }



  const user = getCurrent() || {name: "Người tham gia", email: "participant@rideflow.vn"};



  const priorityRadio = document.querySelector('input[name="ticketPriority"]:checked');



  const priority = priorityRadio ? priorityRadio.value : "normal";



  const topic = topicSelect ? topicSelect.value : "other";







  const topicLabels = {



    bug: "Báo lỗi phần mềm",



    ux: "Góp ý giao diện (UX)",



    payment: "Thanh toán / QR",



    research: "Thực nghiệm CRP",



    other: "Vấn đề khác"



  };







  const tickets = getJSON(STORE.supportTickets, []);



  const newTicket = {



    id: "TK-" + Math.floor(1000 + Math.random() * 9000),



    user: user.name,



    email: user.email,



    topic: topicLabels[topic] || topic,



    priority: priority === "high" ? "Cần gấp" : "Bình thường",



    message: msgInput.value.trim(),



    createdAt: new Date().toLocaleTimeString('vi-VN', {hour:'2-digit', minute:'2-digit'}) + " " + new Date().toLocaleDateString('vi-VN'),



    status: "Đã tiếp nhận"



  };







  tickets.unshift(newTicket);



  setJSON(STORE.supportTickets, tickets);







  if(typeof logEvent === "function"){



    logEvent("SUPPORT_TICKET_SUBMITTED", false, "", {ticketId: newTicket.id, topic: newTicket.topic, priority: newTicket.priority});



  }







  showToast(`✅ Đã gửi phản hồi thành công! Mã: ${newTicket.id}`);



  msgInput.value = "";



  renderUserTickets();



}







function renderUserTickets(){



  const container = document.getElementById("userTicketsContainer");



  if(!container) return;



  const user = getCurrent() || {email: "participant@rideflow.vn"};



  const tickets = getJSON(STORE.supportTickets, []).filter(t => t.email === user.email || !user.email);



  



  if(!tickets.length){



    container.innerHTML = `<div style="font-size:12px; color:#94a3b8; text-align:center; padding:6px 0;">Chưa có phản hồi nào được gửi trong phiên làm việc này.</div>`;



    return;



  }







  let html = `<div style="font-size:12px; font-weight:700; color:#475569; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center;">



    <span>Phiếu phản hồi gần đây (${tickets.length})</span>



    <span style="font-size:11px; color:#10b981; font-weight:600;">● Đang trực tuyến</span>



  </div>`;







  html += `<div style="display:flex; flex-direction:column; gap:8px; max-height:200px; overflow-y:auto;">`;



  tickets.slice(0, 4).forEach(t => {



    html += `<div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:8px 10px; font-size:12px;">



      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">



        <span style="font-weight:700; color:#2563eb;">#${escapeHTML(t.id)}</span>



        <span style="font-size:10.5px; padding:1px 6px; border-radius:9999px; background:#ecfdf5; color:#059669; font-weight:700; border:1px solid #a7f3d0;">${escapeHTML(t.status)}</span>



      </div>



      <div style="color:#0f172a; font-weight:600; margin-bottom:2px;">${escapeHTML(t.topic)} <span style="font-weight:400; color:#64748b; font-size:11px;">(${escapeHTML(t.priority)})</span></div>



      <div style="color:#475569; font-size:11.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHTML(t.message)}</div>



      <div style="color:#94a3b8; font-size:10.5px; margin-top:4px;">${escapeHTML(t.createdAt)}</div>



    </div>`;



  });



  html += `</div>`;



  container.innerHTML = html;



}







// Bot Chat Functions (Tính năng 5)



function handleQuickChipClick(questionText){



  const input = document.getElementById("helpChatInput");



  if(input){



    input.value = questionText;



    submitHelpChat();



  }



}







function submitHelpChat(event){



  if(event) event.preventDefault();



  const input = document.getElementById("helpChatInput");



  const messagesBox = document.getElementById("helpChatMessages");



  if(!input || !messagesBox) return;







  const query = input.value.trim();



  if(!query) return;







  // Append user message



  const userDiv = document.createElement("div");



  userDiv.className = "chat-msg user-msg";



  userDiv.innerHTML = `<div class="msg-bubble">${escapeHTML(query)}</div>`;



  messagesBox.appendChild(userDiv);



  input.value = "";



  messagesBox.scrollTop = messagesBox.scrollHeight;







  // Bot typing indicator



  const typingDiv = document.createElement("div");



  typingDiv.className = "chat-msg bot-msg typing-msg";



  typingDiv.innerHTML = `<div class="msg-avatar">🤖</div><div class="msg-bubble typing-dots"><span>.</span><span>.</span><span>.</span></div>`;



  messagesBox.appendChild(typingDiv);



  messagesBox.scrollTop = messagesBox.scrollHeight;







  // Process answer



  setTimeout(() => {



    typingDiv.remove();



    const cleanQ = query.toLowerCase();



    let bestMatch = null;







    for(const item of BOT_KNOWLEDGE){



      for(const kw of item.keywords){



        if(cleanQ.includes(kw)){



          bestMatch = item.answer;



          break;



        }



      }



      if(bestMatch) break;



    }







    if(!bestMatch){



      bestMatch = "Cảm ơn bạn đã đặt câu hỏi! Vấn đề này chưa có trong bộ giải đáp tức thì. Bạn hãy điền vào form <strong>'Gửi phản hồi & Báo sự cố'</strong> ở bên cạnh hoặc liên hệ hotline <strong>1900 6868</strong> để nhóm nghiên cứu hỗ trợ chi tiết nhé!";



    }







    const botDiv = document.createElement("div");



    botDiv.className = "chat-msg bot-msg";



    botDiv.innerHTML = `<div class="msg-avatar">🤖</div><div class="msg-bubble">${bestMatch}</div>`;



    messagesBox.appendChild(botDiv);



    messagesBox.scrollTop = messagesBox.scrollHeight;



  }, 450);



}







function resetHelpChat(){



  const messagesBox = document.getElementById("helpChatMessages");



  const user = getCurrent() || {name: "Người tham gia"};



  if(messagesBox){



    messagesBox.innerHTML = `<div class="chat-msg bot-msg">



      <div class="msg-avatar">🤖</div>



      <div class="msg-bubble">



        Xin chào <strong>${escapeHTML(user.name)}</strong>! Tôi là Trợ lý tự động của RideFlow. Bạn có câu hỏi nào cần giải đáp nhanh không? Bấm câu hỏi mẫu bên dưới hoặc gõ trực tiếp nhé!



      </div>



    </div>`;



  }



}



















function researchPage(){







  return `<main class="page">







    <div class="page-title">







      <div>







        <h1>📊 Bảng Điều Khiển Nghiên Cứu Thực Nghiệm (CRP Research Dashboard)</h1>







        <p>Báo cáo đối sánh giữa <strong>Giao diện Chuẩn (V1)</strong> và <strong>Giao diện Tương thích (V2)</strong> phục vụ kiểm định giả thuyết khoa học.</p>







      </div>







      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">







        <a href="audit.html" class="btn btn-primary" style="text-decoration:none;display:inline-flex;align-items:center;gap:6px;">📋 Kiểm toán lưu vết (Audit Trail)</a>







        <button class="btn btn-secondary" onclick="exportSessionSummaryCSV()">📊 Xuất Tóm tắt Phiên (SPSS/R CSV)</button>







        <button class="btn btn-secondary" onclick="exportRawLogsCSV()">📥 Xuất Nhật ký Sự kiện (CSV)</button>







        <button class="btn btn-ghost" onclick="exportAuditLogs()">📦 JSON</button>







        <button class="btn btn-danger" onclick="clearResearchData()">🗑️ Xóa dữ liệu thử nghiệm</button>







      </div>







    </div>







    <div id="researchContent"></div>







  </main>`;







}
















function exportCurrentDeviceLog(){
  const cfg = getExperimentConfig();
  const pid = cfg.participantId || "P_UNKNOWN";
  const sid = cfg.sessionId || "SESS_UNKNOWN";
  const logs = getJSON(STORE.logs, []);
  const summaries = getJSON(STORE.sessionSummaries, []);
  const targetSummary = summaries.find(s => s.session_id === sid) || (summaries.length > 0 ? summaries[0] : null);

  const payload = {
    export_metadata: {
      tool: "RideFlow Usability Testing Client Logger",
      exported_at: new Date().toISOString(),
      local_time: new Date().toLocaleString("vi-VN"),
      user_agent: navigator.userAgent,
      screen_resolution: `${window.screen ? window.screen.width : window.innerWidth}x${window.screen ? window.screen.height : window.innerHeight}`,
      platform: navigator.platform || "unknown",
      storage_type: "browser_localStorage"
    },
    participant: {
      participant_id: pid,
      session_id: sid,
      interface_version: getInterfaceVersion(),
      order_group: cfg.orderGroup || "V1_FIRST"
    },
    session_summary: targetSummary,
    total_log_events: logs.length,
    raw_micro_action_logs: logs
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const timeStr = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  a.download = `RideFlow_DeviceLog_${pid}_${timeStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`✓ Đã xuất tệp nhật ký thiết bị của ${pid}!`);
}


function exportAuditLogs(){







  const logs = localStorage.getItem(STORE.logs) || "[]";







  const blob = new Blob([logs], { type: "application/json" });







  const url = URL.createObjectURL(blob);







  const a = document.createElement("a");







  a.href = url;







  a.download = `RideFlow_Audit_Logs_${new Date().toISOString().slice(0,19).replace(/[:T]/g,"-")}.json`;







  a.click();







  URL.revokeObjectURL(url);







}















function initResearch(){







  const logs = getJSON(STORE.logs, []);







  const summaries = getJSON(STORE.sessionSummaries, []);







  const trips = getJSON(STORE.trips, []);







  const cfg = getExperimentConfig();















  const v1Summaries = summaries.filter(s => s.interface_version === "v1");







  const v2Summaries = summaries.filter(s => s.interface_version === "v2");















  // Primary Outcomes: Task Errors (thao tác sai) vs Blocked Attempts (bị chặn)







  const v1Errors = v1Summaries.reduce((sum, s) => sum + (s.task_errors || 0), 0);







  const v2Errors = v2Summaries.reduce((sum, s) => sum + (s.task_errors || 0), 0);















  const v1Blocked = v1Summaries.reduce((sum, s) => sum + (s.blocked_attempts || 0), 0);







  const v2Blocked = v2Summaries.reduce((sum, s) => sum + (s.blocked_attempts || 0), 0);















  // Mean Completion Time







  const v1Time = v1Summaries.length ? (v1Summaries.reduce((sum, s) => sum + (s.completion_time_sec || 0), 0) / v1Summaries.length).toFixed(1) : 0;







  const v2Time = v2Summaries.length ? (v2Summaries.reduce((sum, s) => sum + (s.completion_time_sec || 0), 0) / v2Summaries.length).toFixed(1) : 0;















  // Mean Clicks







  const v1Clicks = v1Summaries.length ? (v1Summaries.reduce((sum, s) => sum + (s.total_clicks || 0), 0) / v1Summaries.length).toFixed(1) : 0;







  const v2Clicks = v2Summaries.length ? (v2Summaries.reduce((sum, s) => sum + (s.total_clicks || 0), 0) / v2Summaries.length).toFixed(1) : 0;















  // Mean Usability Score (SUS / UMUX-Lite)







  const v1UsabilityList = v1Summaries.filter(s => s.usability_score !== null && s.usability_score !== undefined);







  const v2UsabilityList = v2Summaries.filter(s => s.usability_score !== null && s.usability_score !== undefined);







  const v1Usability = v1UsabilityList.length ? (v1UsabilityList.reduce((sum, s) => sum + s.usability_score, 0) / v1UsabilityList.length).toFixed(1) : "—";







  const v2Usability = v2UsabilityList.length ? (v2UsabilityList.reduce((sum, s) => sum + s.usability_score, 0) / v2UsabilityList.length).toFixed(1) : "—";















  // Task Success Rate







  const v1SuccessRate = v1Summaries.length ? Math.round((v1Summaries.filter(s => s.task_success).length / v1Summaries.length) * 100) : 0;







  const v2SuccessRate = v2Summaries.length ? Math.round((v2Summaries.filter(s => s.task_success).length / v2Summaries.length) * 100) : 0;















  document.getElementById("researchContent").innerHTML = `







    <!-- Thanh cấu hình phiên nghiên cứu dành cho Nghiên cứu viên (ISS-01) -->







    <div class="research-control-bar">







      <div class="research-control-group">







        <label>👤 Mã người tham gia (P01 - P40):</label>

        <select id="adminParticipantSelect" class="filter-input" style="padding:6px 10px;font-weight:700;" onchange="document.getElementById('adminParticipantInput').value=this.value; const num=parseInt(this.value.replace(/\D/g,''),10)||1; document.getElementById('adminOrderSelect').value=(num<=20?'V1_FIRST':'V2_FIRST'); document.getElementById('adminVersionSelect').value=(num<=20?'v1':'v2');">

          ${generateParticipantOptions(cfg.participantId || "P01")}

        </select>







        <input type="text" id="adminParticipantInput" class="filter-input" value="${escapeHTML(cfg.participantId || "P01")}" style="width:100px;padding:6px 10px;">







        







        <label style="margin-left:8px;">🔀 Nhóm thứ tự (Order Group):</label>







        <select id="adminOrderSelect" class="filter-input" style="padding:6px 10px;">







          <option value="V1_FIRST" ${cfg.orderGroup==="V1_FIRST"?"selected":""}>V1 → V2 (V1 trước)</option>







          <option value="V2_FIRST" ${cfg.orderGroup==="V2_FIRST"?"selected":""}>V2 → V1 (V2 trước)</option>







        </select>















        <label style="margin-left:8px;">Giao diện:</label>







        <select id="adminVersionSelect" class="filter-input" style="padding:6px 10px;">







          <option value="v1" ${getInterfaceVersion()==="v1"?"selected":""}>V1 — Chuẩn (Standard)</option>







          <option value="v2" ${getInterfaceVersion()==="v2"?"selected":""}>V2 — Tương thích (Adaptive)</option>







        </select>







      </div>















      <div style="display:flex;gap:8px;">







        <button class="btn btn-primary btn-sm" onclick="applyResearcherConfig()">🔄 Áp dụng & Bắt đầu Phiên</button>

        <button class="btn btn-secondary btn-sm" onclick="advanceToNextParticipant()" style="background:#eef2ff;color:#4f46e5;border:1px solid #c7d2fe;">➡️ Người tiếp theo (${getNextParticipantId(cfg.participantId)})</button>

        <button class="btn btn-ghost btn-sm" onclick="resetParticipantCounter()" style="color:#dc2626;">🔄 Đặt lại về P01</button>







      </div>







    </div>















    <!-- Bảng Đối sánh Thống kê Khoa học (ISS-02, ISS-07, ISS-08) -->







    <div class="card" style="margin-bottom:20px;padding:24px;border:1px solid #bfdbfe;background:linear-gradient(135deg, #f8fbff 0%, #f0fdf4 100%);">







      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">







        <div>







          <h3 style="margin:0 0 4px;color:#1e3a8a;">🔬 Đối Sánh Biến Nghiên Cứu (Independent vs Dependent Variables)</h3>







          <p style="margin:0;font-size:13px;color:#475569;">So sánh giữa <strong>V1 (Standard)</strong> và <strong>V2 (Adaptive Guidance)</strong> trên cùng tác vụ chuẩn hóa.</p>







        </div>







        <div style="font-size:12px;background:#ffffff;padding:6px 14px;border-radius:20px;border:1px solid #cbd5e1;color:#0f172a;font-weight:700;">







          Tổng số phiên: ${summaries.length} (V1: ${v1Summaries.length} | V2: ${v2Summaries.length})







        </div>







      </div>















      <div class="table-container" style="background:#ffffff;">







        <table class="audit-table">







          <thead>







            <tr>







              <th>Biến đo lường (Variable / Metric)</th>







              <th style="text-align:center;width:180px;background:#eff6ff;color:#1e40af;">V1 — Giao diện Chuẩn</th>







              <th style="text-align:center;width:180px;background:#ecfdf5;color:#047857;">V2 — Giao diện Tương thích</th>







              <th style="text-align:center;width:160px;">Chênh lệch (Impact)</th>







            </tr>







          </thead>







          <tbody>







            <tr>







              <td><strong>Số phiên hoàn thành (Completed Sessions)</strong></td>







              <td style="text-align:center;font-weight:700;">${v1Summaries.length}</td>







              <td style="text-align:center;font-weight:700;">${v2Summaries.length}</td>







              <td style="text-align:center;">—</td>







            </tr>







            <tr>







              <td>







                <strong style="color:#dc2626;">Lỗi tác vụ thực tế (Task Errors - Biến chính DV)</strong>







                <div style="font-size:11px;color:#64748b;">Hành động sai đã submit/gặp cảnh báo lỗi theo codebook</div>







              </td>







              <td style="text-align:center;font-weight:800;font-size:18px;color:#dc2626;">${v1Errors}</td>







              <td style="text-align:center;font-weight:800;font-size:18px;color:#dc2626;">${v2Errors}</td>







              <td style="text-align:center;font-weight:700;color:${v2Errors <= v1Errors ? '#059669':'#dc2626'};">







                ${v1Errors > 0 ? ((v2Errors - v1Errors) / v1Errors * 100).toFixed(0) + '%' : '—'}







              </td>







            </tr>







            <tr>







              <td>







                <strong style="color:#d97706;">Lần cố gắng sai bị chặn (Blocked Attempts - V2 Prevention)</strong>







                <div style="font-size:11px;color:#64748b;">Thao tác ngoài trình tự bị cơ chế tương thích V2 chặn lại</div>







              </td>







              <td style="text-align:center;font-weight:700;color:#64748b;">${v1Blocked} (Không chặn)</td>







              <td style="text-align:center;font-weight:800;font-size:18px;color:#d97706;">${v2Blocked}</td>







              <td style="text-align:center;font-weight:600;color:#d97706;">+${v2Blocked} ngăn chặn</td>







            </tr>







            <tr>







              <td><strong>Tỷ lệ hoàn thành đúng tác vụ (Task Success Rate)</strong></td>







              <td style="text-align:center;font-weight:700;">${v1SuccessRate}%</td>







              <td style="text-align:center;font-weight:700;">${v2SuccessRate}%</td>







              <td style="text-align:center;font-weight:700;color:${v2SuccessRate >= v1SuccessRate ? '#059669':'#dc2626'};">







                ${v2SuccessRate >= v1SuccessRate ? '+' : ''}${v2SuccessRate - v1SuccessRate}%







              </td>







            </tr>







            <tr>







              <td><strong>Thời gian hoàn thành trung bình (Completion Time)</strong></td>







              <td style="text-align:center;font-weight:700;">${v1Time}s</td>







              <td style="text-align:center;font-weight:700;">${v2Time}s</td>







              <td style="text-align:center;">${(v2Time - v1Time).toFixed(1)}s</td>







            </tr>







            <tr>







              <td><strong>Số lượt click trung bình (Physical Clicks)</strong></td>







              <td style="text-align:center;font-weight:700;">${v1Clicks}</td>







              <td style="text-align:center;font-weight:700;">${v2Clicks}</td>







              <td style="text-align:center;">${(v2Clicks - v1Clicks).toFixed(1)}</td>







            </tr>







            <tr>







              <td><strong>Điểm đánh giá độ khả dụng (Usability Score / 100)</strong></td>







              <td style="text-align:center;font-weight:800;color:#2563eb;">${v1Usability}</td>







              <td style="text-align:center;font-weight:800;color:#059669;">${v2Usability}</td>







              <td style="text-align:center;font-weight:700;">${(v1Usability!=='—'&&v2Usability!=='—')?(v2Usability-v1Usability).toFixed(1):'—'}</td>







            </tr>







          </tbody>







        </table>







      </div>







    </div>















    <!-- Danh sách Các Phiên Nghiên cứu đã hoàn tất (Session Summaries) -->







    <div class="card" style="margin-bottom:20px;padding:24px;">







      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">







        <div>







          <h3 style="margin:0;">📁 Bảng Dữ Liệu Tóm Tắt Từng Phiên Thực Nghiệm (Session Summaries)</h3>







          <p class="muted" style="font-size:13px;margin:2px 0 0;">Mỗi hàng đại diện cho 1 phiên thử nghiệm hoàn chỉnh (sẵn sàng nhập vào SPSS / R / Excel).</p>







        </div>







        <button class="btn btn-primary btn-sm" onclick="exportSessionSummaryCSV()">📊 Tải file CSV cho SPSS</button>







      </div>















      <div class="table-container">







        <table class="audit-table">







          <thead>







            <tr>







              <th>Session ID</th>







              <th>Participant</th>







              <th>Order</th>







              <th>Phiên bản</th>







              <th>Kết quả</th>







              <th>Thời gian</th>







              <th>Clicks</th>







              <th>Lỗi (Errors)</th>







              <th>Bị chặn</th>







              <th>SUS Score</th>







              <th>Thời điểm</th>







            </tr>







          </thead>







          <tbody>







            ${renderSessionSummaryRows(summaries)}







          </tbody>







        </table>







      </div>







    </div>















    <!-- Bảng Toàn bộ vết thao tác người dùng (Audit Trail) -->







    <div class="card" style="padding:24px;">







      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:10px">







        <div>







          <h3 style="margin:0">Toàn bộ vết thao tác người dùng (Raw Audit Events)</h3>







          <p class="muted" style="font-size:13px;margin:2px 0 0">Ghi nhận: Click, Nhập liệu, Chuyển trang, Guidance, Lỗi tác vụ và Lỗi hệ thống</p>







        </div>







        <div>







          <input type="text" id="logFilterInput" placeholder="Lọc theo Session, Email, Event..." style="padding:8px 14px;border:1px solid var(--line);border-radius:var(--radius-sm);font-size:13px;min-width:280px" oninput="filterResearchLogs()">







        </div>







      </div>







      <div class="table-wrap"><table class="data-table" id="researchLogTable"><thead><tr><th>Phiên & Người thực hiện</th><th>Sự kiện</th><th>Chi tiết</th><th>Thời gian</th><th>Trạng thái</th></tr></thead><tbody>${renderLogRows(logs)}</tbody></table></div>







    </div>







  `;







}















function renderSessionSummaryRows(summaries){







  if(!summaries.length) return `<tr><td colspan="11" style="text-align:center;padding:24px;color:var(--text-secondary)">Chưa có phiên thực nghiệm nào hoàn tất. Hãy thực hiện đặt xe trên V1 và V2 để thu thập dữ liệu!</td></tr>`;







  return summaries.map(s => {







    const successBadge = s.task_success 







      ? `<span class="status-pill status-success">✓ PASS</span>` 







      : `<span class="status-pill status-fail">✕ FAILED</span>`;







    const verBadge = s.interface_version === "v1" 







      ? `<span class="badge" style="background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe;">V1</span>` 







      : `<span class="badge" style="background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;">V2</span>`;







    const dt = new Date(s.timestamp);







    return `<tr>







      <td><code class="code-tag">${escapeHTML(s.session_id)}</code></td>







      <td><strong>${escapeHTML(s.participant_id)}</strong></td>







      <td><span style="font-size:11px;color:#7c3aed;">${escapeHTML(s.order_group||'V1_FIRST')}</span></td>







      <td>${verBadge}</td>







      <td>${successBadge}</td>







      <td>${s.completion_time_sec}s</td>







      <td>${s.total_clicks}</td>







      <td style="color:#dc2626;font-weight:700;">${s.task_errors}</td>







      <td style="color:#d97706;font-weight:700;">${s.blocked_attempts}</td>







      <td><strong style="color:#2563eb;">${s.usability_score !== null ? s.usability_score : '—'}</strong></td>







      <td style="font-size:11.5px;color:#64748b;">${dt.toLocaleTimeString("vi-VN")} ${dt.toLocaleDateString("vi-VN")}</td>







    </tr>`;







  }).join("");







}















function applyResearcherConfig(){







  const pInput = document.getElementById("adminParticipantInput")?.value.trim() || "P01";







  const oSelect = document.getElementById("adminOrderSelect")?.value || "V1_FIRST";







  const vSelect = document.getElementById("adminVersionSelect")?.value || "v1";







  resetSessionForNewRun(pInput, oSelect, vSelect);







  alert(`✓ Đã bắt đầu phiên nghiên cứu mới:\n• Người tham gia: ${pInput}\n• Nhóm thứ tự: ${oSelect}\n• Phiên bản: ${vSelect.toUpperCase()}`);







  location.reload();







}















function exportSessionSummaryCSV(){







  const summaries = getJSON(STORE.sessionSummaries, []);







  if(!summaries.length){ alert("Chưa có phiên thực nghiệm nào hoàn tất để xuất!"); return; }







  let csv = "﻿Session_ID,Participant_ID,Order_Group,Interface_Version,Task_ID,Task_Success,Completion_Time_Sec,Total_Clicks,Task_Errors,Blocked_Attempts,Guidance_Events,Usability_Score_SUS,Is_Pickup_Correct,Is_Dest_Correct,Is_Vehicle_Correct,Is_Time_Correct,Fare_Viewed,Timestamp\n";







  summaries.forEach(s => {







    csv += `"${s.session_id||''}","${s.participant_id||''}","${s.order_group||''}","${s.interface_version||''}","${s.task_id||''}",`







         + `${s.task_success?1:0},${s.completion_time_sec||0},${s.total_clicks||0},`







         + `${s.task_errors||0},${s.blocked_attempts||0},${s.guidance_events||0},`







         + `${s.usability_score!==null&&s.usability_score!==undefined?s.usability_score:''},`







         + `${s.is_pickup_correct?1:0},${s.is_dest_correct?1:0},${s.is_vehicle_correct?1:0},`







         + `${s.is_time_correct?1:0},${s.fare_viewed?1:0},"${s.timestamp||''}"\n`;







  });







  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });







  const url = URL.createObjectURL(blob);







  const a = document.createElement("a");







  a.href = url;







  a.download = `RideFlow_Session_Summaries_SPSS_${Date.now()}.csv`;







  a.click();







  URL.revokeObjectURL(url);







}















function exportRawLogsCSV(){







  const logs = getJSON(STORE.logs, []);







  if(!logs.length){ alert("Chưa có nhật ký nào để xuất!"); return; }







  let csv = "﻿Session_ID,Participant_ID,Order_Group,Version,Task_ID,Category,Event,Elapsed_Ms,Is_Error,Error_Type,Is_Blocked,Details,Timestamp\n";







  logs.forEach(l => {







    const details = l.details ? JSON.stringify(l.details).replace(/"/g, '""') : "";







    const email = (l.participant_id || "").replace(/"/g, '""');







    const sess = (l.session_id || "").replace(/"/g, '""');







    const order = (l.order_group || "").replace(/"/g, '""');







    const cat = (l.category || "").replace(/"/g, '""');







    const event = (l.event || "").replace(/"/g, '""');







    const errType = (l.error_type || "").replace(/"/g, '""');







    const ver = (l.version || "v1").replace(/"/g, '""');







    const taskId = (l.task_id || "TASK_EXP_01").replace(/"/g, '""');







    const elapsed = l.duration_from_start_ms || 0;







    csv += `"${sess}","${email}","${order}","${ver}","${taskId}","${cat}","${event}",${elapsed},${l.is_error?1:0},"${errType}",${l.is_blocked?1:0},"${details}","${l.timestamp}"\n`;







  });







  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });







  const url = URL.createObjectURL(blob);







  const a = document.createElement("a");







  a.href = url;







  a.download = `RideFlow_Raw_Event_Logs_${Date.now()}.csv`;







  a.click();







  URL.revokeObjectURL(url);







}







function renderLogRows(logs){







  if(!logs.length) return `<tr><td colspan="5" style="text-align:center;padding:24px;color:var(--text-secondary)">Chưa có dữ liệu tương tác nào.</td></tr>`;







  return logs.slice().reverse().map(l=>{







    const detailsStr = l.details ? escapeHTML(JSON.stringify(l.details)) : (l.error_type ? escapeHTML(l.error_type) : "—");







    const statusBadge = l.is_error ? `<span style="color:#fb7185;font-weight:700;background:rgba(244,63,94,0.18);border:1px solid rgba(244,63,94,0.3);padding:3px 8px;border-radius:20px;font-size:11.5px">✕ Lỗi (${escapeHTML(l.error_type||"error")})</span>` : `<span style="color:#34d399;font-weight:700;background:rgba(16,185,129,0.18);border:1px solid rgba(16,185,129,0.3);padding:3px 8px;border-radius:20px;font-size:11.5px">✓ Hợp lệ</span>`;







    return `<tr>







      <td style="font-weight:600;color:var(--text-primary)">${escapeHTML(l.participant_id)}</td>







      <td><code>${escapeHTML(l.event)}</code></td>







      <td style="max-width:280px;word-break:break-word;font-size:12px;color:var(--text-secondary)">${detailsStr}</td>







      <td style="font-size:12px;color:var(--text-secondary)">${new Date(l.timestamp).toLocaleTimeString("vi-VN")} ${new Date(l.timestamp).toLocaleDateString("vi-VN")}</td>







      <td>${statusBadge}</td>







    </tr>`;







  }).join("");







}















function filterResearchLogs(){







  const query = (document.getElementById("logFilterInput")?.value || "").toLowerCase().trim();







  const logs = getJSON(STORE.logs,[]);







  const filtered = query ? logs.filter(l => 







    l.participant_id.toLowerCase().includes(query) || 







    l.event.toLowerCase().includes(query) || 







    (l.details && JSON.stringify(l.details).toLowerCase().includes(query)) ||







    (l.error_type && l.error_type.toLowerCase().includes(query))







  ) : logs;







  const tbody = document.querySelector("#researchLogTable tbody");







  if(tbody) tbody.innerHTML = renderLogRows(filtered);







}























// ======================= TRANG LƯU VẾT THAO TÁC (AUDIT TRAIL PAGE) =======================







function auditPage(user){







  return `<main class="page">







    <div class="page-title">







      <div>







        <h1>📋 Nhật ký lưu vết thao tác người dùng (Audit Trail)</h1>







        <p>Ghi nhận chi tiết từng cú click chuột, thay đổi nhập liệu, điều hướng trang và lỗi hệ thống.</p>







      </div>







      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">







        <button class="btn btn-primary" onclick="exportAuditLogs()">📥 Xuất file JSON</button>







        <button class="btn btn-secondary" onclick="exportAuditLogsCSV()">📊 Xuất file CSV</button>







        <button class="btn btn-danger" onclick="clearResearchData()">🗑️ Xóa toàn bộ nhật ký</button>







      </div>







    </div>







    <div id="auditContent"></div>







  </main>`;







}















function exportAuditLogsCSV(){







  const logs = getJSON(STORE.logs, []);







  if(!logs.length){ alert("Chưa có nhật ký nào để xuất."); return; }







  let csv = "\uFEFFPhiên bản,Người tham gia,Thao tác,Chi tiết,Thời gian,Có lỗi,Loại lỗi\n";







  logs.forEach(l => {







    const details = l.details ? JSON.stringify(l.details).replace(/"/g, '""') : "";







    const email = (l.participant_id || "").replace(/"/g, '""');







    const event = (l.event || "").replace(/"/g, '""');







    const errType = (l.error_type || "").replace(/"/g, '""');







    const ver = (l.version || "v2").replace(/"/g, '""');







    csv += `"${ver}","${email}","${event}","${details}","${l.timestamp}","${l.is_error ? 'Có' : 'Không'}","${errType}"\n`;







  });







  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });







  const url = URL.createObjectURL(blob);







  const a = document.createElement("a");







  a.href = url;







  a.download = `RideFlow_Audit_${Date.now()}.csv`;







  a.click();







  URL.revokeObjectURL(url);







}















function initAuditPage(){







  renderAuditView();







}















function renderAuditView(){







  const logs = getJSON(STORE.logs, []);







  const clicks = logs.filter(l => l.event.startsWith("click_"));







  const inputs = logs.filter(l => l.event.startsWith("change_"));







  const navs = logs.filter(l => l.event.startsWith("page_view_"));







  const errors = logs.filter(l => l.is_error);















  const container = document.getElementById("auditContent");







  if(!container) return;















  container.innerHTML = `







    <div class="grid grid-4" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:24px">







      <div class="card stat"><div><div class="muted">Tổng thao tác đã lưu</div><strong style="font-size:26px;color:#0f172a">${logs.length}</strong></div><div class="icon-box">📈</div></div>







      <div class="card stat"><div><div class="muted">Cú Click chuột</div><strong style="font-size:26px;color:#1d58d8">${clicks.length}</strong></div><div class="icon-box">🖱️</div></div>







      <div class="card stat"><div><div class="muted">Thao tác nhập liệu</div><strong style="font-size:26px;color:#059669">${inputs.length}</strong></div><div class="icon-box">⌨️</div></div>







      <div class="card stat"><div><div class="muted">Lỗi phát hiện</div><strong style="font-size:26px;color:#dc2626">${errors.length}</strong></div><div class="icon-box">⚠️</div></div>







    </div>















    <div class="card" style="padding:24px">







      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;flex-wrap:wrap;gap:14px">







        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">







          <select id="auditVersionFilter" onchange="filterAuditLogs()" style="padding:9px 14px;border:1px solid var(--line);border-radius:var(--radius-sm);font-size:13px;background:#ffffff;color:#0f172a;font-weight:600">







            <option value="all">🌐 Tất cả phiên bản</option>







            <option value="v1">V1 — Chuẩn (Standard)</option>







            <option value="v2">V2 — Tương thích (Adaptive)</option>







          </select>







          <select id="auditTypeFilter" onchange="filterAuditLogs()" style="padding:9px 14px;border:1px solid var(--line);border-radius:var(--radius-sm);font-size:13px;background:#ffffff;color:#0f172a">







            <option value="all">Tất cả thao tác</option>







            <option value="click">Chỉ Cú click (Clicks)</option>







            <option value="change">Chỉ Nhập liệu (Inputs)</option>







            <option value="page">Chỉ Chuyển trang (Page Views)</option>







            <option value="error">Chỉ Thao tác lỗi (Errors)</option>







          </select>







          <input type="text" id="auditSearchInput" placeholder="Tìm kiếm theo email, nút, thẻ, chi tiết..." oninput="filterAuditLogs()" style="padding:9px 14px;border:1px solid var(--line);border-radius:var(--radius-sm);font-size:13px;min-width:280px;background:#ffffff;color:#0f172a">







        </div>







        <div class="muted" style="font-size:13px">







          Hiển thị: <strong id="auditCountShowing" style="color:#0f172a">${logs.length}</strong> / ${logs.length} thao tác







        </div>







      </div>















      <div class="table-wrap">







        <table class="data-table" id="auditTableDetail">







          <thead>







            <tr>







              <th style="width:160px">Thời gian</th>







              <th style="width:90px">Phiên bản</th>







              <th style="width:160px">Người thực hiện</th>







              <th style="width:150px">Loại thao tác</th>







              <th>Chi tiết thao tác (Element / Dữ liệu)</th>







              <th style="width:110px">Kết quả</th>







            </tr>







          </thead>







          <tbody id="auditTableBody">







            ${generateAuditRows(logs)}







          </tbody>







        </table>







      </div>







    </div>







  `;







}















function generateAuditRows(items){







  if(!items.length) return `<tr><td colspan="5" style="text-align:center;padding:28px;color:var(--text-secondary)">Không tìm thấy thao tác nào phù hợp.</td></tr>`;







  return items.slice().reverse().map(l => {







    let typeBadge = '';







    if(l.event.startsWith("click_")) typeBadge = `<span style="background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;padding:3px 8px;border-radius:6px;font-size:11.5px;font-weight:700">🖱️ Click</span>`;







    else if(l.event.startsWith("change_")) typeBadge = `<span style="background:#f0fdf4;color:#15803d;border:1px solid #bbf7d0;padding:3px 8px;border-radius:6px;font-size:11.5px;font-weight:700">⌨️ Nhập</span>`;







    else if(l.event.startsWith("page_view_")) typeBadge = `<span style="background:#faf5ff;color:#7e22ce;border:1px solid #e9d5ff;padding:3px 8px;border-radius:6px;font-size:11.5px;font-weight:700">📄 Xem trang</span>`;







    else if(l.is_error) typeBadge = `<span style="background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;padding:3px 8px;border-radius:6px;font-size:11.5px;font-weight:700">⚠️ Tác vụ lỗi</span>`;







    else typeBadge = `<span style="background:#f8fafc;color:#475569;border:1px solid #cbd5e1;padding:3px 8px;border-radius:6px;font-size:11.5px;font-weight:700">⚡ Nghiên cứu</span>`;















    let detailsDisplay = '';







    if(l.details){







      if(l.details.target) detailsDisplay += `<div><strong>Mục tiêu:</strong> <code class="code-tag">${escapeHTML(l.details.target)}</code></div>`;







      if(l.details.field) detailsDisplay += `<div><strong>Trường:</strong> <code>${escapeHTML(l.details.field)}</code> &nbsp;|&nbsp; <strong>Giá trị:</strong> <code>${escapeHTML(l.details.value)}</code></div>`;







      if(l.details.page) detailsDisplay += `<div><strong>Trang:</strong> <code>${escapeHTML(l.details.page)}</code> (${escapeHTML(l.details.title||'')})</div>`;







      if(l.details.message) detailsDisplay += `<div style="color:#dc2626"><strong>Lỗi:</strong> ${escapeHTML(l.details.message)} (${escapeHTML(l.details.filename||'')}:${l.details.lineno||''})</div>`;







    } else if(l.error_type){







      detailsDisplay = `<span style="color:#dc2626">Lỗi: ${escapeHTML(l.error_type)}</span>`;







    } else {







      detailsDisplay = `<span class="muted">—</span>`;







    }















    const statusBadge = l.is_error 







      ? `<span style="color:#b91c1c;font-weight:700;background:#fef2f2;border:1px solid #fecaca;padding:3px 8px;border-radius:20px;font-size:11.5px">✕ Lỗi</span>` 







      : `<span style="color:#15803d;font-weight:700;background:#f0fdf4;border:1px solid #bbf7d0;padding:3px 8px;border-radius:20px;font-size:11.5px">✓ Thành công</span>`;















    const d = new Date(l.timestamp);







    const timeFormatted = `${d.toLocaleTimeString("vi-VN")} <span style="font-size:11px;color:var(--text-secondary)">${d.toLocaleDateString("vi-VN")}</span>`;















    const verBadge = (l.version === "v1") 







      ? `<span class="badge badge-v1">V1</span>` 







      : `<span class="badge badge-v2">V2</span>`;















    return `<tr>







      <td style="font-size:12px">${timeFormatted}</td>







      <td>${verBadge}</td>







      <td style="font-size:13px;font-weight:600;color:#0f172a">${escapeHTML(l.participant_id)}</td>







      <td>${typeBadge}<div style="font-size:11px;color:var(--text-secondary);margin-top:4px"><code>${escapeHTML(l.event)}</code></div></td>







      <td style="font-size:12px;line-height:1.5">${detailsDisplay}</td>







      <td>${statusBadge}</td>







    </tr>`;







  }).join('');







}















function filterAuditLogs(){







  const verFilter = document.getElementById("auditVersionFilter")?.value || "all";







  const type = document.getElementById("auditTypeFilter")?.value || "all";







  const search = (document.getElementById("auditSearchInput")?.value || "").toLowerCase().trim();







  const logs = getJSON(STORE.logs, []);















  const filtered = logs.filter(l => {







    if(verFilter !== "all" && (l.version || "v2") !== verFilter) return false;







    if(type === "click" && !l.event.startsWith("click_")) return false;







    if(type === "change" && !l.event.startsWith("change_")) return false;







    if(type === "page" && !l.event.startsWith("page_view_")) return false;







    if(type === "error" && !l.is_error) return false;















    if(!search) return true;







    const jsonStr = JSON.stringify(l).toLowerCase();







    return jsonStr.includes(search);







  });















  const countElem = document.getElementById("auditCountShowing");







  if(countElem) countElem.textContent = filtered.length;















  const tbody = document.getElementById("auditTableBody");







  if(tbody) tbody.innerHTML = generateAuditRows(filtered);







}











// ==========================================================================

// FLOATING AI CHAT SUPPORT WIDGET (Trợ lý AI Hỗ trợ góc dưới màn hình)

// ==========================================================================



const EXTENDED_BOT_KNOWLEDGE = [

  {

    keywords: ["đặt xe", "dat xe", "cách đặt", "cach dat", "hướng dẫn đặt", "huong dan dat", "làm sao đặt", "chọn xe", "chon xe", "bắt xe", "bat xe", "đặt chuyến", "dat chuyen"],

    answer: "<strong>Quy trình 4 bước đặt xe trên RideFlow:</strong><br>1️⃣ <strong>Điểm đón & Điểm đến:</strong> Nhập địa chỉ vào ô tìm kiếm hoặc nhấp trực tiếp vào bản đồ tương tác Leaflet.<br>2️⃣ <strong>Chọn loại phương tiện:</strong> Chọn giữa Xe máy (🛵), 4 chỗ (🚗) hoặc 7 chỗ (🚙) với giá cước hiển thị minh bạch.<br>3️⃣ <strong>Ưu đãi & Thanh toán:</strong> Chọn hình thức thanh toán (Tiền mặt, Thẻ hoặc QR mô phỏng) và nhập mã giảm giá nếu có.<br>4️⃣ Nhấn nút <strong>'Xác nhận đặt xe'</strong> để hệ thống ghép nối tài xế thử nghiệm ngay lập tức!"

  },

  {

    keywords: ["hủy", "huy", "cancel", "bỏ", "bo", "không đi nữa", "khong di nua", "hủy xe", "huy xe", "hủy cuốc", "huy cuoc"],

    answer: "Để hủy chuyến xe, bạn hãy vào mục <strong><a href='trips.html' style='color:#2563eb;font-weight:700;'>Lịch sử chuyến (🧾)</a></strong> trên thanh điều hướng, tìm chuyến xe đang thực hiện và nhấn nút <strong>'Hủy chuyến'</strong>.<br>💡 <em>Lưu ý:</em> Trong môi trường thử nghiệm CRP này, bạn được quyền hủy bất kỳ lúc nào mà <strong>hoàn toàn không bị trừ phí</strong> và không bị phạt điểm uy tín."

  },

  {

    keywords: ["tiền", "tien", "thanh toán", "thanh toan", "qr", "trừ", "tru", "ngân hàng", "ngan hang", "phi", "phí", "mất tiền", "mat tien", "nạp tiền", "nap tien", "chi phí", "chi phi"],

    answer: "Đây là <strong>môi trường nghiên cứu khoa học giả lập (Research Prototype CRP)</strong>.<br>Mọi số dư tài khoản, giao dịch tiền mặt, quẹt thẻ hay mã QR đều là <strong>dữ liệu mô phỏng</strong>.<br>✅ Bạn <strong>hoàn toàn KHÔNG bị trừ bất kỳ khoản tiền thật nào</strong> từ tài khoản ngân hàng hay ví điện tử của mình!"

  },

  {

    keywords: ["v1", "v2", "phiên bản", "phien ban", "khác", "khac", "chuẩn", "chuan", "thích ứng", "thich ung", "adaptive", "so sánh", "so sanh"],

    answer: "<strong>So sánh hai phiên bản nghiên cứu RideFlow:</strong><br>• <strong>Bản V1 (Chuẩn - Standard):</strong> Giao diện tĩnh thông thường, thao tác qua các bước tuần tự truyền thống.<br>• <strong>Bản V2 (Thích ứng - Adaptive):</strong> Giao diện thông minh tự nhận biết thói quen của bạn, tự động gợi ý tuyến đường quen thuộc, tối ưu vị trí nút bấm, giúp <strong>tiết kiệm 30-50% số cú nhấp chuột</strong> và giảm thời gian đặt xe.<br><em>Bạn có thể đổi phiên bản bất cứ lúc nào qua menu chọn PHIÊN BẢN ở góc trên bên phải!</em>"

  },

  {

    keywords: ["ưu đãi", "uu dai", "khuyến mãi", "khuyen mai", "mã", "voucher", "giam gia", "giảm giá", "coupon", "code"],

    answer: "Bạn hãy chuyển sang trang <strong><a href='offers.html' style='color:#2563eb;font-weight:700;'>Ưu đãi (🎁)</a></strong> trên thanh menu để lấy các mã giảm giá mô phỏng được cấp cho phiên thử nghiệm (như <code>RIDEFLOWNEW</code>, <code>TIETKIEM20</code>). Khi đặt xe tại màn hình thanh toán, hãy dán mã vào ô <em>'Mã ưu đãi'</em> rồi bấm Áp dụng để được giảm giá cước!"

  },

  {

    keywords: ["bảo mật", "bao mat", "dữ liệu", "du lieu", "đạo đức", "dao duc", "riêng tư", "privacy", "thu thập", "thu thap", "an toàn", "an toan", "crp"],

    answer: "Dự án tuân thủ nghiêm ngặt <strong>Quy chuẩn Đạo đức Nghiên cứu Khoa học CRP-BC00598</strong>:<br>• Toàn bộ dữ liệu nhấp chuột, thời gian hoàn thành tác vụ được <strong>mã hóa ẩn danh</strong> dưới mã nghiệm viên (ví dụ: <code>P01</code>).<br>• Không thu thập thông tin danh tính cá nhân ngoài phạm vi bài kiểm tra.<br>• Bạn có thể nhấn nút <strong>'⚖️ Đạo đức'</strong> trên thanh menu để đọc chi tiết văn bản cam kết bảo mật."

  },

  {

    keywords: ["điểm đón", "diem don", "điểm đến", "diem den", "bản đồ", "ban do", "map", "địa điểm", "dia diem", "tọa độ", "toa do", "vị trí", "vi tri"],

    answer: "Bạn có thể dễ dàng chọn vị trí bằng 2 cách:<br>1. Gõ tên địa điểm vào ô tìm kiếm có gợi ý địa chỉ.<br>2. Nhấp chuột trực tiếp lên <strong>bản đồ tương tác Leaflet</strong> để ghim vị trí đón hoặc trả khách mong muốn!"

  },

  {

    keywords: ["loại xe", "loai xe", "phương tiện", "phuong tien", "xe máy", "xe may", "4 chỗ", "4 cho", "7 chỗ", "7 cho", "ô tô", "o to"],

    answer: "RideFlow hỗ trợ 3 lựa chọn phương tiện linh hoạt:<br>• 🛵 <strong>Xe máy:</strong> Nhanh chóng, tiết kiệm chi phí, phù hợp di chuyển cá nhân.<br>• 🚗 <strong>Ô tô 4 chỗ:</strong> Tiện nghi, êm ái, thích hợp đi làm hoặc thời tiết xấu.<br>• 🚙 <strong>Ô tô 7 chỗ:</strong> Không gian rộng rãi cho nhóm bạn, gia đình hoặc mang theo nhiều hành lý."

  },

  {

    keywords: ["lịch sử", "lich su", "chuyến đi", "chuyen di", "hóa đơn", "hoa don", "tài xế", "tai xe", "cuốc xe", "cuoc xe"],

    answer: "Tại mục <strong><a href='trips.html' style='color:#2563eb;font-weight:700;'>Lịch sử chuyến (🧾)</a></strong>, bạn có thể xem lại toàn bộ các chuyến xe đã hoàn thành hoặc đang di chuyển, tra cứu tên tài xế, biển số xe giả lập, tổng cước và tải hóa đơn chuyến đi."

  },

  {

    keywords: ["hồ sơ lưu vết", "ho so luu vet", "lưu vết", "luu vet", "audit", "clickstream", "vết thao tác", "vet thao tac", "nhật ký", "nhat ky"],

    answer: "Mục <strong>Hồ sơ lưu vết (📁)</strong> là khu vực quản trị dành riêng cho <strong>Quản trị viên (Admin)</strong> để quan sát thực nghiệm khoa học: ghi nhận số lần nhấp chuột, thời gian phản ứng, thao tác thừa và đối sánh V1 với V2 nhằm đánh giá giao diện tương thích."

  },

  {

    keywords: ["quên mật khẩu", "quen mat khau", "đổi mật khẩu", "doi mat khau", "reset pass", "lấy lại mật khẩu"],

    answer: "Ở màn hình Đăng nhập (khi chuyển sang <strong>V2 — Thích ứng</strong>), bạn bấm nút <strong>'Quên mật khẩu?'</strong> bên cạnh ô nhập mật khẩu. Nhập email tài khoản của bạn và đặt mật khẩu mới tối thiểu 6 ký tự để khôi phục ngay!"

  },

  {

    keywords: ["liên hệ", "lien he", "hotline", "gọi", "goi", "sdt", "số điện thoại", "so dien thoai", "email", "trợ giúp", "tro giup", "gặp người", "gap nguoi"],

    answer: "Ban điều hành nghiên cứu luôn sẵn sàng hỗ trợ bạn qua:<br>📞 <strong>Hotline:</strong> 1900 6868 (08:00 - 21:00 hàng ngày)<br>📧 <strong>Email:</strong> support.crp@rideflow.edu.vn<br>🛟 Hoặc truy cập trang <strong><a href='help.html' style='color:#2563eb;font-weight:700;'>Trung tâm hỗ trợ (❓)</a></strong> trên thanh menu để gửi phiếu phản hồi."

  },

  {

    keywords: ["chào", "chao", "hi", "hello", "alo", "ơi", "oi", "hey", "ad", "bot"],

    answer: "Xin chào bạn! 👋 Tôi là <strong>Trợ lý AI RideFlow</strong>. Rất vui được đồng hành cùng bạn trong buổi thử nghiệm. Hãy hỏi tôi bất cứ điều gì hoặc bấm vào các câu hỏi gợi ý bên dưới nhé!"

  },

  {

    keywords: ["cảm ơn", "cam on", "thanks", "thank", "ok", "tuyệt", "tuyet", "được rồi", "duoc roi"],

    answer: "Rất vui được hỗ trợ bạn! Chúc bạn có một phiên trải nghiệm RideFlow thật thuận lợi và thú vị. Nếu cần thêm thông tin gì, bạn cứ nhắn tin cho tôi nhé! 😊"

  }

];



function generateAIResponse(query){

  const cleanQ = (query || "").toLowerCase().trim();

  for(const item of EXTENDED_BOT_KNOWLEDGE){

    for(const kw of item.keywords){

      if(cleanQ.includes(kw.toLowerCase())){

        return item.answer;

      }

    }

  }

  return `Cảm ơn bạn đã đặt câu hỏi! 👋<br>Vấn đề này chưa có trong bộ giải đáp nhanh tức thì. Bạn hãy truy cập vào <strong><a href='help.html' style='color:#2563eb;font-weight:700;'>Trung tâm hỗ trợ (❓)</a></strong> trên thanh menu để gửi phiếu báo sự cố, hoặc liên hệ Hotline: <strong>1900 6868</strong> (08:00 - 21:00) / Email: <strong>support.crp@rideflow.edu.vn</strong> để được nhóm nghiên cứu hỗ trợ chi tiết nhé!`;

}



function initFloatingAIChat(){

  if(document.getElementById("floatingAiRoot")) return;

  const user = (typeof getCurrent === "function" ? getCurrent() : null) || {name: "Bạn", email: ""};



  const root = document.createElement("div");

  root.id = "floatingAiRoot";

  root.className = "floating-ai-root";

  root.innerHTML = `

    <!-- Launcher Button -->

    <button id="floatingAiBtn" class="floating-ai-btn" onclick="toggleFloatingAIChat()" title="Mở Trợ lý AI Hỗ trợ RideFlow (24/7)" aria-label="Trợ lý AI Hỗ trợ">

      <span class="btn-bot-avatar">🤖</span>

      <span class="online-dot" title="Trực tuyến"></span>

      <span style="font-weight:700;">AI Hỗ trợ</span>

    </button>



    <!-- Chat Window -->

    <div id="floatingAiBox" class="floating-ai-box hidden" role="dialog" aria-labelledby="floatingAiTitle">

      <!-- Header -->

      <div class="floating-ai-header">

        <div class="floating-ai-header-info">

          <div class="ai-header-badge">🤖</div>

          <div>

            <div id="floatingAiTitle" class="ai-header-title">

              Trợ lý AI RideFlow

              <span class="ai-header-tag">CRP AI</span>

            </div>

            <div class="ai-header-sub">

              <span class="ai-sub-dot"></span>

              Trực tuyến • Hỗ trợ tức thì 24/7

            </div>

          </div>

        </div>

        <div class="floating-ai-header-actions">

          <button type="button" class="ai-head-btn" onclick="resetFloatingAIChat()" title="Làm mới cuộc trò chuyện" aria-label="Làm mới">🔄</button>

          <button type="button" class="ai-head-btn" onclick="toggleFloatingAIChat(false)" title="Thu nhỏ / Đóng" aria-label="Đóng" style="font-size:18px;line-height:1;">&times;</button>

        </div>

      </div>



      <!-- Messages Body -->

      <div id="floatingAiMessages" class="floating-ai-messages">

        <div class="chat-msg bot-msg">

          <div class="msg-avatar">🤖</div>

          <div class="msg-bubble">

            Xin chào <strong>${escapeHTML(user.name || "bạn")}</strong>! 👋<br>

            Tôi là <strong>Trợ lý AI RideFlow</strong>. Tôi có thể hỗ trợ bạn về:

            <ul style="margin:6px 0 6px 18px;padding:0;line-height:1.5;">

              <li>Cách đặt xe & chọn loại phương tiện</li>

              <li>So sánh giao diện <strong>V1 (Chuẩn)</strong> vs <strong>V2 (Thích ứng)</strong></li>

              <li>Hủy chuyến, mã ưu đãi & thanh toán mô phỏng</li>

              <li>Bảo mật dữ liệu & cam kết đạo đức CRP</li>

            </ul>

            <em>Chọn nhanh câu hỏi bên dưới hoặc nhắn tin trực tiếp nhé!</em>

          </div>

        </div>

      </div>



      <!-- Quick Chips -->

      <div class="floating-ai-chips">

        <span class="floating-chip-label">Gợi ý:</span>

        <button type="button" class="floating-chip-btn" onclick="askFloatingAI('Cách đặt xe nhanh nhất?')">🚕 Đặt xe?</button>

        <button type="button" class="floating-chip-btn" onclick="askFloatingAI('Hủy chuyến có bị trừ tiền không?')">❌ Hủy chuyến?</button>

        <button type="button" class="floating-chip-btn" onclick="askFloatingAI('Có bị trừ tiền thật khi thanh toán không?')">💳 Trừ tiền thật?</button>

        <button type="button" class="floating-chip-btn" onclick="askFloatingAI('Bản V1 và V2 khác nhau điểm nào?')">🔄 V1 vs V2?</button>

        <button type="button" class="floating-chip-btn" onclick="askFloatingAI('Làm sao áp dụng mã giảm giá ưu đãi?')">🎁 Mã ưu đãi?</button>

        <button type="button" class="floating-chip-btn" onclick="askFloatingAI('Dữ liệu của tôi có được bảo mật không?')">🔒 Bảo mật & Đạo đức?</button>

        <button type="button" class="floating-chip-btn" onclick="askFloatingAI('Số hotline và thông tin liên hệ hỗ trợ?')">📞 Hotline hỗ trợ?</button>

      </div>



      <!-- Input Form -->

      <form class="floating-ai-input-bar" onsubmit="submitFloatingAIChat(event)">

        <input type="text" id="floatingAiInput" class="floating-ai-input" placeholder="Hỏi AI bất kỳ điều gì về RideFlow..." autocomplete="off">

        <button type="submit" class="floating-ai-send-btn" id="floatingAiSendBtn" aria-label="Gửi tin nhắn" title="Gửi câu hỏi">

          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">

            <line x1="22" y1="2" x2="11" y2="13"></line>

            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>

          </svg>

        </button>

      </form>



      <!-- Footer Note -->

      <div class="floating-ai-footer">

        <span>Cần hỗ trợ sâu hơn?</span>

        <a href="help.html" onclick="toggleFloatingAIChat(false)">Mở Trung tâm hỗ trợ ↗</a>

      </div>

    </div>

  `;



  document.body.appendChild(root);

}



function toggleFloatingAIChat(forceState){

  const box = document.getElementById("floatingAiBox");

  const btn = document.getElementById("floatingAiBtn");

  if(!box) return;



  const shouldOpen = forceState !== undefined ? forceState : box.classList.contains("hidden");

  if(shouldOpen){

    box.classList.remove("hidden");

    if(btn) btn.classList.add("active");

    const input = document.getElementById("floatingAiInput");

    if(input) setTimeout(() => input.focus(), 100);

    const msgs = document.getElementById("floatingAiMessages");

    if(msgs) msgs.scrollTop = msgs.scrollHeight;

    try {

      if(typeof logEvent === "function"){

        logEvent("open_floating_ai_chat", false, "", { page: document.body.getAttribute("data-page") || "unknown" });

      }

    } catch(e){}

  } else {

    box.classList.add("hidden");

    if(btn) btn.classList.remove("active");

  }

}



function askFloatingAI(questionText){

  const input = document.getElementById("floatingAiInput");

  if(input){

    input.value = questionText;

    submitFloatingAIChat();

  }

}



function submitFloatingAIChat(event){

  if(event) event.preventDefault();

  const input = document.getElementById("floatingAiInput");

  const messagesBox = document.getElementById("floatingAiMessages");

  if(!input || !messagesBox) return;



  const query = input.value.trim();

  if(!query) return;



  // Append user message

  const userDiv = document.createElement("div");

  userDiv.className = "chat-msg user-msg";

  userDiv.innerHTML = `<div class="msg-bubble">${escapeHTML(query)}</div>`;

  messagesBox.appendChild(userDiv);

  input.value = "";

  messagesBox.scrollTop = messagesBox.scrollHeight;



  // Append typing indicator

  const typingDiv = document.createElement("div");

  typingDiv.className = "chat-msg bot-msg typing-msg";

  typingDiv.innerHTML = `<div class="msg-avatar">🤖</div><div class="msg-bubble typing-dots"><span>.</span><span>.</span><span>.</span></div>`;

  messagesBox.appendChild(typingDiv);

  messagesBox.scrollTop = messagesBox.scrollHeight;



  // Generate AI answer

  setTimeout(() => {

    typingDiv.remove();

    const answer = generateAIResponse(query);

    const botDiv = document.createElement("div");

    botDiv.className = "chat-msg bot-msg";

    botDiv.innerHTML = `<div class="msg-avatar">🤖</div><div class="msg-bubble">${answer}</div>`;

    messagesBox.appendChild(botDiv);

    messagesBox.scrollTop = messagesBox.scrollHeight;



    try {

      if(typeof logEvent === "function"){

        logEvent("floating_ai_chat_query", false, "", { query: query.slice(0, 80) });

      }

    } catch(e){}

  }, 380);

}



function resetFloatingAIChat(){

  const messagesBox = document.getElementById("floatingAiMessages");

  const user = (typeof getCurrent === "function" ? getCurrent() : null) || {name: "bạn"};

  if(!messagesBox) return;



  messagesBox.innerHTML = `

    <div class="chat-msg bot-msg">

      <div class="msg-avatar">🤖</div>

      <div class="msg-bubble">

        Đoạn hội thoại đã được làm mới! Xin chào <strong>${escapeHTML(user.name || "bạn")}</strong>! 👋<br>

        Tôi là <strong>Trợ lý AI RideFlow</strong>. Bạn có thắc mắc nào cần giải đáp nhanh không? Bấm các gợi ý bên dưới hoặc gõ trực tiếp nhé!

      </div>

    </div>

  `;

  const input = document.getElementById("floatingAiInput");

  if(input) {

    input.value = "";

    input.focus();

  }

}



// Auto mount when DOM is ready

if(typeof document !== "undefined"){

  if(document.readyState === "loading"){

    document.addEventListener("DOMContentLoaded", () => {

      setTimeout(initFloatingAIChat, 100);

    });

  } else {

    setTimeout(initFloatingAIChat, 100);

  }

}

