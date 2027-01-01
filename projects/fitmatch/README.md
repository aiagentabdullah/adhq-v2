# FitMatch AI | مقاسي

Prototype clothing-size assistant embedded in Abdullah HQ.

- Men, women and children profiles.
- Manual measurements with cm/inch conversion.
- Local-only profile persistence using browser localStorage.
- Camera permission and in-browser MediaPipe pose landmarks, calibrated by user-entered height.
- Camera output is only a rough estimate. A single front view cannot reliably calculate body depth or true circumferences; verify with a tape measure.
- Basic generic size guidance by garment type and shopping search links for Noon, Centrepoint, Splash, American Eagle, Nike and Adidas.
- Store links are search discovery only. They do not verify live inventory, SKU availability, price or delivery. Official retailer APIs/feeds or partner access are needed for that.
- No photo or measurement upload. Pose model assets load from jsDelivr and Google Cloud Storage when camera mode is started.
- No paid APIs or subscriptions.

Camera mode requires HTTPS or localhost. Test manual entry, save/clear, size guidance and store search links on desktop and mobile.

- Personal color guide: user-selected skin depth and undertone, occasion-based palette, contrast tips, and local-only preference saving. Suggestions are exploratory styling guidance, not rules; all colors remain available to the user.
- Skin tone and undertone are selected by the user; no face image is captured or analyzed for color matching.
