# RideFlow — Complete Ride-Hailing Research Website

This is a complete front-end website for the research topic:

**An Experimental Study of the Impact of Adaptive Guidance Interfaces on Task Errors During First-Time Interaction with a Ride-Hailing Application Prototype**

The website is designed as one complete product. It does **not** expose research versions as separate user-facing websites.

## Main pages

- `index.html` — Sign in
- `register.html` — Create account
- `home.html` — Home
- `booking.html` — Complete ride booking workflow
- `trips.html` — Booking history
- `offers.html` — Demo promotions and discount codes
- `profile.html` — User profile
- `help.html` — Help and guidance
- `research.html` — Research interaction dashboard
- `audit.html` — User activity audit trail & interaction logs

## Booking workflow

Home → Pickup → Destination → 24-hour ride time → Vehicle → Payment → Review → Confirm booking

Riders can type any pickup and destination, choose address suggestions or click directly on the interactive mini map, choose a time from `00:00` to `23:59`, and pay by cash or QR. Address and place-name search uses Photon with OpenStreetMap data and requests up to 50 address candidates. For searches such as a restaurant, school, or brand near the selected pickup, the app expands Overpass searches outward from the origin until it has at least five matches or reaches the farthest possible distance on Earth; there is no configured kilometre cutoff. Nearby results are sorted by distance, with the nearest first, and Overpass requests retry alternate public servers if one is unavailable. Repeated business names at different coordinates remain separate results. POI results include OSM names, categories, and address tags when available; untagged businesses cannot be discovered. Results depend on public OpenStreetMap coverage and service limits, so the app cannot guarantee every real-world venue is listed. Address labels are ordered by place name, house number/street, hamlet or neighbourhood, ward, district, city, and province; duplicate areas, postal codes, and country names are omitted. Road distances and route geometry use the public OSRM demo routing service. The map shows pickup/destination markers and the calculated route, and a route link opens OpenStreetMap. Real-world fare formula (Xanh SM Standard): Standard car = 30,000 VND including the first 2 km, then 14,000 VND/km (km 3-25), 12,000 VND/km (>25 km); Motorbike = 13,000 VND including the first 2 km, then 5,000 VND/km (km 3-15), 4,500 VND/km (>15 km). Prices are rounded up to the nearest 1,000 VND. These are illustrative local estimates, not live operator fares. Demo discount codes `RIDE10` and `HELORIDE` can be applied during booking. New bookings appear under upcoming trips and can be moved to in-progress and completed states from the trips page.

Neither pickup nor destination is selected automatically. Customers search for and select both addresses (or choose them directly on the map). GPS is not requested when Home or booking opens; it runs only after the customer explicitly chooses “Detect my location” on Home, “Use current location” in the pickup picker, or searches for a pickup “near me” without a recent GPS fix. The app samples GPS fixes for up to 10 seconds and keeps the most accurate fix received, stopping early at 20 m accuracy. A permitted location is kept in session storage for up to 10 minutes and the browser's reported GPS accuracy is shown. Geolocation requires a secure context (HTTPS, or localhost during development), device location services, and user permission. The site cannot enable device location or bypass a denied permission.

GPS coordinates are sent to Photon for reverse geocoding and, when Photon does not return a street, to Nominatim for a more detailed street/house-number lookup. BigDataCloud's public reverse-geocoding endpoint supplements available map names with a named locality, city/province, and Plus Code when available. If all lookups fail, the GPS point and reported accuracy remain visible, and map clicks can still set an exact coordinate pin without a resolved street address. The GPS/map coordinates themselves—not the reverse-geocoder's nearest-feature coordinates—are retained for the pickup pin and shown alongside the pickup address. A GPS point is not a verified building entrance; its accuracy depends on the device and environment, so zoom in and adjust the map pin when needed. Address queries are sent to Photon, POI queries are sent to the public Overpass API, and route coordinates are sent to the OSRM public demo server. Do not enter sensitive personal information. Public geocoding/POI/routing services are best-effort and are not suitable as a production service dependency.

The prototype implements the **Adaptive Guidance Interface** for the research study:

- **13.2. Chỉ hiển thị hoặc kích hoạt action phù hợp**: Hệ thống theo dõi Current State (`bookingState`) để mở khóa từng bước theo trình tự chuẩn (Pickup → Destination → Time → Vehicle → Payment). Các trường chưa đến lượt sẽ ở trạng thái disabled và có chỉ dẫn bước hiện tại.
- **13.3. Contextual hint**: Khi người dùng cố thao tác sai thứ tự (như chọn điểm đến trên form hoặc trên bản đồ khi chưa có điểm đón), hệ thống kích hoạt hint trực tiếp: *“Select your pickup location before choosing a destination.”* kèm hiệu ứng rung thu hút sự chú ý vào ô điểm đón.
- **13.4. Cảnh báo trước khi bỏ qua required information**: Khi người dùng nhấn xác nhận mà thiếu trường bắt buộc, hệ thống hiển thị cảnh báo cụ thể: *“Please select your pickup location before continuing.”*, focus và rung trường tương ứng.
- **13.5. Guidance khi người dùng không thao tác**: Tích hợp bộ đếm thời gian rảnh (idle timer 15s). Nếu người dùng dừng thao tác, hệ thống tự động đưa ra câu hỏi gợi ý phù hợp với bước đang dừng: *“Need help? Select your pickup location to continue.”*
- **13.6. Hướng dẫn sửa lỗi**: Sau khi người dùng mắc lỗi, hệ thống không chỉ báo lỗi mà cung cấp giải pháp hành động rõ ràng: *“Please select Standard car to complete this task.”* kèm nút bấm hành động nhanh để người dùng sửa lỗi ngay lập tức.
- Interaction logging với đầy đủ audit trail (`pickup_missing`, `invalid_time`, `wrong_vehicle`, `invalid_confirmation`).
- Distance-based demo fare estimate
- Address suggestions and route distance lookup
- Permission-based current-location detection with detected city/province and GPS accuracy
- Simulated booking completion
- Cash and QR payment selection
- Local QR image upload for the demo payment screen
- Upcoming, in-progress, and completed trip views
- Demo discount codes with fare calculation

## Research data

The browser stores demo data in `localStorage`, including an optional replacement QR image. The supplied payment code is bundled as `payment-qr.jpg` and shown by default. Replacement QR image files must be under 1.5 MB. No transfer or payment is processed.

Log structure:

`participant_id | event | timestamp | is_error | error_type`

Defined error types include:

- `pickup_missing`
- `invalid_time`
- `wrong_vehicle`
- `invalid_confirmation`

## Demo accounts

Normal user:

- Email: `demo@rideflow.com`
- Password: `123456`

Research dashboard:

- Email: `anvc06@gmail.com`
- Password: `an31072006`

## Run in Visual Studio Code

1. Open the folder in Visual Studio Code.
2. Install the **Live Server** extension, or use another local static web server.
3. Open `index.html` with Live Server.
4. Sign in using the demo account.
5. Open **Book a ride** and perform the research task.

The website uses only HTML, CSS and JavaScript, so no database or server setup is required for the demo. The supplied QR code is included in the project and displays automatically; a different code can optionally be uploaded for this browser. Login and trip data are still stored in localStorage, so this is not secure for real customer accounts. Real authentication and payments require a backend and a payment provider integration.

## Research task

Enter a pickup and destination, choose a ride time and vehicle, select a payment method, check the estimated fare, and complete the booking.

## Scope

This is a research prototype. It uses browser geolocation when permitted and third-party OpenStreetMap-based services for address and route lookups, but does not provide live driver tracking/matching, real payment processing, or a production ride-hailing API.
