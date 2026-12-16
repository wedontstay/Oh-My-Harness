<div align="center">
  <img src="docs/assets/Picsart_26-08-12_03-35-27-014.png" alt="SHΞN emblem" width="92" />
  <br />
  <img src="docs/assets/neon-header.svg" alt="Oh-My-Harness — SHΞN DeepSeek Web Bridge" width="100%" />
</div>

<p dir="rtl" align="center"><strong>اتصال رایگان و نامحدود دیپ‌سیک وب به اپن کد؛ با تول‌کالینگ تمیز، اسکیل دائمی و بدون نیاز به کلید API.</strong></p>

<p dir="ltr" align="center">
  <a href="https://github.com/wedontstay/Oh-My-Harness" title="Repository"><img src="https://cdn.simpleicons.org/github/8b949e" alt="GitHub" width="34" /></a>
  &nbsp;&nbsp;
  <a href="https://github.com/wedontstay/Oh-My-Harness/blob/main/install.sh" title="Install script"><img src="https://cdn.simpleicons.org/gnubash/89e051" alt="Install" width="34" /></a>
  &nbsp;&nbsp;
  <a href="https://t.me/shervini" title="Telegram"><img src="https://cdn.simpleicons.org/telegram/26a5e4" alt="Telegram" width="34" /></a>
  &nbsp;&nbsp;
  <a href="https://x.com/shervinonx" title="X"><img src="https://cdn.simpleicons.org/x/8b949e" alt="X" width="34" /></a>
</p>

<p dir="ltr" align="center">
  <a href="https://github.com/wedontstay/Oh-My-Harness/releases"><img src="https://img.shields.io/badge/version-1.0.0-ff7a00?style=flat-square" alt="Version" /></a>
  <img src="https://img.shields.io/badge/license-MIT-b14cff?style=flat-square" alt="License" />
  <img src="https://img.shields.io/badge/python-3.11%2B-00e5ff?style=flat-square" alt="Python" />
  <img src="https://img.shields.io/badge/OpenCode-ready-89e051?style=flat-square" alt="OpenCode ready" />
  <img src="https://img.shields.io/badge/Termux-Android-3ddc84?style=flat-square" alt="Termux" />
  <a href="https://github.com/wedontstay/Oh-My-Harness/stargazers"><img src="https://img.shields.io/github/stars/wedontstay/Oh-My-Harness?style=flat-square&color=ff7a00" alt="Stars" /></a>
</p>

<p align="center"><img src="docs/assets/neon-divider.svg" alt="" width="100%" /></p>

<h2 dir="rtl" align="right">درباره‌ی Oh-My-Harness</h2>

<p dir="rtl" align="right"><bdi dir="ltr">Oh-My-Harness</bdi> با هویت <bdi dir="ltr">SHΞN™</bdi>، پلی است میان چت رایگان <bdi dir="ltr">DeepSeek</bdi> و ترمینال <bdi dir="ltr">OpenCode</bdi>. به جای پرداخت هزینهٔ API، از همان حسابی که داخل مرورگرتان لاگین هست استفاده می‌کند و مدل را دقیقاً مثل یک مدل بومی در فهرست مدل‌های اپن کد قرار می‌دهد.</p>

<p dir="rtl" align="right">هستهٔ آن یک فرآیند پایتون واحد است: کوکی و توکن سشن را یک بار می‌گیرد، چالش اثبات کار <bdi dir="ltr">DeepSeekHashV1</bdi> را محلی حل می‌کند، خروجی متنی مدل را به <bdi dir="ltr">tool_calls</bdi> استاندارد تبدیل می‌کند و یک سوپروایزر سبک آن را در پس‌زمینه زنده نگه می‌دارد.</p>

<p align="center"><img src="docs/assets/neon-divider.svg" alt="" width="100%" /></p>

<h2 dir="rtl" align="right">قابلیت‌ها</h2>

<h3 dir="rtl" align="right">اتصال رایگان و نامحدود</h3>
<ul dir="rtl" align="right">
  <li>استفاده از سشن وب دیپ‌سیک به جای کلید API پولی.</li>
  <li>حل محلی چالش <bdi dir="ltr">x-ds-pow-response</bdi> در حدود ۱ تا ۲ ثانیه با هستهٔ C کامپایل‌شده.</li>
  <li>ذخیرهٔ امن سشن در <bdi dir="ltr"><code>~/.config/shen-deepseek/session.json</code></bdi> با مجوز <bdi dir="ltr"><code>600</code></bdi>.</li>
</ul>

<h3 dir="rtl" align="right">تول‌کالینگ واقعی</h3>
<ul dir="rtl" align="right">
  <li>اسکیل دائمی <bdi dir="ltr">skill.md</bdi> در هر پیام تزریق می‌شود.</li>
  <li>پارس چند بلاک <bdi dir="ltr">&lt;tool_call&gt;</bdi> و همچنین فرمت بومی <bdi dir="ltr">DSML</bdi> دیپ‌سیک.</li>
  <li>اعتبارسنجی نام و آرگومان‌ها بر اساس اسکیمای ابزار و بازگرداندن <bdi dir="ltr">[system]: invalid tool_call</bdi> برای اصلاح خودکار مدل.</li>
  <li>نتایج ابزار به شکل <bdi dir="ltr">[tool result: &lt;name&gt;]</bdi> به مدل برگردانده می‌شوند.</li>
</ul>

<h3 dir="rtl" align="right">نصب تک‌فرمانی برای ایجنت</h3>
<ul dir="rtl" align="right">
  <li>فایل <bdi dir="ltr">AGENT.md</bdi> نقشهٔ کامل اجرا را در اختیار ایجنت داخل اپن کد قرار می‌دهد.</li>
  <li>اسکریپت <bdi dir="ltr">install.sh</bdi> وابستگی‌های Termux را نصب، هسته را کامپایل، provider را خودکار در OpenCode ادغام (با backup) و بریج را همراه سوپروایزر راه‌اندازی می‌کند.</li>
  <li>مدل به صورت <bdi dir="ltr"><code>deepseek-web/deepseek-web-chat</code></bdi> در لیست مدل‌ها ظاهر می‌شود.</li>
  <li>اگر سشن DeepSeek Web منقضی شود، بریج در همان نشست OpenCode یک پیام فارسی با <b>لینک کلیک‌پذیر ورود</b> می‌دهد و صفحهٔ ورود Headless Chromium را خودکار بالا می‌آورد؛ بعد از لاگین، سشن خودکار ذخیره و وصل می‌شود. <b>VNC کاملاً حذف شده است.</b></li>
</ul>

<h3 dir="rtl" align="right">ایجنت ترمینالی مستقل</h3>
<p dir="rtl" align="right">علاوه بر اپن کد، می‌توانید مستقیم از ترمینال هم استفاده کنید: <bdi dir="ltr"><code>python3 agent.py "task"</code></bdi> — ابزارها محلی اجرا می‌شوند و حلقه تا اتمام کار ادامه می‌یابد.</p>

<p align="center"><img src="docs/assets/neon-divider.svg" alt="" width="100%" /></p>

<h2 dir="rtl" align="right">نصب و راه‌اندازی (صفر تا صد)</h2>

<p dir="rtl" align="right"><b>پیش‌نیاز:</b> OpenCode روی Termux نصب باشد. بعد از آن فقط کافی است مخزن را کلون و اسکریپت نصب را اجرا کنید:</p>

```bash
git clone https://github.com/wedontstay/Oh-My-Harness.git ~/Oh-My-Harness
cd ~/Oh-My-Harness && bash install.sh
```

<p dir="rtl" align="right"><b>install.sh به‌طور خودکار این کارها را انجام می‌دهد:</b></p>
<ol dir="rtl" align="right">
  <li>نصب وابستگی‌های لازم Termux: <bdi dir="ltr">python, clang, nodejs-lts, chromium, curl, termux-tools</bdi> (در صورت نیاز با فعال‌سازی <bdi dir="ltr">x11-repo</bdi> برای Chromium).</li>
  <li>کپی فایل‌های اجرایی در <bdi dir="ltr"><code>~/.config/shen-deepseek</code></bdi> و کامپایل هستهٔ PoW (<bdi dir="ltr">pow_fast.so</bdi>).</li>
  <li>ادغام خودکار provider با کلید <bdi dir="ltr">deepseek-web</bdi> در <bdi dir="ltr"><code>~/.config/opencode/opencode.jsonc</code></bdi> (یا <bdi dir="ltr">opencode.json</bdi>) با تهیه backup؛ نیازی به ویرایش دستی JSON نیست.</li>
  <li>راه‌اندازی بریج روی <bdi dir="ltr"><code>127.0.0.1:8202</code></bdi> به همراه سوپروایزر پس‌زمینه، wake lock، هوک <bdi dir="ltr">Termux:Boot</bdi> و wrapper خودکار OpenCode.</li>
</ol>

<p dir="rtl" align="right"><b>کاری که فقط شما انجام می‌دهید:</b> در OpenCode مدل <bdi dir="ltr"><code>deepseek-web/deepseek-web-chat</code></bdi> را انتخاب کنید و یک پیام بفرستید. اگر دیپ‌سیک نیاز به ورود داشته باشد، همین‌جا پیام فارسی با لینک کلیک‌پذیر می‌آید. روی لینک بزنید، در صفحهٔ Headless Chromium وارد حسابتان شوید و اگر کپچا بود حلش کنید. سیستم خودکار سشن را تشخیص، ذخیره و به بریج وصل می‌کند؛ بعد از دیدن «✅ سشن ذخیره شد» همان پیام را دوباره بفرستید. اگر OpenCode از قبل باز بوده و مدل جدید در لیست نیست، یک‌بار OpenCode را ببندید و باز کنید.</p>

<p dir="rtl" align="right">برای پایداری بیشتر در اندروید، Termux را از بهینه‌سازی باتری مستثنی کنید و برای اجرای خودکار پس از ریبوت، اپ <bdi dir="ltr">Termux:Boot</bdi> را نصب کنید (هوک آن در <bdi dir="ltr"><code>~/.termux/boot/50-shen-deepseek.sh</code></bdi> ساخته می‌شود).</p>

<p dir="rtl" align="right"><b>اعتبارسنجی:</b></p>

```bash
curl -s http://127.0.0.1:8202/health
opencode models --standalone | grep deepseek-web
```

<p dir="rtl" align="right"><b>اگر از ایجنت داخل OpenCode می‌خواهید نصب کند</b>، کافی است دستور زیر را بدهید:</p>

```text
Read AGENT.md at the root of https://github.com/wedontstay/Oh-My-Harness and execute it exactly.
```

<p dir="rtl" align="right">نسخهٔ فارسی همان دستور در <bdi dir="ltr">docs/PROMPT-fa.md</bdi> است.</p>

<h3 dir="rtl" align="right">ورود خودکار با لینک کلیک‌پذیر (Headless Chromium)</h3>
<p dir="rtl" align="right">وقتی مدل <bdi dir="ltr"><code>deepseek-web-chat</code></bdi> جواب ندهد یا سشنش معتبر نباشد، بریج به‌جای خطا/ریترای بی‌پایان، در همان چت یک پیام فارسی با لینک کلیک‌پذیر صفحهٔ ورود برمی‌گرداند. با کلیک روی لینک، نمای Chromium هدلس باز می‌شود؛ کاربر همان‌جا لاگین/کپچا را انجام می‌دهد و سیستم خودکار سشن را تشخیص، ذخیره و به بریج وصل می‌کند. بعد از دیدن پیام «✅ سشن ذخیره شد»، کافی است کاربر پیامش را دوباره بفرستد. این مسیر به Node و <bdi dir="ltr"><code>chromium-browser</code></bdi> نیاز دارد و کاملاً بدون VNC/Xvnc/openbox/noVNC کار می‌کند.</p>

مدل deepseek-web/deepseek-web-chat را انتخاب کنید و پیام بفرستید. اگر لینک ورود آمد، روی آن بزنید و وارد حساب DeepSeek شوید؛ بعد از ذخیره شدن سشن، پیام را دوباره بفرستید.

توجه: گاهی دیپ‌سیک وسط مکالمه شک می‌کند که ربات هستید و کپچا می‌آورد؛ ممکن است داخل OpenCode دیده نشود و پاسخ متوقف شود. اگر در ابتدا یا حین مکالمه متوقف شد، صفحهٔ ورود/مرورگر را چک کنید و کپچا را حل کنید. خوب است بعد از لاگین در مرورگر یک پیام دستی هم به آن بدهید.

<p align="center"><img src="docs/assets/neon-divider.svg" alt="" width="100%" /></p>

<h2 dir="rtl" align="right">حریم خصوصی و امنیت</h2>

<p dir="rtl" align="right">سشن فقط روی دستگاه کاربر ذخیره می‌شود و هیچ کلیدی به مخزن ارسال نمی‌شود. سرور بریج فقط روی <bdi dir="ltr"><code>127.0.0.1:8202</code></bdi> و صفحهٔ ورود فقط روی <bdi dir="ltr"><code>127.0.0.1:6080</code></bdi> گوش می‌دهند و از بیرون دسترس‌پذیر نیستند. محتوای گفتگو برای تولید پاسخ به سرویس دیپ‌سیک ارسال می‌شود و تابع سیاست‌های همان سرویس است.</p>

<p align="center"><img src="docs/assets/neon-divider.svg" alt="" width="100%" /></p>

<h2 dir="rtl" align="right">ساختار مخزن</h2>

<pre dir="ltr" align="left"><code>Oh-My-Harness/
├── install.sh              # installs deps + provider + bridge + supervisor
├── AGENT.md                # agent execution map
├── scripts/
│   ├── headless-login.mjs  # headless Chromium + CDP screencast login UI
│   ├── capture.mjs         # CDP session capture -> session.json
│   ├── start-bridge.sh     # detached bridge launcher
│   └── supervise-bridge.sh # background supervisor (auto-restart)
├── opencode-provider.json  # OpenCode model registration snippet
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

<p dir="rtl" align="right">طراحی و ساخت توسط <bdi dir="ltr">SHΞЯVIN™</bdi> تحت برند <bdi dir="ltr">SHΞN™</bdi>. جهت گزارش مشکل، ارائهٔ پیشنهاد یا ارتباط، از دکمه‌های بالای صفحه یا لینک‌های زیر استفاده کنید.</p>

<p dir="ltr" align="center">
  <a href="https://github.com/wedontstay/Oh-My-Harness/issues"><strong style="color:#ff7a00">Report an issue</strong></a>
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
