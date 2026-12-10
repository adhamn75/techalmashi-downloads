# طريقة تشغيل ملفات تك عالماشي

## قبل ما تبلّش
- **بدك كمبيوتر عليه Excel مكتبي** (ويندوز). الألعاب اللي فيها ماكرو (ملفات `.xlsm`) **ما بتشتغل على الموبايل ولا على Excel بالمتصفح**.
- الملف مجاني. بس برنامج Excel نفسه، إذا مش موجود عندك، ممكن يكون مدفوع.
- ملفات `.xlsx` (المكعّب ولعبة الحياة) ما فيها ماكرو، وبتفتح على أي Excel.
- جرّبنا الألعاب على Excel لويندوز. على ماك ممكن بعض الألعاب ما تشتغل منيح.

## خطوات التشغيل (ملفات xlsm)
1. نزّل الملف **من هالمستودع بس**، ولا تفتح أي نسخة وصلتك من مكان تاني.
2. **قبل ما تفتحه:** اكبس على الملف بالزر اليمين، بعدين **خصائص** (Properties).
3. تحت، علّم على **إلغاء الحظر** (Unblock)، بعدين **موافق**.
   (ويندوز بيحظر الماكرو بأي ملف نازل من الإنترنت، وهيدي الطريقة الرسمية لتسمح لملف واحد بس.)
4. افتح الملف واكبس **Enable Content** (تمكين المحتوى) إذا طلع الشريط الأصفر.
5. اكبس زر **Play** جوّا الملف، والعب بالأسهم.

**لا تطفي حماية الماكرو بكل Excel، ولا تطفي برنامج مكافحة الفيروسات.** إلغاء الحظر لملف واحد بيكفي.

## شو بيعمل الماكرو؟
- الكود بس بيحرّك اللعبة جوّا الخلايا، وبيقرأ كبسات الأسهم من الكيبورد.
- **ما بيتصل بالإنترنت، وما بيقرأ ولا بيكتب أي ملف على جهازك.**
- كل الكود ظاهر: من جوّا Excel اكبس `Alt + F11` وبتشوفه كله.

## تأكد إنه الملف ما حدا عدّل عليه
بملف [SHA256SUMS.txt](SHA256SUMS.txt) في بصمة لكل ملف. بتقدر تقارنها ببصمة الملف اللي نزّلته:
```
certutil -hashfile snake.xlsm SHA256
```
(بتكتب هالأمر بـ PowerShell أو CMD بنفس المجلد، وبتغيّر اسم الملف.) إذا البصمتين متل بعض، يعني الملف هو نفسه اللي نزّلناه نحنا.
البصمة بتثبت إنه الملف ما تغيّر، بس ما بتعني إنه آمن لحاله، فضل نزّله من هون بس.

## ما اشتغل؟
- ما طلع زر Enable Content: ارجع للخطوة 2 وعلّم على «إلغاء الحظر».
- اللعبة ما بتتحرك: اكبس على خلية جوّا اللعبة، بعدين جرّب الأسهم.
- ولا شي من هيدا زبط: اكتبلنا تعليق تحت الفيديو.

---

# How to run the tech3almashi files (English)

- **You need desktop Excel on a computer (Windows).** Macro games (`.xlsm`) do **not** run on phones or Excel for the web. The file is free; Excel itself may not be.
- Before opening: right-click the file → **Properties** → tick **Unblock** → **OK**. Then open it, click **Enable Content**, then **Play**.
- Do not turn off macro security for all of Excel or your antivirus. Unblocking this one file is enough.
- The code only moves the game inside the cells: no internet, no other files. See it all with `Alt + F11`.
- Check the file with [SHA256SUMS.txt](SHA256SUMS.txt): `certutil -hashfile snake.xlsm SHA256`.
