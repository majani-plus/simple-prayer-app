# Store descriptions — paste-ready

> **Ramadan 2027 version, for the public release of 1.10.0.** What changes back after Eid, and why the
> search words are what they are: `docs/STORE_LISTINGS.md`, "Ramadan 2027". To get one file per field,
> run `python3 scripts/build-store-upload.py`. The Play text does not say that the watch app shows iftar
> and suhoor: the public Wear OS app is still 1.8.0. Add it when Wear 1.9.0 or later is public.

Everything on this page is copy you paste into a store console, in console order, nothing else.
The reasoning, keywords, category picks, privacy forms and screenshot plans stay in
`docs/STORE_LISTINGS.md`; the upload steps are in the internal notes. Rewritten 2026-08-28
(owner: plainer voice, and every line true for the store it appears in).

Platform truth, so the split below never drifts:

- iOS has: Home Screen + Lock Screen widgets, StandBy, the Live Activity, the Apple Watch app
  and complications, the iPad layout. Marking from a notification works by **pressing and
  holding** it.
- Android has: home screen widgets, the optional always-on notification with the **"I prayed"
  button visible on it**, the Wear OS app / tile / complications, the Manuscript watch face,
  watch-local adhan, the tablet/foldable layout.
- Both have: times/methods/adjustments, all tracking (streaks, history, insights, excused days,
  qada), the tilt-tolerant qibla compass, en/ar/tr/ur (Urdu: App Store locale
  `ur-PK`, Play `ur`).

---

## English

### App Store — name, subtitle, promotional text

```
Simple Prayer: Times & Qibla
```
```
Ramadan, Iftar & Salah Tracker
```
```
In Ramadan, see when iftar is and when suhoor ends. Mark each fast with one tap. Prayer times and Qibla all year. Every feature is free. No ads, no account.
```

> **Why these read the way they do** (checked against Apple's and Google's own guidance, 2026-09-16):
>
> - **Apple does not index the description** — only the name, subtitle and the hidden keywords field
>   feed search. So this is conversion copy, not keyword copy, and Apple's own line is that "the first
>   sentence is the most important" because it is all most people see. The opening paragraph is kept
>   under 200 characters so the whole of it, including "your log stays on your phone unless you add a prayer buddy", lands
>   above the "read more" fold.
> - **Google Play does index the description**, with the short description weighing more than the full
>   one. That is why the Play short description carries the real search words (prayer times, azan,
>   Qibla, salah tracker) in a sentence rather than a keyword list — Google's policy warns that
>   stuffing "will not impact ranking and provides a bad user experience".
> - **No ALL CAPS headers and no emoji**: Play's metadata policy discourages both. No superlatives,
>   no competitor names, no specific prices: Apple guideline 2.3.7.
> - **No em-dash asides, and tricolons only where the thing genuinely has three parts.** An earlier
>   version of this file had nine em-dash asides and a three-item list in fifteen of its
>   thirty-nine sentences, which is what machine-written prose reads like. Sentences are short and
>   deliberately uneven in length. If you edit these, keep that.
> - **ar/tr are authored, not translated** (`docs/TONE.md`). Keyword habits differ by language, and a
>   literal translation of an English phrase is often not what a Turkish or Arabic speaker types.

### App Store — description

```
Simple Prayer shows your five daily prayer times, points you to the Qibla, and records a prayer with one tap. In Ramadan it also shows when iftar is and when suhoor ends. Every feature is free. No ads, no account, and your log stays on your phone unless you add a prayer buddy.

Ramadan
Today's screen shows when iftar is, and at night when suhoor ends. Tap once to mark a day you fasted, and once for Taraweeh. A fast you do not mark is never called missed. History adds up the days you fasted, and the fasts to make up after illness, travel or menstruation. The home screen widgets and the watch app show these times too. It all goes away by itself after the last fast, and you can turn it off in Settings.

Prayer times
Times are calculated on your phone, so the app works with no internet at all. It picks the method used in your country: Diyanet, ISNA, Umm al-Qura, Egyptian, Karachi, Moonsighting Committee, Jafari and others. You can change it, and you can shift any prayer by a few minutes to match your mosque. Choose Hanafi or Shafi Asr. Move the Hijri date if it reads a day out.

Reminders
Each prayer can have three. The adhan as its time comes in. An earlier one to help you wake for Fajr. A last call before the time runs out. Each can be silent, a simple tone, or the adhan itself, with four recitations to choose from. Press and hold a reminder and you can record the prayer from the notification, without opening the app.

Tracking
When you pray, tap the prayer. That is all it takes. A past prayer takes one more tap: prayed, prayed late, or missed. No day is ever locked, so you can open one in History and change it.

The app does not scold you. Keep a streak if you want one; missing a single prayer does not always end it. During menstruation and after childbirth, excused days mark nothing as missed and ask nothing of you. If you have prayers to make up, the qada counter goes down as you pray them and shows the day you will be finished.

If you only want times and the Qibla, nothing here will ever ask you to log a prayer.

Qibla
The compass shows the Kaaba on its dial and tells you which way to turn: "38° to the left." You do not have to hold the phone flat. The compass notices how you hold it and stays steady.

Prayer buddies (optional)
Pair with someone in your family, or with a friend. You see on today's screen that they prayed, and they see the same about you. The point is to encourage each other.

They never see a prayer you missed, or one you have not marked yet. There is no feed, no ranking, no score. It stays off until you turn it on, and either of you can end it whenever you want.

On your Home Screen, Lock Screen and wrist
Home Screen widgets carry a live countdown, and you can mark a prayer straight from the widget. Lock Screen widgets and StandBy show the next prayer, times only, so your record stays private. A Live Activity keeps the current prayer on the Lock Screen with the mark button on it. The Apple Watch app has today's prayers, one-tap marking and the Qibla, and holds two weeks of times for when your phone is not nearby; complications put the countdown on your watch face. On iPad, the app shows two panes side by side.

Our pledge
No ads, ever. No account. No analytics. Your prayer record stays on your phone, and your approximate location only goes to your phone's own map service, to name your city. If you add a prayer buddy, the prayers you mark travel to their phone through a small relay of ours. It deletes each one as soon as their phone has it, and keeps no name, no location and no history. If the app crashes, an anonymous report helps us fix it, and you can switch that off in Settings. If the app helps you, there is an optional tip jar in Settings.

Open source
The app and its relay are open source. Anyone can read the code.

Simple Prayer is in English, Arabic, Turkish and Urdu.
```

### App Store — What's New (1.12.0)

```
• You can now see Duha and Witr with the five prayers, and mark them with one tap.
• Each has its own switch in Settings. Both are off until you turn them on.
• The large widget can show their times too.
• They are never shown as missed, and they do not change your streak.
```

Arabic:

```
• يمكنك الآن أن ترى الضحى والوتر مع الصلوات الخمس، وتسجّلهما بنقرة واحدة.
• لكل منهما مفتاح في الإعدادات. ولا تظهران إلا إذا شغّلتهما.
• يمكن للأداة الكبيرة أن تعرض وقتهما أيضًا.
• لا تظهران كصلاة فائتة أبدًا، ولا تغيّران عدد أيامك المتتالية.
```

Turkish:

```
• Artık kuşluk ve vitir namazlarını beş vakitle birlikte görebilir, tek dokunuşla işaretleyebilirsin.
• Ayarlar’da her birinin kendi anahtarı var. Sen açana kadar ikisi de kapalı.
• Büyük widget onların vakitlerini de gösterebilir.
• Hiçbir zaman kaçırılmış görünmezler ve serini değiştirmezler.
```

Urdu:

```
• اب آپ چاشت اور وتر کو پانچ نمازوں کے ساتھ دیکھ سکتے ہیں، اور ایک بار دبا کر درج کر سکتے ہیں۔
• ترتیبات میں دونوں کا الگ سوئچ ہے۔ جب تک آپ انہیں آن نہ کریں، دونوں بند رہتے ہیں۔
• بڑا وجٹ ان کے اوقات بھی دکھا سکتا ہے۔
• یہ کبھی چھوٹی ہوئی نہیں دکھائی جاتیں، اور ان سے آپ کے لگاتار دن نہیں بدلتے۔
```

### App Store — What's New (1.11.0)

```
• A countdown to Ramadan starts two weeks before.
• You can set the first day of Ramadan and the day of Eid. The app asks you the evening before.
• Iftar now has its own place in the list, just above Maghrib. When it is time, tap once to mark your fast.
• You can fill in fasts you did not mark. History has the whole month.
• Fasts to make up are now on the same screen as prayers to make up.
• VoiceOver can now reach the choices in every sheet that opens from the bottom.
```

Arabic:

```
• عدّ تنازلي لرمضان يبدأ قبله بأسبوعين.
• يمكنك تحديد أول يوم في رمضان ويوم العيد. ويسألك التطبيق في الليلة السابقة.
• أصبح للإفطار مكانه في القائمة، فوق المغرب مباشرة. وعند الإفطار، نقرة واحدة تسجّل صيامك.
• يمكنك تسجيل أيام صيام لم تسجّلها من قبل. وفي «السجلّ» الشهر كاملًا.
• أصبح قضاء الصيام وقضاء الصلاة في شاشة واحدة.
• يصل VoiceOver الآن إلى الخيارات في كل نافذة تفتح من أسفل الشاشة.
```

Turkish:

```
• Ramazan’a iki hafta kala geri sayım başlıyor.
• Ramazan’ın ilk gününü ve bayramı seçebilirsin. Uygulama bir akşam önce sorar.
• İftarın artık listede kendi yeri var, akşam namazının hemen üstünde. Vakti gelince orucunu tek dokunuşla işaretle.
• İşaretlemediğin oruçları sonradan doldurabilirsin. Geçmiş’te bütün ay var.
• Kaza oruçları artık kaza namazlarıyla aynı ekranda.
• VoiceOver artık alttan açılan her penceredeki seçeneklere ulaşabiliyor.
```

Urdu:

```
• رمضان سے دو ہفتے پہلے دنوں کی گنتی شروع ہوتی ہے۔
• آپ رمضان کا پہلا دن اور عید کا دن چن سکتے ہیں۔ ایپ ایک شام پہلے پوچھتی ہے۔
• افطار کی اب فہرست میں اپنی جگہ ہے، مغرب کے ٹھیک اوپر۔ وقت ہونے پر ایک بار دبا کر روزہ درج کریں۔
• جو روزے درج نہیں ہوئے، وہ آپ بعد میں درج کر سکتے ہیں۔ ریکارڈ میں پورا مہینہ ہے۔
• قضا روزے اب قضا نمازوں والی اسکرین پر ہیں۔
• VoiceOver اب نیچے سے کھلنے والی ہر ونڈو کے انتخاب تک پہنچتا ہے۔
```

### App Store — What's New (1.10.0)

```
• During Ramadan, Today shows when iftar is, and at night when suhoor ends. You can mark each fast, and Taraweeh.
• History shows how many days you fasted. A new screen counts the fasts you still have to make up.
• In Ramadan, Isha is now two hours after Maghrib with the Umm al-Qura method.
• The prayer reminder says until when you can pray.
```

Arabic:

```
• في رمضان تعرض شاشة «اليوم» وقت الإفطار، وفي الليل وقت نهاية السحور. ويمكنك تسجيل الصيام والتراويح.
• يعرض «السجلّ» عدد الأيام التي صمتها. وشاشة جديدة تعدّ الأيام الباقية عليك للقضاء.
• في رمضان أصبح العشاء بعد المغرب بساعتين في طريقة أم القرى.
• يذكر تنبيه الصلاة آخر وقت يمكنك أن تصلي فيه.
```

Turkish:

```
• Ramazan’da Bugün ekranı iftar vaktini, gece de sahurun ne zaman bittiğini gösteriyor. Orucunu ve teravihi işaretleyebilirsin.
• Geçmiş ekranı kaç gün oruç tuttuğunu gösteriyor. Yeni bir ekran da kalan kaza oruçlarını sayıyor.
• Ümmü’l-Kurâ yönteminde yatsı artık Ramazan’da akşamdan iki saat sonra.
• Namaz hatırlatması, namazı ne zamana kadar kılabileceğini söylüyor.
```

Urdu:

```
• رمضان میں «آج» کی اسکرین افطار کا وقت دکھاتی ہے، اور رات کو سحری ختم ہونے کا وقت۔ آپ روزہ اور تراویح درج کر سکتے ہیں۔
• «ریکارڈ» میں نظر آتا ہے کہ آپ نے کتنے روزے رکھے۔ ایک نئی اسکرین باقی قضا روزے گنتی ہے۔
• رمضان میں Umm al-Qura کے طریقے سے عشاء اب مغرب کے دو گھنٹے بعد ہے۔
• نماز کی یاد دہانی بتاتی ہے کہ نماز کب تک پڑھی جا سکتی ہے۔
```

### App Store — What's New (1.9.1)

```
• During Ramadan, Today shows when iftar is, and at night when suhoor ends. You can mark each fast, and Taraweeh.
• The home screen widgets and the watch apps show these times too.
• You can turn this off in Settings, under "Prayer times".
```

Arabic:

```
• في رمضان تعرض شاشة «اليوم» وقت الإفطار، وفي الليل وقت نهاية السحور. ويمكنك تسجيل الصيام والتراويح.
• يظهر الوقتان أيضًا في أدوات الشاشة الرئيسية وفي تطبيق الساعة.
• يمكنك إيقاف ذلك من الإعدادات، في «مواقيت الصلاة».
```

Turkish:

```
• Ramazan’da Bugün ekranı iftar vaktini, gece de sahurun ne zaman bittiğini gösteriyor. Orucunu ve teravihi işaretleyebilirsin.
• Bu vakitler ana ekran widget'larında ve saat uygulamasında da var.
• İstersen Ayarlar'da "Namaz vakitleri" bölümünden kapatabilirsin.
```

Urdu:

```
• رمضان میں «آج» کی اسکرین افطار کا وقت دکھاتی ہے، اور رات کو سحری ختم ہونے کا وقت۔ آپ روزہ اور تراویح درج کر سکتے ہیں۔
• یہ اوقات ہوم اسکرین کے وجٹ اور گھڑی کی ایپ میں بھی نظر آتے ہیں۔
• آپ اسے ترتیبات میں «نماز کے اوقات» سے بند کر سکتے ہیں۔
```

### App Store — What's New (1.8.0)

```
• Today shows Islamic midnight, after Isha.
• Qada: see how many you made up this month and last month. The History calendar marks the days you made some up.
• "Send feedback" opens our new feedback board.
```

Arabic:

```
• تعرض شاشة «اليوم» منتصف الليل الشرعي بعد العشاء.
• القضاء: اعرف كم صلاة قضيت هذا الشهر والشهر الماضي. ويضع تقويم «السجلّ» علامة على الأيام التي قضيت فيها.
• «إرسال ملاحظاتك» يفتح لوحة الملاحظات الجديدة.
```

Turkish:

```
• Bugün ekranı yatsıdan sonra şer’î gece yarısını gösteriyor.
• Kaza: bu ay ve geçen ay kaç namaz kaza ettiğini gör. Geçmiş takvimi kaza kıldığın günleri işaretliyor.
• "Geri bildirim gönder" yeni geri bildirim sayfamızı açıyor.
```

Urdu:

```
• «آج» کی اسکرین عشاء کے بعد شرعی آدھی رات دکھاتی ہے۔
• قضا: دیکھیں کہ اس مہینے اور پچھلے مہینے آپ نے کتنی قضا نمازیں پڑھیں۔ «ریکارڈ» کا کیلنڈر ان دنوں پر نشان لگاتا ہے جب آپ نے قضا پڑھی۔
• «رائے بھیجیں» ہمارا نیا فیڈبیک صفحہ کھولتا ہے۔
```

### App Store — What's New (1.7.3)

```
• The widget countdown looks the same before and after you pray, so minutes and seconds are always in the same place. After you pray, it is quieter.
```

Arabic:

```
• عدّاد الأداة على الشاشة يظهر بالشكل نفسه قبل الصلاة وبعدها، فتبقى الدقائق والثواني في مكانها دائمًا. بعد الصلاة يصبح أهدأ.
```

Turkish:

```
• Widget'taki geri sayım namazdan önce ve sonra aynı görünüyor; dakika ve saniye hep aynı yerde. Namazdan sonra daha sade duruyor.
```

Urdu:

```
• وجٹ کی الٹی گنتی نماز سے پہلے اور بعد ایک جیسی دکھتی ہے، اس لیے منٹ اور سیکنڈ ہمیشہ اپنی جگہ رہتے ہیں۔ نماز کے بعد یہ ہلکی دکھتی ہے۔
```

### App Store — What's New (1.7.2)

```
• Today is ready as soon as the app opens.
• Marking several prayers in a row stays smooth.
• History no longer changes a moment after you open it.
• Widgets update with less work, so the app stays smooth.
```

Arabic:

```
• شاشة اليوم جاهزة فور فتح التطبيق.
• تسجيل عدة صلوات متتالية يبقى سلسًا.
• صفحة السجلّ لم تعد تتغيّر بعد لحظة من فتحها.
• تتحدّث الأدوات على الشاشة بجهد أقل، فيبقى التطبيق سلسًا.
```

Turkish:

```
• Bugün ekranı, uygulama açılır açılmaz hazır.
• Birkaç namazı art arda işaretlemek akıcı kalıyor.
• Geçmiş ekranı, açtıktan bir an sonra artık değişmiyor.
• Widget'lar daha az işle güncelleniyor, uygulama akıcı kalıyor.
```

Urdu:

```
• آج کا صفحہ ایپ کھلتے ہی تیار ہوتا ہے۔
• کئی نمازیں ایک کے بعد ایک درج کرنا اب بھی ہموار رہتا ہے۔
• تاریخ کا صفحہ کھلنے کے ایک لمحے بعد اب نہیں بدلتا۔
• وجٹ اب کم محنت سے اپ ڈیٹ ہوتے ہیں، اس لیے ایپ ہموار رہتی ہے۔
```

### App Store — What's New (1.7.1)

> The first iOS release since 1.4.4, so it also carries what 1.5.0 and 1.6.0 brought.

```
• Simple Prayer is now in Urdu, set in Nastaliq.
• Asr follows your country: Hanafi in Pakistan, India, Bangladesh and Afghanistan. You can change it in Settings.
• Choose how you mark prayers. Simple: one tap marks a prayer as prayed. Detailed: prayed, prayed late or missed. You can change it any time in Settings.
• Marking a prayer is quicker, with one crisp click.
• The Now widget always counts down to something. After sunrise it counts to Dhuhr, or to Jumu'ah on Fridays. Once you mark a prayer, it counts quietly to the next one. It no longer counts below zero, and its text fits when your text size is large.
• The app is now open source. The link is in Settings › About.
• Travel mode is gone for now. Your prayer log is not changed.
```

Arabic:

```
• التطبيق متوفر الآن بالأردية، بخط النستعليق.
• وقت العصر يتبع بلدك: على المذهب الحنفي في باكستان والهند وبنغلاديش وأفغانستان. ويمكنك تغييره من الإعدادات.
• اختر طريقة تسجيل صلواتك. البسيطة: لمسة واحدة تسجّل الصلاة على أنها صُلِّيت. المفصّلة: صُلِّيت، أو صُلِّيت متأخّرةً، أو فاتت. ويمكنك تغييرها متى شئت من الإعدادات.
• تسجيل الصلاة أسرع، بنقرة واحدة واضحة.
• أداة «الآن» تعدّ دائمًا إلى شيء. بعد الشروق تعدّ إلى الظهر، وإلى الجمعة يوم الجمعة. وبعد أن تسجّل صلاة، تعدّ بهدوء إلى الصلاة التالية. ولم تعد تعدّ إلى ما دون الصفر، ويتّسع نصّها حين يكون حجم الخط كبيرًا.
• شيفرة التطبيق مفتوحة المصدر الآن. الرابط في الإعدادات › عن التطبيق.
• أُزيل وضع السفر حاليًا. سجلّ صلواتك لم يتغيّر.
```

Turkish:

```
• Uygulama artık Urduca da var, nestalik yazıyla.
• İkindi vakti ülkene uyar: Pakistan, Hindistan, Bangladeş ve Afganistan'da Hanefî. Ayarlar'dan değiştirebilirsin.
• Namazları nasıl işaretleyeceğini seç. Basit: tek dokunuş namazı kılındı olarak işaretler. Ayrıntılı: kılındı, geç kılındı ya da kaçırıldı. İstediğin zaman Ayarlar'dan değiştirebilirsin.
• Namaz işaretlemek daha hızlı, tek ve net bir tıkla.
• Şimdi widget'ı her zaman bir şeye geri sayıyor. Güneş doğduktan sonra Öğle'ye, cuma günleri Cuma'ya sayıyor. Bir namazı işaretleyince bir sonrakine sakin bir şekilde sayıyor. Artık sıfırın altına inmiyor ve yazı boyutun büyük olduğunda metni sığıyor.
• Uygulama artık açık kaynak. Bağlantı Ayarlar › Hakkında'da.
• Yolculuk modu şimdilik kaldırıldı. Namaz kaydın değişmedi.
```

Urdu:

```
• Simple Prayer اب اردو میں بھی ہے، نستعلیق میں۔
• عصر کا وقت اب آپ کے ملک کے مطابق ہے: پاکستان، ہندوستان، بنگلہ دیش اور افغانستان میں حنفی۔ آپ اسے ترتیبات میں بدل سکتے ہیں۔
• چنیں کہ نمازیں کیسے درج کریں۔ سادہ: ایک بار دبانے سے نماز پڑھی ہوئی درج ہو جاتی ہے۔ تفصیلی: پڑھ لی، دیر سے پڑھی، یا چھوٹ گئی۔ آپ اسے جب چاہیں ترتیبات میں بدل سکتے ہیں۔
• نماز درج کرنا اب زیادہ تیز ہے، ایک صاف سی آواز کے ساتھ۔
• ہوم اسکرین کا وجٹ اب ہمیشہ کسی نہ کسی وقت کی الٹی گنتی دکھاتا ہے۔ طلوعِ آفتاب کے بعد ظہر تک، اور جمعہ کو جمعہ کی نماز تک۔ نماز درج کرنے کے بعد یہ خاموشی سے اگلی نماز تک گنتی کرتا ہے۔ یہ اب صفر سے نیچے نہیں جاتا، اور بڑے فونٹ میں بھی اس کا متن پورا آتا ہے۔
• ایپ کا کوڈ اب اوپن سورس ہے۔ لنک ترتیبات › ایپ کے بارے میں ہے۔
• سفر موڈ فی الحال ہٹا دیا گیا ہے۔ آپ کی نمازوں کا ریکارڈ نہیں بدلا۔
```

### App Store — What's New (1.6.0)

> 1.5.0 was bumped and tagged but never built; 1.6.0 ships its changes too.

```
Choose how you mark prayers. Simple: one tap marks a prayer as prayed. Detailed: prayed, prayed late or missed. You can change it any time in Settings.

The Now widget always counts down to something. After sunrise it counts to Dhuhr, or to Jumaa on Fridays. Once you mark a prayer, it counts quietly to the next one. The widget no longer counts below zero, and its text fits when your text size is large.

Taps answer at once. Today moves to the new day at Fajr. Your buddy's prayers arrive faster.
```

Arabic:

```
اختر طريقة تسجيل صلواتك. البسيطة: لمسة واحدة تسجّل الصلاة على أنها صُلِّيت. المفصّلة: صُلِّيت، أو صُلِّيت متأخّرةً، أو فاتت. ويمكنك تغييرها متى شئت من الإعدادات.

أداة «الآن» تعدّ دائمًا إلى شيء. بعد الشروق تعدّ إلى الظهر، وإلى الجمعة يوم الجمعة. وبعد أن تسجّل صلاة، تعدّ بهدوء إلى الصلاة التالية. ولم تعد الأداة تعدّ إلى ما دون الصفر، ويتّسع نصّها حين يكون حجم الخط كبيرًا.

يستجيب التطبيق لنقراتك فورًا. وتنتقل صفحة اليوم إلى اليوم الجديد عند الفجر. وتصل صلوات رفيقك أسرع.
```

Turkish:

```
Namazları nasıl işaretleyeceğini seç. Basit: tek dokunuş namazı kılındı olarak işaretler. Ayrıntılı: kılındı, geç kılındı ya da kaçırıldı. İstediğin zaman Ayarlar'dan değiştirebilirsin.

Şimdi widget'ı her zaman bir şeye geri sayıyor. Güneş doğduktan sonra Öğle'ye, cuma günleri Cuma'ya sayıyor. Bir namazı işaretleyince bir sonrakine sakin bir şekilde sayıyor. Widget artık sıfırın altına inmiyor ve yazı boyutun büyük olduğunda metni sığıyor.

Dokunuşlar hemen yanıt veriyor. Bugün ekranı sabah namazı vaktinde yeni güne geçiyor. Arkadaşının namazları daha hızlı ulaşıyor.
```

### App Store — What's New (1.5.0)

```
The app now answers your taps at once. The seal opens as soon as you tap it, and a prayer you mark shows as marked right away. A day in History opens faster.
```

Arabic:

```
يستجيب التطبيق الآن لنقراتك فورًا. يُفتح الختم بمجرد أن تنقر عليه، وتظهر الصلاة التي تعلّمها مباشرة. ويُفتح اليوم في السجلّ أسرع من قبل.
```

Turkish:

```
Uygulama artık dokunuşlarına hemen yanıt veriyor. Mühür dokunduğun anda açılıyor ve işaretlediğin namaz hemen işaretli görünüyor. Geçmiş'te bir gün artık daha hızlı açılıyor.
```

### App Store — What's New (1.4.4)

> 1.4.3 was bumped and tagged but never built; 1.4.4 ships its changes plus D185–D186.

```
The medium Next prayer widget now uses its full height: a larger countdown, a larger mark button, and today's five prayers at the top. The paper behind the app is a little lighter.
```

Arabic:

```
أداة «الصلاة القادمة» المتوسطة تستعمل الآن ارتفاعها كله: عدّ تنازلي أكبر، وزر تعليم أكبر، وصلوات اليوم الخمس في الأعلى. وخلفية الورق في التطبيق أخفّ قليلًا.
```

Turkish:

```
Orta boy Sıradaki namaz widget'ı artık tüm yüksekliğini kullanıyor: daha büyük bir geri sayım, daha büyük bir işaretleme düğmesi ve en üstte bugünün beş namazı. Uygulamanın arkasındaki kâğıt dokusu biraz daha hafif.
```

### App Store — What's New (1.4.2)

```
The History tab has a new look. It opens on your streak, with this week drawn as a ring beside it. The month has its own bar under the calendar, and every number in your record is now a bar as well as a figure, so you can read how things are going at a glance. Switching months is smooth again. There is also a new one-row home screen widget: the next prayer, the countdown, your buddies and the mark button, across the full width of the screen.
```

Arabic:

```
صفحة السجل بشكل جديد. تفتح على تتابعك، ومعه حلقة تُظهر هذا الأسبوع. للشهر شريطه الخاص تحت التقويم، وكل رقم في سجلك أصبح شريطًا إلى جانب العدد، لتقرأ كيف تسير الأمور بنظرة واحدة. التنقّل بين الشهور أصبح سلسًا من جديد. وهناك أداة جديدة للشاشة الرئيسية بسطر واحد: الصلاة القادمة والعدّ التنازلي ورفاقك وزر التعليم، بعرض الشاشة كله.
```

Turkish:

```
Geçmiş sekmesi yenilendi. Serinle açılır, yanında bu haftayı gösteren bir halka vardır. Takvimin altında ayın kendi çubuğu bulunur ve kayıttaki her sayı artık rakamın yanında bir çubuk olarak da görünür; böylece gidişatı bir bakışta okursun. Aylar arasında geçiş yeniden akıcı. Ayrıca tek satırlık yeni bir ana ekran widget'ı var: sıradaki namaz, geri sayım, arkadaşların ve işaretleme düğmesi, ekranın tüm genişliğinde.
```

### App Store — What's New (1.4.0)

```
• Prayer buddies. Pair with someone you choose and see on today's screen that they prayed, while they see the same about you.
• They never see a prayer you missed or one you have not marked yet. No history, no streak, no score.
• Off until you turn it on in Settings, and either of you can end it at any time.
• The Qibla screen tells you when the phone is face down and the compass cannot be read the right way round.
```

Single-paragraph form:

```
Prayer buddies: pair with someone you choose — a partner, a sibling, a friend — and see on today's screen that they prayed, while they see the same about you. They never see a prayer you missed or one you have not marked yet, and there is no history, no streak and no score. It is off until you turn it on in Settings, and either of you can end it at any time. The Qibla screen also tells you now when the phone is face down and the compass cannot be read the right way round.
```

### App Store — What's New (1.3.1)

```
• Opens faster and answers your tap at once.
• No buzz when a scroll starts on a prayer.
• Reminders now arrive even in a Focus mode or with Scheduled Summary on. You can turn that off for this app in Settings.
• Reminders keep going even if you do not open the app for days.
• The compass is right when the iPad is on its side or upside down.
• Apple Watch: the qibla is one turn of the crown up from the Today screen.
```

Single-paragraph form (owner's ask, 2026-09-15):

```
The app opens faster and answers your tap at once, and a scroll that starts on a prayer no longer buzzes. Reminders now arrive even in a Focus mode or with Scheduled Summary on (you can turn that off for this app in Settings), and they keep going even if you do not open the app for days. The compass is right when the iPad is on its side or upside down. On Apple Watch, the qibla is now one turn of the crown up from the Today screen.
```

### App Store — What's New (1.3)

```
• Opens faster and answers your tap at once.
• No buzz when a scroll starts on a prayer.
• Reminders now arrive even in a Focus mode or with Scheduled Summary on. You can turn that off for this app in Settings.
• Reminders keep going even if you do not open the app for days.
• The compass is right when the iPad is on its side or upside down.
```

### App Store — What's New (1.1)

```
Simple Prayer now lives beyond the app:
• Home Screen widgets with a live countdown — mark a prayer right from the widget
• An Apple Watch app and watch-face complications: today's prayers, one-tap marking, and the Qibla on your wrist
• A Live Activity keeps the current prayer on the Lock Screen, the mark button on it
• Travel mode understands shortened and joined prayers
• Excused days can end by themselves — set them for as long as you need
• A two-pane layout for iPad
• The compass no longer cares how you hold the phone
```

### Google Play — title, short description

```
Simple Prayer: Times & Qibla
```
```
Prayer times, azan, Qibla, salah tracker. Iftar and suhoor in Ramadan. No ads.
```

### Google Play — description

Identical to the App Store description except two sections; paste this full version:

```
Simple Prayer shows your five daily prayer times, points you to the Qibla, and records a prayer with one tap. In Ramadan it also shows when iftar is and when suhoor ends. Every feature is free. No ads, no account, and your log stays on your phone unless you add a prayer buddy.

Ramadan
Today's screen shows when iftar is, and at night when suhoor ends. Tap once to mark a day you fasted, and once for Taraweeh. A fast you do not mark is never called missed. History adds up the days you fasted, and the fasts to make up after illness, travel or menstruation. The home screen widgets show these times too. It all goes away by itself after the last fast, and you can turn it off in Settings.

Prayer times
Times are calculated on your phone, so the app works with no internet at all. It picks the method used in your country: Diyanet, ISNA, Umm al-Qura, Egyptian, Karachi, Moonsighting Committee, Jafari and others. You can change it, and you can shift any prayer by a few minutes to match your mosque. Choose Hanafi or Shafi Asr. Move the Hijri date if it reads a day out.

Reminders
Each prayer can have three. The adhan as its time comes in. An earlier one to help you wake for Fajr. A last call before the time runs out. Each can be silent, a simple tone, or the adhan itself, with four recitations to choose from. Press and hold a reminder and you can record the prayer from the notification, without opening the app.

Tracking
When you pray, tap the prayer. That is all it takes. A past prayer takes one more tap: prayed, prayed late, or missed. No day is ever locked, so you can open one in History and change it.

The app does not scold you. Keep a streak if you want one; missing a single prayer does not always end it. During menstruation and after childbirth, excused days mark nothing as missed and ask nothing of you. If you have prayers to make up, the qada counter goes down as you pray them and shows the day you will be finished.

If you only want times and the Qibla, nothing here will ever ask you to log a prayer.

Qibla
The compass shows the Kaaba on its dial and tells you which way to turn: "38° to the left." You do not have to hold the phone flat. The compass notices how you hold it and stays steady.

Prayer buddies (optional)
Pair with someone in your family, or with a friend. You see on today's screen that they prayed, and they see the same about you. The point is to encourage each other.

They never see a prayer you missed, or one you have not marked yet. There is no feed, no ranking, no score. It stays off until you turn it on, and either of you can end it whenever you want.

On your home screen, in your notifications and on your wrist
Home screen widgets carry a live countdown, and you can mark a prayer straight from the widget. An optional always-on notification keeps the current and next prayer in your shade, with the "I prayed" button on it. The Wear OS app has today's prayers, one-tap marking and the Qibla, and holds two weeks of times for when your phone is not nearby. There is a tile, complications, and our own watch face, Manuscript. Manuscript is a separate free download: search Google Play for Manuscript Simple Prayer. When your phone is away, the watch can sound the azan itself.

Our pledge
No ads, ever. No account. No analytics. Your prayer record stays on your phone, and your approximate location only goes to your phone's own map service, to name your city. If you add a prayer buddy, the prayers you mark travel to their phone through a small relay of ours. It deletes each one as soon as their phone has it, and keeps no name, no location and no history. If the app crashes, an anonymous report helps us fix it, and you can switch that off in Settings. If the app helps you, there is an optional tip jar in Settings.

Open source
The app and its relay are open source. Anyone can read the code.

Simple Prayer is in English, Arabic, Turkish and Urdu.
```

> **Play Console tip:** the release-notes field takes all languages at once in its tagged form —
> `<en-US>…</en-US><ar>…</ar><tr-TR>…</tr-TR>` — 500 characters per language. Keep them
> short: six one-line bullets, about 300 characters, is what the owner settled on for 1.3.

### Google Play — What's New (1.6.0)

> 1.5.0 was never built; these notes cover it too.

```
• Choose how you mark prayers: Simple (one tap) or Detailed (prayed, late, missed). Change it any time in Settings.
• The widget always counts down: to Dhuhr after sunrise (Jumaa on Fridays), and quietly to the next prayer once you mark one.
• The widget no longer counts below zero, and its text fits at large text sizes.
• Taps answer at once. Today moves to the new day at Fajr.
• Your buddy's prayers arrive faster and show as a banner.
```

Arabic:

```
• اختر طريقة تسجيل الصلوات: البسيطة (لمسة واحدة) أو المفصّلة (صُلِّيت، متأخّرة، فاتت). غيّرها متى شئت من الإعدادات.
• الأداة تعدّ دائمًا: إلى الظهر بعد الشروق (والجمعة يوم الجمعة)، وبهدوء إلى الصلاة التالية بعد أن تسجّل صلاة.
• لم تعد الأداة تعدّ إلى ما دون الصفر، ويتّسع نصّها مع الخط الكبير.
• يستجيب التطبيق لنقراتك فورًا، وتنتقل صفحة اليوم إلى اليوم الجديد عند الفجر.
• تصل صلوات رفيقك أسرع، وتظهر في شريط إشعار.
```

Turkish:

```
• Namazları nasıl işaretleyeceğini seç: Basit (tek dokunuş) ya da Ayrıntılı (kılındı, geç, kaçırıldı). Ayarlar'dan değiştirebilirsin.
• Widget hep geri sayıyor: güneş doğunca Öğle'ye (cuma günü Cuma'ya), bir namazı işaretleyince sakince sonrakine.
• Widget artık sıfırın altına inmiyor; metni büyük yazı boyutunda da sığıyor.
• Dokunuşlar hemen yanıt veriyor. Bugün ekranı sabah namazında yeni güne geçiyor.
• Arkadaşının namazları daha hızlı ulaşıyor ve bildirim şeridinde görünüyor.
```

### Google Play — What's New (1.5.0)

```
• The seal opens as soon as you tap it, and a prayer you mark shows at once.
• A day in History opens faster.
```

Arabic:

```
• يُفتح الختم بمجرد أن تنقر عليه، وتظهر الصلاة التي تعلّمها مباشرة.
• يُفتح اليوم في السجلّ أسرع من قبل.
```

Turkish:

```
• Mühür dokunduğun anda açılıyor; işaretlediğin namaz hemen görünüyor.
• Geçmiş'te bir gün daha hızlı açılıyor.
```

### Google Play — What's New (1.4.4)

```
• The one-row widget is clearer: a much bigger countdown and a bigger button to mark the prayer.
• The paper behind the app is a little lighter.
```

Arabic:

```
• الأداة ذات السطر الواحد أوضح: عدّ تنازلي أكبر بكثير، وزر أكبر لتعليم الصلاة.
• خلفية الورق في التطبيق أخفّ قليلًا.
```

Turkish:

```
• Tek satırlık widget daha net: çok daha büyük bir geri sayım ve namazı işaretlemek için daha büyük bir düğme.
• Uygulamanın arkasındaki kâğıt dokusu biraz daha hafif.
```

### Google Play — What's New (1.4.2)

```
• The History tab is redesigned: your streak and this week's ring at the top, the month with its own bar, and every number drawn as a bar.
• Switching months in the calendar is smooth now.
• A new one-row home screen widget: the next prayer, the countdown, your buddies and the mark button, the full width of the screen.
```

Arabic:

```
• تصميم جديد لصفحة السجل: تتابعك وحلقة هذا الأسبوع في الأعلى، والشهر مع شريطه الخاص، وكل رقم مرسوم شريطًا.
• التنقّل بين الشهور في التقويم أصبح سلسًا.
• أداة جديدة للشاشة الرئيسية بسطر واحد: الصلاة القادمة والعدّ التنازلي ورفاقك وزر التعليم، بعرض الشاشة كله.
```

Turkish:

```
• Geçmiş sekmesi yeniden tasarlandı: serin ve bu haftanın halkası en üstte, ayın kendi çubuğu ve her sayı bir çubuk olarak.
• Takvimde aylar arasında geçiş artık akıcı.
• Tek satırlık yeni ana ekran widget'ı: sıradaki namaz, geri sayım, arkadaşların ve işaretleme düğmesi, ekranın tüm genişliğinde.
```

### Google Play — What's New (1.4.1)

```
• Prayer buddies: pair with someone you choose and see on today's screen that they prayed, while they see the same about you. Off until you turn it on.
• Inviting happens in one sheet, and you see the moment they accept.
• Notifications say who prayed what: "Leen prayed Dhuhr". The name never leaves your phone.
• Marking a prayer from the home screen widget tells your buddies straight away.
• Bigger buddy badges. Settings reorganised.
• Fixed a crash when switching between Arabic and English.
```

Arabic:

```
• رفاق الصلاة: اربط تطبيقك بشخص تختاره لترى في شاشة اليوم أنه صلّى، ويرى هو الشيء نفسه عنك. الميزة متوقفة حتى تشغّلها من الإعدادات.
• الدعوة تتم في نافذة واحدة، وترى لحظة قبولها.
• الإشعار يقول من صلّى وماذا: «صلّى لين الظهر». الاسم لا يغادر هاتفك أبدًا.
• تعليم الصلاة من أداة الشاشة الرئيسية يخبر رفاقك فورًا.
• شارات الرفاق أكبر. الإعدادات مرتّبة حسب ما جئت لتفعله.
• إصلاح انهيار عند التبديل بين العربية والإنجليزية.
```

Turkish:

```
• Namaz arkadaşları: seçtiğin biriyle eşleş; bugün ekranında onun namazını kıldığını gör, o da senin hakkında aynısını görsün. Sen açana kadar kapalı.
• Davet tek bir sayfada olur ve kabul ettiği anı görürsün.
• Bildirimler kimin ne kıldığını söyler: "Leen Öğle namazını kıldı". Ad telefonundan hiç çıkmaz.
• Widget'tan namazı işaretlemek arkadaşlarına hemen haber verir.
• Arkadaş rozetleri daha büyük. Ayarlar yeniden düzenlendi.
• Arapça–İngilizce geçişindeki çökme düzeltildi.
```

### Google Play — What's New (1.4.0)

```
• Prayer buddies. Pair with someone you choose and see on today's screen that they prayed, while they see the same about you.
• They never see a prayer you missed or one you have not marked yet. No history, no streak, no score.
• Off until you turn it on in Settings, and either of you can end it at any time.
• The Qibla screen tells you when the phone is face down and the compass cannot be read the right way round.
```

### Google Play — What's New (1.3.1)

```
• Opens and responds faster.
• No buzz when a scroll starts on a prayer.
• Compass right with the phone held upright.
• Reminders arrive on time and clear themselves when the next prayer starts.
• Reminders keep going even if you do not open the app for days.
• Wear OS: black background, clearer text, and the prayer button always on the first screen.
```

### Google Play — What's New (1.3)

```
• Opens and responds faster.
• No buzz when a scroll starts on a prayer.
• Compass right with the phone held upright.
• Reminders arrive on time and clear themselves when the next prayer starts.
• Reminders keep going even if you do not open the app for days.
• Wear OS: clearer text on small watches.
```

### Google Play — What's New (1.1)

```
Simple Prayer now lives beyond the app:
• Home screen widgets with a live countdown — mark a prayer right from the widget
• A Wear OS app, a tile, complications — and our own watch face, Manuscript
• The optional always-on notification carries the "I prayed" button
• Travel mode understands shortened and joined prayers
• Excused days can end by themselves — set them for as long as you need
• A two-pane layout for tablets and foldables
• The compass no longer cares how you hold the phone
```

---

## Türkçe

### App Store — ad, alt başlık, tanıtım metni

```
Namaz Vakitleri, Kıble, Kaza
```
```
Ramazan, İftar, Sahur, Ezan
```
```
Ramazan’da iftar vaktini ve sahurun ne zaman bittiğini gör. Orucunu tek dokunuşla işaretle. Namaz vakitleri ve kıble her zaman burada. Reklam yok, hesap yok.
```

### App Store — açıklama

```
Simple Prayer doğru namaz vakitlerini gösterir, namazlarını takip etmene yardım eder ve kıbleyi bulur. Ramazan’da iftar vaktini ve sahurun ne zaman bittiğini de gösterir. Ücretsizdir; reklam da hesap da yoktur. Namaz arkadaşı eklemezsen namaz kaydın telefonunda kalır.

Ramazan
Bugünün ekranı iftar vaktini, gece de sahurun ne zaman bittiğini gösterir. Tuttuğun orucu tek dokunuşla işaretlersin, teravihi de öyle. İşaretlemediğin bir oruç asla kaçırıldı diye yazılmaz. Geçmiş, tuttuğun oruçları ve hastalık, yolculuk ya da adet yüzünden kazaya kalanları sayar. Bu vakitler ana ekran widget'larında ve saat uygulamasında da var. Son oruçtan sonra hepsi kendiliğinden kalkar. İstemezsen Ayarlar'dan kapatırsın.

Namaz vakitleri
Vakitler telefonunda hesaplanır, bu yüzden uygulama internetsiz çalışır. Hesaplama yöntemi ülkene göre kendiliğinden seçilir: Diyanet, ISNA, Ümmü'l-Kurâ, Mısır, Karaçi, Hilal Gözlem Komitesi, Caferî ve diğerleri. İstediğin zaman değiştirebilirsin. Her namazı camine uysun diye dakika dakika ayarlayabilir, ikindi için Hanefî ya da Şâfiî usulünü seçebilir, hicri tarihi düzeltebilirsin.

Hatırlatmalar
Her namazın üç hatırlatması olabilir: vakit girince ezan, vakitten önce bir uyandırma (çoğu kişi sabah namazı için kullanıyor) ve vakit çıkmadan sessiz bir son hatırlatma. Her biri sessiz, sade bir ses ya da ezan olabilir; birkaç okuyuş arasından seçersin. Bildirimi basılı tutarsan namazı oradan, uygulamayı açmadan kaydedebilirsin.

Takip
Namazını kıldığında dokun, kaydedilsin. Geçmiş bir namaz bir dokunuş daha ister: kılındı, geç kılındı ya da kaçırıldı. Her şeyi sonradan Geçmiş'te değiştirebilirsin. İstersen günlük seri tutarsın.

Uygulama seni hiç azarlamaz. Adet ya da lohusalık günlerinde özel günler modunu açarsın: hiçbir şey kaçırıldı yazmaz, hiçbir hatırlatma gelmez. İstersen gün sayısını seçersin, süre bitince mod kendiliğinden kapanır. Kaza namazın varsa sayaç sen kıldıkça azalır ve bitireceğin günü gösterir.

Takip her yerde isteğe bağlıdır. Yalnızca vakitler ve kıble istiyorsan, hiçbir şey senden kayıt istemez.

Namaz arkadaşları (isteğe bağlı)
Ailenden biriyle ya da bir arkadaşınla eşleşebilirsin. Bugünün ekranında onun namazını kıldığını görürsün. O da seninkini görür. Amaç birbirinizi yüreklendirmek. Kaçırdığın ya da henüz işaretlemediğin bir namazı asla görmez; akış yok, sıralama yok, puan yok. Sen açana kadar kapalıdır ve ikinizden biri istediği an bitirebilir.

Kıble
Pusula Kâbe'yi kadranında gösterir ve ne tarafa döneceğini söyler: "38° sola dön." Telefonu düz tutman gerekmez: nasıl tuttuğunu fark eder ve doğru kalır.

Ana ekranında, kilit ekranında ve bileğinde
Ana ekran widget'larında canlı geri sayım var; namazı doğrudan widget'tan işaretleyebilirsin. Kilit ekranı widget'ları ve StandBy sonraki namazı gösterir: yalnızca vakitler, kaydın sana özel kalır. Canlı Etkinlik, vakti giren namazı kilit ekranında tutar; işaretleme düğmesi üstündedir. Apple Watch uygulamasında günün namazları, tek dokunuşla işaretleme ve kıble var; telefon yanında olmasa da iki haftalık vakti hazır tutar. Kadran komplikasyonları geri sayımı saatinin yüzüne taşır. iPad'de uygulama iki paneli yan yana gösterir.

Sözümüz
Reklam yok, hiçbir zaman. Hesap yok. Analiz yok. Namaz kaydın telefonunda kalır; yaklaşık konumun yalnızca şehrinin adını bulmak için telefonunun kendi harita servisine gider. Bir namaz arkadaşı eklersen, işaretlediğin namazlar bize ait küçük bir aktarıcı üzerinden onun telefonuna gider; aktarıcı her birini telefonu aldığı anda siler ve isim, konum ya da geçmiş tutmaz. Uygulama çökerse kimliksiz bir çökme raporu düzeltmemize yardım eder; bunu Ayarlar'dan kapatabilirsin. Uygulama işine yaradıysa Ayarlar'da isteğe bağlı bir bahşiş kavanozu var.

Açık kaynak
Uygulamanın ve aktarıcının kodu herkese açıktır. Herkes kodu okuyabilir.

Simple Prayer Türkçe, Arapça, Urduca ve İngilizce destekler.
```

### App Store — Yenilikler (1.4.0)

```
• Namaz arkadaşları. Seçtiğin biriyle eşleş; bugünün ekranında onun namazını kıldığını gör, o da seninkini görsün.
• Kaçırdığın ya da henüz işaretlemediğin bir namazı asla görmez. Geçmiş yok, seri yok, puan yok.
• Sen Ayarlar'dan açana kadar kapalı; ikinizden biri istediği an bitirebilir.
• Kıble ekranı, telefon yüzü aşağı bakarken pusulanın doğru okunamayacağını söyler.
```

Tek paragraf hâli:

```
Namaz arkadaşları: seçtiğin biriyle — eşinle, kardeşinle, bir arkadaşınla — eşleş ve bugünün ekranında onun namazını kıldığını gör; o da seninkini görsün. Kaçırdığın ya da henüz işaretlemediğin bir namazı asla görmez; geçmiş yok, seri yok, puan yok. Sen Ayarlar'dan açana kadar kapalıdır ve ikinizden biri istediği an bitirebilir. Ayrıca Kıble ekranı artık telefon yüzü aşağı bakarken pusulanın doğru okunamayacağını söylüyor.
```

### App Store — Yenilikler (1.3.1)

```
• Daha hızlı açılıyor ve karşılık veriyor.
• Kaydırma bir namazın üstünde başlayınca titreşim yok.
• Hatırlatmalar artık Odak modunda ve Planlanmış Özet açıkken de geliyor. Ayarlar'dan bu uygulama için kapatılabilir.
• Uygulama günlerce açılmasa da hatırlatmalar sürüyor.
• iPad yan veya ters dururken pusula doğru.
• Apple Watch: kıble, Bugün ekranından tacı bir kez yukarı çevirince açılıyor.
```

Tek paragraf hâli (sahibin isteği, 2026-09-15):

```
Uygulama daha hızlı açılıyor ve dokunuşa hemen karşılık veriyor; bir namazın üstünde başlayan kaydırma artık titreşim vermiyor. Hatırlatmalar artık Odak modunda ve Planlanmış Özet açıkken de geliyor (Ayarlar'dan bu uygulama için kapatılabilir) ve uygulama günlerce açılmasa da sürüyor. iPad yan veya ters dururken pusula doğru. Apple Watch'ta kıble artık Bugün ekranından tacı bir kez yukarı çevirince açılıyor.
```

### App Store — Yenilikler (1.3)

```
• Daha hızlı açılıyor ve karşılık veriyor.
• Kaydırma bir namazın üstünde başlayınca titreşim yok.
• Hatırlatmalar artık Odak modunda ve Planlanmış Özet açıkken de geliyor. Ayarlar'dan bu uygulama için kapatılabilir.
• Uygulama günlerce açılmasa da hatırlatmalar sürüyor.
• iPad yan veya ters dururken pusula doğru.
```

### App Store — Yenilikler (1.1)

```
Simple Prayer artık uygulamanın dışında da yaşıyor:
• Canlı geri sayımlı ana ekran widget'ları — namazı widget'tan işaretle
• Apple Watch uygulaması ve kadran komplikasyonları: günün namazları, tek dokunuşla işaretleme ve bileğinde kıble
• Canlı Etkinlik vakti giren namazı kilit ekranında tutuyor, işaretleme düğmesi üstünde
• Yolculuk modu kısaltmayı ve cem etmeyi anlıyor
• Özel günler kendiliğinden bitebiliyor — dilediğin kadar gün seç
• iPad için çift panelli görünüm
• Pusula artık telefonu nasıl tuttuğuna aldırmıyor
```

### Google Play — başlık, kısa açıklama

```
Namaz Vakitleri, Kıble, Kaza
```
```
Namaz vakitleri, ezan, kıble. Ramazan’da iftar ve sahur vakitleri. Reklamsız.
```

### Google Play — açıklama

App Store açıklamasıyla iki bölüm dışında aynı; bu tam sürümü yapıştır:

```
Simple Prayer doğru namaz vakitlerini gösterir, namazlarını takip etmene yardım eder ve kıbleyi bulur. Ramazan’da iftar vaktini ve sahurun ne zaman bittiğini de gösterir. Ücretsizdir; reklam da hesap da yoktur. Namaz arkadaşı eklemezsen namaz kaydın telefonunda kalır.

Ramazan
Bugünün ekranı iftar vaktini, gece de sahurun ne zaman bittiğini gösterir. Tuttuğun orucu tek dokunuşla işaretlersin, teravihi de öyle. İşaretlemediğin bir oruç asla kaçırıldı diye yazılmaz. Geçmiş, tuttuğun oruçları ve hastalık, yolculuk ya da adet yüzünden kazaya kalanları sayar. Bu vakitler ana ekran widget'larında da var. Son oruçtan sonra hepsi kendiliğinden kalkar. İstemezsen Ayarlar'dan kapatırsın.

Namaz vakitleri
Vakitler telefonunda hesaplanır, bu yüzden uygulama internetsiz çalışır. Hesaplama yöntemi ülkene göre kendiliğinden seçilir: Diyanet, ISNA, Ümmü'l-Kurâ, Mısır, Karaçi, Hilal Gözlem Komitesi, Caferî ve diğerleri. İstediğin zaman değiştirebilirsin. Her namazı camine uysun diye dakika dakika ayarlayabilir, ikindi için Hanefî ya da Şâfiî usulünü seçebilir, hicri tarihi düzeltebilirsin.

Hatırlatmalar
Her namazın üç hatırlatması olabilir: vakit girince ezan, vakitten önce bir uyandırma (çoğu kişi sabah namazı için kullanıyor) ve vakit çıkmadan sessiz bir son hatırlatma. Her biri sessiz, sade bir ses ya da ezan olabilir; birkaç okuyuş arasından seçersin. Bildirimin üzerinde "Kıldım" düğmesi var: namaz, uygulamayı açmadan kaydedilir.

Takip
Namazını kıldığında dokun, kaydedilsin. Geçmiş bir namaz bir dokunuş daha ister: kılındı, geç kılındı ya da kaçırıldı. Her şeyi sonradan Geçmiş'te değiştirebilirsin. İstersen günlük seri tutarsın.

Uygulama seni hiç azarlamaz. Adet ya da lohusalık günlerinde özel günler modunu açarsın: hiçbir şey kaçırıldı yazmaz, hiçbir hatırlatma gelmez. İstersen gün sayısını seçersin, süre bitince mod kendiliğinden kapanır. Kaza namazın varsa sayaç sen kıldıkça azalır ve bitireceğin günü gösterir.

Takip her yerde isteğe bağlıdır. Yalnızca vakitler ve kıble istiyorsan, hiçbir şey senden kayıt istemez.

Namaz arkadaşları (isteğe bağlı)
Ailenden biriyle ya da bir arkadaşınla eşleşebilirsin. Bugünün ekranında onun namazını kıldığını görürsün. O da seninkini görür. Amaç birbirinizi yüreklendirmek. Kaçırdığın ya da henüz işaretlemediğin bir namazı asla görmez; akış yok, sıralama yok, puan yok. Sen açana kadar kapalıdır ve ikinizden biri istediği an bitirebilir.

Kıble
Pusula Kâbe'yi kadranında gösterir ve ne tarafa döneceğini söyler: "38° sola dön." Telefonu düz tutman gerekmez: nasıl tuttuğunu fark eder ve doğru kalır.

Ana ekranında, bildirimlerinde ve bileğinde
Ana ekran widget'larında canlı geri sayım var; namazı doğrudan widget'tan işaretleyebilirsin. İsteğe bağlı kalıcı bildirim, o anki ve sonraki namazı bildirim alanında tutar; "Kıldım" düğmesi üstündedir. Wear OS uygulamasında günün namazları, tek dokunuşla işaretleme ve kıble var; telefon yanında olmasa da iki haftalık vakti hazır tutar. Bir kart, komplikasyonlar ve kendi kadranımız Manuscript de var. Manuscript ayrı ve ücretsiz bir indirmedir. Google Play'de Manuscript Simple Prayer diye arayabilirsin. Telefon uzaktayken ezanı saat kendisi okuyabilir.

Sözümüz
Reklam yok, hiçbir zaman. Hesap yok. Analiz yok. Namaz kaydın telefonunda kalır; yaklaşık konumun yalnızca şehrinin adını bulmak için telefonunun kendi harita servisine gider. Bir namaz arkadaşı eklersen, işaretlediğin namazlar bize ait küçük bir aktarıcı üzerinden onun telefonuna gider; aktarıcı her birini telefonu aldığı anda siler ve isim, konum ya da geçmiş tutmaz. Uygulama çökerse kimliksiz bir çökme raporu düzeltmemize yardım eder; bunu Ayarlar'dan kapatabilirsin. Uygulama işine yaradıysa Ayarlar'da isteğe bağlı bir bahşiş kavanozu var.

Açık kaynak
Uygulamanın ve aktarıcının kodu herkese açıktır. Herkes kodu okuyabilir.

Simple Prayer Türkçe, Arapça, Urduca ve İngilizce destekler.
```

### Google Play — Yenilikler (1.4.0)

```
• Namaz arkadaşları. Seçtiğin biriyle eşleş; bugünün ekranında onun namazını kıldığını gör, o da seninkini görsün.
• Kaçırdığın ya da henüz işaretlemediğin bir namazı asla görmez. Geçmiş yok, seri yok, puan yok.
• Sen Ayarlar'dan açana kadar kapalı; ikinizden biri istediği an bitirebilir.
• Kıble ekranı, telefon yüzü aşağı bakarken pusulanın doğru okunamayacağını söyler.
```

### Google Play — Yenilikler (1.3.1)

```
• Daha hızlı açılıyor ve karşılık veriyor.
• Kaydırma bir namazın üstünde başlayınca titreşim yok.
• Telefon dik tutulunca pusula doğru.
• Hatırlatmalar zamanında geliyor, sonraki vakit girince kendiliğinden kalkıyor.
• Uygulama günlerce açılmasa da hatırlatmalar sürüyor.
• Wear OS: siyah arka plan, daha okunaklı yazı ve namaz düğmesi hep ilk ekranda.
```

### Google Play — Yenilikler (1.3)

```
• Daha hızlı açılıyor ve karşılık veriyor.
• Kaydırma bir namazın üstünde başlayınca titreşim yok.
• Telefon dik tutulunca pusula doğru.
• Hatırlatmalar zamanında geliyor, sonraki vakit girince kendiliğinden kalkıyor.
• Uygulama günlerce açılmasa da hatırlatmalar sürüyor.
• Wear OS: küçük saatlerde daha okunaklı yazı.
```

### Google Play — Yenilikler (1.1)

```
Simple Prayer artık uygulamanın dışında da yaşıyor:
• Canlı geri sayımlı ana ekran widget'ları — namazı widget'tan işaretle
• Wear OS uygulaması, kart, komplikasyonlar — ve kendi kadranımız Manuscript
• İsteğe bağlı kalıcı bildirimin üstünde artık "Kıldım" düğmesi var
• Yolculuk modu kısaltmayı ve cem etmeyi anlıyor
• Özel günler kendiliğinden bitebiliyor — dilediğin kadar gün seç
• Tabletler ve katlanabilirler için çift panelli görünüm
• Pusula artık telefonu nasıl tuttuğuna aldırmıyor
```

---

## العربية

### App Store — الاسم، العنوان الفرعي، النص الترويجي

```
مواقيت الصلاة، قبلة وقضاء
```
```
رمضان، الإفطار والسحور، أذان
```
```
في رمضان، اعرف وقت الإفطار ووقت نهاية السحور، وسجّل صيام يومك بنقرة واحدة. مواقيت الصلاة والقبلة طوال السنة. كل الميزات مجانية، بلا إعلانات وبلا حساب.
```

### App Store — الوصف

```
يعرض «مواقيت الصلاة» مواقيت دقيقة، ويعينك على متابعة صلاتك، ويدلّك على القبلة. وفي رمضان يعرض أيضًا وقت الإفطار ووقت نهاية السحور. مجاني، بلا إعلانات وبلا حساب، وسجل صلاتك يبقى على هاتفك ما لم تُضف رفيقًا للصلاة.

رمضان
تعرض شاشة اليوم وقت الإفطار، وفي الليل وقت نهاية السحور. نقرة واحدة تسجّل صيام يومك، ونقرة أخرى تسجّل التراويح. واليوم الذي لا تسجّله لا يُكتب أبدًا أنه فات. ويجمع السجلّ أيام صيامك، وما عليك قضاؤه بعد مرض أو سفر أو حيض. ويظهر الوقتان أيضًا في أدوات الشاشة الرئيسية وفي تطبيق الساعة. يختفي كل هذا من تلقاء نفسه بعد آخر يوم صيام، ويمكنك إيقافه من الإعدادات.

المواقيت
تُحسب المواقيت على هاتفك، فيعمل التطبيق دون إنترنت. تُختار طريقة الحساب تلقائيًا حسب بلدك: أم القرى، المصرية، رابطة العالم الإسلامي، كراتشي، لجنة رؤية الهلال، الجعفري وغيرها. ويمكنك تغييرها متى شئت، وضبط كل صلاة بالدقيقة لتوافق مسجدك، واختيار مذهبك في وقت العصر، وتعديل التاريخ الهجري.

التذكيرات
لكل صلاة ثلاثة تذكيرات إن أردتها: الأذان عند دخول الوقت، وتذكير مبكر قبله (يستعمله كثيرون للفجر)، وتنبيه أخير هادئ قبل خروج الوقت. كل تذكير يكون صامتًا أو بصوت بسيط أو بالأذان، مع أكثر من قراءة تختار بينها. وإن ضغطت على الإشعار ضغطة مطوّلة سجّلت الصلاة من مكانك، دون فتح التطبيق.

المتابعة
حين تصلي، انقر على الصلاة فتُسجَّل. الصلاة الماضية تحتاج نقرة أخرى: صُلِّيت، أو صُلِّيت متأخرة، أو فاتت. وكل شيء قابل للتعديل لاحقًا من السجل. هناك تتابع يومي إن أحببته، وتقويم لأيامك، وإحصاءات صادقة.

التطبيق لا يلومك أبدًا. في أيام العذر الشرعي شغّلي وضع العذر: لا يُحتسب شيء فائتًا، ولا يصلك تذكير، وينتهي الوضع من تلقاء نفسه بعد المدة التي تختارينها. وإن كان عليك فوائت، فعدّاد القضاء يتناقص كلما قضيت صلاة ويريك يوم انتهائك. أو ضع العدد جانبًا وابدأ من جديد.

المتابعة اختيارية في كل مكان. إن أردت المواقيت والقبلة فقط، فلن يطلب منك شيء أن تسجّل صلاة.

رفاق الصلاة (اختياري)
الصلاة أيسر حين تعلم أن غيرك يصلّي أيضًا. يمكنك الارتباط بشخص واحد أو بعدة أشخاص من أهلك وأصدقائك: زوجك، أخاك، أمك أو أباك، ابنك أو ابنتك، صديقًا لك. فترى في شاشة اليوم أنه صلّى، ويرى هو ذلك عنك. والغاية أن يشجّع كلٌّ منكما الآخر، وهذا كل ما يفعله. لا يرى أبدًا صلاة فاتتك ولا صلاة لم تسجّلها بعد، ولا يوجد أي تسلسل أو ترتيب أو نقاط. وهو مغلق حتى تشغّله، ويستطيع أيٌّ منكما إنهاءه في أي وقت.

القبلة
تعرض البوصلة الكعبة على قرصها وتقول لك بوضوح إلى أين تستدير: «استدر 38° إلى اليسار». ثم تؤكد لك بلا لبس أنك صرت مستقبل القبلة. الاتجاه محسوب من الشمال الحقيقي بحسب موقعك، لا من الشمال المغناطيسي وحده. وخلافًا لأكثر تطبيقات الصلاة، لا يلزمك إمساك الهاتف مبسوطًا: يلاحظ التطبيق كيف تمسكه ويبقى ثابتًا ودقيقًا على كل حال.

على شاشتك الرئيسية وشاشة القفل ومعصمك
أدوات الشاشة الرئيسية تحمل عدًّا تنازليًا حيًّا، وتستطيع تسجيل الصلاة من الأداة نفسها. أدوات شاشة القفل ووضع StandBy تعرض الصلاة التالية: المواقيت فقط، وسجلك يبقى خاصًا بك. «النشاط المباشر» يُبقي الصلاة الحاضرة على شاشة القفل وزر التسجيل عليها. تطبيق Apple Watch فيه صلوات اليوم والتسجيل بنقرة والقبلة، ويحفظ مواقيت أسبوعين ليبقى صحيحًا وهاتفك بعيد؛ والمعلومات الحية تضع العدّ التنازلي على واجهة ساعتك. وعلى iPad يستفيد التطبيق من المساحة بواجهة من لوحين.

وعدنا لك
بلا إعلانات أبدًا. بلا حساب. بلا تحليلات. سجل صلاتك يبقى على هاتفك، وموقعك التقريبي لا يذهب إلا إلى خدمة الخرائط في هاتفك نفسه ليعرف اسم مدينتك. وإن أضفت رفيق صلاة، فإن الصلوات التي تسجّلها تصل إلى هاتفه عبر خادم وسيط صغير لنا، يحذف كل إشارة فور وصولها إليه، ولا يحتفظ باسم ولا موقع ولا تاريخ. وإن تعطّل التطبيق، يساعدنا تقرير عطل مجهول الهوية على إصلاحه، ويمكنك إيقافه من الإعدادات. وإن نفعك التطبيق، ففي الإعدادات إكرامية اختيارية.

مفتوح المصدر
شيفرة التطبيق والخادم الوسيط منشورة للجميع. يستطيع أي شخص أن يقرأها ليعرف بنفسه ما يفعلانه، أو أن يبني نسخته من التطبيق بنفسه.

يدعم «مواقيت الصلاة» العربية والتركية والأردية والإنجليزية.
```

### App Store — ما الجديد (1.4.0)

```
• رفاق الصلاة. ارتبط بمن تختار، فترى في شاشة اليوم أنه صلّى، ويرى هو ذلك عنك.
• لا يرى أبدًا صلاة فاتتك ولا صلاة لم تسجّلها بعد. بلا تاريخ، بلا تسلسل، بلا نقاط.
• مغلق حتى تشغّله من الإعدادات، ويستطيع أيٌّ منكما إنهاءه في أي وقت.
• وتنبّهك شاشة القبلة حين يكون وجه الهاتف إلى الأسفل، حيث لا تُقرأ البوصلة على وجهها الصحيح.
```

صيغة الفقرة الواحدة:

```
رفاق الصلاة: ارتبط بمن تختار — زوجك، أخاك، صديقًا لك — فترى في شاشة اليوم أنه صلّى، ويرى هو ذلك عنك. لا يرى أبدًا صلاة فاتتك ولا صلاة لم تسجّلها بعد، ولا يوجد تاريخ ولا تسلسل ولا نقاط. وهو مغلق حتى تشغّله من الإعدادات، ويستطيع أيٌّ منكما إنهاءه في أي وقت. كما تنبّهك شاشة القبلة الآن حين يكون وجه الهاتف إلى الأسفل، حيث لا تُقرأ البوصلة على وجهها الصحيح.
```

### App Store — ما الجديد (1.3.1)

```
• يفتح ويستجيب أسرع.
• لا اهتزاز عند بدء التمرير فوق زر الصلاة.
• التذكيرات تصل الآن حتى في وضع التركيز أو مع الملخص المجدول. ويمكن إيقاف ذلك لهذا التطبيق من الإعدادات.
• تستمر التذكيرات حتى لو لم يُفتح التطبيق لأيام.
• البوصلة صحيحة على iPad وهو على جانبه أو مقلوب.
• Apple Watch: القبلة على بُعد لفّة واحدة للتاج إلى الأعلى من شاشة اليوم.
```

صيغة الفقرة الواحدة (طلب المالك، 2026-09-15):

```
يفتح التطبيق أسرع ويستجيب للمسة فورًا، ولم يعد التمرير الذي يبدأ فوق زر الصلاة يهتز. تصل التذكيرات الآن حتى في وضع التركيز أو مع الملخص المجدول (ويمكن إيقاف ذلك لهذا التطبيق من الإعدادات)، وتستمر حتى لو لم يُفتح التطبيق لأيام. البوصلة صحيحة على iPad وهو على جانبه أو مقلوب. وعلى Apple Watch صارت القبلة على بُعد لفّة واحدة للتاج إلى الأعلى من شاشة اليوم.
```

### App Store — ما الجديد (1.3)

```
• يفتح ويستجيب أسرع.
• لا اهتزاز عند بدء التمرير فوق زر الصلاة.
• التذكيرات تصل الآن حتى في وضع التركيز أو مع الملخص المجدول. ويمكن إيقاف ذلك لهذا التطبيق من الإعدادات.
• تستمر التذكيرات حتى لو لم يُفتح التطبيق لأيام.
• البوصلة صحيحة على iPad وهو على جانبه أو مقلوب.
```

### App Store — ما الجديد (1.1)

```
صار «مواقيت الصلاة» يعيش خارج التطبيق أيضًا:
• أدوات للشاشة الرئيسية بعدّ تنازلي حي — سجّل الصلاة من الأداة نفسها
• تطبيق Apple Watch ومعلومات حية للواجهة: صلوات اليوم، تسجيل بنقرة، والقبلة على معصمك
• «النشاط المباشر» يُبقي الصلاة الحاضرة على شاشة القفل، وزر التسجيل عليها
• وضع السفر يفهم القصر والجمع
• أيام العذر تنتهي من تلقاء نفسها — حدديها بالمدة التي تشائين
• واجهة من لوحين للـ iPad
• البوصلة لم تعد تبالي كيف تمسك هاتفك
```

### Google Play — العنوان، الوصف المختصر

```
مواقيت الصلاة، قبلة وقضاء
```
```
مواقيت الصلاة والأذان والقبلة، ووقت الإفطار والسحور في رمضان. بلا إعلانات.
```

### Google Play — الوصف

مطابق لوصف App Store عدا قسمين؛ الصق هذه النسخة الكاملة:

```
يعرض «مواقيت الصلاة» مواقيت دقيقة، ويعينك على متابعة صلاتك، ويدلّك على القبلة. وفي رمضان يعرض أيضًا وقت الإفطار ووقت نهاية السحور. مجاني، بلا إعلانات وبلا حساب، وسجل صلاتك يبقى على هاتفك ما لم تُضف رفيقًا للصلاة.

رمضان
تعرض شاشة اليوم وقت الإفطار، وفي الليل وقت نهاية السحور. نقرة واحدة تسجّل صيام يومك، ونقرة أخرى تسجّل التراويح. واليوم الذي لا تسجّله لا يُكتب أبدًا أنه فات. ويجمع السجلّ أيام صيامك، وما عليك قضاؤه بعد مرض أو سفر أو حيض. ويظهر الوقتان أيضًا في أدوات الشاشة الرئيسية. يختفي كل هذا من تلقاء نفسه بعد آخر يوم صيام، ويمكنك إيقافه من الإعدادات.

المواقيت
تُحسب المواقيت على هاتفك، فيعمل التطبيق دون إنترنت. تُختار طريقة الحساب تلقائيًا حسب بلدك: أم القرى، المصرية، رابطة العالم الإسلامي، كراتشي، لجنة رؤية الهلال، الجعفري وغيرها. ويمكنك تغييرها متى شئت، وضبط كل صلاة بالدقيقة لتوافق مسجدك، واختيار مذهبك في وقت العصر، وتعديل التاريخ الهجري.

التذكيرات
لكل صلاة ثلاثة تذكيرات إن أردتها: الأذان عند دخول الوقت، وتذكير مبكر قبله (يستعمله كثيرون للفجر)، وتنبيه أخير هادئ قبل خروج الوقت. كل تذكير يكون صامتًا أو بصوت بسيط أو بالأذان، مع أكثر من قراءة تختار بينها. وعلى الإشعار نفسه زر «صَلَّيْتُ»، فتُسجَّل الصلاة دون فتح التطبيق.

المتابعة
حين تصلي، انقر على الصلاة فتُسجَّل. الصلاة الماضية تحتاج نقرة أخرى: صُلِّيت، أو صُلِّيت متأخرة، أو فاتت. وكل شيء قابل للتعديل لاحقًا من السجل. هناك تتابع يومي إن أحببته، وتقويم لأيامك، وإحصاءات صادقة.

التطبيق لا يلومك أبدًا. في أيام العذر الشرعي شغّلي وضع العذر: لا يُحتسب شيء فائتًا، ولا يصلك تذكير، وينتهي الوضع من تلقاء نفسه بعد المدة التي تختارينها. وإن كان عليك فوائت، فعدّاد القضاء يتناقص كلما قضيت صلاة ويريك يوم انتهائك. أو ضع العدد جانبًا وابدأ من جديد.

المتابعة اختيارية في كل مكان. إن أردت المواقيت والقبلة فقط، فلن يطلب منك شيء أن تسجّل صلاة.

رفاق الصلاة (اختياري)
الصلاة أيسر حين تعلم أن غيرك يصلّي أيضًا. يمكنك الارتباط بشخص واحد أو بعدة أشخاص من أهلك وأصدقائك: زوجك، أخاك، أمك أو أباك، ابنك أو ابنتك، صديقًا لك. فترى في شاشة اليوم أنه صلّى، ويرى هو ذلك عنك. والغاية أن يشجّع كلٌّ منكما الآخر، وهذا كل ما يفعله. لا يرى أبدًا صلاة فاتتك ولا صلاة لم تسجّلها بعد، ولا يوجد أي تسلسل أو ترتيب أو نقاط. وهو مغلق حتى تشغّله، ويستطيع أيٌّ منكما إنهاءه في أي وقت.

القبلة
تعرض البوصلة الكعبة على قرصها وتقول لك بوضوح إلى أين تستدير: «استدر 38° إلى اليسار». ثم تؤكد لك بلا لبس أنك صرت مستقبل القبلة. الاتجاه محسوب من الشمال الحقيقي بحسب موقعك، لا من الشمال المغناطيسي وحده. وخلافًا لأكثر تطبيقات الصلاة، لا يلزمك إمساك الهاتف مبسوطًا: يلاحظ التطبيق كيف تمسكه ويبقى ثابتًا ودقيقًا على كل حال.

على شاشتك الرئيسية وفي إشعاراتك وعلى معصمك
تطبيقات الشاشة الرئيسية المصغّرة تحمل عدًّا تنازليًا حيًّا، وتستطيع تسجيل الصلاة من الأداة نفسها. إشعار دائم اختياري يُبقي الصلاة الحاضرة والتالية أمامك، وزر «صَلَّيْتُ» عليه. تطبيق Wear OS فيه صلوات اليوم والتسجيل بنقرة والقبلة، ويحفظ مواقيت أسبوعين ليبقى صحيحًا وهاتفك بعيد؛ وهناك بطاقة على بُعد سحبة من واجهة الساعة، ومعلومات حية لأي واجهة، وواجهة ساعة من صنعنا اسمها Manuscript تعرض الصلاة التالية بعدّ تنازلي حي، وهي تنزيل مجاني منفصل: ابحث في Google Play عن Manuscript Simple Prayer. وحين يبعد هاتفك ترفع الساعة الأذان بنفسها، ولا تكرره أبدًا والهاتف قريب. وعلى الأجهزة اللوحية والقابلة للطي يستفيد التطبيق من المساحة بواجهة من لوحين.

وعدنا لك
بلا إعلانات أبدًا. بلا حساب. بلا تحليلات. سجل صلاتك يبقى على هاتفك، وموقعك التقريبي لا يذهب إلا إلى خدمة الخرائط في هاتفك نفسه ليعرف اسم مدينتك. وإن أضفت رفيق صلاة، فإن الصلوات التي تسجّلها تصل إلى هاتفه عبر خادم وسيط صغير لنا، يحذف كل إشارة فور وصولها إليه، ولا يحتفظ باسم ولا موقع ولا تاريخ. وإن تعطّل التطبيق، يساعدنا تقرير عطل مجهول الهوية على إصلاحه، ويمكنك إيقافه من الإعدادات. وإن نفعك التطبيق، ففي الإعدادات إكرامية اختيارية.

مفتوح المصدر
شيفرة التطبيق والخادم الوسيط منشورة للجميع. يستطيع أي شخص أن يقرأها ليعرف بنفسه ما يفعلانه، أو أن يبني نسخته من التطبيق بنفسه.

يدعم «مواقيت الصلاة» العربية والتركية والأردية والإنجليزية.
```

### Google Play — ما الجديد (1.4.0)

```
• رفاق الصلاة. ارتبط بمن تختار، فترى في شاشة اليوم أنه صلّى، ويرى هو ذلك عنك.
• لا يرى أبدًا صلاة فاتتك ولا صلاة لم تسجّلها بعد. بلا تاريخ، بلا تسلسل، بلا نقاط.
• مغلق حتى تشغّله من الإعدادات، ويستطيع أيٌّ منكما إنهاءه في أي وقت.
• وتنبّهك شاشة القبلة حين يكون وجه الهاتف إلى الأسفل، حيث لا تُقرأ البوصلة على وجهها الصحيح.
```

### Google Play — ما الجديد (1.3.1)

```
• يفتح ويستجيب أسرع.
• لا اهتزاز عند بدء التمرير فوق زر الصلاة.
• البوصلة صحيحة والهاتف مرفوع.
• التذكيرات تصل في وقتها وتختفي مع دخول وقت الصلاة التالية.
• تستمر التذكيرات حتى لو لم يُفتح التطبيق لأيام.
• Wear OS: خلفية سوداء ونص أوضح، وزر الصلاة دائمًا في الشاشة الأولى.
```

### Google Play — ما الجديد (1.3)

```
• يفتح ويستجيب أسرع.
• لا اهتزاز عند بدء التمرير فوق زر الصلاة.
• البوصلة صحيحة والهاتف مرفوع.
• التذكيرات تصل في وقتها وتختفي مع دخول وقت الصلاة التالية.
• تستمر التذكيرات حتى لو لم يُفتح التطبيق لأيام.
• Wear OS: نص أوضح على الساعات الصغيرة.
```

### Google Play — ما الجديد (1.1)

```
صار «مواقيت الصلاة» يعيش خارج التطبيق أيضًا:
• تطبيقات مصغّرة للشاشة الرئيسية بعدّ تنازلي حي — سجّل الصلاة من الأداة نفسها
• تطبيق Wear OS وبطاقة ومعلومات حية — وواجهة ساعة من صنعنا اسمها «مخطوطة»
• الإشعار الدائم الاختياري صار يحمل زر «صَلَّيْتُ»
• وضع السفر يفهم القصر والجمع
• أيام العذر تنتهي من تلقاء نفسها — حدديها بالمدة التي تشائين
• واجهة من لوحين للأجهزة اللوحية والقابلة للطي
• البوصلة لم تعد تبالي كيف تمسك هاتفك
```

---

## اردو

### App Store — نام، ذیلی عنوان، تشہیری متن

```
Simple Prayer: نماز کے اوقات
```
```
رمضان، سحری، افطار اور اذان
```
```
رمضان میں دیکھیں کہ افطار کب ہے اور سحری کب ختم ہوتی ہے۔ ایک بار دبا کر روزہ درج کریں۔ نماز کے اوقات اور قبلہ سارا سال۔ ہر سہولت مفت ہے۔ نہ اشتہار، نہ اکاؤنٹ۔
```

### App Store — تفصیل

```
Simple Prayer پانچوں نمازوں کے اوقات دکھاتی ہے، قبلہ کی سمت بتاتی ہے، اور ایک بار دبانے سے نماز درج کرتی ہے۔ رمضان میں یہ افطار کا وقت اور سحری ختم ہونے کا وقت بھی دکھاتی ہے۔ ہر سہولت مفت ہے۔ نہ اشتہار، نہ اکاؤنٹ۔ آپ کا ریکارڈ آپ کے فون پر رہتا ہے، جب تک آپ نماز کا کوئی ساتھی شامل نہ کریں۔

رمضان
آج کی اسکرین افطار کا وقت دکھاتی ہے، اور رات کو سحری ختم ہونے کا وقت۔ ایک بار دبا کر روزہ درج کریں، اور ایک بار دبا کر تراویح۔ جو روزہ آپ درج نہ کریں، اسے کبھی چھوٹا ہوا نہیں لکھا جاتا۔ ریکارڈ میں آپ کے رکھے ہوئے روزے گنے جاتے ہیں، اور وہ قضا روزے بھی جو بیماری، سفر یا ماہواری کی وجہ سے باقی ہیں۔ یہ اوقات ہوم اسکرین کے وجٹ اور گھڑی کی ایپ میں بھی نظر آتے ہیں۔ آخری روزے کے بعد یہ سب خود ہٹ جاتا ہے، اور آپ اسے ترتیبات میں بند کر سکتے ہیں۔

نماز کے اوقات
اوقات آپ کے فون پر ہی نکالے جاتے ہیں، اس لیے ایپ انٹرنیٹ کے بغیر بھی چلتی ہے۔ ایپ وہ حساب کا طریقہ خود چنتی ہے جو آپ کے ملک میں رائج ہے: Karachi، ISNA، Umm al-Qura، Diyanet، Egyptian، Moonsighting Committee، Jafari اور دوسرے۔ آپ اسے جب چاہیں بدل سکتے ہیں۔ اپنی مسجد کے مطابق کسی بھی نماز کو چند منٹ آگے پیچھے بھی کر سکتے ہیں۔ عصر کے لیے حنفی یا جمہور چن سکتے ہیں۔ ہجری تاریخ ایک دن آگے یا پیچھے ہو تو اسے ٹھیک کر لیں۔

یاد دہانیاں
ہر نماز کی تین یاد دہانیاں ہو سکتی ہیں۔ وقت شروع ہوتے ہی اذان۔ ایک پہلے والی، جو فجر کے لیے جاگنے میں مدد کرے۔ اور وقت ختم ہونے سے پہلے ایک آخری یاد دہانی۔ ہر ایک خاموش ہو سکتی ہے، سادہ آواز والی، یا چار میں سے کسی ایک اذان کے ساتھ۔ یاد دہانی کو دبا کر رکھیں، تو ایپ کھولے بغیر وہیں سے نماز درج کر سکتے ہیں۔

نمازوں کا اندراج
نماز پڑھ لیں تو اسے دبا دیں۔ بس اتنا ہی۔ کوئی دن کبھی بند نہیں ہوتا، اسے بعد میں بھی بدلا جا سکتا ہے۔

ایپ آپ کو کبھی نہیں ڈانٹتی۔ چاہیں تو لگاتار دنوں کی گنتی رکھیں۔ ماہواری اور نفاس کے دنوں میں مخصوص ایام چالو کریں: کوئی نماز چھوٹی ہوئی نہیں گنی جاتی، اور آپ سے کچھ نہیں مانگا جاتا۔ قضا نمازوں کی گنتی ہر قضا پڑھنے پر کم ہوتی ہے، اور بتاتی ہے کہ کب تک پوری ہوں گی۔

اگر آپ کو صرف اوقات اور قبلہ چاہیے، تو یہاں کوئی چیز کبھی آپ سے نماز درج کرنے کو نہیں کہے گی۔

قبلہ
قطب نما اپنے دائرے پر کعبہ دکھاتا ہے اور بتاتا ہے کہ کس طرف مڑنا ہے: "38° بائیں طرف"۔ فون کو سیدھا لٹانا ضروری نہیں۔ آپ فون جیسے بھی پکڑیں، قطب نما ٹھہرا رہتا ہے۔

نماز کے ساتھی (اختیاری)
گھر کے کسی فرد یا کسی دوست کو ساتھی بنائیں۔ آج کی اسکرین پر آپ دیکھتے ہیں کہ انہوں نے نماز پڑھ لی، اور وہ آپ کے بارے میں یہی دیکھتے ہیں۔ مقصد ایک دوسرے کا حوصلہ بڑھانا ہے۔

وہ کبھی وہ نماز نہیں دیکھتے جو آپ سے چھوٹ گئی، نہ وہ جو آپ نے ابھی درج نہیں کی۔ نہ سرگرمیوں کی کوئی فہرست ہے، نہ درجہ بندی، نہ اسکور۔ جب تک آپ اسے چالو نہ کریں، یہ بند رہتا ہے، اور آپ دونوں میں سے کوئی بھی جب چاہے اسے ختم کر سکتا ہے۔

ہوم اسکرین، لاک اسکرین اور کلائی پر
ہوم اسکرین کے وجٹ پر وقت کی الٹی گنتی چلتی رہتی ہے، اور آپ وجٹ سے ہی نماز درج کر سکتے ہیں۔ لاک اسکرین کے وجٹ اور StandBy اگلی نماز دکھاتے ہیں، صرف اوقات، تاکہ آپ کا ریکارڈ آپ تک رہے۔ Live Activity موجودہ نماز کو درج کرنے کے بٹن کے ساتھ لاک اسکرین پر رکھتی ہے۔ Apple Watch کی ایپ میں آج کی نمازیں، ایک بار دبا کر اندراج اور قبلہ ہے۔ فون پاس نہ ہو تو بھی اس میں دو ہفتوں کے اوقات رہتے ہیں۔ کمپلیکیشنز گھڑی کے چہرے پر الٹی گنتی دکھاتی ہیں۔ iPad پر ایپ دو حصے ساتھ ساتھ دکھاتی ہے۔

ہمارا وعدہ
اشتہار کبھی نہیں۔ کوئی اکاؤنٹ نہیں۔ استعمال کا کوئی تجزیہ نہیں۔ آپ کی نمازوں کا ریکارڈ آپ کے فون پر رہتا ہے۔ آپ کا اندازاً مقام صرف آپ کے فون کی اپنی نقشہ سروس کو جاتا ہے، تاکہ آپ کے شہر کا نام معلوم ہو۔ اگر آپ نماز کا کوئی ساتھی شامل کریں، تو جو نمازیں آپ درج کریں وہ ہمارے ایک چھوٹے سے درمیانی سرور کے ذریعے ان کے فون تک جاتی ہیں۔ ان کے فون پر پہنچتے ہی سرور ہر ایک کو مٹا دیتا ہے، اور نہ کوئی نام رکھتا ہے، نہ مقام، نہ پچھلا ریکارڈ۔ اگر ایپ کریش ہو جائے، تو ایک گمنام رپورٹ ہمیں اسے ٹھیک کرنے میں مدد دیتی ہے، اور آپ اسے ترتیبات میں بند کر سکتے ہیں۔ ایپ کام آئے تو ترتیبات میں اختیاری ٹپ دے سکتے ہیں۔

اوپن سورس
ایپ اور اس کا درمیانی سرور، دونوں اوپن سورس ہیں۔ کوئی بھی ان کا کوڈ پڑھ سکتا ہے۔

Simple Prayer انگریزی، عربی، ترکی اور اردو میں دستیاب ہے۔ اردو متن مصنوعی ذہانت کی مدد سے لکھا گیا ہے۔ غلطی نظر آئے تو ہمیں بتائیں۔
```

### Google Play — عنوان، مختصر تفصیل

```
Simple Prayer: نماز کے اوقات
```
```
نماز کے اوقات، اذان اور قبلہ۔ رمضان میں سحری اور افطار کے اوقات۔ اشتہار نہیں۔
```

### Google Play — تفصیل

App Store کی تفصیل جیسی ہے، سوائے دو حصوں کے۔ یہ پوری تفصیل چسپاں کریں:

```
Simple Prayer پانچوں نمازوں کے اوقات دکھاتی ہے، قبلہ کی سمت بتاتی ہے، اور ایک بار دبانے سے نماز درج کرتی ہے۔ رمضان میں یہ افطار کا وقت اور سحری ختم ہونے کا وقت بھی دکھاتی ہے۔ ہر سہولت مفت ہے۔ نہ اشتہار، نہ اکاؤنٹ۔ آپ کا ریکارڈ آپ کے فون پر رہتا ہے، جب تک آپ نماز کا کوئی ساتھی شامل نہ کریں۔

رمضان
آج کی اسکرین افطار کا وقت دکھاتی ہے، اور رات کو سحری ختم ہونے کا وقت۔ ایک بار دبا کر روزہ درج کریں، اور ایک بار دبا کر تراویح۔ جو روزہ آپ درج نہ کریں، اسے کبھی چھوٹا ہوا نہیں لکھا جاتا۔ ریکارڈ میں آپ کے رکھے ہوئے روزے گنے جاتے ہیں، اور وہ قضا روزے بھی جو بیماری، سفر یا ماہواری کی وجہ سے باقی ہیں۔ یہ اوقات ہوم اسکرین کے وجٹ میں بھی نظر آتے ہیں۔ آخری روزے کے بعد یہ سب خود ہٹ جاتا ہے، اور آپ اسے ترتیبات میں بند کر سکتے ہیں۔

نماز کے اوقات
اوقات آپ کے فون پر ہی نکالے جاتے ہیں، اس لیے ایپ انٹرنیٹ کے بغیر بھی چلتی ہے۔ ایپ وہ حساب کا طریقہ خود چنتی ہے جو آپ کے ملک میں رائج ہے: Karachi، ISNA، Umm al-Qura، Diyanet، Egyptian، Moonsighting Committee، Jafari اور دوسرے۔ آپ اسے جب چاہیں بدل سکتے ہیں۔ اپنی مسجد کے مطابق کسی بھی نماز کو چند منٹ آگے پیچھے بھی کر سکتے ہیں۔ عصر کے لیے حنفی یا جمہور چن سکتے ہیں۔ ہجری تاریخ ایک دن آگے یا پیچھے ہو تو اسے ٹھیک کر لیں۔

یاد دہانیاں
ہر نماز کی تین یاد دہانیاں ہو سکتی ہیں۔ وقت شروع ہوتے ہی اذان۔ ایک پہلے والی، جو فجر کے لیے جاگنے میں مدد کرے۔ اور وقت ختم ہونے سے پہلے ایک آخری یاد دہانی۔ ہر ایک خاموش ہو سکتی ہے، سادہ آواز والی، یا چار میں سے کسی ایک اذان کے ساتھ۔ یاد دہانی پر "میں نے پڑھ لی" دبا کر، ایپ کھولے بغیر نماز درج کریں۔

نمازوں کا اندراج
نماز پڑھ لیں تو اسے دبا دیں۔ بس اتنا ہی۔ کوئی دن کبھی بند نہیں ہوتا، اسے بعد میں بھی بدلا جا سکتا ہے۔

ایپ آپ کو کبھی نہیں ڈانٹتی۔ چاہیں تو لگاتار دنوں کی گنتی رکھیں۔ ماہواری اور نفاس کے دنوں میں مخصوص ایام چالو کریں: کوئی نماز چھوٹی ہوئی نہیں گنی جاتی، اور آپ سے کچھ نہیں مانگا جاتا۔ قضا نمازوں کی گنتی ہر قضا پڑھنے پر کم ہوتی ہے، اور بتاتی ہے کہ کب تک پوری ہوں گی۔

اگر آپ کو صرف اوقات اور قبلہ چاہیے، تو یہاں کوئی چیز کبھی آپ سے نماز درج کرنے کو نہیں کہے گی۔

قبلہ
قطب نما اپنے دائرے پر کعبہ دکھاتا ہے اور بتاتا ہے کہ کس طرف مڑنا ہے: "38° بائیں طرف"۔ فون کو سیدھا لٹانا ضروری نہیں۔ آپ فون جیسے بھی پکڑیں، قطب نما ٹھہرا رہتا ہے۔

نماز کے ساتھی (اختیاری)
گھر کے کسی فرد یا کسی دوست کو ساتھی بنائیں۔ آج کی اسکرین پر آپ دیکھتے ہیں کہ انہوں نے نماز پڑھ لی، اور وہ آپ کے بارے میں یہی دیکھتے ہیں۔ مقصد ایک دوسرے کا حوصلہ بڑھانا ہے۔

وہ کبھی وہ نماز نہیں دیکھتے جو آپ سے چھوٹ گئی، نہ وہ جو آپ نے ابھی درج نہیں کی۔ نہ سرگرمیوں کی کوئی فہرست ہے، نہ درجہ بندی، نہ اسکور۔ جب تک آپ اسے چالو نہ کریں، یہ بند رہتا ہے، اور آپ دونوں میں سے کوئی بھی جب چاہے اسے ختم کر سکتا ہے۔

ہوم اسکرین، اطلاعات اور کلائی پر
ہوم اسکرین کے وجٹ پر وقت کی الٹی گنتی چلتی رہتی ہے، اور آپ وجٹ سے ہی نماز درج کر سکتے ہیں۔ ایک اختیاری مستقل اطلاع موجودہ اور اگلی نماز دکھاتی ہے، "میں نے پڑھ لی" کے بٹن کے ساتھ۔ Wear OS کی ایپ میں آج کی نمازیں، ایک بار دبا کر اندراج اور قبلہ ہے۔ فون پاس نہ ہو تو بھی اس میں دو ہفتوں کے اوقات رہتے ہیں۔ ٹائل اور کمپلیکیشنز بھی ہیں، اور ہمارا اپنا واچ فیس Manuscript، جو اگلی نماز اور الٹی گنتی دکھاتا ہے۔ یہ الگ سے مفت ملتا ہے: Google Play میں Manuscript Simple Prayer تلاش کریں۔ جب فون پاس نہ ہو، تو گھڑی خود اذان سنا سکتی ہے۔

ہمارا وعدہ
اشتہار کبھی نہیں۔ کوئی اکاؤنٹ نہیں۔ استعمال کا کوئی تجزیہ نہیں۔ آپ کی نمازوں کا ریکارڈ آپ کے فون پر رہتا ہے۔ آپ کا اندازاً مقام صرف آپ کے فون کی اپنی نقشہ سروس کو جاتا ہے، تاکہ آپ کے شہر کا نام معلوم ہو۔ اگر آپ نماز کا کوئی ساتھی شامل کریں، تو جو نمازیں آپ درج کریں وہ ہمارے ایک چھوٹے سے درمیانی سرور کے ذریعے ان کے فون تک جاتی ہیں۔ ان کے فون پر پہنچتے ہی سرور ہر ایک کو مٹا دیتا ہے، اور نہ کوئی نام رکھتا ہے، نہ مقام، نہ پچھلا ریکارڈ۔ اگر ایپ کریش ہو جائے، تو ایک گمنام رپورٹ ہمیں اسے ٹھیک کرنے میں مدد دیتی ہے، اور آپ اسے ترتیبات میں بند کر سکتے ہیں۔ ایپ کام آئے تو ترتیبات میں اختیاری ٹپ دے سکتے ہیں۔

اوپن سورس
ایپ اور اس کا درمیانی سرور، دونوں اوپن سورس ہیں۔ کوئی بھی ان کا کوڈ پڑھ سکتا ہے۔

Simple Prayer انگریزی، عربی، ترکی اور اردو میں دستیاب ہے۔ اردو متن مصنوعی ذہانت کی مدد سے لکھا گیا ہے۔ غلطی نظر آئے تو ہمیں بتائیں۔
```

### Google Play — نیا کیا ہے (اگلا ورژن)

```
• Simple Prayer اب اردو میں بھی ہے۔
• عصر کا وقت اب پہلے سے آپ کے ملک کے مطابق ہوتا ہے: پاکستان، ہندوستان، بنگلہ دیش اور افغانستان میں حنفی۔ آپ اسے ترتیبات میں بدل سکتے ہیں۔
```

---

## Google Play — the Manuscript watch face (`app.simpleprayer.face`)

The face cannot work alone. Its prayer line and ring come from the Simple Prayer Wear OS app, and
that app gets its times from the phone app. So every language opens with what to install, and
then the steps. In the watch's own list of faces it is called "Simple Prayer"
(`wear-face/.../strings.xml`), and the steps say so.

The same text is in `fastlane/metadata/android-face/<locale>/` and is pushed with:

```sh
fastlane supply --package_name app.simpleprayer.face --json_key fastlane/play_service_account.json \
  --metadata_path fastlane/metadata/android-face --skip_upload_apk true --skip_upload_aab true \
  --skip_upload_images true --skip_upload_screenshots true --skip_upload_changelogs true \
  --track wear:production --version_code <the face's live versionCode, 15 in 2026-11>
```

Without `--track wear:production --version_code`, supply stops with "Could not find release for
version code". Pushed 2026-11-23 (en/ar/tr/ur). The title stays the owner's live one, "Simple
Prayer Watch Face", in every language.

### English (en-US)

Title (30), short description (80):

```
Simple Prayer Watch Face
```
```
The watch face of the Simple Prayer app. Needs the app on phone and watch.
```

Full description:

```
Manuscript is the watch face of the free Simple Prayer app, made to go with it. It needs Simple Prayer on your phone and on your watch. The phone works out the prayer times and sends them to the watch. Without the app, the face shows the time, the Hijri date and the day of the week, but no prayer times.

How to set it up
1. Install Simple Prayer on your Android phone from Google Play.
2. Open it once and go through the first steps.
3. Install Simple Prayer on your watch too. In Google Play on your phone, the Simple Prayer page lets you choose your watch. You can also find it in Google Play on the watch.
4. Then install Manuscript and choose it as your watch face. In the watch's list of faces, it is called Simple Prayer.

If you chose Manuscript before Simple Prayer was on your watch, it keeps showing the day of the week. Remove it from your watch faces and add it again.

What it shows
The time, the Hijri date, and the next prayer with a live countdown. A thin ring fills as the time of the current prayer passes.

It is calm on purpose: warm dark paper, a serif clock, and nothing that flashes. When the screen dims, it keeps only the time and the next prayer.

No ads. No account. Free.
```

### Türkçe (tr-TR)

Title (30), short description (80):

```
Simple Prayer Watch Face
```
```
Simple Prayer uygulamasının kadranı. Uygulama telefonda ve saatte gerekir.
```

Full description:

```
Manuscript, ücretsiz Simple Prayer uygulamasının kadranıdır ve onunla birlikte çalışır. Uygulama hem telefonunda hem saatinde kurulu olmalı. Namaz vakitlerini telefon hesaplar ve saate gönderir. Uygulama olmadan kadran saati, hicri tarihi ve haftanın gününü gösterir, namaz vakitlerini göstermez.

Kurulum
1. Simple Prayer'ı Google Play'den Android telefonuna yükle. Mağazadaki Türkçe adı "Namaz Vakitleri, Kıble, Kaza"dır.
2. Uygulamayı bir kez aç ve ilk adımları tamamla.
3. Simple Prayer'ı saatine de yükle. Telefondaki Google Play'de Simple Prayer sayfasından saatini seçebilirsin. Saatteki Google Play'de de bulabilirsin.
4. Sonra Manuscript'i yükle ve saat kadranı olarak seç. Saatin kadran listesinde adı Simple Prayer'dır.

Manuscript'i, Simple Prayer saatine yüklenmeden önce seçtiysen kadran haftanın gününü göstermeye devam eder. Kadranı saatindeki kadranlardan kaldır ve yeniden ekle.

Neler gösterir
Saati, hicri tarihi, sonraki namazı ve ona kalan süreyi. İnce bir halka, o anki namazın vakti geçtikçe dolar.

Sakin olsun diye böyle yapıldı: sıcak, koyu bir zemin ve yanıp sönen hiçbir şey yok. Ekran kısılınca yalnızca saat ve sonraki namaz kalır.

Reklam yok. Hesap yok. Ücretsiz.
```

### العربية (ar)

Title (30), short description (80):

```
Simple Prayer Watch Face
```
```
واجهة الساعة الخاصة بتطبيق Simple Prayer. تحتاج التطبيق على الهاتف والساعة.
```

Full description:

```
Manuscript هي واجهة الساعة الخاصة بتطبيق Simple Prayer المجاني، صُنعت لتعمل معه. وهي تحتاج التطبيق على هاتفك وعلى ساعتك. الهاتف يحسب مواقيت الصلاة ويرسلها إلى الساعة. ومن دون التطبيق تعرض الواجهة الوقت والتاريخ الهجري واسم اليوم، ولا تعرض مواقيت الصلاة.

طريقة التشغيل
1. ثبّت Simple Prayer على هاتف أندرويد من Google Play. اسمه في المتجر بالعربية «مواقيت الصلاة، قبلة وقضاء».
2. افتحه مرة واحدة وأكمل خطوات البداية.
3. ثبّت Simple Prayer على ساعتك أيضًا. في Google Play على هاتفك تتيح لك صفحة التطبيق اختيار ساعتك. ويمكنك أيضًا أن تجده في Google Play على الساعة.
4. بعد ذلك ثبّت Manuscript واخترها واجهةً لساعتك. اسمها في قائمة الواجهات على الساعة Simple Prayer.

إن اخترت Manuscript قبل أن يصل Simple Prayer إلى ساعتك، فستبقى تعرض اسم اليوم. احذفها من واجهات ساعتك ثم أضفها من جديد.

ماذا تعرض
الوقت، والتاريخ الهجري، والصلاة التالية مع عدّ تنازلي حي. وحلقة رفيعة تمتلئ مع مرور وقت الصلاة الحاضرة.

تصميمها هادئ عن قصد: خلفية داكنة دافئة، ولا شيء يومض. وحين تخفت الشاشة يبقى الوقت والصلاة التالية فقط.

بلا إعلانات. بلا حساب. مجانية.
```

### اردو (ur)

Title (30), short description (80):

```
Simple Prayer Watch Face
```
```
Simple Prayer ایپ کا واچ فیس۔ فون اور گھڑی پر ایپ ضروری ہے۔
```

Full description:

```
Manuscript مفت Simple Prayer ایپ کا واچ فیس ہے، جو اسی کے ساتھ کام کرتا ہے۔ یہ ایپ آپ کے فون اور آپ کی گھڑی، دونوں پر ہونی چاہیے۔ نماز کے اوقات فون نکالتا ہے اور گھڑی کو بھیجتا ہے۔ ایپ کے بغیر یہ واچ فیس وقت، ہجری تاریخ اور ہفتے کا دن دکھاتا ہے، مگر نماز کے اوقات نہیں۔

اسے کیسے چلائیں
1. اپنے Android فون پر Google Play سے Simple Prayer انسٹال کریں۔
2. ایپ ایک بار کھولیں اور شروع کے مراحل پورے کریں۔
3. Simple Prayer اپنی گھڑی پر بھی انسٹال کریں۔ فون کے Google Play میں Simple Prayer کے صفحے پر آپ اپنی گھڑی منتخب کر سکتے ہیں۔ یا گھڑی کے Google Play میں اسے تلاش کریں۔
4. اس کے بعد Manuscript انسٹال کریں اور اسے اپنا واچ فیس منتخب کریں۔ گھڑی پر واچ فیس کی فہرست میں اس کا نام Simple Prayer ہے۔

اگر آپ نے گھڑی پر Simple Prayer آنے سے پہلے Manuscript لگا لیا تھا، تو یہ ہفتے کا دن ہی دکھاتا رہے گا۔ اسے اپنے واچ فیس کی فہرست سے ہٹائیں اور دوبارہ شامل کریں۔

یہ کیا دکھاتا ہے
وقت، ہجری تاریخ، اور اگلی نماز تک کی الٹی گنتی۔ ایک پتلا دائرہ موجودہ نماز کا وقت گزرنے کے ساتھ بھرتا جاتا ہے۔

یہ جان بوجھ کر پرسکون رکھا گیا ہے: گہرا، گرم رنگ، اور کوئی چیز چمکتی نہیں۔ جب اسکرین مدھم ہو تو صرف وقت اور اگلی نماز رہتی ہے۔

اشتہار نہیں۔ اکاؤنٹ نہیں۔ مفت۔

اردو متن مصنوعی ذہانت کی مدد سے لکھا گیا ہے۔
```
