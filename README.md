# شلة الـ AI

شات شبه واتساب: شات خاص مع كل AI، ومجموعات تختار أعضاءها.

## Supabase
1. اعمل مشروع جديد على supabase.com.
2. SQL Editor: الصق محتوى `supabase.sql` ودوس Run.
3. Authentication > Users > Add user: اكتب إيميل وباسورد وفعّل Auto Confirm.
4. في إعدادات Authentication اقفل "Allow new users to sign up".
5. خد الـ Project URL والـ publishable (anon) key من إعدادات المشروع.

## GitHub
1. اعمل repository جديد على github.com.
2. Add file > Upload files: ارفع `index.html` و `supabase.sql` و `README.md`.
3. Settings > Pages > Deploy from a branch > main > / (root) > Save.
4. بعد دقيقة أو اتنين هيطلعلك رابط التطبيق.

## أول تشغيل
افتح الرابط، دوس ⚙️، حط مفاتيح الـ AI وبيانات Supabase، وبعدين "هات الموديلات" و "دخول ومزامنة".

**متحطش أي مفتاح AI أو الـ service_role / secret key بتاع Supabase جوه الملفات اللي على GitHub.**

## لو بتحدّث من نسخة قديمة
شغّل `supabase.sql` تاني في SQL Editor (علشان حفظ الصور)، وارفع `index.html` الجديد على GitHub.

## النسخة المقسمة
ارفع **كل الملفات** على GitHub: index.html و style.css و app.js و games.js و extras.js و sw.js و manifest.json و icon-192.png و icon-512.png.
للتسطيب على الموبايل: افتح الرابط، ومن قايمة المتصفح اختار "إضافة إلى الشاشة الرئيسية".
