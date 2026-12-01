# مباريات اليوم — موقع الجدول

- الصفحة العامة: `/`
- وضع التحرير: `/edit` (محمي بكلمة مرور تُفحص على السيرفر)

## الإعداد على Vercel (مرة وحدة)
1. ارفع هذا المجلد كما هو إلى مستودع جديد في GitHub (Add file ← Upload files، واسحب كل الملفات والمجلد `api`).
2. في vercel.com: Add New ← Project ← اختر المستودع ← اكتب اسم المشروع (مثل `matches-today`) ← Deploy.
3. في المشروع: Storage ← Create Database ← Upstash (Redis) ← Connect to project.
4. Settings ← Environment Variables ← أضف `OWNER_PASSWORD` وقيمتها كلمة المرور.
5. Deployments ← آخر نشر ← Redeploy.

الرابط يكون: `اسم-المشروع.vercel.app` وللتحرير: `اسم-المشروع.vercel.app/edit`

الموقع المنشور: https://mtoday.vercel.app — التحرير: https://mtoday.vercel.app/edit
