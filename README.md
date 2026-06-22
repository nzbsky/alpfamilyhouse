# AlpFamilyHouse

Сайт-візитка садиби **AlpFamilyHouse** — 2 котеджі з панорамою на Карпатські гори у Славську.

**Живий сайт:** https://nzbsky.github.io/alpfamilyhouse/

## Що є на сайті

- Hero-секція з кнопкою бронювання
- Секція «Про нас» з фотогалереєю
- Картки котеджів з цінами
- Секція «Чан» (гаряча купіль)
- Правила перебування та скасування
- Форма бронювання (Formspree) з flatpickr-календарем
- Контакти, карта, партнер (Колиба «Забава»)

## Як оновити зайняті дати

Відкрийте `js/main.js` і відредагуйте масиви `BOOKED_DATES_C1` та `BOOKED_DATES_C2`:

```js
const BOOKED_DATES_C1 = [
  "2025-08-10", "2025-08-11",
  // ...
];
```

## Як підключити Formspree

1. Зареєструйтесь на formspree.io
2. Створіть форму, отримайте ID (наприклад `xpwzabc`)
3. У `index.html` замініть `YOUR_FORM_ID` на ваш ID:
   `action="https://formspree.io/f/xpwzabc"`

## Як додати фото

Помістіть фото у папку `images/`:
- `hero.jpg` — головний фон (1920x1080 мінімум)
- `about-1.jpg` — `about-4.jpg` — фото для галереї
- `cottage1.jpg`, `cottage2.jpg` — фото котеджів
- `og-image.jpg` — для соцмереж (1200x630)

Розкоментуйте у `css/style.css`:
`.hero-bg { background-image: url('../images/hero.jpg'); ... }`
