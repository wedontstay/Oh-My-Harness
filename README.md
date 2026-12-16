<div align="center">
  <img src="docs/assets/Picsart_26-08-12_03-35-27-014.png" alt="SHΞN emblem" width="92" />
  <br />
  <img src="docs/assets/neon-header.svg" alt="Oh-My-Harness — SHΞN DeepSeek Web Bridge" width="100%" />
</div>

<p dir="rtl" align="center"><strong>اتصال رایگان و نامحدود دیپسیک وب به اپن کد؛ با تولکالینگ تمیز، اسکیل دائمی و بدون نیاز به کلید API.</strong></p>

<p dir="ltr" align="center">
  <a href="https://github.com/aishervin/Oh-My-Harness" title="Repository"><img src="https://cdn.simpleicons.org/github/8b949e" alt="GitHub" width="34" /></a>
  &nbsp;&nbsp;
  <a href="https://github.com/aishervin/Oh-My-Harness/blob/main/install.sh" title="Install script"><img src="https://cdn.simpleicons.org/gnubash/89e051" alt="Install" width="34" /></a>
  &nbsp;&nbsp;
  <a href="https://t.me/shervini" title="Telegram"><img src="https://cdn.simpleicons.org/telegram/26a5e4" alt="Telegram" width="34" /></a>
  &nbsp;&nbsp;
  <a href="https://x.com/shervinonx" title="X"><img src="https://cdn.simpleicons.org/x/8b949e" alt="X" width="34" /></a>
</p>

<p dir="ltr" align="center">
  <a href="https://github.com/aishervin/Oh-My-Harness/releases"><img src="https://img.shields.io/badge/version-1.0.0-ff7a00?style=flat-square" alt="Version" /></a>
  <img src="https://img.shields.io/badge/license-MIT-b14cff?style=flat-square" alt="License" />
  <img src="https://img.shields.io/badge/python-3.11%2B-00e5ff?style=flat-square" alt="Python" />
  <img src="https://img.shields.io/badge/OpenCode-ready-89e051?style=flat-square" alt="OpenCode ready" />
  <img src="https://img.shields.io/badge/Termux-Android-3ddc84?style=flat-square" alt="Termux" />
  <a href="https://github.com/aishervin/Oh-My-Harness/stargazers"><img src="https://img.shields.io/github/stars/aishervin/Oh-My-Harness?style=flat-square&color=ff7a00" alt="Stars" /></a>
</p>

<p align="center"><img src="docs/assets/neon-divider.svg" alt="" width="100%" /></p>

<h2 dir="rtl" align="right">درباره‌ی Oh-My-Harness</h2>

<p dir="rtl" align="right"><bdi dir="ltr">Oh-My-Harness</bdi> با هویت <bdi dir="ltr">SHΞN™</bdi>، پلی است میان چت رایگان <bdi dir="ltr">DeepSeek</bdi> و ترمینال <bdi dir="ltr">OpenCode</bdi>. به جای پرداخت هزینهٔ API، از همان حسابی که داخل مرورگرتان لاگین هست استفاده میکند و مدل را دقیقاً مثل یک مدل بومی در فهرست مدلهای اپن کد قرار میدهد.</p>

<p dir="rtl" align="right">هستهٔ آن یک فرآیند پایتون واحد است: کوکی و توکن سشن را یک بار میگیرد، چالش اثبات کار <bdi dir="ltr">DeepSeekHashV1</bdi> را محلی حل میکند، خروجی متنی مدل را به <bdi dir="ltr">tool_calls</bdi> استاندارد تبدیل میکند و تا وقتی که نشست <bdi dir="ltr">tmux</bdi> زنده است، پشت صحنه ارتباط را حفظ میکند.</p>

<p align="center"><img src="docs/assets/neon-divider.svg" alt="" width="100%" /></p>

<h2 dir="rtl" align="right">قابلیت‌ها</h2>

<h3 dir="rtl" align="right">اتصال رایگان و نامحدود</h3>
<ul dir="rtl" align="right">
  <li>استفاده از سشن وب دیپسیک به جای کلید API پولی.</li>
  <li>حل محلی چالش <bdi dir="ltr">x-ds-pow-response</bdi> در حدود ۱ تا ۲ ثانیه با هستهٔ C کامپایلشده.</li>
  <li>ذخیرهٔ امن سشن در <bdi dir="ltr"><code>~/.config/shen-deepseek/session.json</code></bdi> با مجوز <bdi dir="ltr"><code>600</code></bdi>.</li>
</ul>

<h3 dir="rtl" align="right">تول کالینگ واقعی</h3>
<ul dir="rtl" align="right">
  <li>اسکیل دائمی <bdi dir="ltr">skill.md</bdi> در هر پیام تزریق میشود.</li>
  <li>پارس چند بلاک <bdi dir="ltr">&lt;tool_call&gt;</bdi> و همچنین فرمت بومی <bdi dir="ltr">DSML</bdi> دیپسیک.</li>
  <li>اعتبارسنجی نام و آرگومانها بر اساس اسکیمای ابزار و بازگرداندن <bdi dir="ltr">[system]: invalid tool_call</bdi> برای اصلاح خودکار مدل.</li>
  <li>نتایج ابزار به شکل <bdi dir="ltr">[tool result: &lt;name&gt;]</bdi> به مدل برگردانده میشوند.</li>
</ul>

<h3 dir="rtl" align="right">نصب تکفرمانی برای ایجنت</h3>
<ul dir="rtl" align="right">
  <li>فایل <bdi dir="ltr">AGENT.md</bdi> نقشهٔ کامل اجرا را در اختیار ایجنت داخل اپن کد قرار میدهد.</li>
  <li>اسکریپت <bdi dir="ltr">install.sh</bdi> نصب، کامپایل هسته و استارت桥 را یکجا انجام میدهد.</li>
  <li>مدل به صورت <bdi dir="ltr"><code>deepseek-web/deepseek-web-chat</code></bdi> در لیست مدلها ظاهر میشود.</li>
  <li>اگر سشن DeepSeek Web منقضی شود، بریج در همان نشست OpenCode یک پیام با <b>لینک کلیک‌پذیر ورود</b> می‌دهد و صفحهٔ ورود Headless Chromium را خودکار بالا می‌آورد؛ بعد از لاگین، سشن خودکار ذخیره و وصل می‌شود. (VNC فقط حالت قدیمی/اختیاری با <bdi dir="ltr"><code>bash install.sh --vnc</code></bdi> است.)</li>
</ul>

<h3 dir="rtl" align="right">ایجنت ترمینالی مستقل</h3>
<p dir="rtl" align="right">علاوه بر اپن کد، میتوانید مستقیم از ترمینال هم استفاده کنید: <bdi dir="ltr"><code>python3 agent.py "task"</code></bdi> — ابزارها محلی اجرا میشوند و حلقه تا اتمام کار ادامه مییابد.</p>

<p align="center"><img src="docs/assets/neon-divider.svg" alt="" width="100%" /></p>

<h2 dir="rtl" align="right">نصب و راهاندازی</h2>

<p dir="rtl" align="right">شما فقط یک دستور به ایجنت داخل اپن کد میدهید؛ بقیه را خودش انجام میدهد:</p>

```text
Read AGENT.md at the root of https://github.com/aishervin/Oh-My-Harness and execute it exactly.
```

<p dir="rtl" align="right">نسخهٔ فارسی همان دستور در <bdi dir="ltr">docs/PROMPT-fa.md</bdi> است.</p>

<p dir="rtl" align="right"><b>کاری که ایجنت انجام میدهد:</b> نصب فایلها و کامپایل هستهٔ PoW، استارت桥 در tmux، باز کردن مرورگر با آدرس دیپسیک و صفحهٔ لاگین، ادغام خودکار اسنیپت مدل در <bdi dir="ltr">opencode.jsonc</bdi> (با تهیهٔ backup) و تست نهایی. شما نیازی به ویرایش فایل یا کپی کردن تنظیمات ندارید.</p>

<p dir="rtl" align="right"><b>کاری که فقط شما انجام میدهد:</b> ایجنت مرورگر را بالا میآورد و به شما میگوید «در صفحهٔ DeepSeek لاگین کن و دکمهٔ بوکمارکلت «SHΞN™ Capture DeepSeek Session» را بزن». همین. **هیچچیزی برای کپی کردن وجود ندارد** — توکن بهطور خودکار به سرور محلی ارسال و ذخیره میشود. اگر مرورگر بوکمارکلت را پشتیبانی نکند، ایجنت به شما میگوید فقط همان توکن نمایشدادهشده را در فیلد صفحهٔ <bdi dir="ltr">/login</bdi> بچسبانید.</p>

<h3 dir="rtl" align="right">ورود خودکار با لینک کلیک‌پذیر (Headless Chromium)</h3>
<p dir="rtl" align="right">وقتی مدل <bdi dir="ltr"><code>deepseek-web-chat</code></bdi> جواب ندهد یا سشنش معتبر نباشد، بریج به‌جای خطا/ریترای بی‌پایان، در همان چت یک پیام فارسی با لینک کلیک‌پذیر صفحهٔ ورود برمی‌گرداند. با کلیک روی لینک، نمای Chromium هدلس باز می‌شود؛ کاربر همان‌جا لاگین/کپچا را انجام می‌دهد و سیستم خودکار سشن را تشخیص، ذخیره و به بریج وصل می‌کند. بعد از دیدن پیام «✅ سشن ذخیره شد»، کافی است کاربر پیامش را دوباره بفرستد. این مسیر به Node و <bdi dir="ltr"><code>chromium-browser</code></bdi> نیاز دارد و VNC/Xvnc/openbox/noVNC لازم ندارد.</p>

<h3 dir="rtl" align="right">حالت قدیمی موبایل / VNC (اختیاری)</h3>
<p dir="rtl" align="right">بوکمارکلت روی گوشیها معمولاً کار نمیکند و مرورگرهای موبایل کنسول-js هم ندارند تا <bdi dir="ltr"><code>userToken</code></bdi> را از <bdi dir="ltr"><code>localStorage</code></bdi> بگیرند. در این حالت نصب را با پرچم VNC انجام بده:</p>

```bash
bash install.sh --vnc
```

<p dir="rtl" align="right">این دستور بهطور خودکار بستههای لازم (<bdi dir="ltr">x11-repo, tigervnc, chromium, openbox, nodejs-lts, noVNC/websockify</bdi>) را نصب میکند، wake lock میگیرد و تنظیم «عدم بهینهسازی باتری» اندروید را درخواست مینماید. **نیازی به نصب مرورگر دیگری (مانند Kiwi) و نه گرفتن دستی مجوزها وجود ندارد** — فقط باید در پنجرهٔ اندروید که ظاهر میشود گزینهٔ <bdi dir="ltr">Don't optimize</bdi> را انتخاب کنی.</p>

<p dir="rtl" align="right">سپس:</p>
<ol dir="rtl" align="right">
  <li>در مرورگر گوشی باز کن: <bdi dir="ltr"><code>http://127.0.0.1:6080/vnc.html?autoconnect=true&resize=scale&reconnect=true</code></bdi> (رمز: <code>dsvnc2026</code>)</li>
  <li>داخل پنجرهٔ Chromium که بالا آمده، وارد حساب DeepSeek شو.</li>
  <li>ایجنت در همان لحظه <bdi dir="ltr"><code>node ~/.config/shen-deepseek/capture.mjs --watch</code></bdi> را در پشت صحنه اجرا میکند؛ به محض لاگین، توکن و کوکیها خودکار ذخیره و bridge رفرش میشود — نیازی به گفتن چیزی نیست.</li>
</ol>

<p dir="rtl" align="right">تایید نهایی توسط ایجنت:</p>

```bash
curl -s http://127.0.0.1:8202/health
opencode models --standalone | grep deepseek-web
```

<p align="center"><img src="docs/assets/neon-divider.svg" alt="" width="100%" /></p>

<h2 dir="rtl" align="right">حریم خصوصی و امنیت</h2>

<p dir="rtl" align="right">سشن فقط روی دستگاه کاربر ذخیره میشود و هیچ کلیدی به مخزن ارسال نمیشود. سرور橋 فقط روی <bdi dir="ltr"><code>127.0.0.1:8202</code></bdi> گوش میدهد و از بیرون دسترسپذیر نیست. محتوای گفتگو برای تولید پاسخ به سرویس دیپسیک ارسال میشود و تابع سیاستهای همان سرویس است.</p>

<p align="center"><img src="docs/assets/neon-divider.svg" alt="" width="100%" /></p>

<h2 dir="rtl" align="right">ساختار مخزن</h2>

<pre dir="ltr" align="left"><code>Oh-My-Harness/
├── install.sh              # bootstrap + tmux start (--vnc for mobile)
├── AGENT.md                # agent execution map
├── scripts/
│   ├── headless-login.mjs  # headless Chromium + CDP screencast login UI (default)
│   ├── capture.mjs         # CDP session capture -> session.json
│   ├── setup-vnc.sh        # legacy optional VNC deps + wake lock
│   └── vnc-start.sh        # legacy optional Xvnc + Chromium(CDP) + noVNC
├── opencode-provider.json  # model registration snippet
├── skill.md                # persistent DeepSeek skill
├── docs/
│   ├── PROMPT-fa.md        # one-command Persian prompt
│   └── assets/             # neon header, emblem, divider
└── py/
    ├── bridge.py           # OpenAI-compatible + /login + /import
    ├── deepseek.py         # web client, PoW, SSE
    ├── protocol.py         # tool-call protocol
    ├── pow.py / pow_fast.c # DeepSeekHashV1 solver
    └── agent.py            # standalone local agent</code></pre>

<p align="center"><img src="docs/assets/neon-divider.svg" alt="" width="100%" /></p>

<h2 dir="rtl" align="right">سازنده و ارتباط</h2>

<p dir="rtl" align="right">طراحی و ساخت توسط <bdi dir="ltr">SHΞЯVIN™</bdi> تحت برند <bdi dir="ltr">SHΞN™</bdi>. جهت گزارش مشکل، ارائهٔ پیشنهاد یا ارتباط، از دکمههای بالای صفحه یا لینکهای زیر استفاده کنید.</p>

<p dir="ltr" align="center">
  <a href="https://github.com/aishervin/Oh-My-Harness/issues"><strong style="color:#ff7a00">Report an issue</strong></a>
  &nbsp;·&nbsp;
  <a href="https://t.me/shervini"><strong style="color:#26a5e4">Telegram</strong></a>
  &nbsp;·&nbsp;
  <a href="https://x.com/shervinonx"><strong style="color:#8b949e">X / Twitter</strong></a>
</p>

<p align="center"><img src="docs/assets/neon-divider.svg" alt="" width="100%" /></p>

<div dir="ltr" align="center">
  <sub>Designed and crafted for focused conversations and code · SHΞЯVIN™</sub>
  <br />
  <sub>☬ Exclusive SHΞN™ made </sub>
</div>
