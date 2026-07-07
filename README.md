# Hidden Gems — Full Stack

## تشغيل المشروع

### 1) الباك إند
```bash
cd backend
npm install
npm run seed     # يمسح الداتا القديمة ويزرع بيانات تجريبية (أدمن + يوزر + أماكن + كاتيجوريز + ريفيوهات)
npm run dev      # يشغّل السيرفر على http://localhost:5000
```

بيانات الدخول التجريبية بعد الـ seed:
- أدمن: `admin@hiddengems.com` / `admin123`
- يوزر عادي: `sara@test.com` / `test123`

### 2) الفرونت إند
```bash
cd frontend
npm install
npm start        # يفتح على http://localhost:3000
```

الفرونت متظبط بالفعل على `REACT_APP_API_URL=http://localhost:5000/api` في ملف `.env`.
لو الباك إند شغّال على بورت مختلف أو دومين تاني، عدّل القيمة دي.

---

## إيه اللي اتغيّر في الباك إند (Controller-based)

```
controllers/   ← المنطق كله (مكنش موجود قبل كده — كان كله جوه الـ routes)
routes/        ← رفيعة، بتوصّل الـ URL بالـ controller بس
middleware/validators.js  ← validation حقيقي بـ express-validator
models/Category.js  ← كاتيجوريز ديناميكية بدل enum ثابت
models/Review.js    ← الريفيوهات بقت في collection مستقلة، مش subdocument
utils/asyncHandler.js, ApiError.js
```

### الـ Reviews بقت collection مستقلة
قبل كده كانت الريفيوهات جوه Place نفسه (`reviews: [...]`). دلوقتي كل ريفيو مستند مستقل في
`Review` collection، بيربط بـ `place` و `user`. المميزات:
- تقدر تجيب/تفلتر الريفيوهات لوحدها من غير ما تجيب المكان كله
- صفحة أدمن مستقلة لإدارة كل الريفيوهات (`/admin/reviews` في الداشبورد)
- `Place.rating` و `Place.reviewCount` بقوا cache بيتحدّث تلقائي (`recalculateRating`) بعد أي إضافة/تعديل/حذف ريفيو

### الـ Categories بقت ديناميكية
`Category` model مستقل، الأدمن يقدر يضيف/يعطّل/يمسح كاتيجوري من الداشبورد من غير ديبلوي جديد.

### Endpoints جديدة
```
GET    /api/categories                  عام — الكاتيجوريز الفعّالة
GET    /api/categories/admin/all        أدمن — كل الكاتيجوريز
POST   /api/categories                  أدمن — إضافة
PATCH  /api/categories/:id              أدمن — تعديل/تفعيل/تعطيل
DELETE /api/categories/:id              أدمن — حذف (لو مش مستخدم)

GET    /api/places/:id/reviews          عام — ريفيوهات مكان معيّن
POST   /api/places/:id/reviews          يوزر مسجّل — إضافة ريفيو
PATCH  /api/places/:id/reviews/:reviewId  صاحب الريفيو — تعديل
DELETE /api/places/:id/reviews/:reviewId  صاحب الريفيو أو الأدمن — حذف

GET    /api/reviews/admin/all           أدمن — كل الريفيوهات في المنصة (moderation)
DELETE /api/reviews/admin/:reviewId     أدمن — حذف أي ريفيو

PATCH  /api/places/:id                  صاحب المكان — تعديل submission لسه pending
DELETE /api/places/:id                  صاحب المكان — حذف submission بتاعه
```

---

## إيه اللي اتغيّر في الفرونت إند

- ربط فعلي بكل الـ endpoints الجديدة (`categoriesAPI`, `reviewsAPI`, `adminCategoriesAPI`, `adminReviewsAPI`)
- الكاتيجوريز بقت بتتحمّل من الـ API بدل ما تكون ثابتة في الكود (`AppContext.categories`)
- صفحة الـ Admin فيها تابين جداد: **Categories** (إضافة/تعطيل/حذف) و **Reviews** (moderation لكل الريفيوهات)
- صفحة المكان (`PlaceDetails`) بقى فيها تعديل وحذف للريفيو بتاعك (أو حذف أي ريفيو لو انت أدمن)
- صفحة جديدة **Edit Place** (`/place/:id/edit`) — تعديل submission لسه pending، تظهر زرارها في صفحة البروفايل
- صفحة **404** لأي رابط مش موجود
- `Home.js` اتظبطت تتوافق مع شكل استجابة الـ API الجديد (`{ places, page, pages, total }`)

## تنبيه
النظام اتفحص syntax-wise بالكامل، لكن معنديش اتصال إنترنت هنا عشان أعمل `npm install` فعلي وأشغّل
الـ build أو الـ dev server حيًا. لو ظهر أي خطأ بسيط وقت التشغيل عندك (خصوصًا فرق بسيط في اسم prop
أو استيراد)، ابعتلي رسالة الخطأ وهظبطها فورًا.
