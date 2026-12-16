> ☬Exclusive SHΞN™ made — SHΞЯVIN™ | SHΞN™

# پرامپت نهایی و کامل (Termux / Android)

این متن را **دقیقاً همان‌طور که هست** در چت OpenCode بچسبانید. ایجنت تمام مراحل نصب را خودش اجرا می‌کند و کاربر فقط یک بار در صفحهٔ ورود Headless Chromium لاگین می‌کند. **VNC کاملاً حذف شده است.**

```text
شما ایجنت داخل OpenCode هستید. دستورالعمل موجود در AGENT.md مخزن https://github.com/wedontstay/Oh-My-Harness را دقیقاً و به ترتیب اجرا کن تا مدل رایگان دیپ‌سیک وب (deepseek-web/deepseek-web-chat) همراه با تول‌کالینگ توی اپن کد نصب و تست شود.

مرحله ۱ — گرفتن پروژه:
if [ -d "$HOME/Oh-My-Harness/.git" ]; then cd "$HOME/Oh-My-Harness" && git pull; else git clone https://github.com/wedontstay/Oh-My-Harness.git "$HOME/Oh-My-Harness" && cd "$HOME/Oh-My-Harness"; fi

مرحله ۲ — نصب صفر تا صد با یک دستور:
bash install.sh
این اسکریپت خودش وابستگی‌های Termux (python, clang, nodejs-lts, chromium, curl, termux-tools) را نصب می‌کند، هستهٔ PoW را کامپایل می‌کند، provider را با backup در ~/.config/opencode/opencode.jsonc (یا opencode.json) ادغام می‌کند، بریج را همراه سوپروایزر و wake lock راه می‌اندازد و هوک Termux:Boot و wrapper را می‌سازد. از کاربر نخواه چیزی نصب کند، فایل/JSON ویرایش کند یا توکن کپی کند. VNC یا مرورگر دیگر (Kiwi و…) پیشنهاد نکن.

مرحله ۳ — بررسی سلامت بریج و ثبت مدل:
curl -s http://127.0.0.1:8202/health
باید ok:true و token:missing بدهد (طبیعی است، هنوز لاگین نشده). مطمئن شو در config بخش providers کلید deepseek-web وجود دارد. اگر OpenCode از قبل باز بوده و مدل در لیست نیست، فقط به کاربر بگو یک بار OpenCode را ببندد و باز کند؛ سرویس OpenCode را از داخل همین نشست ری‌استارت نکن و پروسه‌ها را نکش.

مرحله ۴ — به کاربر دقیقاً همین پیام را بده:
«مدل deepseek-web/deepseek-web-chat آماده است. یک پیام با همین مدل بفرست. اگر دیپ‌سیک نیاز به ورود داشته باشد، همین‌جا یک پیام فارسی با لینک کلیک‌پذیر می‌آید؛ روی لینک بزن و در صفحه‌ای که باز می‌شود وارد حسابت شو (اگر کپچا بود همان‌جا حلش کن). سیستم خودکار سشن را تشخیص می‌دهد، ذخیره می‌کند و وصل می‌شود. بعد از دیدن «✅ سشن ذخیره شد»، همان پیام را دوباره بفرست. گاهی دیپ‌سیک وسط مکالمه کپچا می‌آورد و داخل OpenCode معلوم نیست؛ اگر دیدی در ابتدا یا وسط کار متوقف شد، صفحهٔ ورود/مرورگر را چک کن و کپچا را حل کن و بعد از لاگین یک پیام دستی هم در مرورگر بفرست.»

مرحله ۵ — صبر کن تا سشن ذخیره شود:
for i in $(seq 1 60); do curl -s http://127.0.0.1:8202/health | grep -q '"token": *"set"' && break; sleep 5; done
curl -s http://127.0.0.1:8202/health

مرحله ۶ — تست نهایی مدل و تول‌کالینگ:
curl -s -X POST http://127.0.0.1:8202/v1/chat/completions -H 'content-type: application/json' -d '{"model":"deepseek-web-chat","messages":[{"role":"user","content":"Reply with exactly: SHEN-OK"}]}'
cd "$HOME/.config/shen-deepseek" && python3 agent.py "Use the shell tool to run: echo SHEN-TOOL-OK . Report the exact output."
باید SHEN-OK و یک فراخوانی واقعی shell با خروجی SHEN-TOOL-OK ببینی. اگر جواب پیام فارسیِ لینک ورود بود، به کاربر بگو روی لینک کلیک کند، لاگین کند و دوباره پیام بفرستد.

مرحله ۷ — به کاربر بگو مدل deepseek-web/deepseek-web-chat آماده است، لاگین انجام شد و تول‌کالینگ کار می‌کند. توضیح بده هر بار سشن دیپ‌سیک منقضی شود، اپن کد خودکار همان لینک کلیک‌پذیر ورود را نشان می‌دهد.
```

---

# قوانین مهم

- **VNC حذف شده است**؛ ورود فقط با Headless Chromium و لینک کلیک‌پذیر داخل چت انجام می‌شود.
- کاربر نباید هیچ فایل یا JSON را ویرایش کند یا توکنی کپی کند.
- اگر پورت `8202` از قبل سالم است، پروسه‌ها را نکش و سرویس OpenCode را از داخل نشست ری‌استارت نکن.
- برای پایداری بیشتر در اندروید، Termux را از بهینه‌سازی باتری مستثنی کن و برای اجرای خودکار پس از ریبوت، `Termux:Boot` را نصب کن (هوک در `~/.termux/boot/50-shen-deepseek.sh` ساخته می‌شود).

---
☬Exclusive SHΞN™ made — SHΞЯVIN™ | SHΞN™
