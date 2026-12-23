/* v85: small safe markdown renderer for AI plan / AI draft output (Command Center + Composer).
   Escape HTML first, then convert **bold**, ## / ### headings, - bullets, 1. numbered lists
   and | tables | into clean HTML. No raw HTML from the AI ever reaches the page. */
function lmEscapeHtml85(s){ return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function lmInlineMd85(s){
  var t = lmEscapeHtml85(s);
  t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/(^|[^*\w])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  t = t.replace(/`([^`\n]+)`/g, "<code>$1</code>");
  return t;
}
function lmMdTable85(rows){
  function cells(line){
    var parts = line.split("|").map(function(c){ return c.trim(); });
    if (parts.length && parts[0] === "") parts.shift();
    if (parts.length && parts[parts.length - 1] === "") parts.pop();
    return parts;
  }
  var head = cells(rows[0]);
  var body = [];
  for (var i = 1; i < rows.length; i++){
    if (rows[i].indexOf("-") >= 0 && /^[\s|:\-]+$/.test(rows[i])) continue;
    body.push(cells(rows[i]));
  }
  var h = "<table><thead><tr>" + head.map(function(c){ return "<th>" + lmInlineMd85(c) + "</th>"; }).join("") + "</tr></thead><tbody>";
  h += body.map(function(r){ return "<tr>" + r.map(function(c){ return "<td>" + lmInlineMd85(c) + "</td>"; }).join("") + "</tr>"; }).join("");
  return h + "</tbody></table>";
}
function lmRenderAiMarkdown85(md){
  var lines = String(md == null ? "" : md).replace(/\r\n/g, "\n").split("\n");
  var out = [], items = [], listTag = "", table = [];
  function flushList(){ if (listTag){ out.push("<" + listTag + ">" + items.map(function(it){ return "<li>" + lmInlineMd85(it) + "</li>"; }).join("") + "</" + listTag + ">"); items = []; listTag = ""; } }
  function flushTable(){ if (table.length){ out.push(lmMdTable85(table)); table = []; } }
  lines.forEach(function(raw){
    var line = raw.trim();
    if (line.charAt(0) === "|" && line.indexOf("|", 1) > 0){ flushList(); table.push(line); return; }
    flushTable();
    if (!line){ flushList(); return; }
    var m;
    if ((m = line.match(/^#{1,3}\s+(.*)$/))){ flushList(); out.push(line.indexOf("###") === 0 ? "<h4>" + lmInlineMd85(m[1]) + "</h4>" : "<h3>" + lmInlineMd85(m[1]) + "</h3>"); return; }
    if ((m = line.match(/^\*\*([^*]+)\*\*$/))){ flushList(); out.push("<h4>" + lmInlineMd85(m[1]) + "</h4>"); return; }
    if ((m = line.match(/^[-*\u2022]\s+(.*)$/))){ if (listTag !== "ul"){ flushList(); listTag = "ul"; } items.push(m[1]); return; }
    if ((m = line.match(/^\d+[.)]\s+(.*)$/))){ if (listTag !== "ol"){ flushList(); listTag = "ol"; } items.push(m[1]); return; }
    flushList();
    out.push("<p>" + lmInlineMd85(line) + "</p>");
  });
  flushList(); flushTable();
  return out.join("\n") || "<p></p>";
}
window.renderAiMarkdown = lmRenderAiMarkdown85;
window.LM_renderMarkdown = lmRenderAiMarkdown85;

window.SUPPORT_KB = [
  {
    "id": "start",
    "cat": "Getting Started",
    "kw": [
      "start",
      "begin",
      "first",
      "use",
      "how to use",
      "shuru",
      "start karo"
    ],
    "q": "How do I start using the software?",
    "a": "Sign up on the login page, verify your email, complete your KYC (business details), then open the Dashboard. The User Guide page explains every tab step by step. You can also sign in with your Google account.",
    "q_ur": "سافٹ ویئر استعمال کیسے شروع کروں؟",
    "a_ur": "لاگ ان پیج پر سائن اپ کریں، ای میل ویریفائی کریں، KYC (کاروباری تفصیلات) مکمل کریں، پھر ڈیش بورڈ کھولیں۔ User Guide پیج پر ہر ٹیب کی تفصیل ہے۔ آپ اپنے Google اکاؤنٹ سے بھی سائن ان کر سکتے ہیں۔",
    "q_ar": "كيف أبدأ باستخدام البرنامج؟",
    "a_ar": "سجّل من صفحة تسجيل الدخول، وتحقق من بريدك الإلكتروني، وأكمل KYC (بيانات النشاط التجاري)، ثم افتح Dashboard. صفحة User Guide تشرح كل تبويب خطوة بخطوة. يمكنك أيضًا تسجيل الدخول باستخدام حساب Google الخاص بك.",
    "q_fa": "چگونه استفاده از نرم‌افزار را شروع کنم؟",
    "a_fa": "در صفحه ورود ثبت‌نام کنید، ایمیل خود را تأیید کنید، KYC (مشخصات کسب‌وکار) را کامل کنید، سپس Dashboard را باز کنید. صفحه User Guide هر تب را قدم‌به‌قدم توضیح می‌دهد. همچنین می‌توانید با حساب Google خود وارد شوید.",
    "q_hi": "मैं सॉफ़्टवेयर का उपयोग कैसे शुरू करूँ?",
    "a_hi": "Login पेज पर साइन अप करें, अपना ईमेल सत्यापित करें, अपना KYC (व्यवसाय विवरण) पूरा करें, फिर Dashboard खोलें। User Guide पेज हर टैब को चरण-दर-चरण समझाता है। आप अपने Google खाते से भी साइन इन कर सकते हैं।",
    "q_bn": "আমি কীভাবে সফটওয়্যারটি ব্যবহার শুরু করব?",
    "a_bn": "লগইন পেজে সাইন আপ করুন, আপনার ইমেইল যাচাই করুন, আপনার KYC (ব্যবসার বিবরণ) সম্পূর্ণ করুন, তারপর Dashboard খুলুন। User Guide পেজ প্রতিটি ট্যাব ধাপে ধাপে ব্যাখ্যা করে। আপনি আপনার Google অ্যাকাউন্ট দিয়েও সাইন ইন করতে পারেন।",
    "q_es": "¿Cómo empiezo a usar el software?",
    "a_es": "Regístrese en la página de inicio de sesión, verifique su correo electrónico, complete su KYC (datos del negocio) y luego abra el Dashboard. La página User Guide explica cada pestaña paso a paso. También puedes iniciar sesión con tu cuenta de Google.",
    "q_fr": "Comment commencer à utiliser le logiciel ?",
    "a_fr": "Inscrivez-vous sur la page de connexion, vérifiez votre e-mail, complétez votre KYC (coordonnées de l'entreprise), puis ouvrez le Dashboard. La page User Guide explique chaque onglet étape par étape. Vous pouvez aussi vous connecter avec votre compte Google.",
    "q_pt": "Como começo a usar o software?",
    "a_pt": "Cadastre-se na página de login, verifique seu e-mail, complete seu KYC (dados da empresa) e depois abra o Dashboard. A página User Guide explica cada aba passo a passo. Você também pode entrar com sua conta do Google.",
    "q_tr": "Yazılımı kullanmaya nasıl başlarım?",
    "a_tr": "Giriş sayfasında kaydolun, e-postanızı doğrulayın, KYC'nizi (işletme bilgileri) tamamlayın, ardından Dashboard'u açın. User Guide sayfası her sekmeyi adım adım açıklar. Google hesabınızla da giriş yapabilirsiniz.",
    "q_id": "Bagaimana cara mulai menggunakan perangkat lunak?",
    "a_id": "Daftar di halaman login, verifikasi email Anda, lengkapi KYC Anda (detail bisnis), lalu buka Dashboard. Halaman User Guide menjelaskan setiap tab langkah demi langkah. Anda juga dapat masuk dengan akun Google Anda.",
    "q_zh": "如何开始使用本软件？",
    "a_zh": "在登录页面注册，验证您的邮箱，完善您的KYC（企业资料），然后打开Dashboard。User Guide页面会逐步讲解每个选项卡。 您也可以使用 Google 帐户登录。",
    "q_ru": "Как начать пользоваться программой?",
    "a_ru": "Зарегистрируйтесь на странице входа, подтвердите свой e-mail, заполните KYC (данные бизнеса), затем откройте Dashboard. Страница User Guide объясняет каждую вкладку шаг за шагом. Вы также можете войти с помощью аккаунта Google.",
    "q_de": "Wie fange ich an, die Software zu benutzen?",
    "a_de": "Registrieren Sie sich auf der Anmeldeseite, bestätigen Sie Ihre E-Mail, vervollständigen Sie Ihr KYC (Geschäftsdaten) und öffnen Sie dann das Dashboard. Die Seite User Guide erklärt jede Registerkarte Schritt für Schritt. Sie können sich auch mit Ihrem Google-Konto anmelden.",
    "q_ja": "ソフトウェアを使い始めるにはどうすればよいですか？",
    "a_ja": "ログインページでサインアップし、メールを確認して、KYC（事業情報）を完了してから、Dashboardを開いてください。User Guideページでは各タブをステップごとに説明しています。 Googleアカウントでもサインインできます。"
  },
  {
    "id": "login",
    "cat": "Login & Account",
    "kw": [
      "login",
      "sign in",
      "password",
      "forgot",
      "reset",
      "log in"
    ],
    "q": "I forgot my password. What do I do?",
    "a": "On the login page, tap Forgot Password. You will get a reset link by email. Open it and set a new password.",
    "q_ur": "میں اپنا پاس ورڈ بھول گیا ہوں۔ کیا کروں؟",
    "a_ur": "لاگ ان پیج پر Forgot Password دبائیں۔ ای میل پر ری سیٹ لنک آئے گا۔ اسے کھول کر نیا پاس ورڈ سیٹ کریں۔",
    "q_ar": "نسيت كلمة المرور. ماذا أفعل؟",
    "a_ar": "في صفحة تسجيل الدخول، اضغط Forgot Password. ستصلك رسالة إعادة تعيين عبر البريد الإلكتروني. افتحها وعيّن كلمة مرور جديدة.",
    "q_fa": "رمز عبور را فراموش کرده‌ام. چه کار کنم؟",
    "a_fa": "در صفحه ورود، روی Forgot Password بزنید. یک لینک بازنشانی از طریق ایمیل دریافت می‌کنید. آن را باز کنید و رمز عبور جدید تعیین کنید.",
    "q_hi": "मैं अपना पासवर्ड भूल गया। क्या करूँ?",
    "a_hi": "Login पेज पर Forgot Password दबाएँ। आपको ईमेल से रीसेट लिंक मिलेगा। उसे खोलें और नया पासवर्ड सेट करें।",
    "q_bn": "আমি আমার পাসওয়ার্ড ভুলে গেছি। কী করব?",
    "a_bn": "লগইন পেজে Forgot Password চাপুন। আপনি ইমেইলে একটি রিসেট লিংক পাবেন। সেটি খুলুন এবং একটি নতুন পাসওয়ার্ড সেট করুন।",
    "q_es": "Olvidé mi contraseña. ¿Qué hago?",
    "a_es": "En la página de inicio de sesión, toque Forgot Password. Recibirá un enlace de restablecimiento por correo electrónico. Ábralo y establezca una nueva contraseña.",
    "q_fr": "J'ai oublié mon mot de passe. Que faire ?",
    "a_fr": "Sur la page de connexion, appuyez sur Forgot Password. Vous recevrez un lien de réinitialisation par e-mail. Ouvrez-le et définissez un nouveau mot de passe.",
    "q_pt": "Esqueci minha senha. O que faço?",
    "a_pt": "Na página de login, toque em Forgot Password. Você receberá um link de redefinição por e-mail. Abra-o e defina uma nova senha.",
    "q_tr": "Şifremi unuttum. Ne yapmalıyım?",
    "a_tr": "Giriş sayfasında Forgot Password'a dokunun. E-posta ile bir sıfırlama bağlantısı alacaksınız. Açın ve yeni bir şifre belirleyin.",
    "q_id": "Saya lupa kata sandi. Apa yang harus saya lakukan?",
    "a_id": "Di halaman login, ketuk Forgot Password. Anda akan menerima tautan reset melalui email. Buka tautan itu dan atur kata sandi baru.",
    "q_zh": "我忘记了密码。该怎么办？",
    "a_zh": "在登录页面点击Forgot Password。您将收到一封包含重置链接的电子邮件。打开链接并设置新密码。",
    "q_ru": "Я забыл пароль. Что делать?",
    "a_ru": "На странице входа нажмите Forgot Password. Вы получите ссылку для сброса по e-mail. Откройте её и задайте новый пароль.",
    "q_de": "Ich habe mein Passwort vergessen. Was soll ich tun?",
    "a_de": "Tippen Sie auf der Anmeldeseite auf Forgot Password. Sie erhalten einen Link zum Zurücksetzen per E-Mail. Öffnen Sie ihn und legen Sie ein neues Passwort fest.",
    "q_ja": "パスワードを忘れました。どうすればよいですか？",
    "a_ja": "ログインページでForgot Passwordをタップしてください。メールでリセットリンクが届きます。開いて新しいパスワードを設定してください。"
  },
  {
    "id": "verify",
    "cat": "Login & Account",
    "kw": [
      "verify",
      "verification",
      "email",
      "confirm",
      "code"
    ],
    "q": "How does email verification work?",
    "a": "After sign up, we send a verification link to your email. Click it to verify. Check spam if you do not see it. The link brings you back to the login page.",
    "q_ur": "ای میل ویریفکیشن کیسے کام کرتی ہے؟",
    "a_ur": "سائن اپ کے بعد آپ کی ای میل پر ویریفکیشن لنک بھیجا جاتا ہے۔ اس پر کلک کر کے ویریفائی کریں۔ اگر نظر نہ آئے تو سپیم چیک کریں۔",
    "q_ar": "كيف يعمل التحقق من البريد الإلكتروني؟",
    "a_ar": "بعد التسجيل، نرسل رابط تحقق إلى بريدك الإلكتروني. اضغط عليه للتحقق. تحقق من البريد غير المرغوب فيه إذا لم تجده. يعيدك الرابط إلى صفحة تسجيل الدخول.",
    "q_fa": "تأیید ایمیل چگونه کار می‌کند؟",
    "a_fa": "پس از ثبت‌نام، یک لینک تأیید به ایمیل شما ارسال می‌کنیم. برای تأیید روی آن کلیک کنید. اگر آن را نمی‌بینید، پوشه اسپم را بررسی کنید. لینک شما را به صفحه ورود بازمی‌گرداند.",
    "q_hi": "ईमेल सत्यापन कैसे काम करता है?",
    "a_hi": "साइन अप के बाद, हम आपके ईमेल पर सत्यापन लिंक भेजते हैं। सत्यापित करने के लिए उस पर क्लिक करें। यदि आपको वह नहीं दिखता तो स्पैम जाँचें। लिंक आपको वापस login पेज पर ले आता है।",
    "q_bn": "ইমেইল যাচাইকরণ কীভাবে কাজ করে?",
    "a_bn": "সাইন আপের পর, আমরা আপনার ইমেইলে একটি যাচাইকরণ লিংক পাঠাই। যাচাই করতে সেটিতে ক্লিক করুন। না দেখলে স্প্যাম চেক করুন। লিংকটি আপনাকে লগইন পেজে ফিরিয়ে নিয়ে আসে।",
    "q_es": "¿Cómo funciona la verificación por correo electrónico?",
    "a_es": "Después de registrarse, le enviamos un enlace de verificación a su correo electrónico. Haga clic en él para verificar. Revise el spam si no lo ve. El enlace le devuelve a la página de inicio de sesión.",
    "q_fr": "Comment fonctionne la vérification par e-mail ?",
    "a_fr": "Après l'inscription, nous envoyons un lien de vérification à votre e-mail. Cliquez dessus pour vérifier. Vérifiez les spams si vous ne le voyez pas. Le lien vous ramène à la page de connexion.",
    "q_pt": "Como funciona a verificação de e-mail?",
    "a_pt": "Após o cadastro, enviamos um link de verificação para seu e-mail. Clique nele para verificar. Verifique o spam se não o vir. O link leva você de volta à página de login.",
    "q_tr": "E-posta doğrulaması nasıl çalışır?",
    "a_tr": "Kaydolduktan sonra e-postanıza bir doğrulama bağlantısı göndeririz. Doğrulamak için tıklayın. Görmüyorsanız spam klasörünü kontrol edin. Bağlantı sizi giriş sayfasına geri götürür.",
    "q_id": "Bagaimana cara kerja verifikasi email?",
    "a_id": "Setelah mendaftar, kami mengirim tautan verifikasi ke email Anda. Klik tautan itu untuk memverifikasi. Periksa spam jika Anda tidak melihatnya. Tautan itu membawa Anda kembali ke halaman login.",
    "q_zh": "电子邮件验证如何工作？",
    "a_zh": "注册后，我们会向您的邮箱发送一封验证链接。点击链接进行验证。如果没有看到，请检查垃圾邮件。链接会将您带回登录页面。",
    "q_ru": "Как работает подтверждение e-mail?",
    "a_ru": "После регистрации мы отправляем ссылку подтверждения на ваш e-mail. Нажмите на неё, чтобы подтвердить. Если не видите её, проверьте спам. Ссылка вернёт вас на страницу входа.",
    "q_de": "Wie funktioniert die E-Mail-Verifizierung?",
    "a_de": "Nach der Registrierung senden wir Ihnen einen Verifizierungslink an Ihre E-Mail. Klicken Sie darauf, um zu verifizieren. Prüfen Sie den Spam-Ordner, wenn Sie ihn nicht sehen. Der Link führt Sie zurück zur Anmeldeseite.",
    "q_ja": "メール認証はどのように機能しますか？",
    "a_ja": "サインアップ後、確認リンクをメールでお送りします。クリックして確認してください。見つからない場合は迷惑メールを確認してください。リンクからログインページに戻ります。"
  },
  {
    "id": "kyc",
    "cat": "Login & Account",
    "kw": [
      "kyc",
      "business details",
      "profile",
      "signup",
      "sign up"
    ],
    "q": "What is KYC and what do I fill in?",
    "a": "KYC is your business profile after first login: owner name, business name, business type, country, city, address, WhatsApp number, business size and channels you want to use.",
    "q_ur": "KYC کیا ہے اور اس میں کیا بھرنا ہے؟",
    "a_ur": "KYC پہلی لاگ ان کے بعد آپ کا کاروباری پروفائل ہے: مالک کا نام، کاروبار کا نام، قسم، ملک، شہر، پتہ، واٹس ایپ نمبر، کاروبار کا سائز اور چینلز۔",
    "q_ar": "ما هو KYC وماذا أملأ فيه؟",
    "a_ar": "KYC هو ملف نشاطك التجاري بعد أول تسجيل دخول: اسم المالك، واسم النشاط التجاري، ونوع النشاط التجاري، والبلد، والمدينة، والعنوان، ورقم WhatsApp، وحجم النشاط التجاري، والقنوات التي تريد استخدامها.",
    "q_fa": "KYC چیست و چه چیزی را باید پر کنم؟",
    "a_fa": "KYC مشخصات کسب‌وکار شما پس از اولین ورود است: نام مالک، نام کسب‌وکار، نوع کسب‌وکار، کشور، شهر، آدرس، شماره WhatsApp، اندازه کسب‌وکار و کانال‌هایی که می‌خواهید استفاده کنید.",
    "q_hi": "KYC क्या है और मुझे क्या भरना है?",
    "a_hi": "KYC पहली बार लॉगिन के बाद आपकी व्यवसाय प्रोफ़ाइल है: मालिक का नाम, व्यवसाय का नाम, व्यवसाय का प्रकार, देश, शहर, पता, WhatsApp नंबर, व्यवसाय का आकार और वे चैनल जिनका आप उपयोग करना चाहते हैं।",
    "q_bn": "KYC কী এবং আমাকে কী পূরণ করতে হবে?",
    "a_bn": "KYC হল প্রথম লগইনের পর আপনার ব্যবসার প্রোফাইল: মালিকের নাম, ব্যবসার নাম, ব্যবসার ধরন, দেশ, শহর, ঠিকানা, WhatsApp নম্বর, ব্যবসার আকার এবং আপনি যে চ্যানেলগুলি ব্যবহার করতে চান।",
    "q_es": "¿Qué es KYC y qué debo completar?",
    "a_es": "KYC es su perfil de negocio después del primer inicio de sesión: nombre del propietario, nombre del negocio, tipo de negocio, país, ciudad, dirección, número de WhatsApp, tamaño del negocio y canales que desea usar.",
    "q_fr": "Qu'est-ce que le KYC et que dois-je remplir ?",
    "a_fr": "Le KYC est votre profil d'entreprise après la première connexion : nom du propriétaire, nom de l'entreprise, type d'entreprise, pays, ville, adresse, numéro WhatsApp, taille de l'entreprise et canaux que vous souhaitez utiliser.",
    "q_pt": "O que é KYC e o que devo preencher?",
    "a_pt": "KYC é o seu perfil de empresa após o primeiro login: nome do proprietário, nome da empresa, tipo de empresa, país, cidade, endereço, número de WhatsApp, tamanho da empresa e canais que deseja usar.",
    "q_tr": "KYC nedir ve ne doldurmalıyım?",
    "a_tr": "KYC, ilk girişten sonraki işletme profilinizdir: sahip adı, işletme adı, işletme türü, ülke, şehir, adres, WhatsApp numarası, işletme büyüklüğü ve kullanmak istediğiniz kanallar.",
    "q_id": "Apa itu KYC dan apa yang harus saya isi?",
    "a_id": "KYC adalah profil bisnis Anda setelah login pertama: nama pemilik, nama bisnis, jenis bisnis, negara, kota, alamat, nomor WhatsApp, ukuran bisnis, dan saluran yang ingin Anda gunakan.",
    "q_zh": "什么是KYC，我需要填写什么？",
    "a_zh": "KYC是您首次登录后的企业资料：所有者姓名、企业名称、企业类型、国家、城市、地址、WhatsApp号码、企业规模以及您想使用的渠道。",
    "q_ru": "Что такое KYC и что нужно заполнить?",
    "a_ru": "KYC — это профиль вашего бизнеса после первого входа: имя владельца, название бизнеса, тип бизнеса, страна, город, адрес, номер WhatsApp, размер бизнеса и каналы, которые вы хотите использовать.",
    "q_de": "Was ist KYC und was muss ich ausfüllen?",
    "a_de": "KYC ist Ihr Geschäftsprofil nach der ersten Anmeldung: Name des Inhabers, Firmenname, Geschäftsart, Land, Stadt, Adresse, WhatsApp-Nummer, Unternehmensgröße und Kanäle, die Sie nutzen möchten.",
    "q_ja": "KYCとは何ですか？何を入力すればよいですか？",
    "a_ja": "KYCは初回ログイン後の事業プロフィールです。所有者名、事業名、事業種別、国、都市、住所、WhatsApp番号、事業規模、使用したいチャネルを入力します。"
  },
  {
    "id": "language",
    "cat": "Getting Started",
    "kw": [
      "language",
      "urdu",
      "arabic",
      "translate",
      "zaban",
      "bhasha"
    ],
    "q": "How do I change the language?",
    "a": "Use the language dropdown on the Dashboard. There are 15 languages. You choose once and it applies everywhere, including RTL for Urdu, Arabic and Persian.",
    "q_ur": "زبان کیسے تبدیل کروں؟",
    "a_ur": "ڈیش بورڈ پر language dropdown استعمال کریں۔ 15 زبانیں ہیں۔ ایک بار منتخب کریں، ہر جگہ لاگو ہو جائے گی۔ اردو، عربی اور فارسی میں RTL بھی ہے۔",
    "q_ar": "كيف أغيّر اللغة؟",
    "a_ar": "استخدم قائمة اللغة المنسدلة في Dashboard. هناك 15 languages. تختار مرة واحدة وتُطبَّق في كل مكان، بما في ذلك RTL للغات Urdu وArabic وPersian.",
    "q_fa": "چگونه زبان را تغییر دهم؟",
    "a_fa": "از منوی کشویی زبان در Dashboard استفاده کنید. 15 languages وجود دارد. یک بار انتخاب می‌کنید و همه‌جا اعمال می‌شود، از جمله RTL برای Urdu وArabic وPersian.",
    "q_hi": "मैं भाषा कैसे बदलूँ?",
    "a_hi": "Dashboard पर भाषा ड्रॉपडाउन का उपयोग करें। 15 languages हैं। आप एक बार चुनते हैं और यह हर जगह लागू होती है, जिसमें Urdu, Arabic और Persian के लिए RTL भी शामिल है।",
    "q_bn": "আমি কীভাবে ভাষা পরিবর্তন করব?",
    "a_bn": "Dashboard-এ ভাষার ড্রপডাউন ব্যবহার করুন। 15 languages আছে। আপনি একবার বেছে নেন এবং এটি সর্বত্র প্রযোজ্য হয়, যার মধ্যে Urdu, Arabic এবং Persian-এর জন্য RTL অন্তর্ভুক্ত।",
    "q_es": "¿Cómo cambio el idioma?",
    "a_es": "Use el menú desplegable de idioma en el Dashboard. Hay 15 languages. Elige una vez y se aplica en todas partes, incluido RTL para Urdu, Arabic y Persian.",
    "q_fr": "Comment changer la langue ?",
    "a_fr": "Utilisez le menu déroulant de langue sur le Dashboard. Il y a 15 languages. Vous choisissez une fois et elle s'applique partout, y compris RTL pour Urdu, Arabic et Persian.",
    "q_pt": "Como mudo o idioma?",
    "a_pt": "Use o menu suspenso de idioma no Dashboard. São 15 languages. Você escolhe uma vez e ele se aplica em todos os lugares, incluindo RTL para Urdu, Arabic e Persian.",
    "q_tr": "Dili nasıl değiştiririm?",
    "a_tr": "Dashboard'daki dil açılır menüsünü kullanın. 15 languages vardır. Bir kez seçersiniz ve Urdu, Arabic ve Persian için RTL dahil her yerde uygulanır.",
    "q_id": "Bagaimana cara mengubah bahasa?",
    "a_id": "Gunakan menu tarik-turun bahasa di Dashboard. Ada 15 languages. Anda memilih sekali dan berlaku di mana-mana, termasuk RTL untuk Urdu, Arabic, dan Persian.",
    "q_zh": "如何更改语言？",
    "a_zh": "使用Dashboard上的语言下拉菜单。共有15 languages。您只需选择一次，即可应用到所有地方，包括Urdu、Arabic和Persian的RTL。",
    "q_ru": "Как изменить язык?",
    "a_ru": "Используйте раскрывающийся список языков на Dashboard. Доступно 15 languages. Вы выбираете один раз, и он применяется везде, включая RTL для Urdu, Arabic и Persian.",
    "q_de": "Wie ändere ich die Sprache?",
    "a_de": "Verwenden Sie das Sprach-Dropdown auf dem Dashboard. Es gibt 15 languages. Sie wählen einmal und sie gilt überall, einschließlich RTL für Urdu, Arabic und Persian.",
    "q_ja": "言語を変更するにはどうすればよいですか？",
    "a_ja": "Dashboardの言語ドロップダウンを使用してください。15 languagesがあります。一度選択すると、Urdu、Arabic、PersianのRTLを含め、すべての場所に適用されます。"
  },
  {
    "id": "dashboard",
    "kw": [
      "dashboard",
      "home",
      "main",
      "overview"
    ],
    "cat": "Getting Started",
    "q": "What is on the Dashboard?",
    "a": "Your customers, open pipeline value, follow-ups due today and overdue, open tickets, opt-in count and recent activity. Quick actions open Customers, Pipeline, Tasks and Reports.",
    "q_ur": "ڈیش بورڈ پر کیا ہے؟",
    "a_ur": "آپ کے کسٹمر، کھلی پائپ لائن کی قیمت، آج کے اور تاخیر شدہ فالو اپ، کھلے ٹکٹ، آپٹ اِن تعداد اور حالیہ سرگرمی۔ فوری اقدامات کسٹمر، پائپ لائن، ٹاسک اور رپورٹس کھولتے ہیں۔"
  },
  {
    "id": "contacts_add",
    "cat": "Contacts",
    "kw": [
      "add contact",
      "new contact",
      "contact add"
    ],
    "q": "How do I add a contact?",
    "a": "Open Contacts and use the add form: name, phone, email, city and tags. Tick opt-in only for contacts who agreed to receive your messages.",
    "q_ur": "رابطہ کیسے شامل کروں؟",
    "a_ur": "Contacts کھولیں اور فارم بھریں: نام، فون، ای میل، شہر اور ٹیگز۔ opt-in صرف ان رابطوں کے لیے ٹک کریں جنہوں نے پیغامات کی اجازت دی ہو۔",
    "q_ar": "كيف أضيف جهة اتصال؟",
    "a_ar": "افتح Contacts واستخدم نموذج الإضافة: الاسم، والهاتف، والبريد الإلكتروني، والمدينة، والعلامات. ضع علامة opt-in فقط لجهات الاتصال التي وافقت على تلقي رسائلك.",
    "q_fa": "چگونه مخاطب اضافه کنم؟",
    "a_fa": "Contacts را باز کنید و از فرم افزودن استفاده کنید: نام، تلفن، ایمیل، شهر و برچسب‌ها. فقط برای مخاطبانی که برای دریافت پیام‌های شما رضایت داده‌اند، opt-in را علامت بزنید.",
    "q_hi": "मैं संपर्क कैसे जोड़ूँ?",
    "a_hi": "Contacts खोलें और जोड़ने वाले फ़ॉर्म का उपयोग करें: नाम, फ़ोन, ईमेल, शहर और टैग। केवल उन संपर्कों के लिए opt-in टिक करें जो आपके संदेश प्राप्त करने के लिए सहमत हुए हैं।",
    "q_bn": "আমি কীভাবে একটি যোগাযোগ যোগ করব?",
    "a_bn": "Contacts খুলুন এবং যোগ করার ফর্মটি ব্যবহার করুন: নাম, ফোন, ইমেইল, শহর এবং ট্যাগ। শুধুমাত্র সেই যোগাযোগগুলির জন্য opt-in টিক দিন যারা আপনার বার্তা পেতে সম্মত হয়েছেন।",
    "q_es": "¿Cómo añado un contacto?",
    "a_es": "Abra Contacts y use el formulario para añadir: nombre, teléfono, correo electrónico, ciudad y etiquetas. Marque opt-in solo para los contactos que aceptaron recibir sus mensajes.",
    "q_fr": "Comment ajouter un contact ?",
    "a_fr": "Ouvrez Contacts et utilisez le formulaire d'ajout : nom, téléphone, e-mail, ville et étiquettes. Cochez opt-in uniquement pour les contacts qui ont accepté de recevoir vos messages.",
    "q_pt": "Como adiciono um contato?",
    "a_pt": "Abra Contacts e use o formulário de adição: nome, telefone, e-mail, cidade e etiquetas. Marque opt-in apenas para os contatos que concordaram em receber suas mensagens.",
    "q_tr": "Kişi nasıl eklerim?",
    "a_tr": "Contacts'u açın ve ekleme formunu kullanın: ad, telefon, e-posta, şehir ve etiketler. Yalnızca mesajlarınızı almayı kabul eden kişiler için opt-in işaretleyin.",
    "q_id": "Bagaimana cara menambahkan kontak?",
    "a_id": "Buka Contacts dan gunakan formulir tambah: nama, telepon, email, kota, dan tag. Centang opt-in hanya untuk kontak yang setuju menerima pesan Anda.",
    "q_zh": "如何添加联系人？",
    "a_zh": "打开Contacts并使用添加表单：姓名、电话、邮箱、城市和标签。仅对同意接收您消息的联系人勾选opt-in。",
    "q_ru": "Как добавить контакт?",
    "a_ru": "Откройте Contacts и используйте форму добавления: имя, телефон, e-mail, город и теги. Отмечайте opt-in только для контактов, которые согласились получать ваши сообщения.",
    "q_de": "Wie füge ich einen Kontakt hinzu?",
    "a_de": "Öffnen Sie Contacts und verwenden Sie das Formular zum Hinzufügen: Name, Telefon, E-Mail, Stadt und Tags. Setzen Sie opt-in nur bei Kontakten, die zugestimmt haben, Ihre Nachrichten zu erhalten.",
    "q_ja": "連絡先を追加するにはどうすればよいですか？",
    "a_ja": "Contactsを開き、追加フォームを使用してください。名前、電話、メール、都市、タグを入力します。メッセージの受信に同意した連絡先にのみopt-inをチェックしてください。"
  },
  {
    "id": "contacts_import",
    "cat": "Contacts",
    "kw": [
      "import",
      "excel",
      "csv",
      "upload contacts"
    ],
    "q": "How do I import contacts from Excel or CSV?",
    "a": "On the Contacts page, use Import to upload an Excel or CSV file. The software checks duplicates and invalid numbers and shows you a report before saving.",
    "q_ur": "Excel یا CSV سے رابطے کیسے امپورٹ کروں؟",
    "a_ur": "Contacts پیج پر Import سے Excel یا CSV فائل اپلوڈ کریں۔ سافٹ ویئر ڈپلیکیٹ اور غلط نمبر چیک کر کے رپورٹ دکھائے گا۔",
    "q_ar": "كيف أستورد جهات الاتصال من Excel أو CSV؟",
    "a_ar": "في صفحة Contacts، استخدم Import لرفع ملف Excel أو CSV. يتحقق البرنامج من الأرقام المكررة وغير الصالحة ويعرض لك تقريراً قبل الحفظ.",
    "q_fa": "چگونه مخاطبان را از Excel یا CSV وارد کنم؟",
    "a_fa": "در صفحه Contacts، از Import برای بارگذاری فایل Excel یا CSV استفاده کنید. نرم‌افزار شماره‌های تکراری و نامعتبر را بررسی می‌کند و پیش از ذخیره، گزارشی به شما نشان می‌دهد.",
    "q_hi": "मैं Excel या CSV से संपर्क कैसे आयात करूँ?",
    "a_hi": "Contacts पेज पर, Excel या CSV फ़ाइल अपलोड करने के लिए Import का उपयोग करें। सॉफ़्टवेयर डुप्लिकेट और अमान्य नंबरों की जाँच करता है और सहेजने से पहले आपको रिपोर्ट दिखाता है।",
    "q_bn": "আমি Excel বা CSV থেকে কীভাবে যোগাযোগ আমদানি করব?",
    "a_bn": "Contacts পেজে, Excel বা CSV ফাইল আপলোড করতে Import ব্যবহার করুন। সফটওয়্যার ডুপ্লিকেট এবং অবৈধ নম্বর পরীক্ষা করে এবং সংরক্ষণের আগে আপনাকে একটি প্রতিবেদন দেখায়।",
    "q_es": "¿Cómo importo contactos desde Excel o CSV?",
    "a_es": "En la página Contacts, use Import para subir un archivo Excel o CSV. El software revisa los números duplicados e inválidos y le muestra un informe antes de guardar.",
    "q_fr": "Comment importer des contacts depuis Excel ou CSV ?",
    "a_fr": "Sur la page Contacts, utilisez Import pour téléverser un fichier Excel ou CSV. Le logiciel vérifie les numéros en double et invalides et vous montre un rapport avant l'enregistrement.",
    "q_pt": "Como importo contatos de Excel ou CSV?",
    "a_pt": "Na página Contacts, use Import para enviar um arquivo Excel ou CSV. O software verifica números duplicados e inválidos e mostra um relatório antes de salvar.",
    "q_tr": "Excel veya CSV'den kişi nasıl aktarırım?",
    "a_tr": "Contacts sayfasında, Excel veya CSV dosyası yüklemek için Import'u kullanın. Yazılım yinelenen ve geçersiz numaraları denetler ve kaydetmeden önce size bir rapor gösterir.",
    "q_id": "Bagaimana cara mengimpor kontak dari Excel atau CSV?",
    "a_id": "Di halaman Contacts, gunakan Import untuk mengunggah file Excel atau CSV. Perangkat lunak memeriksa nomor duplikat dan tidak valid dan menampilkan laporan sebelum menyimpan.",
    "q_zh": "如何从Excel或CSV导入联系人？",
    "a_zh": "在Contacts页面，使用Import上传Excel或CSV文件。软件会检查重复和无效号码，并在保存前向您显示报告。",
    "q_ru": "Как импортировать контакты из Excel или CSV?",
    "a_ru": "На странице Contacts используйте Import, чтобы загрузить файл Excel или CSV. Программа проверяет повторяющиеся и недействительные номера и показывает отчёт перед сохранением.",
    "q_de": "Wie importiere ich Kontakte aus Excel oder CSV?",
    "a_de": "Verwenden Sie auf der Seite Contacts Import, um eine Excel- oder CSV-Datei hochzuladen. Die Software prüft doppelte und ungültige Nummern und zeigt Ihnen vor dem Speichern einen Bericht.",
    "q_ja": "ExcelやCSVから連絡先をインポートするにはどうすればよいですか？",
    "a_ja": "ContactsページでImportを使い、ExcelまたはCSVファイルをアップロードしてください。ソフトウェアが重複番号と無効な番号をチェックし、保存前にレポートを表示します。"
  },
  {
    "id": "contacts_clean",
    "kw": [
      "clean",
      "cleaning",
      "duplicate",
      "invalid",
      "data cleaning"
    ],
    "cat": "Customers",
    "q": "What is data cleaning?",
    "a": "Data cleaning finds duplicate and invalid numbers in your customer list and lets you merge or remove them. It is included in CMS; sending charges, when you send from SCMS, are calculated separately there.",
    "q_ur": "ڈیٹا کلیننگ کیا ہے؟",
    "a_ur": "ڈیٹا کلیننگ آپ کی کسٹمر فہرست میں دہرے اور غلط نمبر تلاش کرتی ہے اور آپ انہیں ملا یا حذف کر سکتے ہیں۔ یہ CMS میں شامل ہے؛ SCMS سے بھیجنے کے چارجز وہاں الگ سے حساب ہوتے ہیں۔"
  },
  {
    "id": "segments",
    "kw": [
      "segment",
      "segments",
      "group",
      "filter",
      "tag",
      "city"
    ],
    "cat": "Customers",
    "q": "What are segments?",
    "a": "Segments are saved groups of customers by tag, city or consent. Only opted-in customers are counted when a segment goes to SCMS for sending, after full calculation and your approval.",
    "q_ur": "سیگمنٹ کیا ہیں؟",
    "a_ur": "سیگمنٹ ٹیگ، شہر یا اجازت کے مطابق کسٹمر کے محفوظ گروپ ہیں۔ جب کوئی سیگمنٹ بھیجنے کے لیے SCMS جاتا ہے تو صرف آپٹ اِن کسٹمر گنے جاتے ہیں، مکمل حساب اور آپ کی منظوری کے بعد۔"
  },
  {
    "id": "wallet",
    "kw": [
      "wallet",
      "recharge",
      "balance",
      "top up",
      "add money"
    ],
    "cat": "Plans & Billing",
    "q": "What does CMS charge for, and what is charged separately?",
    "a": "CMS charges for your customer software plan (Base $72, Advance $149, Pro $199 per month by default, yearly discounted; prices are set by the owner). Sending charges are separate in SCMS: prepaid, with the full calculation and your approval before any send. Real payment: Coming Soon.",
    "q_ur": "CMS کس چیز کے چارجز لیتا ہے اور کیا الگ سے چارج ہوتا ہے؟",
    "a_ur": "CMS آپ کے کسٹمر سافٹ ویئر پلان کے چارجز لیتا ہے (بنیادی $72، ایڈوانس $149، پرو $199 ماہانہ بطور ڈیفالٹ، سالانہ رعایت کے ساتھ؛ قیمتیں مالک طے کرتا ہے)۔ بھیجنے کے چارجز SCMS میں الگ ہیں: پری پیڈ، کسی بھی بھیجنے سے پہلے مکمل حساب اور آپ کی منظوری کے ساتھ۔ اصل ادائیگی: جلد آ رہی ہے۔"
  },
  {
    "id": "trial",
    "kw": [
      "trial",
      "free trial",
      "14 days",
      "test"
    ],
    "cat": "Plans & Billing",
    "q": "How does the 14-day trial work?",
    "a": "New businesses get a 14-day trial with limited features; paid features stay locked and sending is locked in trial. Card required, not charged during trial. Subscribe to unlock your full CMS plan.",
    "q_ur": "14 دن کا ٹرائل کیسے کام کرتا ہے؟",
    "a_ur": "نئے کاروباروں کو محدود فیچرز کے ساتھ 14 دن کا ٹرائل ملتا ہے؛ ادا شدہ فیچرز بند رہتے ہیں اور ٹرائل میں بھیجنا بند ہوتا ہے۔ کارڈ درکار ہے، ٹرائل کے دوران چارج نہیں ہوتا۔ مکمل CMS پلان کھولنے کے لیے سبسکرائب کریں۔"
  },
  {
    "id": "voice",
    "kw": [
      "voice",
      "mic",
      "speak",
      "talk",
      "dictate"
    ],
    "cat": "Customers",
    "q": "How does voice work in the software?",
    "a": "Tap the mic button next to a search, note or command box and speak — your words appear as text. The Support AI bot also listens: tap its mic button and ask your question by voice.",
    "q_ur": "سافٹ ویئر میں آواز کیسے کام کرتی ہے؟",
    "a_ur": "تلاش، نوٹ یا کمانڈ باکس کے ساتھ مائیک بٹن دبائیں اور بولیں — آپ کے الفاظ متن بن جائیں گے۔ سپورٹ AI بوٹ بھی سنتا ہے: اس کا مائیک بٹن دبائیں اور آواز سے سوال پوچھیں۔"
  },
  {
    "id": "inbox",
    "kw": [
      "inbox",
      "reply",
      "replies",
      "chat",
      "messages"
    ],
    "cat": "Customers",
    "q": "How does the Inbox work?",
    "a": "The Inbox keeps customer conversations on one timeline with assignment and internal notes. Live replies start after your channel is connected — Coming Soon until then; sending is done from SCMS after calculation and your approval.",
    "q_ur": "ان باکس کیسے کام کرتا ہے؟",
    "a_ur": "ان باکس کسٹمر کی گفتگو ایک ٹائم لائن پر اسائنمنٹ اور اندرونی نوٹس کے ساتھ رکھتا ہے۔ لائیو جوابات آپ کے چینل کے جڑنے کے بعد شروع ہوتے ہیں — تب تک جلد آ رہا ہے؛ بھیجنا SCMS سے حساب اور آپ کی منظوری کے بعد ہوتا ہے۔"
  },
  {
    "id": "reports",
    "kw": [
      "report",
      "reports",
      "roi",
      "results",
      "stats"
    ],
    "cat": "Customers",
    "q": "What do Reports show?",
    "a": "Pipeline forecast by stage, win rate, opt-in count, open tasks and tickets, with CSV export. Sending results come back from SCMS to the customer timeline.",
    "q_ur": "رپورٹس کیا دکھاتی ہیں؟",
    "a_ur": "مرحلہ وار پائپ لائن پیش گوئی، جیت کی شرح، آپٹ اِن تعداد، کھلے ٹاسک اور ٹکٹ، CSV ایکسپورٹ کے ساتھ۔ بھیجنے کے نتائج SCMS سے کسٹمر ٹائم لائن پر واپس آتے ہیں۔"
  },
  {
    "id": "reviews",
    "cat": "Plans & Billing",
    "kw": [
      "review",
      "reviews",
      "rating",
      "stars"
    ],
    "q": "How do reviews work?",
    "a": "Customers can leave a 1 to 5 star review. The business owner approves it before it shows publicly on the site.",
    "q_ur": "Reviews کیسے کام کرتے ہیں؟",
    "a_ur": "گاہک 1 سے 5 اسٹار ریویو دے سکتے ہیں۔ مالک سیٹنگز میں منظوری دیتا ہے، پھر وہ سائٹ پر عوامی طور پر دکھتا ہے۔",
    "q_ar": "كيف تعمل التقييمات؟",
    "a_ar": "يمكن للعملاء ترك تقييم من 1 إلى 5 نجوم. يوافق عليه مالك النشاط التجاري في الإعدادات قبل أن يظهر علناً على الموقع.",
    "q_fa": "نظرات چگونه کار می‌کنند؟",
    "a_fa": "مشتریان می‌توانند نظر 1 تا 5 ستاره بگذارند. مالک کسب‌وکار پیش از نمایش عمومی آن در سایت، در تنظیمات آن را تأیید می‌کند.",
    "q_hi": "समीक्षाएँ कैसे काम करती हैं?",
    "a_hi": "ग्राहक 1 से 5 स्टार की समीक्षा छोड़ सकते हैं। व्यवसाय का मालिक साइट पर सार्वजनिक रूप से दिखने से पहले सेटिंग्स में इसे स्वीकृत करता है।",
    "q_bn": "পর্যালোচনাগুলি কীভাবে কাজ করে?",
    "a_bn": "গ্রাহকরা 1 থেকে 5 তারার পর্যালোচনা দিতে পারেন। ব্যবসার মালিক সাইটে প্রকাশ্যে দেখানোর আগে সেটিংস-এ এটি অনুমোদন করেন।",
    "q_es": "¿Cómo funcionan las reseñas?",
    "a_es": "Los clientes pueden dejar una reseña de 1 a 5 estrellas. El propietario del negocio la aprueba en Ajustes antes de que se muestre públicamente en el sitio.",
    "q_fr": "Comment fonctionnent les avis ?",
    "a_fr": "Les clients peuvent laisser un avis de 1 à 5 étoiles. Le propriétaire de l'entreprise l'approuve dans Paramètres avant qu'il ne s'affiche publiquement sur le site.",
    "q_pt": "Como funcionam as avaliações?",
    "a_pt": "Os clientes podem deixar uma avaliação de 1 a 5 estrelas. O proprietário da empresa a aprova no Configurações antes que ela apareça publicamente no site.",
    "q_tr": "İncelemeler nasıl çalışır?",
    "a_tr": "Müşteriler 1 ila 5 yıldızlı inceleme bırakabilir. İşletme sahibi, sitede herkese açık görünmeden önce Ayarlar'de onaylar.",
    "q_id": "Bagaimana cara kerja ulasan?",
    "a_id": "Pelanggan dapat meninggalkan ulasan 1 hingga 5 bintang. Pemilik bisnis menyetujuinya di Pengaturan sebelum ditampilkan secara publik di situs.",
    "q_zh": "评价如何工作？",
    "a_zh": "客户可以留下1到5星的评价。企业所有者在设置中批准后，评价才会在网站上公开展示。",
    "q_ru": "Как работают отзывы?",
    "a_ru": "Клиенты могут оставить отзыв от 1 до 5 звёзд. Владелец бизнеса одобряет его в Настройки, прежде чем он появится публично на сайте.",
    "q_de": "Wie funktionieren Bewertungen?",
    "a_de": "Kunden können eine Bewertung von 1 bis 5 Sternen hinterlassen. Der Geschäftsinhaber genehmigt sie in Einstellungen, bevor sie öffentlich auf der Website erscheint.",
    "q_ja": "レビューはどのように機能しますか？",
    "a_ja": "お客様は1〜5つ星のレビューを残すことができます。事業所有者が設定で承認すると、サイトに公開表示されます。"
  },
  {
    "id": "templates",
    "kw": [
      "template",
      "templates",
      "saved message"
    ],
    "cat": "Customers",
    "q": "What are templates?",
    "a": "Templates are ready-made follow-up messages with name preview, kept in CMS for your team. Nothing is sent from CMS; sending is done from SCMS after calculation and your approval, to opted-in customers only.",
    "q_ur": "ٹیمپلیٹ کیا ہیں؟",
    "a_ur": "ٹیمپلیٹ نام کی جھلک کے ساتھ تیار فالو اپ پیغامات ہیں، آپ کی ٹیم کے لیے CMS میں رکھے جاتے ہیں۔ CMS سے کچھ نہیں بھیجا جاتا؛ بھیجنا SCMS سے حساب اور آپ کی منظوری کے بعد صرف آپٹ اِن کسٹمر کو ہوتا ہے۔"
  },
  {
    "id": "channels",
    "kw": [
      "channel",
      "channels",
      "whatsapp",
      "email",
      "sms"
    ],
    "cat": "Customers",
    "q": "What is the Channels page?",
    "a": "Channels shows each customer's agreed channel (WhatsApp, email, SMS) and opt-in status in CMS. Connecting live sending channels happens in SCMS and is Coming Soon until business verification is complete.",
    "q_ur": "چینلز پیج کیا ہے؟",
    "a_ur": "چینلز CMS میں ہر کسٹمر کا طے شدہ چینل (WhatsApp، ای میل، SMS) اور آپٹ اِن حالت دکھاتا ہے۔ لائیو بھیجنے والے چینل جوڑنا SCMS میں ہوتا ہے اور کاروباری تصدیق مکمل ہونے تک جلد آ رہا ہے۔"
  },
  {
    "id": "approvals",
    "kw": [
      "approval",
      "approve",
      "pending",
      "reject"
    ],
    "cat": "Customers",
    "q": "How do approvals work?",
    "a": "Anything that would send or spend waits in Approvals with the full calculation first. Nothing is sent and no money is spent until you approve.",
    "q_ur": "منظوریاں کیسے کام کرتی ہیں؟",
    "a_ur": "جو کچھ بھی بھیجے گا یا خرچ کرے گا وہ پہلے مکمل حساب کے ساتھ منظوریوں میں انتظار کرتا ہے۔ جب تک آپ منظوری نہ دیں کچھ نہیں بھیجا جاتا اور کوئی رقم خرچ نہیں ہوتی۔"
  },
  {
    "id": "social_inbox",
    "kw": [
      "social inbox",
      "comments",
      "dm",
      "direct message"
    ],
    "cat": "Customers",
    "q": "What is the Social Inbox?",
    "a": "Social leads who message you first become CMS customer records with consent proof and a 24-hour reply window. Bulk DM is prohibited; replies go through SCMS after calculation and your approval.",
    "q_ur": "سوشل ان باکس کیا ہے؟",
    "a_ur": "جو سوشل لیڈز پہلے آپ کو پیغام بھیجتی ہیں وہ اجازت کے ثبوت اور 24 گھنٹے جواب کی مدت کے ساتھ CMS کسٹمر ریکارڈ بن جاتی ہیں۔ بلک DM ممنوع ہے؛ جوابات حساب اور آپ کی منظوری کے بعد SCMS سے جاتے ہیں۔"
  },
  {
    "id": "bio",
    "kw": [
      "bio",
      "link",
      "links",
      "bio links"
    ],
    "cat": "Customers",
    "q": "What are Bio Links?",
    "a": "Bio Links is your public links page. Add links in CMS and share the page anywhere — for example in your Instagram bio. Public form links: Coming Soon.",
    "q_ur": "بائیو لنکس کیا ہیں؟",
    "a_ur": "بائیو لنکس آپ کا عوامی لنکس پیج ہے۔ CMS میں لنک شامل کریں اور پیج کہیں بھی شیئر کریں — مثلاً اپنے Instagram بائیو میں۔ عوامی فارم لنک: جلد آ رہے ہیں۔"
  },
  {
    "id": "services",
    "kw": [
      "service",
      "services",
      "buy",
      "bundle",
      "plan"
    ],
    "cat": "Plans & Billing",
    "q": "What is the Services page?",
    "a": "Services shows the CMS plans (Base $72, Advance $149, Pro $199 per month by default) and single CMS services you can add. Unlimited team users are included on every plan. Sending is SCMS, charged separately there.",
    "q_ur": "سروسز پیج کیا ہے؟",
    "a_ur": "سروسز CMS پلان دکھاتی ہے (بنیادی $72، ایڈوانس $149، پرو $199 ماہانہ بطور ڈیفالٹ) اور وہ انفرادی CMS سروسز جو آپ شامل کر سکتے ہیں۔ ہر پلان میں لامحدود ٹیم صارفین شامل ہیں۔ بھیجنا SCMS ہے، وہاں الگ چارج ہوتا ہے۔"
  },
  {
    "id": "cart",
    "cat": "Plans & Billing",
    "kw": [
      "cart",
      "order",
      "checkout",
      "buy"
    ],
    "q": "How does the Cart work?",
    "a": "The Cart shows your order summary with monthly or yearly billing and a promo coupon box. Place Order creates a pending order. Card payment activates after the payment processor is connected.",
    "q_ur": "Cart کیسے کام کرتا ہے؟",
    "a_ur": "Cart آپ کا آرڈر سمری دکھاتا ہے — ماہانہ یا سالانہ بلنگ اور پرومو کوپن باکس کے ساتھ۔ Place Order سے pending آرڈر بنتا ہے۔ کارڈ ادائیگی payment processor کنیکٹ ہونے کے بعد فعال ہوگی۔",
    "q_ar": "كيف يعمل Cart؟",
    "a_ar": "يعرض Cart ملخص طلبك مع فوترة شهرية أو سنوية ومربع قسيمة ترويجية. إنشاء Place Order ينشئ طلباً معلقاً. يُفعَّل الدفع بالبطاقة بعد اتصال معالج الدفع.",
    "q_fa": "Cart چگونه کار می‌کند؟",
    "a_fa": "Cart خلاصه سفارش شما را با صورتحساب ماهانه یا سالانه و جعبه کد تخفیف نشان می‌دهد. Place Order یک سفارش در انتظار ایجاد می‌کند. پرداخت با کارت پس از اتصال درگاه پرداخت فعال می‌شود.",
    "q_hi": "Cart कैसे काम करता है?",
    "a_hi": "Cart मासिक या वार्षिक बिलिंग और प्रोमो कूपन बॉक्स के साथ आपके ऑर्डर का सारांश दिखाता है। Place Order एक लंबित ऑर्डर बनाता है। भुगतान प्रोसेसर जुड़ने के बाद कार्ड भुगतान सक्रिय होता है।",
    "q_bn": "Cart কীভাবে কাজ করে?",
    "a_bn": "Cart মাসিক বা বার্ষিক বিলিং এবং একটি প্রোমো কুপন বাক্স সহ আপনার অর্ডারের সারাংশ দেখায়। Place Order একটি মুলতুবি অর্ডার তৈরি করে। পেমেন্ট প্রসেসর সংযুক্ত হওয়ার পর কার্ড পেমেন্ট সক্রিয় হয়।",
    "q_es": "¿Cómo funciona el Cart?",
    "a_es": "El Cart muestra el resumen de su pedido con facturación mensual o anual y un cuadro de cupón promocional. Place Order crea un pedido pendiente. El pago con tarjeta se activa después de conectar el procesador de pagos.",
    "q_fr": "Comment fonctionne le Cart ?",
    "a_fr": "Le Cart affiche le récapitulatif de votre commande avec une facturation mensuelle ou annuelle et une case de coupon promotionnel. Place Order crée une commande en attente. Le paiement par carte s'active après la connexion du processeur de paiement.",
    "q_pt": "Como funciona o Cart?",
    "a_pt": "O Cart mostra o resumo do seu pedido com cobrança mensal ou anual e uma caixa de cupom promocional. Place Order cria um pedido pendente. O pagamento com cartão é ativado após a conexão do processador de pagamentos.",
    "q_tr": "Cart nasıl çalışır?",
    "a_tr": "Cart, aylık veya yıllık faturalandırma ve promosyon kupon kutusuyla sipariş özetinizi gösterir. Place Order bekleyen bir sipariş oluşturur. Kart ödemesi, ödeme işlemcisi bağlandıktan sonra etkinleşir.",
    "q_id": "Bagaimana cara kerja Cart?",
    "a_id": "Cart menampilkan ringkasan pesanan Anda dengan penagihan bulanan atau tahunan dan kotak kupon promo. Place Order membuat pesanan tertunda. Pembayaran kartu diaktifkan setelah prosesor pembayaran terhubung.",
    "q_zh": "Cart如何工作？",
    "a_zh": "Cart显示您的订单摘要，包括按月或按年计费以及促销优惠券框。Place Order会创建一个待处理订单。连接支付处理器后，卡片支付功能将被激活。",
    "q_ru": "Как работает Cart?",
    "a_ru": "Cart показывает сводку заказа с ежемесячной или ежегодной оплатой и полем промокода. Place Order создаёт отложенный заказ. Оплата картой активируется после подключения платёжного процессора.",
    "q_de": "Wie funktioniert der Cart?",
    "a_de": "Der Cart zeigt Ihre Bestellübersicht mit monatlicher oder jährlicher Abrechnung und einem Promo-Gutscheinfeld. Place Order erstellt eine ausstehende Bestellung. Die Kartenzahlung wird nach der Verbindung des Zahlungsabwicklers aktiviert.",
    "q_ja": "Cartはどのように機能しますか？",
    "a_ja": "Cartには、月額または年額請求とプロモクーポンボックス付きの注文概要が表示されます。Place Orderで保留中の注文が作成されます。カード決済は、決済プロセッサ接続後に有効になります。"
  },
  {
    "id": "subscription",
    "kw": [
      "plan",
      "plans",
      "subscription",
      "subscribe",
      "base",
      "advance",
      "pro"
    ],
    "cat": "Plans & Billing",
    "q": "What are the plans?",
    "a": "Base $72, Advance $149 and Pro $199 per month by default, with a 20% yearly discount by default ($691 / $1,430 / $1,910 per year) and a 14-day trial. Every plan includes unlimited customers, pipeline, follow-ups, tickets and unlimited team users; higher plans add segments, scoring, automation and Connect Your AI. Prices are set by the owner and can change.",
    "q_ur": "پلان کیا ہیں؟",
    "a_ur": "بنیادی $72، ایڈوانس $149 اور پرو $199 ماہانہ بطور ڈیفالٹ، بطور ڈیفالٹ 20٪ سالانہ رعایت کے ساتھ ($691 / $1,430 / $1,910 سالانہ) اور 14 دن کا ٹرائل۔ ہر پلان میں لامحدود کسٹمر، پائپ لائن، فالو اپ، ٹکٹ اور لامحدود ٹیم صارفین شامل ہیں؛ اعلیٰ پلان میں سیگمنٹ، اسکورنگ، آٹومیشن اور اپنی AI جوڑنا شامل ہے۔ قیمتیں مالک طے کرتا ہے اور بدل سکتی ہیں۔"
  },
  {
    "id": "checkout",
    "cat": "Plans & Billing",
    "kw": [
      "pay",
      "payment",
      "card",
      "checkout"
    ],
    "q": "How do I pay?",
    "a": "Choose a plan, then go to Checkout. During the trial, total due today is $0. Card details are only ever entered on the payment processor's secure page, never on our pages.",
    "q_ur": "ادائیگی کیسے کروں؟",
    "a_ur": "پلان منتخب کریں، پھر Checkout پر جائیں۔ ٹرائل کے دوران آج کی رقم $0 ہے۔ کارڈ کی تفصیلات صرف payment processor کے محفوظ پیج پر درج ہوں گی، ہمارے پیجز پر کبھی نہیں۔",
    "q_ar": "كيف أدفع؟",
    "a_ar": "اختر خطة، ثم انتقل إلى Checkout. خلال التجربة، يكون الإجمالي المستحق اليوم $0. لا تُدخَل تفاصيل البطاقة إلا في الصفحة الآمنة الخاصة بمعالج الدفع، وليس على صفحاتنا أبداً.",
    "q_fa": "چگونه پرداخت کنم؟",
    "a_fa": "یک پلن انتخاب کنید، سپس به Checkout بروید. در طول دوره آزمایشی، مبلغ قابل پرداخت امروز $0 است. جزئیات کارت فقط در صفحه امن درگاه پرداخت وارد می‌شود، هرگز در صفحات ما.",
    "q_hi": "मैं भुगतान कैसे करूँ?",
    "a_hi": "प्लान चुनें, फिर Checkout पर जाएँ। ट्रायल के दौरान आज देय कुल $0 है। कार्ड विवरण केवल भुगतान प्रोसेसर के सुरक्षित पेज पर दर्ज किए जाते हैं, हमारे पेजों पर कभी नहीं।",
    "q_bn": "আমি কীভাবে অর্থ প্রদান করব?",
    "a_bn": "একটি প্ল্যান বেছে নিন, তারপর Checkout-এ যান। ট্রায়াল চলাকালীন আজকের মোট বকেয়া $0। কার্ডের বিবরণ শুধুমাত্র পেমেন্ট প্রসেসরের নিরাপদ পেজে প্রবেশ করানো হয়, আমাদের পেজে কখনও নয়।",
    "q_es": "¿Cómo pago?",
    "a_es": "Elija un plan y luego vaya a Checkout. Durante la prueba, el total a pagar hoy es $0. Los datos de la tarjeta solo se introducen en la página segura del procesador de pagos, nunca en nuestras páginas.",
    "q_fr": "Comment payer ?",
    "a_fr": "Choisissez un forfait, puis allez à Checkout. Pendant l'essai, le total dû aujourd'hui est de $0. Les détails de la carte ne sont saisis que sur la page sécurisée du processeur de paiement, jamais sur nos pages.",
    "q_pt": "Como pago?",
    "a_pt": "Escolha um plano e depois vá para Checkout. Durante o teste, o total devido hoje é $0. Os dados do cartão só são inseridos na página segura do processador de pagamentos, nunca em nossas páginas.",
    "q_tr": "Nasıl öderim?",
    "a_tr": "Bir plan seçin, ardından Checkout'a gidin. Deneme sırasında bugün ödenecek toplam $0'dır. Kart bilgileri yalnızca ödeme işlemcisinin güvenli sayfasında girilir; sayfalarımızda asla girilmez.",
    "q_id": "Bagaimana cara membayar?",
    "a_id": "Pilih paket, lalu buka Checkout. Selama uji coba, total yang harus dibayar hari ini adalah $0. Detail kartu hanya dimasukkan di halaman aman prosesor pembayaran, tidak pernah di halaman kami.",
    "q_zh": "如何付款？",
    "a_zh": "选择一个套餐，然后前往Checkout。试用期间，今天应付总额为$0。卡片详情仅在支付处理器的安全页面上输入，绝不会在我们的页面上输入。",
    "q_ru": "Как оплатить?",
    "a_ru": "Выберите тариф, затем перейдите в Checkout. Во время пробного периода сумма к оплате сегодня — $0. Данные карты вводятся только на защищённой странице платёжного процессора, никогда на наших страницах.",
    "q_de": "Wie bezahle ich?",
    "a_de": "Wählen Sie einen Tarif und gehen Sie dann zu Checkout. Während der Testphase beträgt der heute fällige Gesamtbetrag $0. Kartendaten werden nur auf der sicheren Seite des Zahlungsabwicklers eingegeben, niemals auf unseren Seiten.",
    "q_ja": "支払い方法を教えてください。",
    "a_ja": "プランを選択し、Checkoutに進んでください。トライアル期間中、本日のお支払い合計は$0です。カード情報は決済プロセッサの安全なページでのみ入力され、当社のページでは決して入力されません。"
  },
  {
    "id": "team",
    "cat": "Team",
    "kw": [
      "team",
      "member",
      "invite",
      "seat",
      "staff",
      "role"
    ],
    "q": "How do Team Accounts work?",
    "a": "On the Team page, the owner invites a member by email. The member signs up with that email and joins automatically. Roles are Owner, Manager, Agent and Viewer. Team users are unlimited in every plan — no per-seat charge.",
    "q_ur": "Team Accounts کیسے کام کرتے ہیں؟",
    "a_ur": "Team پیج پر مالک ای میل سے ممبر کو دعوت دیتا ہے۔ ممبر اسی ای میل سے سائن اپ کر کے خود شامل ہو جاتا ہے۔ Roles: Owner, Manager, Agent اور Viewer۔ ہر پلان میں ٹیم صارفین لامحدود ہیں — فی سیٹ کوئی چارج نہیں۔",
    "q_ar": "كيف تعمل Team Accounts؟",
    "a_ar": "في صفحة Team، يدعو المالك عضواً عبر البريد الإلكتروني. يسجل العضو بنفس البريد الإلكتروني وينضم تلقائياً. الأدوار هي Owner وManager وAgent وViewer. مستخدمو الفريق غير محدودين في كل خطة — بدون رسوم لكل مقعد.",
    "q_fa": "Team Accounts چگونه کار می‌کنند؟",
    "a_fa": "در صفحه Team، مالک یک عضو را با ایمیل دعوت می‌کند. عضو با همان ایمیل ثبت‌نام می‌کند و به‌طور خودکار می‌پیوندد. نقش‌ها Owner وManager وAgent وViewer هستند. کاربران تیم در هر پلن نامحدود است — بدون هزینه به ازای هر صندلی.",
    "q_hi": "Team Accounts कैसे काम करते हैं?",
    "a_hi": "Team पेज पर, मालिक ईमेल से सदस्य को आमंत्रित करता है। सदस्य उसी ईमेल से साइन अप करता है और अपने आप जुड़ जाता है। भूमिकाएँ Owner, Manager, Agent और Viewer हैं। हर प्लान में टीम उपयोगकर्ता असीमित हैं — प्रति सीट कोई शुल्क नहीं।",
    "q_bn": "Team Accounts কীভাবে কাজ করে?",
    "a_bn": "Team পেজে, মালিক ইমেইলের মাধ্যমে একজন সদস্যকে আমন্ত্রণ জানান। সদস্য একই ইমেইল দিয়ে সাইন আপ করেন এবং স্বয়ংক্রিয়ভাবে যোগ দেন। ভূমিকাগুলি হল Owner, Manager, Agent এবং Viewer। প্রতিটি প্ল্যানে টিম ব্যবহারকারী সীমাহীন — প্রতি আসনে কোনো চার্জ নেই।",
    "q_es": "¿Cómo funcionan las Team Accounts?",
    "a_es": "En la página Team, el propietario invita a un miembro por correo electrónico. El miembro se registra con ese correo y se une automáticamente. Los roles son Owner, Manager, Agent y Viewer. Los usuarios de equipo son ilimitados en cada plan: sin cargo por asiento.",
    "q_fr": "Comment fonctionnent les Team Accounts ?",
    "a_fr": "Sur la page Team, le propriétaire invite un membre par e-mail. Le membre s'inscrit avec cet e-mail et rejoint automatiquement. Les rôles sont Owner, Manager, Agent et Viewer. Les utilisateurs d'équipe sont illimités dans chaque forfait — sans frais par siège.",
    "q_pt": "Como funcionam as Team Accounts?",
    "a_pt": "Na página Team, o proprietário convida um membro por e-mail. O membro se cadastra com esse e-mail e entra automaticamente. Os papéis são Owner, Manager, Agent e Viewer. Os usuários de equipe são ilimitados em cada plano — sem cobrança por assento.",
    "q_tr": "Team Accounts nasıl çalışır?",
    "a_tr": "Team sayfasında sahip, bir üyeyi e-posta ile davet eder. Üye aynı e-postayla kaydolur ve otomatik olarak katılır. Roller Owner, Manager, Agent ve Viewer'dır. Ekip kullanıcıları her planda sınırsızdır — koltuk başına ücret yok.",
    "q_id": "Bagaimana cara kerja Team Accounts?",
    "a_id": "Di halaman Team, pemilik mengundang anggota melalui email. Anggota mendaftar dengan email itu dan bergabung secara otomatis. Perannya adalah Owner, Manager, Agent, dan Viewer. Pengguna tim tanpa batas di setiap paket — tanpa biaya per kursi.",
    "q_zh": "Team Accounts如何工作？",
    "a_zh": "在Team页面，所有者通过电子邮件邀请成员。成员使用该邮箱注册并自动加入。角色包括Owner、Manager、Agent和Viewer。每个套餐团队用户无限 — 无按席位收费。",
    "q_ru": "Как работают Team Accounts?",
    "a_ru": "На странице Team владелец приглашает участника по e-mail. Участник регистрируется с этим e-mail и присоединяется автоматически. Роли: Owner, Manager, Agent и Viewer. Пользователи команды неограниченны в каждом тарифе — без платы за место.",
    "q_de": "Wie funktionieren Team Accounts?",
    "a_de": "Auf der Seite Team lädt der Inhaber ein Mitglied per E-Mail ein. Das Mitglied registriert sich mit dieser E-Mail und tritt automatisch bei. Die Rollen sind Owner, Manager, Agent und Viewer. Teamnutzer sind in jedem Tarif unbegrenzt — keine Gebühr pro Platz.",
    "q_ja": "Team Accountsはどのように機能しますか？",
    "a_ja": "Teamページで、所有者がメールでメンバーを招待します。メンバーは同じメールでサインアップし、自動的に参加します。役割はOwner、Manager、Agent、Viewerです。チームユーザーは各プランで無制限 — 席ごとの料金なし。"
  },
  {
    "id": "agency",
    "cat": "Plans & Billing",
    "kw": [
      "agency",
      "agencies",
      "client",
      "clients",
      "sub-account",
      "sub account",
      "white-label",
      "white label",
      "snapshot",
      "rebilling",
      "resell",
      "saas"
    ],
    "q": "How do Agency plans work?",
    "a": "Agency Starter, Growth and Pro include client accounts (10 / 25 / 100 by default) with unlimited users in every client account. Prices are $199 / $349 / $499 per month by default and can be changed by the owner. Beyond your tier, upgrade or add an Agency Extra Client. White-label, SaaS reselling / rebilling and snapshots are Coming Soon.",
    "q_ur": "Agency پلانز کیسے کام کرتے ہیں؟",
    "a_ur": "Agency Starter، Growth اور Pro میں کلائنٹ اکاؤنٹس شامل ہیں (بطور ڈیفالٹ 10 / 25 / 100) اور ہر کلائنٹ اکاؤنٹ میں لامحدود صارفین۔ قیمتیں بطور ڈیفالٹ $199 / $349 / $499 ماہانہ ہیں اور مالک تبدیل کر سکتا ہے۔ ٹیئر سے زیادہ کے لیے اپ گریڈ کریں یا Agency Extra Client شامل کریں۔ وائٹ لیبل، SaaS ری سیلنگ / ری بلنگ اور اسنیپ شاٹس جلد آ رہے ہیں۔",
    "q_ar": "كيف تعمل خطط Agency؟",
    "a_ar": "تشمل Agency Starter وGrowth وPro حسابات عملاء (10 / 25 / 100 افتراضياً) مع مستخدمين غير محدودين في كل حساب عميل. الأسعار $199 / $349 / $499 شهرياً افتراضياً ويمكن للمالك تغييرها. أكثر من مستواك، رقِّ أو أضف Agency Extra Client. العلامة البيضاء وإعادة بيع SaaS / إعادة الفوترة واللقطات قريباً.",
    "q_fa": "پلن‌های Agency چگونه کار می‌کنند؟",
    "a_fa": "Agency Starter، Growth و Pro شامل حساب‌های مشتری است (به‌طور پیش‌فرض 10 / 25 / 100) با کاربران نامحدود در هر حساب مشتری. قیمت‌ها به‌طور پیش‌فرض $199 / $349 / $499 در ماه است و مالک می‌تواند تغییر دهد. فراتر از سطح خود، ارتقا دهید یا Agency Extra Client اضافه کنید. وایت‌لیبل، فروش مجدد SaaS / صورتحساب مجدد و اسنپ‌شات به‌زودی.",
    "q_hi": "Agency प्लान कैसे काम करते हैं?",
    "a_hi": "Agency Starter, Growth और Pro में क्लाइंट खाते शामिल हैं (डिफ़ॉल्ट 10 / 25 / 100) और हर क्लाइंट खाते में असीमित उपयोगकर्ता। कीमतें डिफ़ॉल्ट $199 / $349 / $499 प्रति माह हैं और मालिक बदल सकता है। टियर से अधिक के लिए अपग्रेड करें या Agency Extra Client जोड़ें। व्हाइट-लेबल, SaaS रीसेलिंग / रीबिलिंग और स्नैपशॉट जल्द आ रहे हैं।",
    "q_bn": "Agency প্ল্যান কীভাবে কাজ করে?",
    "a_bn": "Agency Starter, Growth এবং Pro-তে ক্লায়েন্ট অ্যাকাউন্ট অন্তর্ভুক্ত (ডিফল্ট 10 / 25 / 100) এবং প্রতিটি ক্লায়েন্ট অ্যাকাউন্টে সীমাহীন ব্যবহারকারী। দাম ডিফল্ট $199 / $349 / $499 প্রতি মাসে এবং মালিক বদলাতে পারেন। টিয়ারের বাইরে গেলে আপগ্রেড করুন বা Agency Extra Client যোগ করুন। হোয়াইট-লেবেল, SaaS রিসেলিং / রিবিলিং এবং স্ন্যাপশট শীঘ্রই আসছে।",
    "q_es": "¿Cómo funcionan los planes Agency?",
    "a_es": "Agency Starter, Growth y Pro incluyen cuentas de cliente (10 / 25 / 100 por defecto) con usuarios ilimitados en cada cuenta de cliente. Los precios son $199 / $349 / $499 al mes por defecto y el propietario puede cambiarlos. Más allá de tu nivel, mejora o añade un Agency Extra Client. Marca blanca, reventa SaaS / refacturación y snapshots próximamente.",
    "q_fr": "Comment fonctionnent les forfaits Agency ?",
    "a_fr": "Agency Starter, Growth et Pro incluent des comptes clients (10 / 25 / 100 par défaut) avec utilisateurs illimités dans chaque compte client. Les prix sont de 199 $ / 349 $ / 499 $ par mois par défaut et le propriétaire peut les changer. Au-delà de votre niveau, montez de niveau ou ajoutez un Agency Extra Client. Marque blanche, revente SaaS / refacturation et snapshots bientôt disponibles.",
    "q_pt": "Como funcionam os planos Agency?",
    "a_pt": "Agency Starter, Growth e Pro incluem contas de clientes (10 / 25 / 100 por padrão) com usuários ilimitados em cada conta de cliente. Os preços são $199 / $349 / $499 por mês por padrão e o proprietário pode alterá-los. Além do seu nível, faça upgrade ou adicione um Agency Extra Client. White-label, revenda SaaS / refaturamento e snapshots em breve.",
    "q_tr": "Agency planları nasıl çalışır?",
    "a_tr": "Agency Starter, Growth ve Pro, her müşteri hesabında sınırsız kullanıcıyla müşteri hesapları içerir (varsayılan 10 / 25 / 100). Fiyatlar varsayılan olarak aylık $199 / $349 / $499'dur ve sahip değiştirebilir. Seviyenizin ötesinde yükseltin veya Agency Extra Client ekleyin. White-label, SaaS yeniden satış / yeniden faturalandırma ve snapshot'lar yakında.",
    "q_id": "Bagaimana cara kerja paket Agency?",
    "a_id": "Agency Starter, Growth, dan Pro mencakup akun klien (default 10 / 25 / 100) dengan pengguna tanpa batas di setiap akun klien. Harga default $199 / $349 / $499 per bulan dan dapat diubah pemilik. Di luar tingkatan Anda, tingkatkan atau tambahkan Agency Extra Client. White-label, penjualan ulang SaaS / penagihan ulang, dan snapshot segera hadir.",
    "q_zh": "Agency 套餐如何运作？",
    "a_zh": "Agency Starter、Growth 和 Pro 包含客户账户（默认 10 / 25 / 100），每个客户账户用户无限。价格默认每月 $199 / $349 / $499，所有者可更改。超出套餐时，升级或添加 Agency Extra Client。白标、SaaS 转售/再计费和快照即将推出。",
    "q_ru": "Как работают тарифы Agency?",
    "a_ru": "Agency Starter, Growth и Pro включают клиентские аккаунты (по умолчанию 10 / 25 / 100) с неограниченными пользователями в каждом. Цены по умолчанию $199 / $349 / $499 в месяц, владелец может их менять. Сверх тарифа — апгрейд или Agency Extra Client. White-label, перепродажа SaaS / ребиллинг и снапшоты скоро.",
    "q_de": "Wie funktionieren die Agency-Tarife?",
    "a_de": "Agency Starter, Growth und Pro enthalten Kundenkonten (standardmäßig 10 / 25 / 100) mit unbegrenzten Nutzern in jedem Kundenkonto. Die Preise sind standardmäßig $199 / $349 / $499 pro Monat und der Inhaber kann sie ändern. Über Ihre Stufe hinaus: Upgrade oder Agency Extra Client hinzufügen. White-Label, SaaS-Weiterverkauf / Rebilling und Snapshots demnächst.",
    "q_ja": "Agencyプランはどのように機能しますか？",
    "a_ja": "Agency Starter、Growth、Proにはクライアントアカウント（初期値10 / 25 / 100）が含まれ、各クライアントアカウントでユーザー無制限です。価格は初期値で月額$199 / $349 / $499で、オーナーが変更できます。ランクを超える場合はアップグレードするかAgency Extra Clientを追加してください。ホワイトラベル、SaaS再販／再請求、スナップショットは近日公開。"
  },
  {
    "id": "partner",
    "cat": "Partner",
    "kw": [
      "partner",
      "reseller",
      "referral",
      "commission",
      "earn"
    ],
    "q": "What is the Partner program?",
    "a": "Partners refer businesses and earn commission on their paid sales. Register on the Partner page, share your referral link, and track customers, sales and earnings on your partner dashboard with CSV export.",
    "q_ur": "Partner پروگرام کیا ہے؟",
    "a_ur": "Partners کاروبار ریفر کر کے ان کی ادا شدہ فروخت پر کمیشن کماتے ہیں۔ Partner پیج پر رجسٹر کریں، اپنا ریفرل لنک شیئر کریں، اور اپنے ڈیش بورڈ پر گاہک، فروخت اور آمدنی CSV export کے ساتھ دیکھیں۔",
    "q_ar": "ما هو برنامج Partner؟",
    "a_ar": "يكسب Partners عمولة على المبيعات المدفوعة للأنشطة التجارية التي يحيلونها. سجّل في صفحة Partner، وشارك رابط الإحالة الخاص بك، وتتبع العملاء والمبيعات والأرباح على لوحة تحكم الشريك مع تصدير CSV.",
    "q_fa": "برنامه Partner چیست؟",
    "a_fa": "Partners بابت فروش‌های پرداخت‌شده کسب‌وکارهایی که معرفی می‌کنند کمیسیون می‌گیرند. در صفحه Partner ثبت‌نام کنید، لینک معرفی خود را به اشتراک بگذارید، و مشتریان، فروش‌ها و درآمد را در داشبورد شریک با خروجی CSV دنبال کنید.",
    "q_hi": "Partner प्रोग्राम क्या है?",
    "a_hi": "Partners उनके द्वारा रेफ़र किए गए व्यवसायों की भुगतान की गई बिक्री पर कमीशन कमाते हैं। Partner पेज पर रजिस्टर करें, अपना रेफ़रल लिंक साझा करें, और CSV निर्यात के साथ अपने पार्टनर डैशबोर्ड पर ग्राहक, बिक्री और कमाई ट्रैक करें।",
    "q_bn": "Partner প্রোগ্রামটি কী?",
    "a_bn": "Partners তাদের রেফার করা ব্যবসাগুলির প্রদত্ত বিক্রয়ের উপর কমিশন উপার্জন করেন। Partner পেজে নিবন্ধন করুন, আপনার রেফারেল লিংক শেয়ার করুন, এবং CSV রপ্তানি সহ আপনার পার্টনার ড্যাশবোর্ডে গ্রাহক, বিক্রয় এবং উপার্জন ট্র্যাক করুন।",
    "q_es": "¿Qué es el programa Partner?",
    "a_es": "Los Partners ganan comisión sobre las ventas pagadas de los negocios que refieren. Regístrese en la página Partner, comparta su enlace de referido, y siga clientes, ventas y ganancias en su panel de partner con exportación CSV.",
    "q_fr": "Qu'est-ce que le programme Partner ?",
    "a_fr": "Les Partners gagnent une commission sur les ventes payées des entreprises qu'ils parrainent. Inscrivez-vous sur la page Partner, partagez votre lien de parrainage, et suivez clients, ventes et gains sur votre tableau de bord partenaire avec export CSV.",
    "q_pt": "O que é o programa Partner?",
    "a_pt": "Os Partners ganham comissão sobre as vendas pagas das empresas que indicam. Cadastre-se na página Partner, compartilhe seu link de indicação e acompanhe clientes, vendas e ganhos no seu painel de parceiro com exportação CSV.",
    "q_tr": "Partner programı nedir?",
    "a_tr": "Partner'lar, yönlendirdikleri işletmelerin ödenmiş satışlarından komisyon kazanır. Partner sayfasında kaydolun, yönlendirme bağlantınızı paylaşın ve müşterileri, satışları ve kazançları CSV dışa aktarımıyla partner panelinizde izleyin.",
    "q_id": "Apa itu program Partner?",
    "a_id": "Partner mendapatkan komisi atas penjualan berbayar dari bisnis yang mereka referensikan. Daftar di halaman Partner, bagikan tautan referensi Anda, dan lacak pelanggan, penjualan, dan penghasilan di dasbor partner Anda dengan ekspor CSV.",
    "q_zh": "Partner计划是什么？",
    "a_zh": "Partner可从其推荐企业的已付销售额中赚取佣金。在Partner页面注册，分享您的推荐链接，并在您的合作伙伴仪表板上通过CSV导出跟踪客户、销售额和收益。",
    "q_ru": "Что такое программа Partner?",
    "a_ru": "Partner зарабатывают комиссию с оплаченных продаж бизнесов, которые они привели. Зарегистрируйтесь на странице Partner, поделитесь своей реферальной ссылкой и отслеживайте клиентов, продажи и заработок на панели партнёра с экспортом CSV.",
    "q_de": "Was ist das Partner-Programm?",
    "a_de": "Partner verdienen Provision auf bezahlte Verkäufe von Unternehmen, die sie vermitteln. Registrieren Sie sich auf der Seite Partner, teilen Sie Ihren Empfehlungslink und verfolgen Sie Kunden, Verkäufe und Einnahmen in Ihrem Partner-Dashboard mit CSV-Export.",
    "q_ja": "Partnerプログラムとは何ですか？",
    "a_ja": "Partnerは、紹介した事業の有料売上に対してコミッションを得ます。Partnerページで登録し、紹介リンクを共有して、CSVエクスポート付きのパートナーダッシュボードで顧客、売上、収益を追跡してください。"
  },
  {
    "id": "theme",
    "cat": "Settings",
    "kw": [
      "theme",
      "colour",
      "color",
      "design",
      "look"
    ],
    "q": "Can I change the colours?",
    "a": "Yes. The business owner can change the theme in Settings: six presets, style options and custom colours for sidebar, buttons, headings and background.",
    "q_ur": "کیا رنگ تبدیل کر سکتا ہوں؟",
    "a_ur": "جی ہاں۔ کاروبار کا مالک سیٹنگز میں تھیم تبدیل کر سکتا ہے: چھ presets, style options اور سائیڈبار، بٹنز، ہیڈنگز اور بیک گراؤنڈ کے کسٹم رنگ۔",
    "q_ar": "هل يمكنني تغيير الألوان؟",
    "a_ar": "نعم. يمكن لمالك النشاط التجاري تغيير السمة في الإعدادات: ستة إعدادات مسبقة، وخيارات النمط، وألوان مخصصة للشريط الجانبي والأزرار والعناوين والخلفية.",
    "q_fa": "آیا می‌توانم رنگ‌ها را تغییر دهم؟",
    "a_fa": "بله. مالک کسب‌وکار می‌تواند تم را در تنظیمات تغییر دهد: شش پیش‌تنظیم، گزینه‌های سبک و رنگ‌های سفارشی برای نوار کناری، دکمه‌ها، عناوین و پس‌زمینه.",
    "q_hi": "क्या मैं रंग बदल सकता हूँ?",
    "a_hi": "हाँ। व्यवसाय का मालिक सेटिंग्स में थीम बदल सकता है: छह प्रीसेट, शैली विकल्प और साइडबार, बटन, शीर्षक और पृष्ठभूमि के लिए कस्टम रंग।",
    "q_bn": "আমি কি রঙ পরিবর্তন করতে পারি?",
    "a_bn": "হ্যাঁ। ব্যবসার মালিক সেটিংস-এ থিম পরিবর্তন করতে পারেন: ছয়টি প্রিসেট, শৈলী বিকল্প এবং সাইডবার, বোতাম, শিরোনাম এবং পটভূমির জন্য কাস্টম রঙ।",
    "q_es": "¿Puedo cambiar los colores?",
    "a_es": "Sí. El propietario del negocio puede cambiar el tema en Ajustes: seis ajustes preestablecidos, opciones de estilo y colores personalizados para la barra lateral, los botones, los títulos y el fondo.",
    "q_fr": "Puis-je changer les couleurs ?",
    "a_fr": "Oui. Le propriétaire de l'entreprise peut changer le thème dans Paramètres : six préréglages, des options de style et des couleurs personnalisées pour la barre latérale, les boutons, les titres et l'arrière-plan.",
    "q_pt": "Posso mudar as cores?",
    "a_pt": "Sim. O proprietário da empresa pode mudar o tema no Configurações: seis predefinições, opções de estilo e cores personalizadas para a barra lateral, os botões, os títulos e o plano de fundo.",
    "q_tr": "Renkleri değiştirebilir miyim?",
    "a_tr": "Evet. İşletme sahibi Ayarlar'de temayı değiştirebilir: altı hazır ayar, stil seçenekleri ve kenar çubuğu, düğmeler, başlıklar ve arka plan için özel renkler.",
    "q_id": "Bisakah saya mengubah warna?",
    "a_id": "Ya. Pemilik bisnis dapat mengubah tema di Pengaturan: enam preset, opsi gaya, dan warna kustom untuk sidebar, tombol, judul, dan latar belakang.",
    "q_zh": "我可以更改颜色吗？",
    "a_zh": "可以。企业所有者可以在设置中更改主题：六种预设、样式选项以及侧边栏、按钮、标题和背景的自定义颜色。",
    "q_ru": "Можно ли изменить цвета?",
    "a_ru": "Да. Владелец бизнеса может изменить тему в Настройки: шесть предустановок, варианты стиля и свои цвета для боковой панели, кнопок, заголовков и фона.",
    "q_de": "Kann ich die Farben ändern?",
    "a_de": "Ja. Der Geschäftsinhaber kann das Theme in Einstellungen ändern: sechs Voreinstellungen, Stiloptionen und benutzerdefinierte Farben für Seitenleiste, Schaltflächen, Überschriften und Hintergrund.",
    "q_ja": "色を変更できますか？",
    "a_ja": "はい。事業所有者は設定でテーマを変更できます。6つのプリセット、スタイルオプション、サイドバー、ボタン、見出し、背景のカスタムカラーがあります。"
  },
  {
    "id": "promo",
    "cat": "Plans & Billing",
    "kw": [
      "promo",
      "offer",
      "discount",
      "coupon",
      "code"
    ],
    "q": "How do promo offers work?",
    "a": "The owner sets an offer and coupon code in owner settings. Customers apply the coupon at checkout or in the cart and get the percentage discount.",
    "q_ur": "Promo offers کیسے کام کرتے ہیں؟",
    "a_ur": "مالک سیٹنگز میں آفر اور کوپن کوڈ سیٹ کرتا ہے۔ گاہک checkout یا cart میں کوپن لگا کر فیصد رعایت حاصل کرتے ہیں۔",
    "q_ar": "كيف تعمل عروض promo؟",
    "a_ar": "يحدد المالك عرضاً ورمز قسيمة في الإعدادات. يطبق العملاء القسيمة عند Checkout أو في Cart ويحصلون على خصم بالنسبة المئوية.",
    "q_fa": "پیشنهادهای promo چگونه کار می‌کنند؟",
    "a_fa": "مالک یک پیشنهاد و کد کوپن در تنظیمات تعیین می‌کند. مشتریان کوپن را در Checkout یا Cart اعمال می‌کنند و تخفیف درصدی می‌گیرند.",
    "q_hi": "Promo ऑफ़र कैसे काम करते हैं?",
    "a_hi": "मालिक सेटिंग्स में ऑफ़र और कूपन कोड सेट करता है। ग्राहक Checkout या Cart पर कूपन लागू करते हैं और प्रतिशत छूट पाते हैं।",
    "q_bn": "Promo অফারগুলি কীভাবে কাজ করে?",
    "a_bn": "মালিক সেটিংস-এ একটি অফার এবং কুপন কোড সেট করেন। গ্রাহকরা Checkout বা Cart-এ কুপন প্রয়োগ করেন এবং শতাংশ ছাড় পান।",
    "q_es": "¿Cómo funcionan las ofertas promo?",
    "a_es": "El propietario fija una oferta y un código de cupón en Ajustes. Los clientes aplican el cupón en Checkout o en el Cart y obtienen el descuento porcentual.",
    "q_fr": "Comment fonctionnent les offres promo ?",
    "a_fr": "Le propriétaire définit une offre et un code promo dans Paramètres. Les clients appliquent le coupon à Checkout ou dans le Cart et obtiennent la remise en pourcentage.",
    "q_pt": "Como funcionam as ofertas promo?",
    "a_pt": "O proprietário define uma oferta e um código de cupom no Configurações. Os clientes aplicam o cupom no Checkout ou no Cart e obtêm o desconto percentual.",
    "q_tr": "Promo teklifleri nasıl çalışır?",
    "a_tr": "Sahip, Ayarlar'de bir teklif ve kupon kodu belirler. Müşteriler kuponu Checkout'ta veya Cart'ta uygular ve yüzde indirim alır.",
    "q_id": "Bagaimana cara kerja penawaran promo?",
    "a_id": "Pemilik menetapkan penawaran dan kode kupon di Pengaturan. Pelanggan menerapkan kupon di Checkout atau di Cart dan mendapatkan diskon persentase.",
    "q_zh": "Promo优惠如何工作？",
    "a_zh": "所有者在设置中设置优惠和优惠券代码。客户在Checkout或Cart中应用优惠券，即可获得百分比折扣。",
    "q_ru": "Как работают предложения promo?",
    "a_ru": "Владелец задаёт предложение и код купона в Настройки. Клиенты применяют купон в Checkout или в Cart и получают скидку в процентах.",
    "q_de": "Wie funktionieren Promo-Angebote?",
    "a_de": "Der Inhaber legt in Einstellungen ein Angebot und einen Gutscheincode fest. Kunden lösen den Gutschein bei Checkout oder im Cart ein und erhalten den prozentualen Rabatt.",
    "q_ja": "Promoオファーはどのように機能しますか？",
    "a_ja": "所有者が設定でオファーとクーポンコードを設定します。お客様はCheckoutまたはCartでクーポンを適用し、割引率分の割引を受けます。"
  },
  {
    "id": "password_change",
    "cat": "Login & Account",
    "kw": [
      "change password",
      "new password"
    ],
    "q": "How do I change my password?",
    "a": "Use Forgot Password on the login page to get a reset link by email, or use Change Password after signing in.",
    "q_ur": "پاس ورڈ کیسے تبدیل کروں؟",
    "a_ur": "لاگ ان پیج پر Forgot Password سے ای میل پر ری سیٹ لنک حاصل کریں، یا سائن ان کے بعد Change Password استعمال کریں۔",
    "q_ar": "كيف أغيّر كلمة المرور؟",
    "a_ar": "استخدم Forgot Password في صفحة تسجيل الدخول للحصول على رابط إعادة تعيين عبر البريد الإلكتروني، أو استخدم Change Password بعد تسجيل الدخول.",
    "q_fa": "چگونه رمز عبور را تغییر دهم؟",
    "a_fa": "از Forgot Password در صفحه ورود برای دریافت لینک بازنشانی از طریق ایمیل استفاده کنید، یا پس از ورود از Change Password استفاده کنید.",
    "q_hi": "मैं अपना पासवर्ड कैसे बदलूँ?",
    "a_hi": "ईमेल से रीसेट लिंक पाने के लिए login पेज पर Forgot Password का उपयोग करें, या साइन इन के बाद Change Password का उपयोग करें।",
    "q_bn": "আমি কীভাবে আমার পাসওয়ার্ড পরিবর্তন করব?",
    "a_bn": "ইমেইলের মাধ্যমে রিসেট লিংক পেতে লগইন পেজে Forgot Password ব্যবহার করুন, অথবা সাইন ইন করার পর Change Password ব্যবহার করুন।",
    "q_es": "¿Cómo cambio mi contraseña?",
    "a_es": "Use Forgot Password en la página de inicio de sesión para recibir un enlace de restablecimiento por correo electrónico, o use Change Password después de iniciar sesión.",
    "q_fr": "Comment changer mon mot de passe ?",
    "a_fr": "Utilisez Forgot Password sur la page de connexion pour recevoir un lien de réinitialisation par e-mail, ou utilisez Change Password après vous être connecté.",
    "q_pt": "Como altero minha senha?",
    "a_pt": "Use Forgot Password na página de login para receber um link de redefinição por e-mail ou use Change Password após entrar.",
    "q_tr": "Şifremi nasıl değiştiririm?",
    "a_tr": "E-posta ile sıfırlama bağlantısı almak için giriş sayfasında Forgot Password'u kullanın veya giriş yaptıktan sonra Change Password'u kullanın.",
    "q_id": "Bagaimana cara mengubah kata sandi?",
    "a_id": "Gunakan Forgot Password di halaman login untuk mendapatkan tautan reset melalui email, atau gunakan Change Password setelah masuk.",
    "q_zh": "如何更改密码？",
    "a_zh": "使用登录页面上的Forgot Password通过电子邮件获取重置链接，或在登录后使用Change Password。",
    "q_ru": "Как изменить пароль?",
    "a_ru": "Используйте Forgot Password на странице входа, чтобы получить ссылку сброса по e-mail, или используйте Change Password после входа.",
    "q_de": "Wie ändere ich mein Passwort?",
    "a_de": "Verwenden Sie Forgot Password auf der Anmeldeseite, um einen Link zum Zurücksetzen per E-Mail zu erhalten, oder verwenden Sie Change Password nach der Anmeldung.",
    "q_ja": "パスワードを変更するにはどうすればよいですか？",
    "a_ja": "ログインページのForgot Passwordを使用して、メールでリセットリンクを受け取るか、サインイン後にChange Passwordを使用してください。"
  },
  {
    "id": "whatsapp",
    "kw": [
      "whatsapp",
      "meta",
      "connect whatsapp",
      "sending"
    ],
    "cat": "Customers",
    "q": "Does CMS send WhatsApp campaigns?",
    "a": "No. CMS keeps the customer record, consent, pipeline and follow-ups. Sending is done from SCMS after full calculation and your approval, to opted-in customers only. Live WhatsApp sending: Coming Soon until Meta business verification and number connection are complete.",
    "q_ur": "کیا CMS WhatsApp مہمات بھیجتا ہے؟",
    "a_ur": "نہیں۔ CMS کسٹمر ریکارڈ، اجازت، پائپ لائن اور فالو اپ رکھتا ہے۔ بھیجنا SCMS سے مکمل حساب اور آپ کی منظوری کے بعد صرف آپٹ اِن کسٹمر کو ہوتا ہے۔ لائیو WhatsApp بھیجنا: Meta کاروباری تصدیق اور نمبر کنکشن مکمل ہونے تک جلد آ رہا ہے۔"
  },
  {
    "id": "anti_block",
    "kw": [
      "block",
      "blocked",
      "ban",
      "spam",
      "safe",
      "policy"
    ],
    "cat": "Customers",
    "q": "How is consent kept safe?",
    "a": "Keep opt-in proof on every customer record; imported customers start with no opt-in. Only opted-in customers are ever counted for sending in SCMS, warmed up slowly with a daily cap and quality watch — never a blast. Bulk DM is prohibited.",
    "q_ur": "اجازت محفوظ کیسے رکھی جاتی ہے؟",
    "a_ur": "ہر کسٹمر ریکارڈ پر آپٹ اِن ثبوت رکھیں؛ درآمد شدہ کسٹمر بغیر آپٹ اِن کے شروع ہوتے ہیں۔ SCMS میں بھیجنے کے لیے صرف آپٹ اِن کسٹمر گنے جاتے ہیں، روزانہ حد اور کوالٹی نگرانی کے ساتھ آہستہ بڑھایا جاتا ہے — کبھی بلاسٹ نہیں۔ بلک DM ممنوع ہے۔"
  },
  {
    "id": "support",
    "kw": [
      "help",
      "support",
      "guide",
      "contact",
      "faq"
    ],
    "cat": "Getting Started",
    "q": "Where can I get help?",
    "a": "Tap the chat icon on any page to ask this Support AI bot, open the FAQs page, or read the User Guide page for step-by-step help on every tab.",
    "q_ur": "مجھے مدد کہاں سے مل سکتی ہے؟",
    "a_ur": "اس سپورٹ AI بوٹ سے پوچھنے کے لیے کسی بھی پیج پر چیٹ آئیکن دبائیں، FAQs پیج کھولیں، یا ہر ٹیب کی مرحلہ وار مدد کے لیے یوزر گائیڈ پیج پڑھیں۔"
  },
  {
    "id": "logout",
    "cat": "Login & Account",
    "kw": [
      "logout",
      "log out",
      "sign out",
      "exit"
    ],
    "q": "How do I log out?",
    "a": "Tap the Logout button at the bottom of the sidebar. You will return to the main page.",
    "q_ur": "لاگ آؤٹ کیسے کروں؟",
    "a_ur": "سائیڈبار کے نیچے Logout بٹن دبائیں۔ آپ main page پر واپس آ جائیں گے۔",
    "q_ar": "كيف أسجّل الخروج؟",
    "a_ar": "اضغط زر Logout في أسفل الشريط الجانبي. ستعود إلى الصفحة الرئيسية.",
    "q_fa": "چگونه خارج شوم؟",
    "a_fa": "روی دکمه Logout در پایین نوار کناری بزنید. به صفحه اصلی بازمی‌گردید.",
    "q_hi": "मैं लॉग आउट कैसे करूँ?",
    "a_hi": "साइडबार के नीचे Logout बटन दबाएँ। आप मुख्य पेज पर वापस आ जाएँगे।",
    "q_bn": "আমি কীভাবে লগ আউট করব?",
    "a_bn": "সাইডবারের নীচে Logout বোতাম চাপুন। আপনি মূল পেজে ফিরে যাবেন।",
    "q_es": "¿Cómo cierro sesión?",
    "a_es": "Toque el botón Logout en la parte inferior de la barra lateral. Volverá a la página principal.",
    "q_fr": "Comment me déconnecter ?",
    "a_fr": "Appuyez sur le bouton Logout en bas de la barre latérale. Vous reviendrez à la page principale.",
    "q_pt": "Como faço logout?",
    "a_pt": "Toque no botão Logout na parte inferior da barra lateral. Você voltará à página principal.",
    "q_tr": "Nasıl çıkış yaparım?",
    "a_tr": "Kenar çubuğunun altındaki Logout düğmesine dokunun. Ana sayfaya dönersiniz.",
    "q_id": "Bagaimana cara keluar?",
    "a_id": "Ketuk tombol Logout di bagian bawah sidebar. Anda akan kembali ke halaman utama.",
    "q_zh": "如何退出登录？",
    "a_zh": "点击侧边栏底部的Logout按钮。您将返回主页。",
    "q_ru": "Как выйти?",
    "a_ru": "Нажмите кнопку Logout внизу боковой панели. Вы вернётесь на главную страницу.",
    "q_de": "Wie melde ich mich ab?",
    "a_de": "Tippen Sie unten in der Seitenleiste auf die Schaltfläche Logout. Sie kehren zur Hauptseite zurück.",
    "q_ja": "ログアウトするにはどうすればよいですか？",
    "a_ja": "サイドバーの下部にあるLogoutボタンをタップしてください。メインページに戻ります。"
  },
  {
    "id": "contacts_why",
    "kw": [
      "what is contacts",
      "contacts for",
      "why contacts",
      "audience"
    ],
    "cat": "Customers",
    "q": "What is the Customers page for?",
    "a": "Customers is your one record per customer — phone, city, tag, source, consent, deals, tasks, tickets and timeline together. Import from Excel/CSV with a preview first; imported customers start with no opt-in.",
    "q_ur": "کسٹمر پیج کس لیے ہے؟",
    "a_ur": "کسٹمر ہر کسٹمر کا ایک ریکارڈ ہے — فون، شہر، ٹیگ، ذریعہ، اجازت، ڈیل، ٹاسک، ٹکٹ اور ٹائم لائن اکٹھے۔ پہلے جھلک کے ساتھ Excel/CSV سے درآمد کریں؛ درآمد شدہ کسٹمر بغیر آپٹ اِن کے شروع ہوتے ہیں۔"
  },
  {
    "id": "one_roof",
    "kw": [
      "one roof",
      "one-roof",
      "mechanism",
      "growth",
      "reply rules",
      "unified",
      "calendar",
      "ek chhat"
    ],
    "cat": "Customers",
    "q": "What is the one-window mechanism?",
    "a": "One window means your customers live in one record: deals, follow-ups, tickets, consent and timeline together in CMS, linked through the Branleash Hub to SCMS for sending, SCCMS for content and BMS for orders and accounts.",
    "q_ur": "ون ونڈو نظام کیا ہے؟",
    "a_ur": "ون ونڈو کا مطلب ہے آپ کے کسٹمر ایک ریکارڈ میں رہتے ہیں: ڈیل، فالو اپ، ٹکٹ، اجازت اور ٹائم لائن CMS میں اکٹھے، Branleash Hub کے ذریعے بھیجنے کے لیے SCMS، مواد کے لیے SCCMS اور آرڈر و کھاتوں کے لیے BMS سے جڑے ہوئے۔"
  },
  {
    "id": "integrations",
    "kw": [
      "integrations",
      "connect",
      "chatgpt",
      "claude",
      "ai connect",
      "connect ai",
      "whatsapp connect",
      "api",
      "gemini"
    ],
    "cat": "Settings",
    "q": "Where do I connect my channels and my own AI?",
    "a": "Open Integrations in CMS. Connect Your AI (ChatGPT, Claude, Gemini, Z.ai and more) is a Pro feature: your AI drafts and reports, and you approve before anything sends or spends. Live channel sending connects in SCMS — Coming Soon until business verification.",
    "q_ur": "میں اپنے چینل اور اپنی AI کہاں سے جوڑوں؟",
    "a_ur": "CMS میں انٹیگریشنز کھولیں۔ اپنی AI جوڑنا (ChatGPT، Claude، Gemini، Z.ai اور مزید) پرو فیچر ہے: آپ کی AI ڈرافٹ اور رپورٹ بناتی ہے، اور کچھ بھی بھیجنے یا خرچ ہونے سے پہلے آپ منظوری دیتے ہیں۔ لائیو چینل بھیجنا SCMS میں جڑتا ہے — کاروباری تصدیق تک جلد آ رہا ہے۔"
  }
];

(function(){
  var KB = window.SUPPORT_KB || [];
  function lang(){ try { return localStorage.getItem("lang") || "en"; } catch(e){ return "en"; } }
  function t(k){
    var l = lang();
    try { if (typeof LM_LANG !== "undefined" && LM_LANG[l] && LM_LANG[l][k]) return LM_LANG[l][k]; } catch(e){}
    try { if (typeof LM_LANG !== "undefined" && LM_LANG.en && LM_LANG.en[k]) return LM_LANG.en[k]; } catch(e){}
    var FB = {bot_title:"Support AI", bot_hello:"Hi! Ask me anything about the software.", bot_ph:"Type your question...", bot_nomatch:"I couldn't find an exact answer. Try one of these topics or open the FAQs page."};
    return FB[k] || ({folder_notconn:"Not connected",folder_conn:"Connected"}[k] || k.replace(/_/g," ").replace(/^./,function(c){return c.toUpperCase();}));
  }
  function qOf(e){ var l = lang(); if (l === "en") return e.q; return e["q_" + l] || e.q; }
  function aOf(e){ var l = lang(); if (l === "en") return e.a; return e["a_" + l] || e.a; }
  function norm(s){ return (s || "").toLowerCase().replace(/[\u064B-\u0652\u0640]/g,""); }
  function score(q, e){
    var s = 0, nq = norm(q);
    (e.kw || []).forEach(function(k){ if (nq.indexOf(norm(k)) !== -1) s += 3; });
    norm(e.q).split(/[^a-z0-9\u0600-\u06FF\u0900-\u097F\u0980-\u09FF\u0400-\u04FF]+/).forEach(function(w){ if (w.length > 2 && nq.indexOf(w) !== -1) s += 1; });
    if (e.q_ur) norm(e.q_ur).split(/[^a-z0-9\u0600-\u06FF\u0900-\u097F\u0980-\u09FF\u0400-\u04FF]+/).forEach(function(w){ if (w.length > 2 && nq.indexOf(w) !== -1) s += 2; });
    var lq = e["q_" + lang()]; if (lq){ norm(lq).split(/[^a-z0-9\u0600-\u06FF\u0900-\u097F\u0980-\u09FF\u0400-\u04FF]+/).forEach(function(w){ if (w.length > 2 && nq.indexOf(w) !== -1) s += 2; }); if (nq.indexOf(norm(lq)) !== -1) s += 10; }
    return s;
  }
  function best(q){
    var top = null, ts = 0;
    KB.forEach(function(e){ var s = score(q, e); if (s > ts) { ts = s; top = e; } });
    return ts > 0 ? top : null;
  }

  window.LM_BCP47 = {en:"en-US",ur:"ur-PK",ar:"ar-SA",fa:"fa-IR",hi:"hi-IN",bn:"bn-BD",es:"es-ES",fr:"fr-FR",pt:"pt-PT",tr:"tr-TR",id:"id-ID",zh:"zh-CN",ru:"ru-RU",de:"de-DE",ja:"ja-JP"};
  window.LM_listen = function(inputEl){
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR){ alert(t("voice_no_support")); return; }
    var rec = new SR();
    rec.lang = window.LM_BCP47[lang()] || "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = function(ev){
      var txt = (ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || "";
      if (txt && inputEl){ inputEl.value = (inputEl.value ? inputEl.value + " " : "") + txt; try { inputEl.dispatchEvent(new Event("input")); } catch(e){} inputEl.focus(); }
    };
    rec.onerror = function(){};
    try { rec.start(); } catch(e){}
  };
  window.LM_speak = function(text){
    try {
      if (!("speechSynthesis" in window) || !text) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      var loc = window.LM_BCP47[lang()] || "en-US";
      u.lang = loc;
      var vs = window.speechSynthesis.getVoices() || [];
      var v = null;
      for (var i = 0; i < vs.length; i++){ if (vs[i].lang && vs[i].lang.toLowerCase().indexOf(loc.slice(0, 2).toLowerCase()) === 0){ v = vs[i]; break; } }
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch(e){}
  };
  var themeBtn = "#7a1f2b";
  try { var _lt = JSON.parse(localStorage.getItem("lm_theme") || "{}"); if (_lt.button) themeBtn = _lt.button; } catch(e){}
  var css = ".sb-btn{position:fixed;right:14px!important;left:auto!important;bottom:18px;width:58px;height:58px;border-radius:50%;background:'+themeBtn+';color:#fff;border:none;font-size:26px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3);z-index:9999}"
  + ".sb-panel{position:fixed;right:14px!important;left:auto!important;bottom:86px;z-index:100000;width:360px;max-width:92vw;height:480px;max-height:75vh;background:var(--cms-card,#fff);color:var(--cms-text,#14201a);border:1px solid var(--cms-border,#d8e2dc);border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.25);z-index:9999;display:flex;flex-direction:column;overflow:hidden;font-family:inherit}"
  + ".sb-head{background:'+themeBtn+';color:#fff;padding:12px 14px;font-weight:700;display:flex;justify-content:space-between;align-items:center}"
  + ".sb-head a{color:#fff;font-size:13px;margin-right:10px;text-decoration:underline}"
  + ".sb-head button{background:none;border:none;color:#fff;font-size:16px;cursor:pointer}"
  + ".sb-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;background:var(--cms-soft,#f7e8eb)}"
  + ".sb-m{max-width:85%;padding:9px 12px;border-radius:12px;font-size:14px;line-height:1.5;white-space:pre-wrap}"
  + ".sb-bot{background:#fff;border:1px solid var(--cms-border,#e3ccd1);align-self:flex-start}"
  + ".sb-user{background:'+themeBtn+';color:#fff;align-self:flex-end}"
  + ".sb-chips{display:flex;flex-wrap:wrap;gap:6px;padding:8px 10px;background:#fff;border-top:1px solid #eee}"
  + ".sb-chips button{background:var(--cms-soft,#f7e8eb);border:1px solid '+themeBtn+';color:'+themeBtn+';border-radius:16px;padding:5px 10px;font-size:12px;cursor:pointer}"
  + ".sb-input{display:flex;border-top:1px solid #eee;padding:8px}"
  + ".sb-input input{flex:1;border:1px solid #ccc;border-radius:8px;padding:9px 10px;font-size:14px}"
  + ".sb-input button{background:'+themeBtn+';color:#fff;border:none;border-radius:8px;padding:0 14px;margin-left:8px;font-size:16px;cursor:pointer}"
  + 'html[dir="rtl"] .sb-btn{right:18px!important;left:auto!important}'
  + 'html[dir="rtl"] .sb-panel{right:18px!important;left:auto!important}';
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var btn = document.createElement("button"); btn.id = "sbBtn"; btn.className = "sb-btn"; btn.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>'; btn.title = "Support AI";
  var panel = document.createElement("div"); panel.id = "sbPanel"; panel.className = "sb-panel"; panel.style.display = "none";
  panel.innerHTML = '<div class="sb-head"><span><span id="sbTitle"></span></span><span><a href="/faq.html">FAQs</a><button id="sbSpeak" title="Voice on/off" aria-label="Voice on/off">Voice</button><button id="sbClose">✕</button></span></div><div id="sbMsgs" class="sb-msgs"></div><div id="sbChips" class="sb-chips"></div><div class="sb-input"><input id="sbText" type="text"><button id="sbMic" title="Speak" aria-label="Speak">Mic</button><button id="sbSend" aria-label="Send">Send</button></div>';
  document.body.appendChild(btn); document.body.appendChild(panel);
  var msgs = panel.querySelector("#sbMsgs"), input = panel.querySelector("#sbText");
  var CHIP_IDS = ["start","contacts_add","segments","subscription","support"];
  function addMsg(txt, who){
    var d = document.createElement("div"); d.className = "sb-m sb-" + who; d.textContent = txt;
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
  }
  function renderChips(){
    var c = panel.querySelector("#sbChips"); c.innerHTML = "";
    CHIP_IDS.forEach(function(id){
      var e = KB.filter(function(x){ return x.id === id; })[0]; if (!e) return;
      var b = document.createElement("button"); b.textContent = qOf(e);
      b.onclick = function(){ ask(qOf(e)); }; c.appendChild(b);
    });
  }
  var speakOn = true;
  function ask(q){
    addMsg(q, "user");
    var e = best(q);
    var ans;
    if (e) { ans = aOf(e); addMsg(ans, "bot"); }
    else {
      ans = t("bot_nomatch");
      addMsg("🤖 ...", "bot");
      var _wait = msgs.lastChild;
      fetch("https://knobvpnvbvdgogkmldby.supabase.co/functions/v1/ai-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json", "apikey": window.LM_KEY || "", "Authorization": "Bearer " + (window.LM_KEY || "") },
        body: JSON.stringify({ prompt: "You are the support assistant of Branleash software (WhatsApp/Email/SMS/Social marketing for businesses). STRICT RULE - Answer ONLY the question asked, in 2-3 short sentences. Do not add extra sections or advice the customer did not ask for. If unsure, suggest opening a support ticket from the Guide page. Question: " + q, language: lang() })
      }).then(function(r){ return r.json(); }).then(function(d){
        var a = (d && d.text) ? d.text : ans;
        if (_wait) _wait.remove();
        addMsg(a, "bot");
        if (speakOn) window.LM_speak(a);
      }).catch(function(){ if (_wait) _wait.remove(); addMsg(ans, "bot"); });
      return;
    }
    if (speakOn) window.LM_speak(ans);
  }
  function send(){ var q = input.value.trim(); if (!q) return; input.value = ""; ask(q); }
  var opened = false;
  btn.onclick = function(){
    var show = panel.style.display === "none";
    panel.style.display = show ? "flex" : "none";
    if (show) { panel.querySelector("#sbTitle").textContent = t("bot_title"); input.placeholder = t("bot_ph"); renderChips(); if (!opened) { opened = true; addMsg(t("bot_hello"), "bot"); } }
  };
  panel.querySelector("#sbClose").onclick = function(){ panel.style.display = "none"; };
  panel.querySelector("#sbSpeak").onclick = function(){ speakOn = !speakOn; this.textContent = speakOn ? "🔊" : "🔇"; if (!speakOn && ("speechSynthesis" in window)) window.speechSynthesis.cancel(); };
  panel.querySelector("#sbMic").onclick = function(){ window.LM_listen(input); };
  panel.querySelector("#sbSend").onclick = send;
  input.addEventListener("keydown", function(ev){ if (ev.key === "Enter") send(); });
})();

/* Branleash Folder (v84) — customer local folder storage.
   File System Access API (Chrome/Edge on desktop): the customer picks a folder
   (or creates one in the picker with "New folder"); its handle is kept in
   IndexedDB (NOT localStorage — a folder handle cannot live there). The browser
   asks permission again on each visit; nothing is read or written without it.
   Uploads save a copy into the folder when connected; Supabase Storage stays
   the fallback. Mobile / Safari / Firefox cannot grant lasting folder access —
   the panel says so honestly and offers a read-only folder preview instead.
   v84 HANG FIX: the folder is NEVER scanned on page load. restore() only
   re-checks permission and shows the last cached count/size from localStorage.
   A real scan runs ONLY when the user taps "Create / Choose folder" or
   "Refresh folder info", capped at 200 files / 2 levels deep, chunked so the
   page never blocks, with a 5-second timeout. Saving a copy only bumps the
   cached count instead of re-scanning the whole folder. Every folder API call
   is feature-detected and wrapped in try/catch, so an unsupported browser or
   a denied permission can never freeze the page. No SQL, no schema change.
   Files are never deleted without confirmation. */
(function(){
  var DB_NAME = "branleash-folder";
  var STORE = "handles";
  var HANDLE_KEY = "main";
  var CACHE_KEY = "blf-stats-v1";   /* localStorage: {files, bytes, truncated, at} */
  var MAX_SCAN_FILES = 200;
  var MAX_SCAN_DEPTH = 2;           /* the folder itself is depth 0 */
  var SCAN_TIMEOUT_MS = 5000;
  var SCAN_YIELD_EVERY = 25;        /* yield to the UI thread this often */
  var supported = false;
  try { supported = ("showDirectoryPicker" in window) && ("indexedDB" in window); } catch(e){ supported = false; }
  var handle = null;
  var folderName = null;
  var folderStats = null;   /* {files, bytes, truncated} — cached, or from a user-tapped scan */
  var cloudCount = null;    /* media_library rows, set by Planner loadMedia or counted here */
  var cloudTried = false;
  var scanInProgress = false;
  var scannedThisSession = false;

  function idbOpen(){
    return new Promise(function(res, rej){
      var r;
      try { r = indexedDB.open(DB_NAME, 1); } catch(e){ rej(e); return; }
      r.onupgradeneeded = function(){ try { r.result.createObjectStore(STORE); } catch(e){} };
      r.onsuccess = function(){ res(r.result); };
      r.onerror = function(){ rej(r.error || new Error("indexedDB error")); };
    });
  }
  function idbGet(key){
    return idbOpen().then(function(db){
      return new Promise(function(res){
        try {
          var t = db.transaction(STORE, "readonly").objectStore(STORE).get(key);
          t.onsuccess = function(){ res(t.result || null); };
          t.onerror = function(){ res(null); };
        } catch(e){ res(null); }
      });
    }).catch(function(){ return null; });
  }
  function idbPut(key, val){
    return idbOpen().then(function(db){
      return new Promise(function(res, rej){
        try {
          var tx = db.transaction(STORE, "readwrite");
          tx.objectStore(STORE).put(val, key);
          tx.oncomplete = function(){ res(true); };
          tx.onerror = function(){ rej(tx.error || new Error("put failed")); };
        } catch(e){ rej(e); }
      });
    });
  }
  function idbDel(key){
    return idbOpen().then(function(db){
      return new Promise(function(res){
        try {
          var tx = db.transaction(STORE, "readwrite");
          tx.objectStore(STORE).delete(key);
          tx.oncomplete = function(){ res(true); };
          tx.onerror = function(){ res(false); };
        } catch(e){ res(false); }
      });
    }).catch(function(){ return false; });
  }
  function fmtBytes(n){
    if (n === null || n === undefined) return "—";
    if (n < 1024) return n + " B";
    if (n < 1024*1024) return (n/1024).toFixed(1) + " KB";
    if (n < 1024*1024*1024) return (n/1024/1024).toFixed(1) + " MB";
    return (n/1024/1024/1024).toFixed(2) + " GB";
  }
  function all(sel){ try { return Array.prototype.slice.call(document.querySelectorAll(sel)); } catch(e){ return []; } }
  function setText(sel, txt){ all(sel).forEach(function(el){ el.textContent = txt; }); }
  function setShow(sel, show){ all(sel).forEach(function(el){ el.style.display = show ? "" : "none"; }); }
  function t(key){
    try {
      var l = localStorage.getItem("lang") || "en";
      if (window.LM_LANG && LM_LANG[l] && LM_LANG[l][key]) return LM_LANG[l][key];
      if (window.LM_LANG && LM_LANG.en && LM_LANG.en[key]) return LM_LANG.en[key];
    } catch(e){}
    return ({folder_notconn:"Not connected",folder_conn:"Connected"}[key] || key.replace(/_/g," ").replace(/^./,function(c){return c.toUpperCase();}));
  }
  function setMsg(key){ setText("[data-blf-msg]", t(key)); }
  function loadCachedStats(){
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || typeof s.files !== "number" || typeof s.bytes !== "number") return null;
      return { files: s.files, bytes: s.bytes, truncated: !!s.truncated };
    } catch(e){ return null; }
  }
  function saveCachedStats(s){
    try {
      if (!s) localStorage.removeItem(CACHE_KEY);
      else localStorage.setItem(CACHE_KEY, JSON.stringify({ files: s.files, bytes: s.bytes, truncated: !!s.truncated, at: Date.now() }));
    } catch(e){}
  }
  /* Capped, chunked, time-boxed scan. Never throws. Yields to the UI thread
     regularly so the page stays responsive even on a big folder. */
  async function scan(h){
    var files = 0, bytes = 0, truncated = false;
    var deadline = Date.now() + SCAN_TIMEOUT_MS;
    var seen = 0;
    function timedOut(){ return truncated || Date.now() > deadline; }
    function yieldUi(){
      return new Promise(function(res){ try { setTimeout(res, 0); } catch(e){ res(); } });
    }
    async function walk(dir, depth){
      if (timedOut()) return;
      var it = null;
      try {
        if (!dir || typeof dir.values !== "function") return;
        it = dir.values();
      } catch(e){ return; }
      try {
        while (true){
          if (timedOut()) return;
          var step;
          try { step = await it.next(); } catch(e){ return; }
          if (!step || step.done) break;
          var e = step.value;
          if (!e) continue;
          seen++;
          if (seen % SCAN_YIELD_EVERY === 0) await yieldUi();
          if (e.kind === "file"){
            files++;
            try { var f = await e.getFile(); bytes += (f && f.size) || 0; } catch(_){}
            if (files >= MAX_SCAN_FILES){ truncated = true; return; }
          } else if (e.kind === "directory"){
            if (depth < MAX_SCAN_DEPTH) await walk(e, depth + 1);
          }
        }
      } catch(_){}
    }
    try { await walk(h, 0); } catch(_){}
    return { files: files, bytes: bytes, truncated: truncated };
  }
  function getClient(){
    try { if (window.sb) return window.sb; } catch(e){}
    try { if (typeof sb !== "undefined" && sb) return sb; } catch(e){}
    return null;
  }
  function getBusiness(){
    try { if (window.myBusiness && window.myBusiness.id) return window.myBusiness; } catch(e){}
    try { if (typeof myBusiness !== "undefined" && myBusiness && myBusiness.id) return myBusiness; } catch(e){}
    return null;
  }
  async function refreshCloud(){
    if (cloudTried) return;
    cloudTried = true;
    try {
      var client = getClient();
      if (!client || !client.from) return;
      var biz = getBusiness();
      if (biz){
        var r = await client.from("media_library").select("id", { count: "exact", head: true }).eq("business_id", biz.id);
        if (typeof r.count === "number"){ cloudCount = r.count; paint(); }
        return;
      }
      var u = await client.auth.getUser();
      if (!u || !u.data || !u.data.user) return;
      var b = await client.from("businesses").select("id").eq("auth_user_id", u.data.user.id);
      if (!b.data || !b.data.length) return;
      var ids = b.data.map(function(x){ return x.id; });
      var c = await client.from("media_library").select("id", { count: "exact", head: true }).in("business_id", ids);
      if (typeof c.count === "number"){ cloudCount = c.count; paint(); }
    } catch(e){ /* best effort — meter keeps showing "—" */ }
  }
  function paint(){
    var connected = !!handle;
    setText("[data-blf-status]", connected ? t("folder_conn") : t("folder_notconn"));
    setText("[data-blf-name]", connected && folderName ? " — " + folderName : "");
    setShow("[data-blf-disc]", connected);
    setShow("[data-blf-create]", supported && !connected);
    setShow("[data-blf-choose]", supported && !connected);
    setShow("[data-blf-refresh]", connected);
    setShow("[data-blf-mobile]", !supported);
    setShow("[data-blf-fallback]", !supported);
    if (connected && folderStats){
      setText("[data-blf-local]", folderStats.files + (folderStats.truncated ? "+" : "") + " " + t("folder_files") + " • " + fmtBytes(folderStats.bytes));
    } else if (connected){
      setText("[data-blf-local]", "…");
    } else {
      setText("[data-blf-local]", "—");
    }
    setText("[data-blf-cloud]", (cloudCount === null) ? "—" : (cloudCount + " " + t("folder_files")));
    var bar = null;
    try { bar = document.querySelector("[data-blf-bar]"); } catch(e){ bar = null; }
    if (bar){
      var lf = (folderStats && folderStats.files) || 0;
      var total = lf + (cloudCount || 0);
      bar.style.width = total ? Math.round(100 * lf / total) + "%" : "0%";
    }
  }
  async function connect(){
    if (!supported){ setMsg("folder_nosupport"); return { ok:false, reason:"unsupported" }; }
    var h = null;
    try {
      /* Same picker for both buttons: Chrome's picker has a "New folder"
         button, so "Create" = pick a place, press New folder, name it Branleash. */
      h = await window.showDirectoryPicker({ id: "branleash", mode: "readwrite" });
    } catch(e){
      if (e && e.name === "AbortError") return { ok:false, reason:"cancelled" };
      setMsg("folder_nosupport"); return { ok:false, reason:"unsupported" };
    }
    var perm = "prompt";
    try {
      if (h && typeof h.requestPermission === "function") perm = await h.requestPermission({ mode: "readwrite" });
      else perm = "denied";
    } catch(e){ perm = "denied"; }
    if (perm !== "granted"){ setMsg("folder_denied"); return { ok:false, reason:"denied" }; }
    handle = h; folderName = h.name || "";
    try { await idbPut(HANDLE_KEY, h); } catch(e){}
    /* User tapped Connect, so one capped scan is allowed here. */
    try { folderStats = await scan(h); } catch(e){ folderStats = null; }
    saveCachedStats(folderStats);
    scannedThisSession = true;
    paint();
    setMsg("folder_conn");
    refreshCloud();
    return { ok:true, name: folderName };
  }
  async function disconnect(){
    if (!handle) return { ok:false, reason:"not-connected" };
    try { if (!window.confirm(t("folder_disconnect_any"))) return { ok:false, reason:"cancelled" }; }
    catch(e){ return { ok:false, reason:"cancelled" }; }
    handle = null; folderName = null; folderStats = null;
    scannedThisSession = false;
    saveCachedStats(null);
    try { await idbDel(HANDLE_KEY); } catch(e){}
    setMsg("folder_disconnected");
    paint();
    return { ok:true };
  }
  async function saveCopy(file, sub){
    if (!handle || !file) return { ok:false, reason:"not-connected" };
    try {
      var perm = "granted";
      try {
        if (typeof handle.queryPermission === "function") perm = await handle.queryPermission({ mode:"readwrite" });
      } catch(e){ perm = "prompt"; }
      if (perm !== "granted"){
        try {
          if (typeof handle.requestPermission === "function") perm = await handle.requestPermission({ mode:"readwrite" });
          else perm = "denied";
        } catch(e){ perm = "denied"; }
        if (perm !== "granted") return { ok:false, reason:"denied" };
      }
      var dir = handle;
      if (sub) dir = await dir.getDirectoryHandle(sub, { create:true });
      var safe = String(file.name || "file").replace(/[\\/:*?"<>|]/g, "_");
      var fh = await dir.getFileHandle(Date.now() + "_" + safe, { create:true });
      var w = await fh.createWritable();
      await w.write(file);
      await w.close();
      /* v84: no full re-scan after every save — just bump the cached count. */
      if (folderStats){
        folderStats = { files: folderStats.files + 1, bytes: folderStats.bytes + (file.size || 0), truncated: folderStats.truncated };
      } else {
        folderStats = { files: 1, bytes: (file.size || 0), truncated: false };
      }
      saveCachedStats(folderStats);
      paint();
      return { ok:true };
    } catch(e){ return { ok:false, reason: (e && e.name) || "error" }; }
  }
  function previewPickedFolder(input){
    /* Mobile / Safari / Firefox fallback: a folder picked via <input
       webkitdirectory> cannot be kept — show a read-only count only. */
    try {
      var files = input.files || [];
      var bytes = 0, i;
      for (i = 0; i < files.length; i++) bytes += (files[i].size || 0);
      var name = "";
      if (files.length && files[0].webkitRelativePath) name = files[0].webkitRelativePath.split("/")[0];
      setText("[data-blf-fbinfo]", (name || "") + " — " + files.length + " " + t("folder_files") + " • " + fmtBytes(bytes));
      setMsg("folder_mobile");
    } catch(e){}
  }
  function setCloudCount(n){ cloudCount = n; paint(); }
  /* v84: user-tapped refresh ONLY. Never called automatically, never on load. */
  async function refreshFolderInfo(){
    if (!supported){ setMsg("folder_nosupport"); return { ok:false, reason:"unsupported" }; }
    if (!handle){ setMsg("folder_notconn"); return { ok:false, reason:"not-connected" }; }
    if (scanInProgress) return { ok:false, reason:"busy" };
    scanInProgress = true;
    try {
      var perm = "granted";
      try {
        if (typeof handle.queryPermission === "function") perm = await handle.queryPermission({ mode:"readwrite" });
      } catch(e){ perm = "prompt"; }
      if (perm !== "granted"){
        try {
          if (typeof handle.requestPermission === "function") perm = await handle.requestPermission({ mode:"readwrite" });
          else perm = "denied";
        } catch(e){ perm = "denied"; }
        if (perm !== "granted"){ setMsg("folder_denied"); return { ok:false, reason:"denied" }; }
      }
      try { folderStats = await scan(handle); } catch(e){ folderStats = loadCachedStats(); }
      saveCachedStats(folderStats);
      scannedThisSession = true;
      paint();
      setMsg("folder_conn");
      return { ok:true, files: folderStats ? folderStats.files : 0, bytes: folderStats ? folderStats.bytes : 0, truncated: !!(folderStats && folderStats.truncated) };
    } catch(e){
      return { ok:false, reason: (e && e.name) || "error" };
    } finally {
      scanInProgress = false;
    }
  }
  async function restore(){
    /* v84: NEVER scan on page load. Only re-check permission and show the
       cached count/size. A fresh scan happens only when the user taps
       "Refresh folder info" (or Connect). This is the hang fix. */
    if (!supported){ paint(); return; }
    var h = null;
    try { h = await idbGet(HANDLE_KEY); } catch(e){ h = null; }
    if (!h || !h.name){ paint(); return; }
    var perm = "prompt";
    try {
      if (typeof h.queryPermission === "function") perm = await h.queryPermission({ mode:"readwrite" });
      else perm = "prompt";
    } catch(e){ perm = "denied"; }
    if (perm === "granted"){
      handle = h; folderName = h.name || "";
      folderStats = loadCachedStats();
      paint(); refreshCloud();
    } else {
      /* Browser needs a tap to re-grant permission (user gesture required). */
      setMsg("folder_reconnect");
      paint();
    }
  }
  window.BranleashFolder = {
    supported: supported,
    isConnected: function(){ return !!handle; },
    connect: connect,
    disconnect: disconnect,
    saveCopy: saveCopy,
    setCloudCount: setCloudCount,
    previewPickedFolder: previewPickedFolder,
    refreshFolderInfo: refreshFolderInfo,
    refresh: function(){ paint(); refreshCloud(); }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", restore);
  else restore();
})();


/* Branleash v103 — icon-first pro design runtime.
   Icons first, less writing: rail tooltips (translated), heading/stat/empty icons,
   icon + short-label buttons, dynamic link icon, language globe.
   Text nodes are never changed, so dictionary translation keeps working. */
(function(){
  "use strict";
  var P = {
    home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
    chat:'<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
    users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    userplus:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
    sparkles:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/>',
    megaphone:'<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    checksquare:'<path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
    rss:'<path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1" fill="currentColor"/>',
    chart:'<path d="M3 3v18h18"/><path d="M8 17v-6M13 17V7M18 17v-9"/>',
    star:'<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
    bag:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    receipt:'<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M8 7h8M8 11h8"/>',
    building:'<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M2 21h20"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-3h4v3"/>',
    book:'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    help:'<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    send:'<path d="m22 2-7 20-4-9-9-4 20-7z"/><path d="M22 2 11 13"/>',
    trash:'<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    pencil:'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>',
    download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    refresh:'<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    check:'<path d="M20 6 9 17l-5-5"/>',
    x:'<path d="M18 6 6 18M6 6l12 12"/>',
    eye:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    play:'<path d="m6 4 14 8-14 8V4z"/>',
    pause:'<path d="M8 5v14M16 5v14"/>',
    mic:'<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
    sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    filter:'<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>',
    arrowl:'<path d="M19 12H5M12 19l-7-7 7-7"/>',
    arrowr:'<path d="M5 12h14M12 5l7 7-7 7"/>',
    wallet:'<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>',
    mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.08 4.18 2 2 0 0 1 4.06 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    dollar:'<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    trend:'<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    folder:'<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
    file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8"/>',
    image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
    link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7z"/>',
    globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    zap:'<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    plug:'<path d="M9 2v6M15 2v6"/><path d="M5 8h14v3a7 7 0 0 1-14 0V8z"/><path d="M12 18v4"/>',
    bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    message:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    ticket:'<path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6z"/><path d="M13 5v2M13 11v2M13 17v2"/>',
    funnel:'<path d="M3 4h18l-7 8v6l-4 2v-8L3 4z"/>',
    layers:'<path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
    thumbs:'<path d="M7 10v12H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h3zm0 0 4.5-7c1.5 0 2.5 1 2.5 2.5L13 10h6a2 2 0 0 1 2 2.4l-1.2 7A2 2 0 0 1 17.8 21H7"/>'
  };
  function svg(name, cls){
    return '<svg class="'+(cls||'btn-ic')+'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(P[name]||P.grid)+'</svg>';
  }
  /* v13 icon-size fix: these SVGs previously had no width/height and no CSS,
     so they expanded to fill the sidebar/button (huge icons). Size them here
     too, in case a page is missing the static style block. */
  try {
    if (!document.getElementById('cms13-icon-fix')) {
      var _ic = document.createElement('style'); _ic.id = 'cms13-icon-fix';
      _ic.textContent = ".sidebar a{display:flex!important;align-items:center!important;gap:10px!important}"
        + ".sidebar a .rail-ic{width:22px!important;height:22px!important;max-width:22px!important;max-height:22px!important;flex:0 0 22px!important}"
        + ".rail-label{min-width:0;overflow-wrap:anywhere}"
        + "button .btn-ic,.btn .btn-ic,a .btn-ic{width:18px!important;height:18px!important;max-width:18px!important;max-height:18px!important;flex:0 0 18px!important;vertical-align:-3px;margin-inline-end:7px}"
        + "button:has(>.btn-ic),.btn:has(>.btn-ic){display:inline-flex!important;align-items:center!important;justify-content:center!important}"
        + ".h-ic{display:inline-flex!important;align-items:center!important;justify-content:center!important;width:36px!important;height:36px!important;border-radius:10px;background:rgba(87,20,35,.12);margin-inline-end:10px;vertical-align:middle;flex:0 0 36px}"
        + ".h-ic svg{width:20px!important;height:20px!important;margin:0!important}"
        + ".stat-ic{display:flex!important;justify-content:center!important;margin-bottom:6px;color:var(--cms-heading,#641726)}.stat-ic svg{width:24px!important;height:24px!important;margin:0!important}"
        + ".empty-ic{display:flex!important;justify-content:center!important;margin-bottom:8px;color:var(--cms-heading,#641726)}.empty-ic svg{width:36px!important;height:36px!important;margin:0!important}"
        + ".lang-wrap{display:inline-flex!important;align-items:center!important;gap:6px!important}.lang-wrap>svg{width:18px!important;height:18px!important;flex:0 0 18px!important}"
        + "#railTip{position:fixed;z-index:9999;background:var(--cms-sidebar,#571423);color:#fff;padding:6px 10px;border-radius:8px;font:600 13px system-ui,sans-serif;pointer-events:none;opacity:0;transition:opacity .15s;box-shadow:0 6px 18px rgba(0,0,0,.25)}#railTip.on{opacity:1}";
      (document.head || document.documentElement).appendChild(_ic);
    }
  } catch(e){}
  var NAV = {'/dashboard.html':'grid','/command.html':'target','/customers.html':'users','/sources.html':'upload','/deals.html':'funnel','/tasks.html':'checksquare','/timeline.html':'clock','/tickets.html':'ticket','/segments.html':'layers','/automation.html':'zap','/folder.html':'folder','/assistant.html':'sparkles','/inbox.html':'inbox','/templates.html':'file','/approvals.html':'shield','/forms.html':'pencil','/reports.html':'chart','/reviews.html':'star','/services.html':'bag','/subscription.html':'card','/checkout.html':'receipt','/team.html':'userplus','/agency.html':'building','/licence.html':'lock','/integrations.html':'plug','/guide.html':'book','/faq.html':'help','/cart.html':'dollar','/bio.html':'link','/esign.html':'pencil','/channels.html':'rss','/contacts.html':'mail','/social_inbox.html':'share','/partner.html':'heart','/status.html':'bell','/terms.html':'shield'};
  function stripEmoji(t){ return String(t||'').replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]/gu,'').replace(/\s+/g,' ').trim(); }

  /* ---- rail: dynamic links + tooltip + translated title/aria sync ---- */
  var tip = null;
  function ensureTip(){
    if (!tip){ tip = document.createElement('div'); tip.id = 'railTip'; document.body.appendChild(tip); }
    return tip;
  }
  function syncRailItem(el){
    var lab = el.querySelector('.rail-label');
    if (lab){
      var t = stripEmoji(lab.textContent);
      if (t){ el.removeAttribute('title'); el.setAttribute('aria-label', t); el.dataset.tip = t; }
    }
  }
  function railify(el){
    if (el.dataset.railDone) { syncRailItem(el); return; }
    var href = el.getAttribute('href') || '';
    var label = stripEmoji(el.textContent) || 'Menu';
    el.innerHTML = svg(NAV[href] || 'grid', 'rail-ic') + '<span class="rail-label"></span>';
    el.querySelector('.rail-label').textContent = label;
    el.dataset.railDone = '1';
    syncRailItem(el);
  }
  function initRail(){
    var sb = document.querySelector('.sidebar');
    if (!sb) return;
    sb.querySelectorAll('a[href]').forEach(function(a){
      if (!a.querySelector('.rail-ic')) railify(a);
      else { a.dataset.railDone = '1'; syncRailItem(a); }
    });
    sb.querySelectorAll('.logout').forEach(syncRailItem);
    if (!sb.dataset.tipBound){
      sb.dataset.tipBound = '1';
      var show = function(e){
        var el = e.target.closest ? e.target.closest('a,button') : null;
        if (!el || !sb.contains(el)) return;
        syncRailItem(el);
        var t = el.dataset.tip || el.getAttribute('title');
        if (!t) return;
        var r = el.getBoundingClientRect(), tp = ensureTip();
        tp.textContent = t;
        if (window.innerWidth <= 820){
          tp.style.left = Math.max(8, r.left + r.width/2 - 40) + 'px';
          tp.style.top = (r.top - 38) + 'px';
        } else {
          var rtl = document.documentElement.dir === 'rtl';
          var lx = rtl ? (r.left - 12 - Math.max(90, t.length * 8)) : (r.right + 12);
          tp.style.left = Math.min(Math.max(8, lx), Math.max(8, window.innerWidth - 190)) + 'px';
          tp.style.top = (r.top + r.height/2 - 15) + 'px';
        }
        tp.classList.add('on');
      };
      var hide = function(){ if (tip) tip.classList.remove('on'); };
      sb.addEventListener('mouseover', show);
      sb.addEventListener('focusin', show);
      sb.addEventListener('mouseleave', hide);
      sb.addEventListener('focusout', hide);
      sb.addEventListener('click', hide);
    }
  }

  /* ---- headings: small icon chip, keyword based ---- */
  var HEAD_RULES = [
    [/wallet|balance|budget|payment|billing|price|subscription|checkout|recharge/i,'wallet'],
    [/contact|customer|people|team|member|audience/i,'users'],
    [/campaign|broadcast|megaphone|announce/i,'megaphone'],
    [/inbox|message|chat|reply|conversation/i,'message'],
    [/report|analytic|stat|roi|performance|insight/i,'chart'],
    [/review|rating|feedback/i,'star'],
    [/channel|social|platform/i,'rss'],
    [/integrat|connect|api/i,'plug'],
    [/calendar|schedule|planner|plan\b/i,'calendar'],
    [/approv/i,'checksquare'],
    [/guide|help|faq|how/i,'book'],
    [/ai|command|composer|write|draft|generate/i,'sparkles'],
    [/service|package|shop|store/i,'bag'],
    [/security|password|privacy/i,'shield'],
    [/folder|file|media|library/i,'folder'],
    [/setting|preference|theme/i,'sliders'],
    [/agency|business|company/i,'building'],
    [/notification|alert/i,'bell'],
    [/language/i,'globe']
  ];
  function headIcon(text){
    for (var i=0;i<HEAD_RULES.length;i++) if (HEAD_RULES[i][0].test(text)) return HEAD_RULES[i][1];
    return null;
  }
  function initHeadings(){
    document.querySelectorAll('.main h1, main h1, .content h1, .main h2, main h2, .main h3, main h3').forEach(function(h){
      if (h.querySelector('.h-ic') || h.querySelector('img')) return;
      var ic = headIcon(stripEmoji(h.textContent));
      if (!ic && h.tagName === 'H1'){
        var page = '/' + (location.pathname.split('/').pop() || 'dashboard.html');
        ic = NAV[page] || 'sparkles';
      }
      if (ic) h.insertAdjacentHTML('afterbegin', '<span class="h-ic" aria-hidden="true">'+svg(ic,'')+'</span>');
    });
  }

  /* ---- stat cards ---- */
  var STAT_RULES = [
    [/wallet|balance|\$/i,'wallet'],[/contact|opt-?in|people|customer/i,'users'],
    [/campaign/i,'megaphone'],[/queue|pending|wait/i,'clock'],
    [/deliver|sent|message/i,'send'],[/repl|inbox/i,'message'],
    [/revenue|earn|income|sale/i,'trend'],[/review|rating/i,'star'],
    [/click|open|view/i,'eye'],[/channel|connect/i,'rss']
  ];
  function initStats(){
    document.querySelectorAll('.stat').forEach(function(st){
      if (st.querySelector('.stat-ic')) return;
      var t = stripEmoji(st.textContent), ic = 'chart';
      for (var i=0;i<STAT_RULES.length;i++) if (STAT_RULES[i][0].test(t)){ ic = STAT_RULES[i][1]; break; }
      st.insertAdjacentHTML('afterbegin', '<span class="stat-ic" aria-hidden="true">'+svg(ic,'')+'</span>');
    });
  }

  /* ---- empty states ---- */
  function initEmpty(){
    document.querySelectorAll('.empty').forEach(function(el){
      if (el.querySelector('.empty-ic')) return;
      el.insertAdjacentHTML('afterbegin', '<span class="empty-ic" aria-hidden="true">'+svg('inbox','')+'</span>');
    });
  }

  /* ---- buttons: icon + short label ---- */
  var BTN_RULES = [
    [/^(add|new|create|\+)/i,'plus'],[/search|find/i,'search'],[/save/i,'save'],
    [/send|submit|launch|broadcast/i,'send'],[/delete|remove|trash/i,'trash'],
    [/edit|rename/i,'pencil'],[/download|export/i,'download'],[/upload|import/i,'upload'],
    [/refresh|reload|retry|sync/i,'refresh'],[/approve|accept|confirm|done|yes/i,'check'],
    [/reject|decline|cancel|close|dismiss/i,'x'],[/view|preview|open|see/i,'eye'],
    [/copy/i,'copy'],[/pause/i,'pause'],[/resume|run|start|play|execute/i,'play'],
    [/voice|speak|mic/i,'mic'],[/setting|option|customi|manage/i,'sliders'],
    [/filter/i,'filter'],[/connect/i,'plug'],[/disconnect/i,'x'],
    [/back|previous/i,'arrowl'],[/next|continue|proceed/i,'arrowr'],
    [/pay|checkout|subscribe|recharge|buy/i,'card'],[/write|draft|generate|ai\b/i,'sparkles'],
    [/schedule|calendar/i,'calendar'],[/share/i,'share'],[/like/i,'heart'],
    [/login|sign in/i,'lock'],[/guide|help/i,'book'],[/report/i,'chart'],
    [/message|chat/i,'message'],[/call|phone/i,'phone'],[/email|mail/i,'mail']
  ];
  function initButtons(root){
    (root || document).querySelectorAll('button, .btn, input[type=submit]').forEach(function(b){
      if (b.closest('.sidebar') || b.querySelector('svg') || b.querySelector('img')) return;
      var t = stripEmoji(b.textContent || b.value || '');
      if (!t) return;
      if (t.length <= 2){
        b.classList.add('icon-btn');
        if (!b.getAttribute('aria-label') && b.title) b.setAttribute('aria-label', b.title);
        return;
      }
      if (t.length > 42) return;
      for (var i=0;i<BTN_RULES.length;i++){
        if (BTN_RULES[i][0].test(t)){
          b.insertAdjacentHTML('afterbegin', svg(BTN_RULES[i][1], 'btn-ic'));
          break;
        }
      }
    });
  }

  /* ---- language select globe ---- */
  function initLang(){
    document.querySelectorAll('#langSelect').forEach(function(sel){
      if (sel.parentElement && sel.parentElement.classList.contains('lang-wrap')) return;
      var wrap = document.createElement('span');
      wrap.className = 'lang-wrap';
      wrap.innerHTML = svg('globe','');
      sel.parentNode.insertBefore(wrap, sel);
      wrap.appendChild(sel);
    });
  }

  var busy = false;
  function runAll(){
    if (busy) return; busy = true;
    try { initRail(); initHeadings(); initStats(); initEmpty(); initButtons(); initLang(); }
    catch(e){}
    busy = false;
  }
  function boot(){
    runAll();
    /* dictionary translation arrives async: keep rail titles in selected language */
    var n = 0, iv = setInterval(function(){
      document.querySelectorAll('.sidebar a, .sidebar .logout').forEach(syncRailItem);
      runAll();
      if (++n > 24) clearInterval(iv);
    }, 700);
    var t = null;
    var obs = new MutationObserver(function(){
      clearTimeout(t); t = setTimeout(runAll, 350);
    });
    obs.observe(document.body, { childList:true, subtree:true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
